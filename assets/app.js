/* ==========================================================================
   CoachCHAT 2.0 · Main Application Engine (app.js)
   Все фичи из идеи.md (P0/P1/P2):
   - Экран «Продолжить с места» + тихий прогресс без мусорной геймификации
   - Все 7 занятий + интерливинг (3 вопроса разогрева из прошлых тем)
   - Разбор открытых ответов («Объясни обратно») + кнопка «Повторение» → карточки
   - Дневник слабых мест + Адаптивный квиз по ошибкам
   - Числовой тренажёр формул (T, λ, QAM, Шеннон)
   - Шпаргалка-одностраничник с печатью/PDF + кликабельная карта знаний + чек-лист стенда + команды + лицензии
   - Карточки с интервальным повторением (1/3/7/14/30 дн.), колода «на 2 минуты», экспорт CSV/Anki
   - Глобальный офлайн-поиск по всему курсу (клавиша /)
   ========================================================================== */

(() => {
  const STORAGE_KEY = "coachchat_telecom_progress_v2";
  const LEGACY_KEY = "coachchat_telecom_progress_v1";
  const SRS_INTERVALS = [1, 3, 7, 14, 30]; // дней, как в план.md
  const DATA = window.COURSE_DATA;
  const app = document.getElementById("app");
  const progressBar = document.getElementById("read-progress");
  const toastEl = document.getElementById("toast");

  const defaultState = {
    theme: "dark",
    lastLesson: "lesson-01",
    quizScores: {},      // { quizId: { best, total } }
    weakSpots: {},       // { questionId: { count, lastWrongAt } }
    openDone: {},        // { openId: true }
    openAnswers: {},     // { openId: "text" }
    openChecked: {},     // { openId: true }
    openAiReviews: {},   // { openId: { score, verdict, passed, ... } }
    srs: {},             // { termId: { box: 0..4, nextDue: timestamp } }
    matchingDone: {},    // { gameId: true }
    readLessons: {},     // { lessonId: true }
    labChecks: {},       // { chkId: true }
    formulaSolved: 0,
    circuits: {
      lastDay: "day-01",
      quizScores: {},
      weakSpots: {},
      ticketsKnown: {},
      ticketAnswers: {},
      ticketAiReviews: {},
      daysDone: {},
      solvedProblems: 0
    }
  };

  let state = loadState();
  let currentSubject = "portal"; // portal | 5g | circuits
  let toastTimer = null;
  let routeCleanup = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      const pc = parsed.circuits || {};
      const merged = {
        ...structuredClone(defaultState),
        ...parsed,
        quizScores: parsed.quizScores || {},
        weakSpots: parsed.weakSpots || {},
        openDone: parsed.openDone || {},
        openAnswers: parsed.openAnswers || {},
        openChecked: parsed.openChecked || {},
        openAiReviews: parsed.openAiReviews || {},
        srs: parsed.srs || {},
        matchingDone: parsed.matchingDone || {},
        readLessons: parsed.readLessons || {},
        labChecks: parsed.labChecks || {},
        circuits: {
          lastDay: pc.lastDay || "day-01",
          quizScores: pc.quizScores || {},
          weakSpots: pc.weakSpots || {},
          ticketsKnown: pc.ticketsKnown || {},
          ticketAnswers: pc.ticketAnswers || {},
          ticketAiReviews: pc.ticketAiReviews || {},
          daysDone: pc.daysDone || {},
          solvedProblems: pc.solvedProblems || 0
        }
      };
      // Migrate v1 knownTerms into srs
      if (parsed.knownTerms) {
        Object.keys(parsed.knownTerms).forEach(tid => {
          if (parsed.knownTerms[tid] && !merged.srs[tid]) {
            merged.srs[tid] = { box: 1, nextDue: Date.now() + 3 * 86400000 };
          }
        });
      }
      return merged;
    } catch (_) {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    updateMasteryUI();
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2700);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInlineCode(str) {
    return escapeHtml(str).replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function randFloat() {
    if (window.crypto && window.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  }

  function shuffleArray(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(randFloat() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function allQuizQuestions() {
    const res = [];
    Object.values(DATA.quizzes).forEach(qz => {
      qz.questions.forEach(q => res.push(q));
    });
    return res;
  }

  function findQuestionById(qid) {
    return allQuizQuestions().find(q => q.id === qid);
  }

  function getDueCards() {
    const now = Date.now();
    return DATA.glossary.filter(t => {
      const rec = state.srs[t.id];
      return !rec || rec.nextDue <= now;
    });
  }

  function getKnownCardsCount() {
    return DATA.glossary.filter(t => state.srs[t.id] && state.srs[t.id].box >= 1).length;
  }

  function formatDueDate(ts) {
    if (!ts || ts <= Date.now()) return "сегодня";
    const diffDays = Math.ceil((ts - Date.now()) / 86400000);
    if (diffDays <= 1) return "завтра";
    return `через ${diffDays} дн.`;
  }

  /* ========================================================================
     ТЕМА (DARK / LIGHT)
     ======================================================================== */
  function applyTheme(theme) {
    state.theme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", state.theme === "light" ? "#f6f5f0" : "#0b0b0c");
    const icon = document.getElementById("theme-icon");
    if (icon) icon.textContent = state.theme === "light" ? "☾" : "☀";
    window.dispatchEvent(new Event("themechange"));
  }

  /* ========================================================================
     ПРОГРЕСС (ТИХИЙ, БЕЗ МУСОРНЫХ ОЧКОВ)
     ======================================================================== */
  function computeMastery() {
    const quizIds = Object.keys(DATA.quizzes);
    let quizCorrect = 0, quizTotal = 0;
    quizIds.forEach(id => {
      const total = DATA.quizzes[id].questions.length;
      quizTotal += total;
      quizCorrect += Math.min(total, state.quizScores[id]?.best || 0);
    });

    let openTotal = 0;
    Object.values(DATA.lessons).forEach(l => { openTotal += l.openQuestions.length; });
    const openDone = Object.values(state.openDone).filter(Boolean).length;

    const termsTotal = DATA.glossary.length;
    const termsKnown = getKnownCardsCount();

    const matchTotal = DATA.matchingGames.length;
    const matchDone = Object.values(state.matchingDone).filter(Boolean).length;

    const pct = Math.round(
      (quizTotal ? (quizCorrect / quizTotal) * 55 : 0) +
      (openTotal ? (openDone / openTotal) * 20 : 0) +
      (termsTotal ? (termsKnown / termsTotal) * 15 : 0) +
      (matchTotal ? (matchDone / matchTotal) * 10 : 0)
    );

    return {
      pct: Math.min(100, pct),
      quizCorrect, quizTotal,
      openDone, openTotal,
      termsKnown, termsTotal,
      dueCount: getDueCards().length,
      weakCount: Object.keys(state.weakSpots).length,
      matchDone, matchTotal
    };
  }

  function updateMasteryUI() {
    const el = document.getElementById("topbar-mastery-text");
    if (!el) return;
    if (currentSubject === "circuits" && window.CircuitsApp) {
      el.textContent = `${window.CircuitsApp.computeCircuitsMastery(state).pct}%`;
    } else if (currentSubject === "portal" && window.CircuitsApp) {
      const m5 = computeMastery().pct;
      const mc = window.CircuitsApp.computeCircuitsMastery(state).pct;
      el.textContent = `${Math.round((m5 + mc) / 2)}%`;
    } else {
      el.textContent = `${computeMastery().pct}%`;
    }
  }

  /* ========================================================================
     0. ГЛАВНЫЙ ПОРТАЛ ВЫБОРА ПРЕДМЕТА (#portal) + EPIC TRANSITIONS
     ======================================================================== */
  function renderPortal() {
    const m5g = computeMastery();
    const mc = window.CircuitsApp.computeCircuitsMastery(state);

    app.innerHTML = `
      <div class="portal-shell">
        <canvas class="portal-bg-canvas" id="portal-bg-canvas" aria-hidden="true"></canvas>
        <div class="portal-center">
          <div class="portal-header">
            <span class="mono-kicker">COACHCHAT · УЧЕБНЫЙ ПОРТАЛ</span>
            <h1 class="portal-title">Выбери предмет</h1>
            <p class="portal-sub">Сверху — мобильные сети 2G–5G, снизу — боевая подготовка к сессии по Теории цепей с нуля за 7 дней. Жми на карточку!</p>
          </div>

          <div class="portal-stack">
            <!-- СВЕРХУ: 2G–5G -->
            <button type="button" class="portal-card portal-5g" data-launch="5g">
              <div class="portal-card-glow"></div>
              <div class="portal-card-top">
                <span class="portal-num">01 // TELECOM &amp; RF</span>
                <span class="portal-badge-5g">Прогресс: ${m5g.pct}%</span>
              </div>
              <div class="portal-card-body">
                <h2>Мобильные сети 2G–5G</h2>
                <p>Каркас UE → RAN → Core, сигналы и QAM/OFDM/MIMO, srsRAN 4G, Open5GS, IMS/VoLTE, OCUDU 5G SA, QuaDRiGa, 5G NTN и WiMAX.</p>
              </div>
              <div class="portal-card-meta">
                <span>7 занятий</span>
                <span>9 симуляторов</span>
                <span>${m5g.quizTotal} вопрос</span>
                <span>46 карточек SRS</span>
                <strong class="portal-go">Войти в курс ⟶</strong>
              </div>
            </button>

            <div class="portal-divider"><span>ИЛИ</span></div>

            <!-- СНИЗУ: ТЕОРИЯ ЦЕПЕЙ -->
            <button type="button" class="portal-card portal-circuits" data-launch="circuits">
              <div class="portal-card-glow"></div>
              <div class="portal-card-top">
                <span class="portal-num">02 // СЕССИЯ · 7 ДНЕЙ С НУЛЯ</span>
                <span class="portal-badge-c">Готовность: ${mc.pct}%</span>
              </div>
              <div class="portal-card-body">
                <h2>Теория электрических цепей</h2>
                <p>Полная подготовка к экзамену с нуля (1,5–2 ч/день): R/L/C, Кирхгоф, комплексы и МКА, мощности, МКТ/МУН/Тевенен, трансформатор, фильтры, резонанс и 50 билетов.</p>
              </div>
              <div class="portal-card-meta">
                <span>План 7 дней</span>
                <span>7 симуляторов</span>
                <span>Генератор задач РГЗ</span>
                <span>50 билетов с ответами</span>
                <strong class="portal-go">Начать подготовку ⟶</strong>
              </div>
            </button>

            <div class="portal-soon">
              <span class="mono">+</span> Новые предметы сессии будут добавляться сюда по мере загрузки материалов
            </div>
          </div>
        </div>
      </div>
    `;

    // Ambient subtle particle/grid animation behind Portal cards
    const bgCv = document.getElementById("portal-bg-canvas");
    let bgRaf = null;
    if (bgCv && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      const ctx = bgCv.getContext("2d");
      const resizeBg = () => {
        bgCv.width = bgCv.clientWidth || window.innerWidth;
        bgCv.height = bgCv.clientHeight || window.innerHeight;
      };
      resizeBg();
      const onResize = () => resizeBg();
      window.addEventListener("resize", onResize);

      let t = 0;
      const tick = () => {
        t += 0.016;
        const w = bgCv.width, h = bgCv.height;
        ctx.clearRect(0, 0, w, h);

        // Top 5G subtle wave
        ctx.strokeStyle = "rgba(255, 68, 56, 0.14)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 14) {
          const y = h * 0.24 + Math.sin(x * 0.012 + t * 2.1) * 26 + Math.cos(x * 0.005 - t) * 14;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Bottom Circuit subtle pulse trace
        ctx.strokeStyle = "rgba(0, 217, 255, 0.14)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const seg = 64;
        const baseY = h * 0.78;
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= w; x += seg) {
          const bump = Math.sin(x * 0.02 - t * 2.5) > 0.35 ? -22 : 0;
          ctx.lineTo(x, baseY + bump);
          ctx.lineTo(x + seg * 0.5, baseY + bump);
        }
        ctx.stroke();

        bgRaf = requestAnimationFrame(tick);
      };
      bgRaf = requestAnimationFrame(tick);
      routeCleanup = () => {
        if (bgRaf) cancelAnimationFrame(bgRaf);
        window.removeEventListener("resize", onResize);
      };
    }

    // Launch with EPIC Canvas transition!
    app.querySelectorAll("[data-launch]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.launch;
        const destHash = target === "5g" ? "#home" : "#circuits/home";
        if (window.PortalTransitions) {
          window.PortalTransitions.play(target, () => {
            location.hash = destHash;
          });
        } else {
          location.hash = destHash;
        }
      });
    });
  }

  function getLessonStatus(lessonId) {
    const q = state.quizScores[lessonId];
    const total = DATA.quizzes[lessonId]?.questions.length || 0;
    if (q && total > 0 && q.best >= Math.ceil(total * 0.8)) {
      return { text: `сдано · ${q.best}/${total}`, cls: "done" };
    }
    if (q && q.best > 0) {
      return { text: `тест · ${q.best}/${total}`, cls: "progress" };
    }
    if (state.readLessons[lessonId]) {
      return { text: "прочитано", cls: "progress" };
    }
    return { text: "читать →", cls: "ready" };
  }

  /* ========================================================================
     1. ГЛАВНАЯ: «ПРОДОЛЖИТЬ С МЕСТА» + 7 ЗАНЯТИЙ
     ======================================================================== */
  function renderHome() {
    const m = computeMastery();
    const lastId = DATA.lessons[state.lastLesson] ? state.lastLesson : "lesson-01";
    const lastLesson = DATA.lessons[lastId];
    const lastStatus = getLessonStatus(lastId);

    // Find first unfinished lesson quiz for "next action"
    const nextUnfinished = DATA.roadmap.find(r => {
      const q = state.quizScores[r.id];
      const total = DATA.quizzes[r.id]?.questions.length || 0;
      return !q || q.best < Math.ceil(total * 0.8);
    }) || DATA.roadmap[0];

    app.innerHTML = `
      <div class="wrap">
        <header class="masthead">
          <p class="eyebrow">${DATA.meta.eyebrow}</p>
          <h1>${DATA.meta.title}</h1>
          <p class="lede">${DATA.meta.lede}</p>
          <div class="meta">
            <span class="chip">Спринт до <strong>${DATA.meta.sprint}</strong></span>
            <span class="chip">Уровень: <strong>${DATA.meta.level}</strong></span>
            <span class="chip">Формат: <strong>${DATA.meta.format}</strong></span>
          </div>
        </header>

        <!-- Экран «Продолжить с места» (P0 из идеи.md) -->
        <section class="continue-banner">
          <div class="continue-main">
            <span class="mono-kicker">ПРОДОЛЖИТЬ С МЕСТА</span>
            <h2>Занятие ${lastLesson.num}: ${lastLesson.title}</h2>
            <p class="small" style="margin:6px 0 16px;">Статус: <strong>${lastStatus.text}</strong> · Следующий незакрытый блок: <a href="#${nextUnfinished.id}">Занятие ${nextUnfinished.num} (${nextUnfinished.title})</a></p>
            <div class="continue-btns">
              <a class="btn-sm btn-accent" href="#${lastId}">Продолжить занятие ${lastLesson.num} →</a>
              <a class="btn-sm" href="#glossary?mode=sprint">Колода на 2 минуты (${Math.min(5, m.dueCount)} карт.)</a>
              ${m.weakCount > 0
                ? `<a class="btn-sm btn-warn" href="#tests?mode=weak">Закрыть слабые места (${m.weakCount})</a>`
                : `<a class="btn-sm" href="#tests?mode=formulas">Тренажёр формул</a>`
              }
            </div>
          </div>

          <div class="mastery-card">
            <div class="mastery-head">
              <span class="mono-kicker">ПРОГРЕСС КУРСА</span>
              <strong class="mastery-big">${m.pct}%</strong>
            </div>
            <div class="meter"><div class="meter-fill" style="width:${m.pct}%"></div></div>
            <div class="mastery-stats">
              <div><span>Тесты и кейсы</span><strong>${m.quizCorrect} / ${m.quizTotal}</strong></div>
              <div><span>Самопроверка</span><strong>${m.openDone} / ${m.openTotal}</strong></div>
              <div><span>Карточки</span><strong>${m.termsKnown} / ${m.termsTotal}</strong></div>
              <div><span>Слабые места</span><strong>${m.weakCount}</strong></div>
            </div>
          </div>
        </section>

        <div class="quick-actions-grid four-cols">
          <a class="quick-tile" href="#tests">
            <span class="r-k">Проверка знаний</span>
            <span class="r-t">Тесты и формулы</span>
            <span class="r-d">${m.quizTotal} вопрос, кейсы логов, генератор задач и дневник ошибок.</span>
          </a>
          <a class="quick-tile" href="#labs">
            <span class="r-k">Песочница</span>
            <span class="r-t">9 симуляторов</span>
            <span class="r-d">QAM+шум, логи srsRAN, 5G μ, Шеннон, EPC↔5GC и орбиты NTN.</span>
          </a>
          <a class="quick-tile" href="#cheatsheet">
            <span class="r-k">1 страница · PDF</span>
            <span class="r-t">Шпаргалка и стенд</span>
            <span class="r-d">Формулы, карта знаний, чек-лист стенда, команды и лицензии.</span>
          </a>
          <a class="quick-tile" href="#glossary">
            <span class="r-k">Память · 1/3/7/14/30д</span>
            <span class="r-t">Карточки (${m.dueCount} сег.)</span>
            <span class="r-d">46 карточек с мнемониками, поиском и экспортом в Anki CSV.</span>
          </a>
        </div>

        <section class="section-block" style="margin-top:38px;">
          <div class="section-head-row">
            <h2>Все 7 занятий курса</h2>
            <span class="mono small muted">Этапы 0, F, 1–6 · все блоки открыты</span>
          </div>

          <ol class="lesson-list">
            ${DATA.roadmap.map(item => {
              const st = getLessonStatus(item.id);
              return `
                <li class="is-available">
                  <span class="num">${item.num}</span>
                  <div>
                    <a class="title-link title" href="#${item.id}">${item.title}</a>
                    <div class="sub">${item.sub} · ${item.readTime}</div>
                    <p class="lesson-summary">${item.summary}</p>
                    <div class="checkpoint-line"><strong>Чекпоинт:</strong> ${item.checkpoint}</div>
                  </div>
                  <a class="status ${st.cls}" href="#${item.id}">${st.text}</a>
                </li>
              `;
            }).join("")}
          </ol>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     2. КОНСПЕКТ ЗАНЯТИЯ (01–07) + ИНТЕРЛИВИНГ + УМНАЯ САМОПРОВЕРКА
     ======================================================================== */
  function renderLesson(lessonId) {
    const lesson = DATA.lessons[lessonId];
    if (!lesson) return renderHome();

    state.lastLesson = lessonId;
    saveState();

    const st = getLessonStatus(lessonId);
    const lessonNum = Number(lesson.num);

    // Gather interleaving warm-up questions from previous lessons (P2 from идеи.md)
    const prevPool = [];
    for (let i = 1; i < lessonNum; i++) {
      const pid = `lesson-0${i}`;
      if (DATA.quizzes[pid]) prevPool.push(...DATA.quizzes[pid].questions);
    }

    app.innerHTML = `
      <div class="lesson-layout">
        <aside class="lesson-sidebar" aria-label="Навигация по конспекту">
          <div class="sidebar-sticky">
            <a class="back-link" href="#home">← Все 7 занятий</a>

            <div class="lesson-switcher" aria-label="Переключение занятий">
              ${DATA.roadmap.map(r => `
                <a href="#${r.id}" class="ls-pill ${r.id === lessonId ? "active" : ""} ${getLessonStatus(r.id).cls}" title="${r.num}. ${r.title}">${r.num}</a>
              `).join("")}
            </div>

            <div class="sidebar-label">В КОНСПЕКТЕ ${lesson.num}</div>
            <ol class="sidebar-toc">
              ${lesson.toc.map((t, i) => `
                <li>
                  <a href="#sec-${t.id}" data-scroll-target="${t.id}">
                    <span class="toc-idx">${String(i + 1).padStart(2, "0")}</span>
                    <span>${t.title}</span>
                  </a>
                </li>
              `).join("")}
            </ol>
            <div class="sidebar-actions">
              <button type="button" class="btn-sm full-w ${state.readLessons[lessonId] ? "btn-done" : ""}" id="mark-read-btn">
                ${state.readLessons[lessonId] ? "✓ Конспект прочитан" : "Отметить прочитанным"}
              </button>
              <a class="btn-sm full-w" href="#cheatsheet">Шпаргалка и карта →</a>
            </div>
          </div>
        </aside>

        <article class="wrap lesson">
          <header class="masthead">
            <p class="eyebrow"><a href="#home">Конспекты</a><span class="sep">/</span> занятие ${lesson.num}</p>
            <h1>${lesson.title}</h1>
            <p class="lede">${lesson.lede}</p>
            <div class="meta">
              ${lesson.chips.map(c => `<span class="chip">${c.k}: <strong>${c.v}</strong></span>`).join("")}
              <span class="chip status-chip-${st.cls}">Статус: <strong>${st.text}</strong></span>
            </div>
          </header>

          ${prevPool.length >= 3 ? `
            <details class="interleaving-box" id="warmup-box">
              <summary><strong>Разогрев перед блоком (интерливинг):</strong> 3 быстрых вопроса из прошлых занятий</summary>
              <div class="interleaving-slot" id="warmup-slot"></div>
            </details>
          ` : ""}

          <div class="callout memo">
            <p class="label">Коротко</p>
            <p>${lesson.memo}</p>
          </div>

          <div class="callout why">
            <p class="label">Зачем это</p>
            <p>${lesson.why}</p>
          </div>

          <nav class="toc mobile-toc" aria-label="Содержание конспекта">
            <p class="label">В конспекте</p>
            <ol>
              ${lesson.toc.map(t => `<li><a href="#sec-${t.id}" data-scroll-target="${t.id}">${t.title}</a></li>`).join("")}
            </ol>
          </nav>

          ${lesson.bodyHtml}

          <div class="footer-nav">
            ${lesson.prevLesson
              ? `<a href="#${lesson.prevLesson.id}">${lesson.prevLesson.label}</a>`
              : `<a href="#home">← Все 7 занятий</a>`}
            ${lesson.nextLesson
              ? `<a href="#${lesson.nextLesson.id}">${lesson.nextLesson.label}</a>`
              : `<a href="#tests">Итоговый экзамен и тесты →</a>`}
          </div>
        </article>
      </div>
    `;

    // Lazy-mount interleaving warm-up on open
    const warmupBox = document.getElementById("warmup-box");
    if (warmupBox) {
      let mounted = false;
      warmupBox.addEventListener("toggle", () => {
        if (warmupBox.open && !mounted) {
          mounted = true;
          const shuffled = shuffleArray(prevPool).slice(0, 3);
          mountQuizRunner(document.getElementById("warmup-slot"), {
            quizId: null,
            questions: shuffled,
            mode: "practice",
            compact: true
          });
        }
      });
    }

    // Smooth scroll TOC
    app.querySelectorAll("[data-scroll-target]").forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(link.dataset.scrollTarget);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Mark read
    const markBtn = document.getElementById("mark-read-btn");
    if (markBtn) {
      markBtn.addEventListener("click", () => {
        state.readLessons[lessonId] = !state.readLessons[lessonId];
        saveState();
        markBtn.textContent = state.readLessons[lessonId] ? "✓ Конспект прочитан" : "Отметить прочитанным";
        markBtn.classList.toggle("btn-done", !!state.readLessons[lessonId]);
        showToast(state.readLessons[lessonId] ? "Конспект отмечен как прочитанный" : "Отметка снята");
      });
    }

    // Topic layer filter in Lesson 01
    const filterBar = app.querySelector("[data-topic-filter]");
    if (filterBar) {
      const rows = app.querySelectorAll("#topics-table tbody tr");
      filterBar.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
          filterBar.querySelectorAll("button").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          const layer = btn.dataset.layer;
          rows.forEach(tr => {
            const tags = tr.dataset.layerTags || "";
            tr.style.display = (layer === "all" || tags.includes(layer)) ? "" : "none";
          });
        });
      });
    }

    window.TelecomSims.mountAll(app);

    const quizSlot = app.querySelector("[data-lesson-quiz]");
    if (quizSlot) mountEmbeddedLessonQuiz(quizSlot, lessonId);

    // Scroll-spy + auto-mark read
    const headings = lesson.toc.map(t => document.getElementById(t.id)).filter(Boolean);
    const tocLinks = Array.from(app.querySelectorAll(".sidebar-toc a"));
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const ratio = max > 0 ? doc.scrollTop / max : 0;
      progressBar.style.width = `${(Math.min(1, Math.max(0, ratio)) * 100).toFixed(2)}%`;

      let currentId = headings[0]?.id;
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= 130) currentId = h.id;
      }
      tocLinks.forEach(a => a.classList.toggle("active", a.dataset.scrollTarget === currentId));

      if (ratio > 0.88 && !state.readLessons[lessonId]) {
        state.readLessons[lessonId] = true;
        saveState();
        if (markBtn) {
          markBtn.textContent = "✓ Конспект прочитан";
          markBtn.classList.add("btn-done");
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    routeCleanup = () => window.removeEventListener("scroll", onScroll);
  }

  /* ========================================================================
     ВСТРОЕННЫЙ МИНИ-КВИЗ В КОНСПЕКТЕ (ТЕСТ + «ОБЪЯСНИ ОБРАТНО»)
     ======================================================================== */
  function mountEmbeddedLessonQuiz(container, lessonId) {
    let tab = "mcq";
    const lesson = DATA.lessons[lessonId];
    const quiz = DATA.quizzes[lessonId];

    function render() {
      const openDoneCount = lesson.openQuestions.filter(q => state.openDone[q.id]).length;
      const best = state.quizScores[lessonId]?.best || 0;

      container.innerHTML = `
        <div class="embedded-quiz">
          <div class="tab-bar">
            <button type="button" class="tab-btn ${tab === "mcq" ? "active" : ""}" data-tab="mcq">
              Тест с автопроверкой <span class="tab-pill">${best}/${quiz.questions.length}</span>
            </button>
            <button type="button" class="tab-btn ${tab === "open" ? "active" : ""}" data-tab="open">
              Объясни обратно (открытые) <span class="tab-pill">${openDoneCount}/${lesson.openQuestions.length}</span>
            </button>
          </div>
          <div class="embedded-quiz-body" data-slot></div>
        </div>
      `;

      container.querySelectorAll("[data-tab]").forEach(btn => {
        btn.addEventListener("click", () => { tab = btn.dataset.tab; render(); });
      });

      const slot = container.querySelector("[data-slot]");
      if (tab === "mcq") {
        mountQuizRunner(slot, {
          quizId: lessonId,
          questions: quiz.questions,
          mode: "practice",
          compact: true,
          onScoreUpdate: () => {
            const pill = container.querySelector('[data-tab="mcq"] .tab-pill');
            const b = state.quizScores[lessonId]?.best || 0;
            if (pill) pill.textContent = `${b}/${quiz.questions.length}`;
          }
        });
      } else {
        renderOpenQuestions(slot, lesson.openQuestions, () => {
          const cnt = lesson.openQuestions.filter(q => state.openDone[q.id]).length;
          const pill = container.querySelector('[data-tab="open"] .tab-pill');
          if (pill) pill.textContent = `${cnt}/${lesson.openQuestions.length}`;
        });
      }
    }

    render();
  }

  function renderOpenQuestions(container, questions, onUpdate) {
    const aiLoading = {};
    const aiErrors = {};
    const AI = window.AIGrader;

    function draw() {
      const aiOn = !!(AI && AI.isAiActive());
      const aiCfg = AI ? AI.getConfig() : null;
      const aiModel = AI ? AI.getEffectiveModel() : "";

      container.innerHTML = `
        <p class="small" style="margin-bottom:12px;">Техника «Объясни обратно» (L3–L4): напиши ответ в 1–3 предложениях своими словами. Работает в обычном офлайн-режиме или с автооценкой и автозачётом через Gemini AI.</p>

        <div class="ai-mode-bar ${aiOn ? "is-ai-on" : ""}">
          <div class="ai-mode-bar-text">
            <strong>${aiOn
              ? `✦ AI-режим: Gemini (${escapeHtml(aiModel)}${aiCfg?.proxyUrl?.trim() ? " · прокси" : ""})`
              : "Обычный режим (без API-ключа)"}</strong>
            <span>${aiOn
              ? `Gemini оценивает ответ по смыслу (0–10), находит опечатки и автоматически засчитывает от ${aiCfg?.passThreshold || 7}/10.`
              : "Локальный разбор по ключевым словам + ручной зачёт. Подключи бесплатный ключ Gemini для автооценки (поддерживается прокси)."}</span>
          </div>
          <div class="ai-mode-bar-actions">
            ${aiOn ? `
              <button type="button" class="btn-xs" data-open-ai-settings>⚙ Настроить / Прокси</button>
              <button type="button" class="btn-xs" data-open-ai-off>Обычный режим</button>
            ` : `
              <button type="button" class="btn-xs btn-accent" data-open-ai-settings>✦ Подключить Gemini AI</button>
            `}
          </div>
        </div>

        <ol class="quiz open-quiz-list">
          ${questions.map(item => {
            const isDone = !!state.openDone[item.id];
            const isChecked = !!state.openChecked[item.id];
            const savedText = state.openAnswers[item.id] || "";
            const aiReview = state.openAiReviews[item.id] || null;
            const isBusy = !!aiLoading[item.id];
            const errMsg = aiErrors[item.id] || "";
            const lower = savedText.toLowerCase();
            const kws = item.keywords || [];
            const matched = kws.filter(k => lower.includes(k.toLowerCase()));
            const missed = kws.filter(k => !lower.includes(k.toLowerCase()));

            return `
              <li class="${isDone ? "is-mastered" : ""}">
                <strong>${formatInlineCode(item.q)}</strong>
                <textarea class="open-input" rows="2" placeholder="Напиши ответ своими словами (сохраняется локально)…" data-open-input="${item.id}">${escapeHtml(savedText)}</textarea>
                <div class="open-btn-bar">
                  ${aiOn ? `
                    <button type="button" class="btn-sm btn-accent" data-open-ai-check="${item.id}" ${isBusy ? "disabled" : ""}>
                      ${isBusy ? "✦ Gemini проверяет…" : (aiReview ? "✦ Обновить AI-оценку" : "✦ Проверить с Gemini")}
                    </button>
                    <button type="button" class="btn-sm" data-open-check="${item.id}" ${isBusy ? "disabled" : ""}>
                      Локально
                    </button>
                  ` : `
                    <button type="button" class="btn-sm btn-accent" data-open-check="${item.id}">
                      ${isChecked ? "Обновить разбор" : "Проверить и разобрать"}
                    </button>
                  `}
                  <details class="hint-inline">
                    <summary>Подсказка</summary>
                    <p class="answer">${formatInlineCode(item.hint)}</p>
                  </details>
                </div>

                ${errMsg ? `
                  <div class="ai-error-box">
                    <span class="mono-kicker">ОШИБКА GEMINI API</span>
                    <p>${escapeHtml(errMsg)}</p>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                      <button type="button" class="btn-xs btn-accent" data-open-ai-settings>⚙ Настроить ключ / прокси</button>
                      <button type="button" class="btn-xs" data-open-check="${item.id}">Разобрать локально (без AI)</button>
                    </div>
                  </div>
                ` : ""}

                ${(isChecked || aiReview) ? `
                  <div class="open-review-card">
                    ${aiReview && AI ? AI.renderAiReviewHtml(aiReview) : ""}

                    <div class="open-review-row">
                      <span class="mono-kicker">ТВОЙ ОТВЕТ</span>
                      <p>${savedText.trim() ? escapeHtml(savedText) : "<em class='muted'>Пусто — попробуй сформулировать хотя бы тезис!</em>"}</p>
                    </div>
                    ${kws.length ? `
                      <div class="open-review-row">
                        <span class="mono-kicker">АНАЛИЗ КЛЮЧЕВЫХ СМЫСЛОВ (${matched.length}/${kws.length})</span>
                        <div class="kw-row">
                          ${matched.map(k => `<span class="badge badge-ok">✓ ${escapeHtml(k)}</span>`).join("")}
                          ${missed.map(k => `<span class="badge badge-warn">пропущено: ${escapeHtml(k)}</span>`).join("")}
                        </div>
                      </div>
                    ` : ""}
                    <div class="open-review-row">
                      <span class="mono-kicker">ЭТАЛОННЫЙ ОТВЕТ</span>
                      <p>${formatInlineCode(item.answer)}</p>
                    </div>
                    <div class="open-grade-row">
                      <button type="button" class="btn-sm ${isDone ? "btn-done" : ""}" data-open-toggle="${item.id}">
                        ${isDone ? "✓ Зачтено" : "Зачесть вручную ✓"}
                      </button>
                      ${item.topic ? `<a class="btn-sm" href="#glossary?topic=${encodeURIComponent(item.topic)}">Повторение: карточки по теме →</a>` : ""}
                    </div>
                  </div>
                ` : ""}
              </li>
            `;
          }).join("")}
        </ol>
      `;

      container.querySelectorAll("[data-open-ai-settings]").forEach(b => {
        b.addEventListener("click", () => AI?.openSettingsModal(showToast));
      });
      container.querySelector("[data-open-ai-off]")?.addEventListener("click", () => {
        AI?.saveConfig({ mode: "local" });
        showToast("Переключено на обычный режим (без API)");
      });

      container.querySelectorAll("[data-open-input]").forEach(ta => {
        ta.addEventListener("input", () => {
          state.openAnswers[ta.dataset.openInput] = ta.value;
          saveState();
        });
      });

      container.querySelectorAll("[data-open-check]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.openCheck;
          delete aiErrors[id];
          state.openChecked[id] = true;
          saveState();
          draw();
        });
      });

      container.querySelectorAll("[data-open-ai-check]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.openAiCheck;
          const item = questions.find(q => q.id === id);
          if (!item || !AI) return;
          aiLoading[id] = true;
          delete aiErrors[id];
          draw();

          try {
            const review = await AI.gradeAnswer({
              subject: "Мобильные сети 2G–5G (телекоммуникации)",
              question: item.q,
              referenceAnswer: item.answer,
              keywords: item.keywords || [],
              studentAnswer: state.openAnswers[id] || ""
            });
            state.openAiReviews[id] = review;
            state.openChecked[id] = true;
            state.openDone[id] = !!review.passed;
            saveState();
            if (onUpdate) onUpdate();
            showToast(review.passed
              ? `✦ Gemini: ${review.score}/10 — Автозачтено!`
              : `Gemini: ${review.score}/10 — Доработай ответ и проверь снова`);
          } catch (err) {
            aiErrors[id] = err?.message || "Ошибка при обращении к Gemini API.";
          } finally {
            delete aiLoading[id];
            draw();
          }
        });
      });

      container.querySelectorAll("[data-open-toggle]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.openToggle;
          state.openDone[id] = !state.openDone[id];
          saveState();
          if (onUpdate) onUpdate();
          draw();
        });
      });
    }

    if (AI) {
      const unsub = AI.onChange(() => {
        if (!document.body.contains(container)) { unsub(); return; }
        draw();
      });
    }
    draw();
  }

  /* ========================================================================
     УНИВЕРСАЛЬНЫЙ ДВИЖОК ТЕСТОВ + ДНЕВНИК СЛАБЫХ МЕСТ
     (С честным Fisher-Yates рандомом вопросов, вариантов и анти-повтором)
     ======================================================================== */
  function mountQuizRunner(container, opts) {
    const { quizId, questions, mode = "practice", compact = false, isWeakDrill = false, storeScope = "5g", onScoreUpdate, onBack } = opts;
    const scoreBucket = storeScope === "circuits" ? state.circuits.quizScores : state.quizScores;
    const weakBucket = storeScope === "circuits" ? state.circuits.weakSpots : state.weakSpots;

    const lastCorrectSlot = {};
    let lastFirstQid = null;

    function shuffleQuestionOptions(q, prevRunSlot, prevInRunSlot, streakLen, slotUsage) {
      if (!Array.isArray(q.options) || q.options.length < 2) return { ...q };

      const indexed = q.options.map((text, origIdx) => ({ text, isRight: origIdx === q.correct }));
      let bestPerm = null;
      let bestPenalty = Infinity;

      for (let attempt = 0; attempt < 10; attempt++) {
        const perm = shuffleArray(indexed);
        const newCorrect = perm.findIndex(x => x.isRight);
        let penalty = 0;

        // Avoid keeping the exact same letter as the previous run on "Пройти заново"
        if (prevRunSlot !== undefined && newCorrect === prevRunSlot) penalty += 100;
        // Strongly block 3-in-a-row identical letters; lightly discourage 2-in-a-row so repeats stay rare & natural
        if (newCorrect === prevInRunSlot) {
          penalty += streakLen >= 2 ? 80 : (randFloat() < 0.72 ? 25 : 0);
        }
        // Gently balance A/B/C/D spread across the quiz
        penalty += (slotUsage[newCorrect] || 0) * 4;
        // Tie-breaker jitter for organic randomness
        penalty += randFloat() * 3;

        if (penalty < bestPenalty) {
          bestPenalty = penalty;
          bestPerm = perm;
        }
      }

      const finalCorrect = bestPerm.findIndex(x => x.isRight);
      return {
        ...q,
        options: bestPerm.map(x => x.text),
        correct: finalCorrect
      };
    }

    function prepareRun(sourceList) {
      let ordered = shuffleArray(sourceList);
      if (ordered.length > 1 && lastFirstQid !== null) {
        for (let tries = 0; tries < 5 && ordered[0].id === lastFirstQid; tries++) {
          ordered = shuffleArray(sourceList);
        }
      }
      if (ordered.length) lastFirstQid = ordered[0].id;

      let prevInRunSlot = -1;
      let streakLen = 0;
      const slotUsage = {};

      return ordered.map(q => {
        const prepared = shuffleQuestionOptions(q, lastCorrectSlot[q.id], prevInRunSlot, streakLen, slotUsage);
        if (Array.isArray(prepared.options) && prepared.options.length > 1) {
          const c = prepared.correct;
          lastCorrectSlot[q.id] = c;
          if (c === prevInRunSlot) streakLen++;
          else { prevInRunSlot = c; streakLen = 1; }
          slotUsage[c] = (slotUsage[c] || 0) + 1;
        }
        return prepared;
      });
    }

    let activeList = prepareRun(questions);
    let idx = 0;
    let answers = {};
    let finished = false;
    let currentMode = mode;

    function checkAnswer(q, rawVal) {
      if (q.type === "numeric") {
        const num = parseFloat(String(rawVal).replace(",", ".").trim());
        if (Number.isNaN(num)) return false;
        return Math.abs(num - q.answer) <= (q.tolerance ?? 0.05);
      }
      return Number(rawVal) === q.correct;
    }

    function recordOutcome(q, isCorrect) {
      if (!isCorrect) {
        const prev = weakBucket[q.id]?.count || 0;
        weakBucket[q.id] = { count: prev + 1, lastWrongAt: Date.now() };
      } else if (weakBucket[q.id]) {
        delete weakBucket[q.id];
      }
      saveState();
    }

    function saveBestScore() {
      if (!quizId || activeList.length !== questions.length) return;
      const correctCount = activeList.filter(q => answers[q.id]?.isCorrect).length;
      const prev = scoreBucket[quizId]?.best || 0;
      if (correctCount >= prev) {
        scoreBucket[quizId] = { best: correctCount, total: activeList.length };
        saveState();
        if (onScoreUpdate) onScoreUpdate();
      }
    }

    function render() {
      if (finished) {
        const total = activeList.length;
        const correctCount = activeList.filter(q => answers[q.id]?.isCorrect).length;
        const pct = Math.round((correctCount / total) * 100);
        const wrongOnes = activeList.filter(q => !answers[q.id]?.isCorrect);

        // In exam mode, sync outcomes into weakSpots on finish
        if (currentMode === "exam") {
          activeList.forEach(q => {
            if (answers[q.id] !== undefined) recordOutcome(q, answers[q.id].isCorrect);
          });
        }
        saveBestScore();

        let verdict = "Ошибки записаны в «Дневник слабых мест» — разбери их ниже.";
        if (pct === 100) verdict = isWeakDrill ? "Все слабые места закрыты! Отличная работа." : "100% — тема освоена уверенно.";
        else if (pct >= 80) verdict = "Тест сдан! Осталось отполировать пару нюансов.";

        container.innerHTML = `
          <div class="quiz-result">
            <div class="result-top">
              <div>
                <span class="mono-kicker">РЕЗУЛЬТАТ ТЕСТА</span>
                <h3>${correctCount} из ${total} (${pct}%)</h3>
                <p class="muted" style="margin:0;">${verdict}</p>
              </div>
              <div class="result-ring ${pct >= 80 ? "pass" : "retry"}">${pct}%</div>
            </div>

            <div class="result-actions">
              ${wrongOnes.length ? `<button type="button" class="btn-sm btn-accent" data-act="retry-wrong">Разобрать ошибки (${wrongOnes.length})</button>` : ""}
              <button type="button" class="btn-sm" data-act="restart">Пройти заново</button>
              ${onBack ? `<button type="button" class="btn-sm" data-act="back">← К списку тестов</button>` : ""}
            </div>

            <div class="review-list">
              <h4>Разбор вопросов</h4>
              ${activeList.map((q, i) => {
                const a = answers[q.id];
                const ok = a?.isCorrect;
                const userStr = q.type === "numeric"
                  ? `${a?.value ?? "—"} ${q.unit || ""}`
                  : (a !== undefined ? q.options[a.value] : "Нет ответа");
                const rightStr = q.type === "numeric"
                  ? `${q.answer} ${q.unit || ""}`
                  : q.options[q.correct];

                return `
                  <div class="review-item ${ok ? "ok" : "err"}">
                    <div class="review-head">
                      <span class="review-badge">${ok ? "✓ Верно" : "✕ Ошибка"}</span>
                      <span class="mono small muted">Вопрос ${i + 1}</span>
                    </div>
                    <p class="review-q"><strong>${formatInlineCode(q.q)}</strong></p>
                    ${!ok ? `<p class="small">Твой ответ: <span class="err-text">${escapeHtml(userStr)}</span></p>` : ""}
                    <p class="small">Правильно: <span class="ok-text">${escapeHtml(rightStr)}</span></p>
                    <p class="review-exp">${formatInlineCode(q.explanation)}</p>
                    ${!ok && q.topic ? `
                      <div style="margin-top:8px; display:flex; gap:8px; flex-wrap:wrap;">
                        <a class="btn-xs" href="#glossary?topic=${encodeURIComponent(q.topic)}">Повторение: карточки по теме →</a>
                        ${q.lesson ? `<a class="btn-xs" href="#${q.lesson}">Открыть конспект →</a>` : ""}
                      </div>
                    ` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;

        container.querySelector('[data-act="restart"]')?.addEventListener("click", () => {
          activeList = prepareRun(questions);
          idx = 0; answers = {}; finished = false;
          render();
        });
        container.querySelector('[data-act="retry-wrong"]')?.addEventListener("click", () => {
          activeList = prepareRun(wrongOnes);
          idx = 0; answers = {}; finished = false;
          render();
        });
        container.querySelector('[data-act="back"]')?.addEventListener("click", () => onBack && onBack());
        return;
      }

      const q = activeList[idx];
      const ans = answers[q.id];
      const answered = ans !== undefined;
      const showFeedbackNow = currentMode === "practice" && answered;
      const pct = Math.round(((idx + (answered ? 1 : 0)) / activeList.length) * 100);

      container.innerHTML = `
        <div class="quiz-stage ${compact ? "is-compact" : ""}">
          <div class="quiz-stage-top">
            <div class="mono small">Вопрос <strong>${idx + 1}</strong> из ${activeList.length}</div>
            <div class="quiz-top-right">
              <div class="seg-group" role="group" aria-label="Режим проверки">
                <button type="button" class="seg-btn ${currentMode === "practice" ? "active" : ""}" data-mode="practice">Ответ сразу</button>
                <button type="button" class="seg-btn ${currentMode === "exam" ? "active" : ""}" data-mode="exam">Экзамен</button>
              </div>
              ${onBack ? `<button type="button" class="btn-sm" data-act="back">Выйти</button>` : ""}
            </div>
          </div>

          <div class="meter thin"><div class="meter-fill" style="width:${pct}%"></div></div>
          <div class="quiz-question-text">${formatInlineCode(q.q)}</div>

          ${q.type === "numeric" ? `
            <form class="numeric-form" data-num-form>
              <div class="numeric-input-row">
                <input type="text" inputmode="decimal" class="num-input" data-num-input
                  placeholder="${escapeHtml(q.placeholder || "Введи число…")}"
                  value="${answered ? escapeHtml(ans.value) : ""}"
                  ${showFeedbackNow ? "disabled" : ""}>
                ${q.unit ? `<span class="num-unit">${escapeHtml(q.unit)}</span>` : ""}
                <button type="submit" class="btn-sm btn-accent" ${showFeedbackNow ? "disabled" : ""}>Проверить</button>
              </div>
            </form>
          ` : `
            <div class="options-list">
              ${q.options.map((opt, oi) => {
                let cls = "option-btn";
                if (showFeedbackNow) {
                  if (oi === q.correct) cls += " is-correct";
                  else if (oi === ans.value && !ans.isCorrect) cls += " is-wrong";
                } else if (answered && oi === ans.value) {
                  cls += " is-selected";
                }
                return `
                  <button type="button" class="${cls}" data-opt="${oi}" ${showFeedbackNow ? "disabled" : ""}>
                    <span class="opt-key">${String.fromCharCode(65 + oi)}</span>
                    <span class="opt-text">${formatInlineCode(opt)}</span>
                  </button>
                `;
              }).join("")}
            </div>
          `}

          ${showFeedbackNow ? `
            <div class="feedback-banner ${ans.isCorrect ? "ok" : "err"}">
              <strong>${ans.isCorrect ? "✓ Верно!" : "✕ Не совсем (добавлено в дневник слабых мест)."}</strong>
              <p>${formatInlineCode(q.explanation)}</p>
              ${!ans.isCorrect && q.topic ? `<div style="margin-top:8px;"><a class="btn-xs" href="#glossary?topic=${encodeURIComponent(q.topic)}">Повторение: карточки по теме →</a></div>` : ""}
            </div>
          ` : ""}

          <div class="quiz-nav-row">
            <button type="button" class="btn-sm" data-act="prev" ${idx === 0 ? "disabled" : ""}>← Назад</button>
            <div class="quiz-dots-mini">
              ${activeList.map((item, di) => {
                const a = answers[item.id];
                let dcls = "qdot";
                if (di === idx) dcls += " current";
                if (a !== undefined) dcls += currentMode === "practice" ? (a.isCorrect ? " ok" : " err") : " answered";
                return `<button type="button" class="${dcls}" data-jump="${di}" title="Вопрос ${di + 1}"></button>`;
              }).join("")}
            </div>
            ${idx === activeList.length - 1
              ? `<button type="button" class="btn-sm btn-accent" data-act="finish" ${Object.keys(answers).length === 0 ? "disabled" : ""}>Завершить →</button>`
              : `<button type="button" class="btn-sm btn-accent" data-act="next">Дальше →</button>`
            }
          </div>
        </div>
      `;

      container.querySelectorAll("[data-mode]").forEach(btn => {
        btn.addEventListener("click", () => { currentMode = btn.dataset.mode; render(); });
      });

      container.querySelectorAll("[data-opt]").forEach(btn => {
        btn.addEventListener("click", () => {
          const val = Number(btn.dataset.opt);
          const ok = checkAnswer(q, val);
          answers[q.id] = { value: val, isCorrect: ok };
          if (currentMode === "practice") recordOutcome(q, ok);
          if (currentMode === "exam" && idx < activeList.length - 1) idx++;
          render();
        });
      });

      const form = container.querySelector("[data-num-form]");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const val = form.querySelector("[data-num-input]").value.trim();
          if (!val) return;
          const ok = checkAnswer(q, val);
          answers[q.id] = { value: val, isCorrect: ok };
          if (currentMode === "practice") recordOutcome(q, ok);
          if (currentMode === "exam" && idx < activeList.length - 1) idx++;
          render();
        });
      }

      container.querySelector('[data-act="prev"]')?.addEventListener("click", () => { idx = Math.max(0, idx - 1); render(); });
      container.querySelector('[data-act="next"]')?.addEventListener("click", () => { idx = Math.min(activeList.length - 1, idx + 1); render(); });
      container.querySelector('[data-act="finish"]')?.addEventListener("click", () => { finished = true; render(); });
      container.querySelector('[data-act="back"]')?.addEventListener("click", () => onBack && onBack());
      container.querySelectorAll("[data-jump]").forEach(btn => {
        btn.addEventListener("click", () => { idx = Number(btn.dataset.jump); render(); });
      });
    }

    render();
  }

  /* ========================================================================
     ЧИСЛОВОЙ ТРЕНАЖЁР ФОРМУЛ (P0 #3 из идеи.md)
     Генератор бесконечных задач на T=1/f, λ=c/f, QAM R_b и Шеннона C.
     ======================================================================== */
  function mountFormulaTrainer(container) {
    let type = "mix"; // mix | period | lambda | qam | shannon
    let task = null;
    let userVal = "";
    let checked = null;

    function generateTask() {
      const kinds = type === "mix" ? ["period", "lambda", "qam", "shannon"] : [type];
      const pick = kinds[Math.floor(Math.random() * kinds.length)];

      if (pick === "period") {
        const freqs = [20, 50, 100, 200, 250, 500, 1000];
        const f = freqs[Math.floor(Math.random() * freqs.length)];
        const ans = 1000 / f; // ns
        return {
          kind: "Период T = 1 / f",
          prompt: `Частота несущей равна <strong>${f} МГц</strong>. Найди период колебания <strong>T</strong> в наносекундах (нс).`,
          unit: "нс",
          answer: ans,
          tol: Math.max(0.05, ans * 0.03),
          steps: `T = 1 / (${f} · 10⁶ Гц) = ${(1 / (f * 1e6)).toExponential(2)} с = <strong>${ans} нс</strong>.`
        };
      }
      if (pick === "lambda") {
        const freqs = [0.7, 0.9, 1.8, 2.1, 2.6, 3.5, 5.0, 28.0];
        const fGhz = freqs[Math.floor(Math.random() * freqs.length)];
        const ans = Number(((3e8 / (fGhz * 1e9)) * 100).toFixed(1)); // cm
        return {
          kind: "Длина волны λ = c / f",
          prompt: `Станция вещает на частоте <strong>${String(fGhz).replace(".", ",")} ГГц</strong>. Чему примерно равна длина волны <strong>λ</strong> в сантиметрах (см)? (c = 3·10⁸ м/с)`,
          unit: "см",
          answer: ans,
          tol: Math.max(0.2, ans * 0.03),
          steps: `λ = 3·10⁸ / (${fGhz}·10⁹) ≈ ${(ans / 100).toFixed(3)} м ≈ <strong>${ans} см</strong>.`
        };
      }
      if (pick === "qam") {
        const mods = [{ name: "QPSK", M: 4, b: 2 }, { name: "16-QAM", M: 16, b: 4 }, { name: "64-QAM", M: 64, b: 6 }, { name: "256-QAM", M: 256, b: 8 }];
        const rsList = [5, 10, 15, 20, 25, 30];
        const m = mods[Math.floor(Math.random() * mods.length)];
        const rs = rsList[Math.floor(Math.random() * rsList.length)];
        const ans = rs * m.b;
        return {
          kind: "Скорость QAM: R_b = R_s · log₂(M)",
          prompt: `Символьная скорость <strong>R_s = ${rs} млн симв/с</strong>, модуляция <strong>${m.name}</strong>. Чему равна «сырая» битовая скорость <strong>R_b</strong> в Мбит/с?`,
          unit: "Мбит/с",
          answer: ans,
          tol: 0.1,
          steps: `log₂(${m.M}) = ${m.b} бит/симв. R_b = ${rs} × ${m.b} = <strong>${ans} Мбит/с</strong>.`
        };
      }
      // shannon
      const bws = [10, 20, 40, 50, 100];
      const sinrs = [
        { lin: 1, db: 0, log: 1 },
        { lin: 3, db: 4.8, log: 2 },
        { lin: 7, db: 8.5, log: 3 },
        { lin: 15, db: 11.8, log: 4 },
        { lin: 31, db: 14.9, log: 5 },
        { lin: 63, db: 18.0, log: 6 }
      ];
      const bw = bws[Math.floor(Math.random() * bws.length)];
      const s = sinrs[Math.floor(Math.random() * sinrs.length)];
      const ans = bw * s.log;
      return {
        kind: "Предел Шеннона: C = B · log₂(1 + SINR)",
        prompt: `Полоса канала <strong>B = ${bw} МГц</strong>, линейное отношение <strong>SINR = ${s.lin}</strong> (≈ ${s.db} дБ). Чему равен теоретический предел ёмкости <strong>C</strong> в Мбит/с?`,
        unit: "Мбит/с",
        answer: ans,
        tol: 0.2,
        steps: `1 + SINR = ${1 + s.lin} = 2^${s.log} → log₂(${1 + s.lin}) = ${s.log}. C = ${bw} × ${s.log} = <strong>${ans} Мбит/с</strong>.`
      };
    }

    function nextTask() {
      const prevPrompt = task?.prompt;
      let candidate = generateTask();
      for (let i = 0; i < 6 && prevPrompt && candidate.prompt === prevPrompt; i++) {
        candidate = generateTask();
      }
      task = candidate;
      userVal = "";
      checked = null;
      render();
    }

    function render() {
      if (!task) task = generateTask();
      container.innerHTML = `
        <div class="formula-box">
          <div class="sim-header">
            <div>
              <span class="sim-kicker">ЧИСЛОВОЙ ТРЕНАЖЁР ФОРМУЛ · РЕШЕНО: ${state.formulaSolved}</span>
              <h4 class="sim-title">${task.kind}</h4>
            </div>
            <div class="seg-group">
              <button type="button" class="seg-btn ${type === "mix" ? "active" : ""}" data-ft="mix">Микс</button>
              <button type="button" class="seg-btn ${type === "period" ? "active" : ""}" data-ft="period">T = 1/f</button>
              <button type="button" class="seg-btn ${type === "lambda" ? "active" : ""}" data-ft="lambda">λ = c/f</button>
              <button type="button" class="seg-btn ${type === "qam" ? "active" : ""}" data-ft="qam">QAM</button>
              <button type="button" class="seg-btn ${type === "shannon" ? "active" : ""}" data-ft="shannon">Шеннон</button>
            </div>
          </div>

          <p class="quiz-question-text" style="font-size:17.5px; margin-bottom:14px;">${task.prompt}</p>

          <form class="numeric-form" data-f-form>
            <div class="numeric-input-row">
              <input type="text" inputmode="decimal" class="num-input" data-f-in placeholder="Введи ответ…" value="${escapeHtml(userVal)}">
              <span class="num-unit">${task.unit}</span>
              <button type="submit" class="btn-sm btn-accent">Проверить</button>
              <button type="button" class="btn-sm" data-f-next>Новая задача →</button>
            </div>
          </form>

          ${checked !== null ? `
            <div class="feedback-banner ${checked ? "ok" : "err"}">
              <strong>${checked ? "✓ Точно в цель!" : "✕ Не сошлось — смотри решение:"}</strong>
              <p>${task.steps}</p>
            </div>
          ` : ""}
        </div>
      `;

      container.querySelectorAll("[data-ft]").forEach(b => b.addEventListener("click", () => {
        type = b.dataset.ft;
        nextTask();
      }));

      container.querySelector("[data-f-next]").addEventListener("click", nextTask);

      container.querySelector("[data-f-form]").addEventListener("submit", (e) => {
        e.preventDefault();
        userVal = container.querySelector("[data-f-in]").value.trim();
        const num = parseFloat(userVal.replace(",", "."));
        if (Number.isNaN(num)) return;
        const wasNull = checked === null;
        checked = Math.abs(num - task.answer) <= task.tol;
        if (checked && wasNull) {
          state.formulaSolved = (state.formulaSolved || 0) + 1;
          saveState();
        }
        render();
      });
    }

    render();
  }

  /* ========================================================================
     3. РАЗДЕЛ «ТЕСТЫ, ФОРМУЛЫ И СЛАБЫЕ МЕСТА»
     ======================================================================== */
  function renderTests(params) {
    function renderCatalog() {
      const weakIds = Object.keys(state.weakSpots).filter(id => findQuestionById(id));
      const quizKeys = ["lesson-01", "lesson-02", "lesson-03", "lesson-04", "lesson-05", "lesson-06", "lesson-07", "cases"];

      const scoreBadge = (id, total) => {
        const s = state.quizScores[id];
        if (!s) return `<span class="badge">Не пройден</span>`;
        const ok = s.best >= Math.ceil(total * 0.8);
        return `<span class="badge ${ok ? "badge-ok" : "badge-warn"}">Лучший: ${s.best}/${total}</span>`;
      };

      app.innerHTML = `
        <div class="wrap">
          <header class="masthead">
            <p class="eyebrow">CoachCHAT <span class="sep">/</span> проверка знаний</p>
            <h1>Тесты, формулы и слабые места</h1>
            <p class="lede">Тесты по всем 7 занятиям, кейсы диагностики логов RAN, числовой тренажёр формул, дневник ошибок и адаптивный повтор.</p>
          </header>

          <!-- Дневник слабых мест (P0 #5 + Адаптивный квиз P2) -->
          <section class="weak-panel ${weakIds.length ? "has-weak" : ""}">
            <div>
              <span class="mono-kicker">ДНЕВНИК СЛАБЫХ МЕСТ</span>
              <h3>${weakIds.length ? `Вопросов к отработке: ${weakIds.length}` : "Ошибок нет — чистый лист!"}</h3>
              <p class="small" style="margin:4px 0 0;">
                ${weakIds.length
                  ? "Сюда автоматически попадает каждая ошибка из любого теста. Ответь верно в адаптивном режиме — и вопрос закроется."
                  : "Как только ошибёшься в любом тесте, вопрос появится здесь для точечной отработки."}
              </p>
            </div>
            <div class="weak-actions">
              ${weakIds.length ? `<button type="button" class="btn-sm btn-accent" data-start="weak">Отработать слабые места (${weakIds.length}) →</button>` : ""}
              <button type="button" class="btn-sm btn-accent" data-start="exam">Итоговый экзамен (20 вопр.) →</button>
            </div>
          </section>

          <section class="section-block" id="formula-drill-section" style="margin:28px 0 36px;">
            <div id="formula-trainer-slot"></div>
          </section>

          <h2 style="margin-top:16px;">Тесты по занятиям и кейсам</h2>
          <div class="test-cards-grid">
            ${quizKeys.map(id => {
              const qz = DATA.quizzes[id];
              return `
                <div class="test-card ${id === "cases" ? "exam-card" : ""}">
                  <div class="test-card-top">
                    <span class="mono-kicker">${id === "cases" ? "ПРАКТИКА · ЛОГИ" : `ЗАНЯТИЕ ${id.slice(-2)}`}</span>
                    ${scoreBadge(id, qz.questions.length)}
                  </div>
                  <h3>${qz.shortTitle}</h3>
                  <p class="small">${qz.desc}</p>
                  <div class="test-card-foot">
                    <span class="mono small muted">${qz.questions.length} вопросов</span>
                    <button type="button" class="btn-sm btn-accent" data-start="${id}">Начать →</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <section class="section-block" style="margin-top:44px;">
            <h2>Мини-игры: сопоставь слои, поколения и узлы ядра</h2>
            <div class="matching-grid" id="matching-slot"></div>
          </section>
        </div>
      `;

      mountFormulaTrainer(document.getElementById("formula-trainer-slot"));

      app.querySelectorAll("[data-start]").forEach(btn => {
        btn.addEventListener("click", () => startTest(btn.dataset.start));
      });

      const mSlot = document.getElementById("matching-slot");
      DATA.matchingGames.forEach(game => {
        const box = document.createElement("div");
        box.className = "matching-box";
        mSlot.appendChild(box);
        mountMatchingGame(box, game);
      });

      if (params.get("mode") === "formulas") {
        document.getElementById("formula-drill-section")?.scrollIntoView({ behavior: "smooth" });
      }
    }

    function startTest(id) {
      let quizObj;
      let mode = "practice";
      let isWeakDrill = false;

      if (id === "weak") {
        const qs = Object.keys(state.weakSpots).map(findQuestionById).filter(Boolean);
        if (!qs.length) { showToast("Слабых мест нет!"); return renderCatalog(); }
        quizObj = { id: null, title: `Адаптивный повтор слабых мест (${qs.length})`, questions: qs };
        isWeakDrill = true;
      } else if (id === "exam") {
        const pool = shuffleArray(allQuizQuestions());
        quizObj = { id: "exam", title: "Итоговый экзамен по курсу (20 вопросов)", questions: pool.slice(0, 20) };
        mode = "exam";
      } else {
        quizObj = DATA.quizzes[id];
      }

      app.innerHTML = `
        <div class="wrap">
          <header class="masthead" style="margin-bottom:22px;">
            <p class="eyebrow"><a href="#tests" data-back-cat>Тесты</a> <span class="sep">/</span> прохождение</p>
            <h1 style="font-size:clamp(26px, 4.2vw, 42px); max-width:none;">${quizObj.title}</h1>
          </header>
          <div id="active-quiz-slot"></div>
        </div>
      `;
      app.querySelector("[data-back-cat]").addEventListener("click", (e) => {
        e.preventDefault();
        renderCatalog();
      });

      mountQuizRunner(document.getElementById("active-quiz-slot"), {
        quizId: quizObj.id,
        questions: quizObj.questions,
        mode,
        isWeakDrill,
        onBack: () => renderCatalog()
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (params.get("mode") === "weak") startTest("weak");
    else renderCatalog();
  }

  function mountMatchingGame(container, game) {
    let remaining = shuffleArray(game.items);
    let selectedIdx = 0;
    let placed = {};
    let mistakes = 0;
    let feedback = "";
    game.categories.forEach(c => { placed[c] = []; });

    function render() {
      const done = remaining.length === 0;
      if (done && !state.matchingDone[game.id]) {
        state.matchingDone[game.id] = true;
        saveState();
      }
      if (selectedIdx >= remaining.length) selectedIdx = 0;

      container.innerHTML = `
        <div class="match-head">
          <div>
            <h4>${game.title}</h4>
            <p class="small" style="margin:2px 0 0;">${game.desc}</p>
          </div>
          <div class="match-meta">
            ${done ? `<span class="badge badge-ok">✓ Собрано!</span>` : `<span class="mono small muted">Осталось: ${remaining.length}</span>`}
            <button type="button" class="btn-sm" data-reset>↻ Заново</button>
          </div>
        </div>

        ${!done ? `
          <div class="match-pool">
            ${remaining.map((it, i) => `<button type="button" class="match-item ${i === selectedIdx ? "selected" : ""}" data-pick="${i}">${it.label}</button>`).join("")}
          </div>
        ` : `
          <div class="feedback-banner ok" style="margin:14px 0;">
            <strong>Отлично! Все элементы на своих местах.</strong>
            <p>Ошибок при сборке: ${mistakes}.</p>
          </div>
        `}

        ${feedback ? `<div class="match-feedback">${feedback}</div>` : ""}

        <div class="match-buckets" style="grid-template-columns: repeat(${game.categories.length}, minmax(0, 1fr));">
          ${game.categories.map(cat => `
            <button type="button" class="match-bucket" data-drop="${cat}" ${done ? "disabled" : ""}>
              <span class="bucket-title">${cat}</span>
              <div class="bucket-items">
                ${placed[cat].length
                  ? placed[cat].map(p => `<span class="placed-chip" title="${escapeHtml(p.hint)}">${p.label}</span>`).join("")
                  : `<span class="bucket-empty">Кликни сюда</span>`}
              </div>
            </button>
          `).join("")}
        </div>
      `;

      container.querySelectorAll("[data-pick]").forEach(btn => {
        btn.addEventListener("click", () => { selectedIdx = Number(btn.dataset.pick); feedback = ""; render(); });
      });
      container.querySelectorAll("[data-drop]").forEach(btn => {
        btn.addEventListener("click", () => {
          const cat = btn.dataset.drop;
          const item = remaining[selectedIdx];
          if (!item) return;
          if (item.target === cat) {
            placed[cat].push(item);
            remaining.splice(selectedIdx, 1);
            feedback = `<span class="ok-text">✓ ${item.label} → ${cat}:</span> ${item.hint}`;
          } else {
            mistakes++;
            feedback = `<span class="err-text">✕ ${item.label} не в «${cat}».</span> Подсказка: ${item.hint}`;
          }
          render();
        });
      });
      container.querySelector("[data-reset]").addEventListener("click", () => {
        remaining = shuffleArray(game.items);
        selectedIdx = 0;
        game.categories.forEach(c => { placed[c] = []; });
        mistakes = 0; feedback = "";
        render();
      });
    }
    render();
  }

  /* ========================================================================
     4. ЛАБОРАТОРИЯ (ВСЕ 9 СИМУЛЯТОРОВ)
     ======================================================================== */
  function renderLabs() {
    app.innerHTML = `
      <div class="wrap">
        <header class="masthead">
          <p class="eyebrow">CoachCHAT <span class="sep">/</span> интерактивная песочница</p>
          <h1>Радио- и сетевая лаборатория</h1>
          <p class="lede">Все 9 интерактивных симуляторов курса на одной странице — крути ползунки, ломай канал шумом и проверяй интуицию на практике.</p>
        </header>
        <div class="labs-stack">
          <div class="sim-box" data-sim="qam-lab"></div>
          <div class="sim-box" data-sim="ran-log-lab"></div>
          <div class="sim-box" data-sim="wave-lab"></div>
          <div class="sim-box" data-sim="numerology-lab"></div>
          <div class="sim-box" data-sim="shannon-lab"></div>
          <div class="sim-box" data-sim="epc-5gc-lab"></div>
          <div class="sim-box" data-sim="ntn-orbit-lab"></div>
          <div class="sim-box" data-sim="network-arch"></div>
          <div class="sim-box" data-sim="packet-flow"></div>
        </div>
      </div>
    `;
    window.TelecomSims.mountAll(app);
  }

  /* ========================================================================
     5. ШПАРГАЛКА-ОДНОСТРАНИЧНИК + КАРТА ЗНАНИЙ + СТЕНД + ЛИЦЕНЗИИ (P0/P1/P2)
     ======================================================================== */
  function renderCheatsheet() {
    let selectedNode = "net-006";

    function renderGraphPanel() {
      const slot = document.getElementById("kg-slot");
      if (!slot) return;
      const node = DATA.knowledgeGraph.nodes.find(n => n.id === selectedNode) || DATA.knowledgeGraph.nodes[0];
      const relEdges = DATA.knowledgeGraph.edges.filter(e => e.a === node.id || e.b === node.id);

      slot.innerHTML = `
        <div class="kg-grid">
          <div class="kg-nodes">
            ${DATA.knowledgeGraph.nodes.map(n => {
              const isLinked = node.links.includes(n.id);
              const isSel = n.id === selectedNode;
              const st = getLessonStatus(n.lesson);
              return `
                <button type="button" class="kg-node ${isSel ? "is-selected" : ""} ${isLinked ? "is-linked" : ""}" data-kg="${n.id}">
                  <span class="kg-id">${n.id} · ${n.domain}</span>
                  <strong>${n.label}</strong>
                  <span class="kg-st ${st.cls}">${st.text}</span>
                </button>
              `;
            }).join("")}
          </div>

          <div class="kg-inspector">
            <span class="mono-kicker">${node.id} · ${node.domain}</span>
            <h3 style="margin:4px 0 8px;">${node.label}</h3>
            <p class="small">${node.desc}</p>
            <div class="kg-edges">
              <span class="mono-kicker" style="margin-bottom:6px;">СВЯЗИ С ДРУГИМИ ТЕМАМИ</span>
              ${relEdges.length ? relEdges.map(e => {
                const otherId = e.a === node.id ? e.b : e.a;
                const other = DATA.knowledgeGraph.nodes.find(x => x.id === otherId);
                return `<div class="kg-edge-item"><span class="tag">${e.type}</span> <strong>${other?.label || otherId}</strong> — <span class="muted">${e.note}</span></div>`;
              }).join("") : "<p class='small'>Базовая узловая тема курса.</p>"}
            </div>
            <div style="margin-top:14px;">
              <a class="btn-sm btn-accent" href="#${node.lesson}">Открыть конспект темы →</a>
            </div>
          </div>
        </div>
      `;

      slot.querySelectorAll("[data-kg]").forEach(b => {
        b.addEventListener("click", () => { selectedNode = b.dataset.kg; renderGraphPanel(); });
      });
    }

    const checkedCount = DATA.labChecklist.filter(c => state.labChecks[c.id]).length;

    app.innerHTML = `
      <div class="wrap cheatsheet-page">
        <header class="masthead">
          <p class="eyebrow">CoachCHAT <span class="sep">/</span> одностраничник, карта и стенд</p>
          <div class="section-head-row">
            <h1>Шпаргалка и карта знаний</h1>
            <button type="button" class="btn-sm btn-accent no-print" id="print-cheat-btn">⎙ Печать / Сохранить в PDF</button>
          </div>
          <p class="lede">Все формулы, таблицы поколений и EPC↔5GC, кликабельная карта знаний, чек-лист подготовки стенда, команды srsRAN/Open5GS и сводка лицензий.</p>
        </header>

        <!-- 1. Формулы и константы -->
        <h2 style="margin-top:20px;">1. Формулы, константы и диапазоны</h2>
        <div class="formula-cards-grid">
          <div class="fcard"><span>Период и частота</span><code>T = 1 / f</code><small>100 МГц → 10 нс · 1 ГГц → 1 нс</small></div>
          <div class="fcard"><span>Длина волны (c ≈ 3·10⁸ м/с)</span><code>λ = c / f</code><small>700 МГц ≈ 43 см · 3,5 ГГц ≈ 8,6 см · 28 ГГц ≈ 1,1 см</small></div>
          <div class="fcard"><span>Сырая скорость QAM</span><code>R_b = R_s · log₂(M)</code><small>QPSK=2 · 16=4 · 64=6 · 256=8 бит/симв</small></div>
          <div class="fcard"><span>Ортогональность OFDM</span><code>Δf = 1 / T_u</code><small>5G NR: Δf = 15·2^μ кГц · слот = 1/2^μ мс</small></div>
          <div class="fcard"><span>Предел Шеннона</span><code>C = B · log₂(1 + SINR)</code><small>Рост с B линейный, с SINR логарифмический</small></div>
          <div class="fcard"><span>Размер 1 PRB</span><code>12 поднесущих × слот</code><small>LTE 20 МГц = 100 PRB (1200 подн. ≈ 18 МГц)</small></div>
        </div>

        <!-- 2. Ключевые таблицы на одном листе -->
        <h2>2. Сводные таблицы: 2G–5G и EPC ↔ 5GC</h2>
        <table class="responsive">
          <thead><tr><th>Поколение</th><th>Радио</th><th>Ядро</th><th>Сессия / Голос</th><th>Главная идея</th></tr></thead>
          <tbody>
            <tr><td data-label="Поколение"><strong>2G</strong></td><td data-label="Радио">GSM, BTS+BSC</td><td data-label="Ядро">CS + PS (GPRS/EDGE)</td><td data-label="Голос">CS-голос, SMS</td><td data-label="Идея">цифровой голос</td></tr>
            <tr><td data-label="Поколение"><strong>3G</strong></td><td data-label="Радио">UMTS, NodeB+RNC</td><td data-label="Ядро">CS + PS</td><td data-label="Голос">CS-голос, интернет</td><td data-label="Идея">данные для масс</td></tr>
            <tr><td data-label="Поколение"><strong>4G</strong></td><td data-label="Радио">LTE, eNB (15 кГц)</td><td data-label="Ядро">EPC (MME/HSS/SGW/PGW)</td><td data-label="Голос">Bearer · VoLTE (IMS)</td><td data-label="Идея">всё в IP</td></tr>
            <tr><td data-label="Поколение"><strong>5G SA</strong></td><td data-label="Радио">NR, gNB CU/DU (μ=0…4)</td><td data-label="Ядро">5GC SBA (AMF/SMF/UPF/NRF)</td><td data-label="Голос">PDU session · VoNR</td><td data-label="Идея">сеть под типы трафика</td></tr>
          </tbody>
        </table>

        <!-- 3. Кликабельная карта знаний -->
        <h2 class="no-print">3. Кликабельная карта знаний</h2>
        <p class="small no-print">Кликни по любой теме из <code>карта_знаний.md</code> — увидишь все межобластные связи и переход в конспект.</p>
        <div id="kg-slot" class="no-print"></div>

        <!-- 4. Лабораторный чек-лист (P1) -->
        <h2>4. Чек-лист перед занятием на стенде (<span id="chk-cnt">${checkedCount}</span>/${DATA.labChecklist.length})</h2>
        <div class="checklist-box">
          ${DATA.labChecklist.map(c => `
            <label class="checklist-item ${state.labChecks[c.id] ? "is-checked" : ""}">
              <input type="checkbox" data-lab-chk="${c.id}" ${state.labChecks[c.id] ? "checked" : ""}>
              <span class="tag">${c.cat}</span>
              <span>${c.text}</span>
            </label>
          `).join("")}
        </div>

        <!-- 5. Шпаргалка команд (P1) -->
        <h2>5. Шпаргалка команд srsRAN / Open5GS / OCUDU</h2>
        <table class="responsive">
          <thead><tr><th>Команда</th><th>Слой</th><th>Зачем запускать и что смотреть</th></tr></thead>
          <tbody>
            ${DATA.cliCheatsheet.map(c => `
              <tr>
                <td data-label="Команда"><code>${escapeHtml(c.cmd)}</code></td>
                <td data-label="Слой"><span class="tag">${c.layer}</span></td>
                <td data-label="Зачем">${c.why}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>

        <!-- 6. Матрица лицензий (из источники.md) -->
        <h2>6. Лицензии инструментов курса (учёба vs коммерция)</h2>
        <table class="responsive">
          <thead><tr><th>Инструмент</th><th>Лицензия</th><th>Вердикт</th><th>Обязательства и риски</th></tr></thead>
          <tbody>
            ${DATA.licenses.map(l => `
              <tr>
                <td data-label="Инструмент"><a href="${l.url}" target="_blank" rel="noopener"><strong>${l.tool}</strong></a></td>
                <td data-label="Лицензия"><code>${l.license}</code></td>
                <td data-label="Вердикт"><span class="badge badge-${l.verdictCls === "err" ? "both" : l.verdictCls}">${l.verdict}</span></td>
                <td data-label="Обязательства">${l.note}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    renderGraphPanel();

    document.getElementById("print-cheat-btn")?.addEventListener("click", () => window.print());

    app.querySelectorAll("[data-lab-chk]").forEach(cb => {
      cb.addEventListener("change", () => {
        state.labChecks[cb.dataset.labChk] = cb.checked;
        saveState();
        cb.closest(".checklist-item").classList.toggle("is-checked", cb.checked);
        const cnt = DATA.labChecklist.filter(c => state.labChecks[c.id]).length;
        const el = document.getElementById("chk-cnt");
        if (el) el.textContent = String(cnt);
      });
    });
  }

  /* ========================================================================
     6. КАРТОЧКИ (ИНТЕРВАЛЬНОЕ ПОВТОРЕНИЕ 1/3/7/14/30д + ANKI CSV) И ГЛОССАРИЙ
     ======================================================================== */
  function renderGlossary(params) {
    let view = "cards"; // cards | table
    let lessonFilter = "all"; // all | due | 01..07
    let topicFilter = params.get("topic") || "all";
    let sprintMode = params.get("mode") === "sprint";
    let search = "";
    let deck = DATA.glossary.slice();
    let cardIdx = 0;
    let flipped = false;

    if (sprintMode) {
      const due = getDueCards();
      deck = shuffleArray(due.length ? due : DATA.glossary).slice(0, 5);
    }

    function getFilteredDeck() {
      const now = Date.now();
      return deck.filter(t => {
        if (topicFilter !== "all" && t.topic !== topicFilter) return false;
        if (lessonFilter === "due") {
          const rec = state.srs[t.id];
          if (rec && rec.nextDue > now) return false;
        } else if (lessonFilter !== "all" && t.lesson !== lessonFilter) {
          return false;
        }
        if (search) {
          const s = search.toLowerCase();
          return (
            t.term.toLowerCase().includes(s) ||
            t.orig.toLowerCase().includes(s) ||
            t.meaning.toLowerCase().includes(s) ||
            (t.mnemonic || "").toLowerCase().includes(s) ||
            t.tag.toLowerCase().includes(s)
          );
        }
        return true;
      });
    }

    function exportAnkiCsv() {
      const rows = [["Front", "Back", "Mnemonic", "Tags"]];
      DATA.glossary.forEach(t => {
        const front = `${t.term} (${t.orig})`;
        const back = t.meaning;
        const mn = t.mnemonic || "";
        const tag = `coachchat lesson_${t.lesson} ${t.topic || ""}`.trim();
        rows.push([front, back, mn, tag].map(v => `"${String(v).replace(/"/g, '""')}"`));
      });
      const csv = "\uFEFF" + rows.map(r => r.join(",")).join("\r\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "coachchat-2g5g-anki.csv";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Файл coachchat-2g5g-anki.csv скачан!");
    }

    function gradeCard(item, known) {
      const prev = state.srs[item.id] || { box: 0, nextDue: 0 };
      if (known) {
        const nextBox = Math.min(SRS_INTERVALS.length - 1, prev.box + 1);
        const days = SRS_INTERVALS[nextBox];
        state.srs[item.id] = { box: nextBox, nextDue: Date.now() + days * 86400000 };
        showToast(`Отлично! Повтор через ${days} дн.`);
      } else {
        state.srs[item.id] = { box: 0, nextDue: Date.now() };
        showToast("Оставлена на повторение сегодня");
      }
      saveState();
    }

    function render() {
      const list = getFilteredDeck();
      const dueTotal = getDueCards().length;
      const knownCount = getKnownCardsCount();
      if (cardIdx >= list.length) cardIdx = 0;

      app.innerHTML = `
        <div class="wrap">
          <header class="masthead">
            <p class="eyebrow">CoachCHAT <span class="sep">/</span> интервальные карточки и глоссарий</p>
            <div class="section-head-row">
              <h1>Карточки и термины</h1>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn-sm btn-accent" id="btn-2min">⚡ Колода на 2 минуты (5 шт.)</button>
                <button type="button" class="btn-sm" id="btn-anki">↓ Экспорт CSV (Anki)</button>
              </div>
            </div>
            <p class="lede">Освоено <strong>${knownCount} из ${DATA.glossary.length}</strong> · На сегодня к повторению: <strong>${dueTotal}</strong>. Интервалы повторения: <code>1 → 3 → 7 → 14 → 30 дней</code>.</p>
          </header>

          ${topicFilter !== "all" || sprintMode ? `
            <div class="active-filter-strip">
              <span>${sprintMode ? "⚡ Активна быстрая колода «на 2 минуты» (5 карточек)" : `Фильтр темы из разбора квиза: <code>${escapeHtml(topicFilter)}</code>`}</span>
              <button type="button" class="btn-xs" id="clear-special-filter">Показать все ${DATA.glossary.length} карточек</button>
            </div>
          ` : ""}

          <div class="glossary-toolbar">
            <div class="seg-group">
              <button type="button" class="seg-btn ${view === "cards" ? "active" : ""}" data-view="cards">Карточки</button>
              <button type="button" class="seg-btn ${view === "table" ? "active" : ""}" data-view="table">Сквозной глоссарий (${DATA.glossary.length})</button>
            </div>

            <div class="filter-bar" style="margin:0;">
              <button type="button" class="filter-chip ${lessonFilter === "all" ? "active" : ""}" data-lf="all">Все</button>
              <button type="button" class="filter-chip ${lessonFilter === "due" ? "active" : ""}" data-lf="due">На сегодня (${dueTotal})</button>
              ${["01", "02", "03", "04", "05", "06", "07"].map(n => `
                <button type="button" class="filter-chip ${lessonFilter === n ? "active" : ""}" data-lf="${n}">${n}</button>
              `).join("")}
            </div>
          </div>

          ${view === "cards" ? renderCardsBody(list) : renderTableBody(list)}
        </div>
      `;

      document.getElementById("btn-anki")?.addEventListener("click", exportAnkiCsv);
      document.getElementById("btn-2min")?.addEventListener("click", () => {
        sprintMode = true;
        topicFilter = "all";
        lessonFilter = "all";
        view = "cards";
        const due = getDueCards();
        deck = shuffleArray(due.length ? due : DATA.glossary).slice(0, 5);
        cardIdx = 0; flipped = false;
        render();
      });
      document.getElementById("clear-special-filter")?.addEventListener("click", () => {
        sprintMode = false;
        topicFilter = "all";
        deck = DATA.glossary.slice();
        cardIdx = 0; flipped = false;
        render();
      });

      app.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => {
        view = b.dataset.view; flipped = false; render();
      }));
      app.querySelectorAll("[data-lf]").forEach(b => b.addEventListener("click", () => {
        lessonFilter = b.dataset.lf; topicFilter = "all"; cardIdx = 0; flipped = false; render();
      }));

      if (view === "cards") {
        app.querySelector("[data-flip]")?.addEventListener("click", () => { flipped = !flipped; render(); });
        app.querySelector('[data-cact="prev"]')?.addEventListener("click", () => { cardIdx = (cardIdx - 1 + list.length) % list.length; flipped = false; render(); });
        app.querySelector('[data-cact="next"]')?.addEventListener("click", () => { cardIdx = (cardIdx + 1) % list.length; flipped = false; render(); });
        app.querySelector('[data-cact="shuffle"]')?.addEventListener("click", () => {
          deck = shuffleArray(deck);
          cardIdx = 0; flipped = false; showToast("Колода перемешана"); render();
        });
        app.querySelector('[data-cact="know"]')?.addEventListener("click", () => {
          const item = list[cardIdx];
          if (!item) return;
          gradeCard(item, true);
          flipped = false;
          if (lessonFilter !== "due") cardIdx = (cardIdx + 1) % Math.max(1, list.length);
          render();
        });
        app.querySelector('[data-cact="repeat"]')?.addEventListener("click", () => {
          const item = list[cardIdx];
          if (!item) return;
          gradeCard(item, false);
          flipped = false;
          cardIdx = (cardIdx + 1) % Math.max(1, list.length);
          render();
        });
      } else {
        const searchIn = app.querySelector("[data-term-search]");
        if (searchIn) {
          searchIn.focus();
          searchIn.setSelectionRange(search.length, search.length);
          searchIn.addEventListener("input", () => { search = searchIn.value; render(); });
        }
        app.querySelectorAll("[data-toggle-known]").forEach(btn => {
          btn.addEventListener("click", () => {
            const item = DATA.glossary.find(x => x.id === btn.dataset.toggleKnown);
            if (!item) return;
            const isKnown = state.srs[item.id] && state.srs[item.id].box >= 1;
            gradeCard(item, !isKnown);
            render();
          });
        });
      }
    }

    function renderCardsBody(list) {
      if (!list.length) {
        return `
          <div class="card" style="text-align:center; padding:40px 24px;">
            <h3>Все карточки в этом фильтре повторены!</h3>
            <p class="muted">Переключи фильтр на «Все» или запусти колоду на 2 минуты.</p>
          </div>
        `;
      }
      const item = list[cardIdx];
      const rec = state.srs[item.id];
      const isKnown = rec && rec.box >= 1;
      const nextInterval = SRS_INTERVALS[Math.min(SRS_INTERVALS.length - 1, (rec?.box || 0) + 1)];

      return `
        <div class="flashcard-stage">
          <div class="flashcard-meta">
            <span class="mono small">Карточка <strong>${cardIdx + 1}</strong> / ${list.length} · повтор: <strong>${formatDueDate(rec?.nextDue)}</strong></span>
            <div style="display:flex; gap:8px; align-items:center;">
              <a class="tag" href="#lesson-${item.lesson}" style="text-decoration:none;">Занятие ${item.lesson} · ${item.tag} ↗</a>
              <button type="button" class="btn-xs" data-cact="shuffle">⇄</button>
            </div>
          </div>

          <button type="button" class="flashcard ${flipped ? "is-flipped" : ""} ${isKnown ? "is-known" : ""}" data-flip>
            <span class="fc-side-tag">${flipped ? "ОТВЕТ И МНЕМОНИКА" : "ТЕРМИН · НАЖМИ ИЛИ ПРОБЕЛ"}</span>
            ${!flipped ? `
              <strong class="fc-term">${item.term}</strong>
              <span class="fc-orig">${item.orig}</span>
            ` : `
              <strong class="fc-term small-term">${item.term}</strong>
              <p class="fc-meaning">${item.meaning}</p>
              ${item.mnemonic ? `<div class="fc-mnemonic">💡 ${item.mnemonic}</div>` : ""}
            `}
          </button>

          <div class="flashcard-controls">
            <button type="button" class="btn-sm" data-cact="prev">←</button>
            <div class="fc-grade-group">
              <button type="button" class="btn-sm" data-cact="repeat">Повторить (1)</button>
              <button type="button" class="btn-sm btn-done" data-cact="know">✓ Знаю · +${nextInterval} дн. (2)</button>
            </div>
            <button type="button" class="btn-sm" data-cact="next">→</button>
          </div>
          <p class="small muted" style="text-align:center; margin-top:12px;">Клавиши: <code>Пробел</code> — перевернуть, <code>1</code> — повторить, <code>2</code> — знаю, <code>←/→</code> — листать.</p>
        </div>
      `;
    }

    function renderTableBody(list) {
      return `
        <div class="search-row">
          <input type="search" class="search-input" data-term-search placeholder="Поиск по термину, расшифровке, мнемонике или смыслу…" value="${escapeHtml(search)}">
        </div>
        <table class="responsive">
          <thead><tr><th>Термин</th><th>Смысл и мнемоника</th><th>Занятие</th><th>Повтор</th></tr></thead>
          <tbody>
            ${list.map(t => {
              const rec = state.srs[t.id];
              const known = rec && rec.box >= 1;
              return `
                <tr>
                  <td data-label="Термин"><strong>${t.term}</strong><div class="small muted">${t.orig}</div></td>
                  <td data-label="Смысл">${t.meaning}${t.mnemonic ? `<div class="small" style="color:var(--copper); margin-top:3px;">💡 ${t.mnemonic}</div>` : ""}</td>
                  <td data-label="Занятие"><a class="tag" href="#lesson-${t.lesson}" style="text-decoration:none;">Занятие ${t.lesson} ↗</a></td>
                  <td data-label="Повтор">
                    <button type="button" class="btn-xs ${known ? "btn-done" : ""}" data-toggle-known="${t.id}">
                      ${known ? `✓ ${formatDueDate(rec.nextDue)}` : "Учу"}
                    </button>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      `;
    }

    const onKey = (e) => {
      if (view !== "cards") return;
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      if (!document.getElementById("search-modal").hidden) return;
      const list = getFilteredDeck();
      if (!list.length) return;
      if (e.code === "Space") { e.preventDefault(); flipped = !flipped; render(); }
      else if (e.key === "ArrowRight") { cardIdx = (cardIdx + 1) % list.length; flipped = false; render(); }
      else if (e.key === "ArrowLeft") { cardIdx = (cardIdx - 1 + list.length) % list.length; flipped = false; render(); }
      else if (e.key === "2") { const it = list[cardIdx]; if (it) { gradeCard(it, true); flipped = false; render(); } }
      else if (e.key === "1") { const it = list[cardIdx]; if (it) { gradeCard(it, false); flipped = false; cardIdx = (cardIdx + 1) % list.length; render(); } }
    };
    window.addEventListener("keydown", onKey);
    routeCleanup = () => window.removeEventListener("keydown", onKey);

    render();
  }

  /* ========================================================================
     ГЛОБАЛЬНЫЙ ОФЛАЙН-ПОИСК ПО ВСЕМУ КУРСУ (P2 из идеи.md)
     ======================================================================== */
  const searchModal = document.getElementById("search-modal");
  const searchInput = document.getElementById("global-search-input");
  const searchResults = document.getElementById("global-search-results");

  function openSearch() {
    searchModal.hidden = false;
    searchInput.value = "";
    renderSearchResults("");
    setTimeout(() => searchInput.focus(), 20);
  }

  function closeSearch() {
    searchModal.hidden = true;
  }

  function renderSearchResults(q) {
    const query = q.trim().toLowerCase();
    const hits = [];
    const CD = window.CIRCUITS_DATA;

    if (!query) {
      hits.push({ type: "Портал", title: "Мобильные сети 2G–5G (7 занятий)", sub: "Каркас, сигналы, QAM/OFDM/MIMO, Open5GS, OCUDU", href: "#home" });
      hits.push({ type: "Портал", title: "Теория цепей — Подготовка за 7 дней", sub: "50 билетов, генератор задач РГЗ, 7 симуляторов", href: "#circuits/home" });
      CD.days.forEach(d => hits.push({ type: `ТЭЦ · День ${d.num}`, title: d.title, sub: `${d.tickets} · ${d.time}`, href: `#circuits/${d.id}` }));
      DATA.roadmap.slice(0, 4).forEach(r => hits.push({ type: `5G · Зан. ${r.num}`, title: r.title, sub: r.summary, href: `#${r.id}` }));
    } else {
      // Circuit Theory Days
      Object.values(CD.lessons).forEach(l => {
        const plain = (l.title + " " + l.lede + " " + l.memo + " " + l.bodyHtml.replace(/<[^>]+>/g, " ")).toLowerCase();
        if (plain.includes(query)) {
          hits.push({ type: `ТЭЦ · День ${l.num}`, title: l.title, sub: l.lede, href: `#circuits/${l.id}` });
        }
      });
      // Circuit Theory 50 Exam Tickets
      CD.tickets.forEach(t => {
        if (`${t.n} ${t.q} ${t.a}`.toLowerCase().includes(query)) {
          hits.push({ type: `ТЭЦ · Билет №${t.n}`, title: t.q, sub: t.a.slice(0, 120) + "…", href: `#circuits/tickets?day=${t.day}` });
        }
      });
      // 5G Lessons
      Object.values(DATA.lessons).forEach(l => {
        const plain = (l.title + " " + l.lede + " " + l.memo + " " + l.bodyHtml.replace(/<[^>]+>/g, " ")).toLowerCase();
        if (plain.includes(query)) {
          hits.push({ type: `5G · Конспект ${l.num}`, title: l.title, sub: l.lede, href: `#${l.id}` });
        }
      });
      // 5G Glossary
      DATA.glossary.forEach(t => {
        const hay = `${t.term} ${t.orig} ${t.meaning} ${t.mnemonic || ""} ${t.tag}`.toLowerCase();
        if (hay.includes(query)) {
          hits.push({ type: `5G · Термин (Зан. ${t.lesson})`, title: `${t.term} (${t.orig})`, sub: t.meaning, href: `#glossary?topic=${t.topic || "all"}` });
        }
      });
      // CLI & Licenses
      DATA.cliCheatsheet.forEach(c => {
        if ((c.cmd + " " + c.why + " " + c.layer).toLowerCase().includes(query)) {
          hits.push({ type: `5G · Команда (${c.layer})`, title: c.cmd, sub: c.why, href: "#cheatsheet" });
        }
      });
      DATA.licenses.forEach(l => {
        if ((l.tool + " " + l.license + " " + l.note).toLowerCase().includes(query)) {
          hits.push({ type: "5G · Лицензия", title: `${l.tool} — ${l.license}`, sub: l.note, href: "#cheatsheet" });
        }
      });
    }

    if (!hits.length) {
      searchResults.innerHTML = `<p class="small muted" style="padding:18px;">Ничего не нашлось по запросу «${escapeHtml(q)}».</p>`;
      return;
    }

    searchResults.innerHTML = hits.slice(0, 16).map(h => `
      <a class="search-hit" href="${h.href}">
        <span class="tag">${escapeHtml(h.type)}</span>
        <strong>${escapeHtml(h.title)}</strong>
        <span class="small muted">${escapeHtml(h.sub)}</span>
      </a>
    `).join("");

    searchResults.querySelectorAll(".search-hit").forEach(a => a.addEventListener("click", closeSearch));
  }

  document.getElementById("search-open-btn").addEventListener("click", openSearch);
  document.getElementById("search-close-btn").addEventListener("click", closeSearch);
  searchModal.addEventListener("click", (e) => { if (e.target === searchModal) closeSearch(); });
  searchInput.addEventListener("input", () => renderSearchResults(searchInput.value));

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !searchModal.hidden) { closeSearch(); return; }
    if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName) && searchModal.hidden) {
      e.preventDefault();
      openSearch();
    }
  });

  /* ========================================================================
     ДИНАМИЧЕСКАЯ ШАПКА, РОУТЕР И ИНИЦИАЛИЗАЦИЯ
     ======================================================================== */
  function renderTopNav(subject, activeKey) {
    const mainNav = document.getElementById("main-nav");
    const mNav = document.getElementById("mobile-nav");
    const pillLbl = document.getElementById("subject-pill-label");
    const pillEl = document.getElementById("subject-switch-pill");

    let items = [];
    if (subject === "circuits") {
      if (pillLbl) pillLbl.textContent = "ТЕОРИЯ ЦЕПЕЙ";
      if (pillEl) pillEl.className = "subject-switch-pill is-circuits";
      items = [
        { key: "home", href: "#circuits/home", label: "План 7 дней" },
        { key: "tests", href: "#circuits/tests", label: "Задачи и тесты" },
        { key: "labs", href: "#circuits/labs", label: "Лаборатория" },
        { key: "tickets", href: "#circuits/tickets", label: "Билеты (50)" },
        { key: "cheatsheet", href: "#circuits/cheatsheet", label: "Шпаргалка" }
      ];
    } else if (subject === "5g") {
      if (pillLbl) pillLbl.textContent = "2G–5G LAB";
      if (pillEl) pillEl.className = "subject-switch-pill is-5g";
      items = [
        { key: "home", href: "#home", label: "Курс" },
        { key: "tests", href: "#tests", label: "Тесты" },
        { key: "labs", href: "#labs", label: "Лаборатория" },
        { key: "cheatsheet", href: "#cheatsheet", label: "Шпаргалка" },
        { key: "glossary", href: "#glossary", label: "Карточки" }
      ];
    } else {
      if (pillLbl) pillLbl.textContent = "ВЫБОР КУРСА";
      if (pillEl) pillEl.className = "subject-switch-pill";
      items = [
        { key: "5g-jump", href: "#home", label: "2G–5G", fx: "5g" },
        { key: "c-jump", href: "#circuits/home", label: "Теория цепей", fx: "circuits" }
      ];
    }

    const html = items.map(it =>
      `<a href="${it.href}" class="${it.key === activeKey ? "active" : ""}" ${it.fx ? `data-nav-fx="${it.fx}"` : ""}>${it.label}</a>`
    ).join("");
    if (mainNav) mainNav.innerHTML = html;
    if (mNav) mNav.innerHTML = `<a href="#portal">⇄ Сменить предмет</a>` + html;

    [mainNav, mNav].forEach(navEl => {
      navEl?.querySelectorAll("[data-nav-fx]").forEach(a => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          const fx = a.dataset.navFx;
          const dest = a.getAttribute("href");
          if (window.PortalTransitions) {
            window.PortalTransitions.play(fx, () => { location.hash = dest; });
          } else {
            location.hash = dest;
          }
        });
      });
    });
  }

  const sharedContext = {
    get state() { return state; },
    saveState,
    showToast,
    mountQuizRunner
  };

  function navigate() {
    if (routeCleanup) { routeCleanup(); routeCleanup = null; }
    window.TelecomSims.cleanupAll();
    window.CircuitSims?.cleanupAll();
    progressBar.style.width = "0";

    const rawHash = (location.hash || "#portal").replace(/^#/, "");
    const [routePath, queryStr] = rawHash.split("?");
    const params = new URLSearchParams(queryStr || "");

    const mNav = document.getElementById("mobile-nav");
    const mBtn = document.getElementById("mobile-menu-toggle");
    if (mNav) mNav.hidden = true;
    if (mBtn) mBtn.setAttribute("aria-expanded", "false");

    // 1. PORTAL HUB (default entry!)
    if (!routePath || routePath === "portal") {
      currentSubject = "portal";
      renderTopNav("portal", "");
      updateMasteryUI();
      renderPortal();
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    // 2. CIRCUIT THEORY SUBJECT (#circuits/...)
    if (routePath === "circuits" || routePath.startsWith("circuits/")) {
      currentSubject = "circuits";
      const sub = routePath.replace(/^circuits\/?/, "") || "home";
      const activeKey = sub.startsWith("day-") ? "home" : sub;
      renderTopNav("circuits", activeKey);
      updateMasteryUI();

      if (sub === "home") window.CircuitsApp.renderHome(app, sharedContext);
      else if (sub.startsWith("day-")) routeCleanup = window.CircuitsApp.renderDay(app, sub, sharedContext);
      else if (sub === "tests") window.CircuitsApp.renderTests(app, params, sharedContext);
      else if (sub === "labs") window.CircuitsApp.renderLabs(app);
      else if (sub === "tickets") window.CircuitsApp.renderTickets(app, params, sharedContext);
      else if (sub === "cheatsheet") window.CircuitsApp.renderCheatsheet(app);
      else window.CircuitsApp.renderHome(app, sharedContext);

      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    // 3. 2G-5G TELECOM SUBJECT (legacy hashes preserved 100%)
    currentSubject = "5g";
    const valid5G = ["home", "lesson-01", "lesson-02", "lesson-03", "lesson-04", "lesson-05", "lesson-06", "lesson-07", "tests", "labs", "cheatsheet", "glossary"];
    const route = valid5G.includes(routePath) ? routePath : "home";
    const navHighlight = route.startsWith("lesson-") ? "home" : route;
    renderTopNav("5g", navHighlight);
    updateMasteryUI();

    if (route === "home") renderHome();
    else if (route.startsWith("lesson-")) renderLesson(route);
    else if (route === "tests") renderTests(params);
    else if (route === "labs") renderLabs();
    else if (route === "cheatsheet") renderCheatsheet();
    else if (route === "glossary") renderGlossary(params);

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  applyTheme(state.theme);
  updateMasteryUI();
  window.AIGrader?.initUI(showToast);

  document.getElementById("theme-toggle").addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
    saveState();
  });

  const mobileBtn = document.getElementById("mobile-menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  mobileBtn.addEventListener("click", () => {
    const next = !mobileNav.hidden;
    mobileNav.hidden = next;
    mobileBtn.setAttribute("aria-expanded", String(!next));
  });

  document.getElementById("export-progress-btn").addEventListener("click", async () => {
    const m = computeMastery();
    const mc = window.CircuitsApp.computeCircuitsMastery(state);
    const lines = [
      `CoachCHAT · Отчёт о прогрессе (${new Date().toLocaleDateString("ru-RU")})`,
      `=== 2G–5G (${m.pct}%) ===`,
      `Тесты: ${m.quizCorrect}/${m.quizTotal} · Самопроверка: ${m.openDone}/${m.openTotal} · Карточки: ${m.termsKnown}/${m.termsTotal} · Формулы: ${state.formulaSolved || 0}`,
      `=== Теория цепей (${mc.pct}%) ===`,
      `Тесты (7 дней): ${mc.qOk}/${mc.qTot} · Выучено билетов: ${mc.tKnown}/${mc.tTot} · Решено задач РГЗ: ${mc.solvedProblems}`
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      showToast("Отчёт скопирован — можно отправить в чат!");
    } catch (_) {
      prompt("Скопируй отчёт:", lines);
    }
  });

  document.getElementById("reset-progress-btn").addEventListener("click", () => {
    if (!confirm("Сбросить весь сохранённый прогресс по занятиям, тестам и карточкам?")) return;
    const keepTheme = state.theme;
    state = structuredClone(defaultState);
    state.theme = keepTheme;
    saveState();
    showToast("Прогресс сброшен");
    navigate();
  });

  window.addEventListener("hashchange", navigate);
  navigate();
})();
