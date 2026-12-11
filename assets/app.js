/* ==========================================================================
   CoachCHAT · Main Application Engine (app.js)
   Роутер, конспекты, движок тестов (обучение + экзамен + разбор ошибок),
   мини-игры на сопоставление, карточки терминов и сохранение прогресса.
   ========================================================================== */

(() => {
  const STORAGE_KEY = "coachchat_telecom_progress_v1";
  const DATA = window.COURSE_DATA;
  const app = document.getElementById("app");
  const progressBar = document.getElementById("read-progress");
  const toastEl = document.getElementById("toast");

  const defaultState = {
    theme: "dark",
    quizScores: {},     // { quizId: { best, total } }
    openDone: {},       // { openId: true }
    openAnswers: {},    // { openId: "text" }
    knownTerms: {},     // { termId: true }
    matchingDone: {},   // { gameId: true }
    readLessons: {}     // { lessonId: true }
  };

  let state = loadState();
  let toastTimer = null;
  let routeCleanup = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaultState),
        ...parsed,
        quizScores: parsed.quizScores || {},
        openDone: parsed.openDone || {},
        openAnswers: parsed.openAnswers || {},
        knownTerms: parsed.knownTerms || {},
        matchingDone: parsed.matchingDone || {},
        readLessons: parsed.readLessons || {}
      };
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
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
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
     РАСЧЁТ ОБЩЕГО ПРОГРЕССА (MASTERY)
     ======================================================================== */
  function computeMastery() {
    const q1 = state.quizScores["lesson-01"] || { best: 0, total: DATA.quizzes["lesson-01"].questions.length };
    const q2 = state.quizScores["lesson-02"] || { best: 0, total: DATA.quizzes["lesson-02"].questions.length };
    const qc = state.quizScores["cases"] || { best: 0, total: DATA.quizzes["cases"].questions.length };

    const quizCorrect = (q1.best || 0) + (q2.best || 0) + (qc.best || 0);
    const quizTotal =
      DATA.quizzes["lesson-01"].questions.length +
      DATA.quizzes["lesson-02"].questions.length +
      DATA.quizzes["cases"].questions.length;

    const openTotal =
      DATA.lessons["lesson-01"].openQuestions.length +
      DATA.lessons["lesson-02"].openQuestions.length;
    const openDone = Object.values(state.openDone).filter(Boolean).length;

    const termsTotal = DATA.glossary.length;
    const termsKnown = Object.values(state.knownTerms).filter(Boolean).length;

    const matchTotal = DATA.matchingGames.length;
    const matchDone = Object.values(state.matchingDone).filter(Boolean).length;

    // Weighted mastery score: quizzes 55%, open self-checks 20%, flashcards 15%, matching 10%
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
      matchDone, matchTotal
    };
  }

  function updateMasteryUI() {
    const m = computeMastery();
    const el = document.getElementById("topbar-mastery-text");
    if (el) el.textContent = `${m.pct}%`;
  }

  function getLessonStatus(lessonId) {
    const q = state.quizScores[lessonId];
    const total = DATA.quizzes[lessonId]?.questions.length || 0;
    if (q && q.best >= Math.ceil(total * 0.8)) {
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
     1. ГЛАВНАЯ СТРАНИЦА (DASHBOARD)
     ======================================================================== */
  function renderHome() {
    const m = computeMastery();
    const l1Status = getLessonStatus("lesson-01");
    const l2Status = getLessonStatus("lesson-02");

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
            <span class="chip">Обновлено: <strong>${DATA.meta.updated}</strong></span>
          </div>
        </header>

        <section class="dashboard-panel">
          <div class="mastery-card">
            <div class="mastery-head">
              <span class="mono-kicker">ТВОЙ ПРОГРЕСС ПО КУРСУ</span>
              <strong class="mastery-big">${m.pct}%</strong>
            </div>
            <div class="meter"><div class="meter-fill" style="width:${m.pct}%"></div></div>
            <div class="mastery-stats">
              <div><span>Тесты и кейсы</span><strong>${m.quizCorrect} / ${m.quizTotal}</strong></div>
              <div><span>Самопроверка</span><strong>${m.openDone} / ${m.openTotal}</strong></div>
              <div><span>Термины</span><strong>${m.termsKnown} / ${m.termsTotal}</strong></div>
              <div><span>Сопоставления</span><strong>${m.matchDone} / ${m.matchTotal}</strong></div>
            </div>
          </div>

          <div class="quick-actions-grid">
            <a class="quick-tile accent-tile" href="#lesson-02">
              <span class="r-k">Сейчас · занятие 02</span>
              <span class="r-t">Сигналы и процессы</span>
              <span class="r-d">Частота, QAM-созвездие, OFDM, MIMO, SINR и симулятор логов RAN.</span>
            </a>
            <a class="quick-tile" href="#lesson-01">
              <span class="r-k">База · занятие 01</span>
              <span class="r-t">Карта сети 2G–5G</span>
              <span class="r-d">Интерактивный каркас UE → RAN → Core, путь пакета и стек стенда.</span>
            </a>
            <a class="quick-tile" href="#tests">
              <span class="r-k">Проверка знаний</span>
              <span class="r-t">Тесты и экзамен</span>
              <span class="r-d">28 вопросов, расчёты, кейсы по логам srsRAN и мини-игры.</span>
            </a>
            <a class="quick-tile" href="#labs">
              <span class="r-k">Практика</span>
              <span class="r-t">Радио-лаборатория</span>
              <span class="r-d">Покрути шум в 256-QAM, нумерологию 5G и предел Шеннона руками.</span>
            </a>
          </div>
        </section>

        <div class="callout why">
          <p class="label">Как лучше учиться</p>
          <p>Открой конспект и пройди его вместе с встроенными симуляторами (15–30 минут). В конце конспекта сразу проверь себя интерактивным тестом и открытыми вопросами, затем закрепи термины карточками в разделе <a href="#glossary">«Термины»</a> и сдай микс-экзамен в <a href="#tests">«Тестах»</a>.</p>
        </div>

        <section class="section-block">
          <div class="section-head-row">
            <h2>Программа курса</h2>
            <span class="mono small muted">2 занятия готовы · 5 в плане</span>
          </div>

          <ol class="lesson-list">
            ${DATA.roadmap.map(item => {
              if (item.available) {
                const st = item.id === "lesson-01" ? l1Status : l2Status;
                return `
                  <li class="is-available">
                    <span class="num">${item.num}</span>
                    <div>
                      <a class="title-link title" href="#${item.id}">${item.title}</a>
                      <div class="sub">${item.sub} · ${item.readTime}</div>
                      <p class="lesson-summary">${item.summary}</p>
                    </div>
                    <a class="status ${st.cls}" href="#${item.id}">${st.text}</a>
                  </li>
                `;
              }
              return `
                <li class="is-planned">
                  <span class="num muted-num">${item.num}</span>
                  <div>
                    <span class="title">${item.title}</span>
                    <div class="sub">${item.sub}</div>
                    <p class="lesson-summary">${item.preview}</p>
                  </div>
                  <span class="status">в плане</span>
                </li>
              `;
            }).join("")}
          </ol>
        </section>

        <section class="card" style="margin-top:34px;">
          <h3>Шпаргалка по тренажёрам</h3>
          <div class="feature-mini-grid">
            <div>
              <strong>Конспекты + симуляторы</strong>
              <p class="small">Весь оригинальный материал без сокращений, но схемы и формулы теперь можно трогать руками.</p>
            </div>
            <div>
              <strong>Тесты с объяснениями</strong>
              <p class="small">Выбор ответа, ввод чисел с автопроверкой и разбор реальных логов srsRAN / OCUDU.</p>
            </div>
            <div>
              <strong>Карточки терминов</strong>
              <p class="small">${DATA.glossary.length} ключевых понятий курса: переворачивай пробелом и отмечай выученные.</p>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     2. СТРАНИЦА КОНСПЕКТА (LESSON 01 / 02)
     ======================================================================== */
  function renderLesson(lessonId) {
    const lesson = DATA.lessons[lessonId];
    if (!lesson) return renderHome();

    const st = getLessonStatus(lessonId);

    app.innerHTML = `
      <div class="lesson-layout">
        <aside class="lesson-sidebar" aria-label="Навигация по конспекту">
          <div class="sidebar-sticky">
            <a class="back-link" href="#home">← Все занятия</a>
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
              <a class="btn-sm btn-accent full-w" href="#tests">Все тесты и экзамен →</a>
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
              : `<a href="#home">← Все занятия</a>`}
            ${lesson.nextLesson
              ? `<a href="#${lesson.nextLesson.id}">${lesson.nextLesson.label}</a>`
              : `<a href="#tests">Проверить себя: все тесты →</a>`}
          </div>
        </article>
      </div>
    `;

    // Smooth scroll for TOC anchors (keeps hash router intact!)
    app.querySelectorAll("[data-scroll-target]").forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(link.dataset.scrollTarget);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    // Mark read button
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

    // Mount all embedded simulators
    window.TelecomSims.mountAll(app);

    // Mount embedded lesson mini-quiz (MCQ tab + Open self-check tab)
    const quizSlot = app.querySelector("[data-lesson-quiz]");
    if (quizSlot) {
      mountEmbeddedLessonQuiz(quizSlot, lessonId);
    }

    // Scroll-spy for sidebar TOC + auto-mark read near bottom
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
     ВСТРОЕННЫЙ МИНИ-КВИЗ ВНУТРИ КОНСПЕКТА (2 ВКЛАДКИ: ТЕСТ + САМОПРОВЕРКА)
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
              Интерактивный тест <span class="tab-pill">${best}/${quiz.questions.length}</span>
            </button>
            <button type="button" class="tab-btn ${tab === "open" ? "active" : ""}" data-tab="open">
              Открытые вопросы из конспекта <span class="tab-pill">${openDoneCount}/${lesson.openQuestions.length}</span>
            </button>
          </div>
          <div class="embedded-quiz-body" data-slot></div>
        </div>
      `;

      container.querySelectorAll("[data-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
          tab = btn.dataset.tab;
          render();
        });
      });

      const slot = container.querySelector("[data-slot]");
      if (tab === "mcq") {
        mountQuizRunner(slot, {
          quizId: lessonId,
          title: quiz.title,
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
    container.innerHTML = `
      <p class="small" style="margin-bottom:16px;">Сначала напиши ответ своими словами — потом сверь с эталоном и отметь, разобрался ли.</p>
      <ol class="quiz open-quiz-list">
        ${questions.map(item => {
          const isDone = !!state.openDone[item.id];
          const savedText = state.openAnswers[item.id] || "";
          return `
            <li class="${isDone ? "is-mastered" : ""}">
              <strong>${formatInlineCode(item.q)}</strong>
              <textarea class="open-input" rows="2" placeholder="Твой ответ (сохраняется автоматически)…" data-open-input="${item.id}">${escapeHtml(savedText)}</textarea>
              <div class="open-actions">
                <details class="hint">
                  <summary>Подсказка</summary>
                  <p class="answer">${formatInlineCode(item.hint)}</p>
                </details>
                <details>
                  <summary>Сверить ответ</summary>
                  <p class="answer">${formatInlineCode(item.answer)}</p>
                </details>
              </div>
              <div class="open-grade-row">
                <button type="button" class="btn-sm ${isDone ? "btn-done" : ""}" data-open-toggle="${item.id}">
                  ${isDone ? "✓ Разобрано и зачтено" : "Ответил верно · зачесть"}
                </button>
              </div>
            </li>
          `;
        }).join("")}
      </ol>
    `;

    container.querySelectorAll("[data-open-input]").forEach(ta => {
      ta.addEventListener("input", () => {
        state.openAnswers[ta.dataset.openInput] = ta.value;
        saveState();
      });
    });

    container.querySelectorAll("[data-open-toggle]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.openToggle;
        state.openDone[id] = !state.openDone[id];
        saveState();
        btn.textContent = state.openDone[id] ? "✓ Разобрано и зачтено" : "Ответил верно · зачесть";
        btn.classList.toggle("btn-done", !!state.openDone[id]);
        btn.closest("li").classList.toggle("is-mastered", !!state.openDone[id]);
        if (onUpdate) onUpdate();
      });
    });
  }

  /* ========================================================================
     УНИВЕРСАЛЬНЫЙ ДВИЖОК ТЕСТОВ (MCQ + NUMERIC, PRACTICE + EXAM)
     ======================================================================== */
  function mountQuizRunner(container, opts) {
    const { quizId, questions, mode = "practice", compact = false, onScoreUpdate, onBack } = opts;

    let activeList = questions.slice();
    let idx = 0;
    let answers = {}; // { qid: { value, isCorrect } }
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

    function saveBestScore() {
      if (!quizId || activeList.length !== questions.length) return;
      const correctCount = activeList.filter(q => answers[q.id]?.isCorrect).length;
      const prev = state.quizScores[quizId]?.best || 0;
      if (correctCount >= prev) {
        state.quizScores[quizId] = { best: correctCount, total: activeList.length };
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

        saveBestScore();

        let verdict = "Хороший старт — разбери ошибки ниже и попробуй ещё раз.";
        if (pct === 100) verdict = "Идеально! 100% — тема освоена на уровне L3.";
        else if (pct >= 80) verdict = "Отличный результат! Тест сдан.";
        else if (pct >= 60) verdict = "Неплохо, но пара важных моментов ускользнула.";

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
              <h4>Разбор всех вопросов</h4>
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
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;

        container.querySelector('[data-act="restart"]')?.addEventListener("click", () => {
          activeList = questions.slice();
          idx = 0; answers = {}; finished = false;
          render();
        });
        container.querySelector('[data-act="retry-wrong"]')?.addEventListener("click", () => {
          activeList = wrongOnes;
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
                  placeholder="${escapeHtml(q.placeholder || "Введи число")}"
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
              <strong>${ans.isCorrect ? "✓ Верно!" : "✕ Не совсем."}</strong>
              <p>${formatInlineCode(q.explanation)}</p>
            </div>
          ` : ""}

          <div class="quiz-nav-row">
            <button type="button" class="btn-sm" data-act="prev" ${idx === 0 ? "disabled" : ""}>← Предыдущий</button>
            <div class="quiz-dots-mini">
              ${activeList.map((item, di) => {
                const a = answers[item.id];
                let dcls = "qdot";
                if (di === idx) dcls += " current";
                if (a !== undefined) {
                  dcls += currentMode === "practice" ? (a.isCorrect ? " ok" : " err") : " answered";
                }
                return `<button type="button" class="${dcls}" data-jump="${di}" title="Вопрос ${di + 1}"></button>`;
              }).join("")}
            </div>
            ${idx === activeList.length - 1
              ? `<button type="button" class="btn-sm btn-accent" data-act="finish" ${Object.keys(answers).length === 0 ? "disabled" : ""}>Завершить и показать итог →</button>`
              : `<button type="button" class="btn-sm btn-accent" data-act="next">Дальше →</button>`
            }
          </div>
        </div>
      `;

      // Mode switch
      container.querySelectorAll("[data-mode]").forEach(btn => {
        btn.addEventListener("click", () => {
          currentMode = btn.dataset.mode;
          render();
        });
      });

      // MCQ click
      container.querySelectorAll("[data-opt]").forEach(btn => {
        btn.addEventListener("click", () => {
          const val = Number(btn.dataset.opt);
          answers[q.id] = { value: val, isCorrect: checkAnswer(q, val) };
          if (currentMode === "exam" && idx < activeList.length - 1) {
            idx++;
          }
          render();
        });
      });

      // Numeric submit
      const form = container.querySelector("[data-num-form]");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const val = form.querySelector("[data-num-input]").value.trim();
          if (!val) return;
          answers[q.id] = { value: val, isCorrect: checkAnswer(q, val) };
          if (currentMode === "exam" && idx < activeList.length - 1) {
            idx++;
          }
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
     3. РАЗДЕЛ «ТЕСТЫ, ЭКЗАМЕН И МИНИ-ИГРЫ»
     ======================================================================== */
  function renderTests() {
    let activeQuiz = null; // null = catalog view

    function renderCatalog() {
      const q1 = DATA.quizzes["lesson-01"];
      const q2 = DATA.quizzes["lesson-02"];
      const qc = DATA.quizzes["cases"];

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
            <h1>Тесты и тренажёр</h1>
            <p class="lede">Кликабельные тесты с мгновенным разбором, расчётные задачи по радиофизике, кейсы по логам srsRAN/OCUDU и мини-игры на сопоставление.</p>
          </header>

          <div class="test-cards-grid">
            <div class="test-card">
              <div class="test-card-top">
                <span class="mono-kicker">ЗАНЯТИЕ 01</span>
                ${scoreBadge("lesson-01", q1.questions.length)}
              </div>
              <h3>Карта сети 2G–5G</h3>
              <p class="small">${q1.desc}</p>
              <div class="test-card-foot">
                <span class="mono small muted">${q1.questions.length} вопросов</span>
                <button type="button" class="btn-sm btn-accent" data-start="lesson-01">Начать тест →</button>
              </div>
            </div>

            <div class="test-card">
              <div class="test-card-top">
                <span class="mono-kicker">ЗАНЯТИЕ 02</span>
                ${scoreBadge("lesson-02", q2.questions.length)}
              </div>
              <h3>Сигналы и процессы</h3>
              <p class="small">${q2.desc}</p>
              <div class="test-card-foot">
                <span class="mono small muted">${q2.questions.length} вопросов (вкл. расчёты)</span>
                <button type="button" class="btn-sm btn-accent" data-start="lesson-02">Начать тест →</button>
              </div>
            </div>

            <div class="test-card">
              <div class="test-card-top">
                <span class="mono-kicker">ИНЖЕНЕРНЫЕ КЕЙСЫ</span>
                ${scoreBadge("cases", qc.questions.length)}
              </div>
              <h3>Диагностика логов RAN и стенда</h3>
              <p class="small">${qc.desc}</p>
              <div class="test-card-foot">
                <span class="mono small muted">${qc.questions.length} сценариев</span>
                <button type="button" class="btn-sm btn-accent" data-start="cases">Разобрать кейсы →</button>
              </div>
            </div>

            <div class="test-card exam-card">
              <div class="test-card-top">
                <span class="mono-kicker">ИТОГОВЫЙ МИКС</span>
                ${scoreBadge("exam", 15)}
              </div>
              <h3>Экзамен по всему курсу</h3>
              <p class="small">15 случайных вопросов из всех тем: архитектура, формулы, QAM, OFDM, MIMO и разбор логов. По умолчанию в режиме экзамена.</p>
              <div class="test-card-foot">
                <span class="mono small muted">15 случайных вопросов</span>
                <button type="button" class="btn-sm btn-accent" data-start="exam">Сдать экзамен →</button>
              </div>
            </div>
          </div>

          <section class="section-block" style="margin-top:48px;">
            <h2>Мини-игры: сопоставь по слоям и поколениям</h2>
            <p class="small">Выбери карточку, затем кликни по подходящей колонке. Отлично закрепляет карту курса в памяти.</p>
            <div class="matching-grid" id="matching-slot"></div>
          </section>
        </div>
      `;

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
    }

    function startTest(id) {
      let quizObj;
      let mode = "practice";

      if (id === "exam") {
        const pool = [
          ...DATA.quizzes["lesson-01"].questions,
          ...DATA.quizzes["lesson-02"].questions,
          ...DATA.quizzes["cases"].questions
        ];
        // Fisher-Yates shuffle
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        quizObj = { id: "exam", title: "Итоговый экзамен (15 вопросов)", questions: pool.slice(0, 15) };
        mode = "exam";
      } else {
        quizObj = DATA.quizzes[id];
      }

      activeQuiz = quizObj;
      app.innerHTML = `
        <div class="wrap">
          <header class="masthead" style="margin-bottom:22px;">
            <p class="eyebrow"><a href="#tests" data-back-cat>Тесты</a> <span class="sep">/</span> прохождение</p>
            <h1 style="font-size:clamp(28px, 4.5vw, 44px); max-width:none;">${quizObj.title}</h1>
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
        title: quizObj.title,
        questions: quizObj.questions,
        mode,
        onBack: () => renderCatalog()
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    renderCatalog();
  }

  function mountMatchingGame(container, game) {
    let remaining = game.items.slice();
    let selectedIdx = 0;
    let placed = {}; // { category: [items] }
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
            ${remaining.map((it, i) => `
              <button type="button" class="match-item ${i === selectedIdx ? "selected" : ""}" data-pick="${i}">
                ${it.label}
              </button>
            `).join("")}
          </div>
        ` : `
          <div class="feedback-banner ok" style="margin:14px 0;">
            <strong>Отлично! Все элементы на своих местах.</strong>
            <p>Ошибок при сборке: ${mistakes}. ${mistakes === 0 ? "Безупречно!" : "Можешь нажать «Заново» и пройти без ошибок."}</p>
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
                  : `<span class="bucket-empty">Кликни сюда</span>`
                }
              </div>
            </button>
          `).join("")}
        </div>
      `;

      container.querySelectorAll("[data-pick]").forEach(btn => {
        btn.addEventListener("click", () => {
          selectedIdx = Number(btn.dataset.pick);
          feedback = "";
          render();
        });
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
        remaining = game.items.slice();
        selectedIdx = 0;
        game.categories.forEach(c => { placed[c] = []; });
        mistakes = 0;
        feedback = "";
        render();
      });
    }

    render();
  }

  /* ========================================================================
     4. РАЗДЕЛ «ИНТЕРАКТИВНАЯ ЛАБОРАТОРИЯ»
     ======================================================================== */
  function renderLabs() {
    app.innerHTML = `
      <div class="wrap">
        <header class="masthead">
          <p class="eyebrow">CoachCHAT <span class="sep">/</span> песочница</p>
          <h1>Радио-лаборатория</h1>
          <p class="lede">Все интерактивные симуляторы курса на одной странице: крути ползунки, ломай канал шумом и смотри, как реагирует 4G/5G RAN.</p>
        </header>

        <div class="labs-stack">
          <div class="sim-box" data-sim="qam-lab"></div>
          <div class="sim-box" data-sim="ran-log-lab"></div>
          <div class="sim-box" data-sim="wave-lab"></div>
          <div class="sim-box" data-sim="numerology-lab"></div>
          <div class="sim-box" data-sim="shannon-lab"></div>
          <div class="sim-box" data-sim="network-arch"></div>
          <div class="sim-box" data-sim="packet-flow"></div>
        </div>
      </div>
    `;
    window.TelecomSims.mountAll(app);
  }

  /* ========================================================================
     5. РАЗДЕЛ «ТЕРМИНЫ И КАРТОЧКИ (FLASHCARDS)»
     ======================================================================== */
  function renderGlossary() {
    let view = "cards"; // cards | table
    let filter = "all"; // all | 01 | 02 | unknown
    let search = "";
    let deck = DATA.glossary.slice();
    let cardIdx = 0;
    let flipped = false;

    function getFilteredDeck() {
      return deck.filter(t => {
        if (filter === "01" && t.lesson !== "01") return false;
        if (filter === "02" && t.lesson !== "02") return false;
        if (filter === "unknown" && state.knownTerms[t.id]) return false;
        if (search) {
          const s = search.toLowerCase();
          return (
            t.term.toLowerCase().includes(s) ||
            t.orig.toLowerCase().includes(s) ||
            t.meaning.toLowerCase().includes(s) ||
            t.tag.toLowerCase().includes(s)
          );
        }
        return true;
      });
    }

    function render() {
      const list = getFilteredDeck();
      const knownCount = DATA.glossary.filter(t => state.knownTerms[t.id]).length;
      if (cardIdx >= list.length) cardIdx = 0;

      app.innerHTML = `
        <div class="wrap">
          <header class="masthead">
            <p class="eyebrow">CoachCHAT <span class="sep">/</span> словарь и память</p>
            <h1>Термины и карточки</h1>
            <p class="lede">Выучено <strong>${knownCount} из ${DATA.glossary.length}</strong> ключевых терминов. Переключайся между режимом карточек (Flashcards) и быстрым поиском по справочнику.</p>
          </header>

          <div class="glossary-toolbar">
            <div class="seg-group">
              <button type="button" class="seg-btn ${view === "cards" ? "active" : ""}" data-view="cards">Карточки (Flashcards)</button>
              <button type="button" class="seg-btn ${view === "table" ? "active" : ""}" data-view="table">Справочник (${DATA.glossary.length})</button>
            </div>

            <div class="filter-bar" style="margin:0;">
              <button type="button" class="filter-chip ${filter === "all" ? "active" : ""}" data-filter="all">Все</button>
              <button type="button" class="filter-chip ${filter === "01" ? "active" : ""}" data-filter="01">Занятие 01</button>
              <button type="button" class="filter-chip ${filter === "02" ? "active" : ""}" data-filter="02">Занятие 02</button>
              <button type="button" class="filter-chip ${filter === "unknown" ? "active" : ""}" data-filter="unknown">На повторение</button>
            </div>
          </div>

          ${view === "cards" ? renderCardsBody(list) : renderTableBody(list)}
        </div>
      `;

      app.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => {
        view = b.dataset.view;
        flipped = false;
        render();
      }));

      app.querySelectorAll("[data-filter]").forEach(b => b.addEventListener("click", () => {
        filter = b.dataset.filter;
        cardIdx = 0;
        flipped = false;
        render();
      }));

      if (view === "cards") {
        app.querySelector("[data-flip]")?.addEventListener("click", () => {
          flipped = !flipped;
          render();
        });
        app.querySelector('[data-cact="prev"]')?.addEventListener("click", () => {
          cardIdx = (cardIdx - 1 + list.length) % list.length;
          flipped = false;
          render();
        });
        app.querySelector('[data-cact="next"]')?.addEventListener("click", () => {
          cardIdx = (cardIdx + 1) % list.length;
          flipped = false;
          render();
        });
        app.querySelector('[data-cact="shuffle"]')?.addEventListener("click", () => {
          for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
          }
          cardIdx = 0; flipped = false;
          showToast("Карточки перемешаны");
          render();
        });
        app.querySelector('[data-cact="know"]')?.addEventListener("click", () => {
          const item = list[cardIdx];
          if (!item) return;
          state.knownTerms[item.id] = true;
          saveState();
          flipped = false;
          if (filter !== "unknown") cardIdx = (cardIdx + 1) % Math.max(1, list.length);
          render();
        });
        app.querySelector('[data-cact="repeat"]')?.addEventListener("click", () => {
          const item = list[cardIdx];
          if (!item) return;
          delete state.knownTerms[item.id];
          saveState();
          flipped = false;
          cardIdx = (cardIdx + 1) % Math.max(1, list.length);
          render();
        });
      } else {
        const searchIn = app.querySelector("[data-term-search]");
        if (searchIn) {
          searchIn.focus();
          searchIn.setSelectionRange(search.length, search.length);
          searchIn.addEventListener("input", () => {
            search = searchIn.value;
            render();
          });
        }
        app.querySelectorAll("[data-toggle-known]").forEach(btn => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.toggleKnown;
            if (state.knownTerms[id]) delete state.knownTerms[id];
            else state.knownTerms[id] = true;
            saveState();
            render();
          });
        });
      }
    }

    function renderCardsBody(list) {
      if (!list.length) {
        return `
          <div class="card" style="text-align:center; padding:40px 24px;">
            <h3>Все карточки в этом фильтре выучены!</h3>
            <p class="muted">Переключи фильтр на «Все», чтобы повторить весь словарь.</p>
          </div>
        `;
      }
      const item = list[cardIdx];
      const isKnown = !!state.knownTerms[item.id];

      return `
        <div class="flashcard-stage">
          <div class="flashcard-meta">
            <span class="mono small">Карточка <strong>${cardIdx + 1}</strong> / ${list.length}</span>
            <span class="tag">Занятие ${item.lesson} · ${item.tag}</span>
            <button type="button" class="btn-sm" data-cact="shuffle">⇄ Перемешать</button>
          </div>

          <button type="button" class="flashcard ${flipped ? "is-flipped" : ""} ${isKnown ? "is-known" : ""}" data-flip>
            <span class="fc-side-tag">${flipped ? "ОБЪЯСНЕНИЕ" : "ТЕРМИН · КЛИКНИ ЧТОБЫ ПЕРЕВЕРНУТЬ"}</span>
            ${!flipped ? `
              <strong class="fc-term">${item.term}</strong>
              <span class="fc-orig">${item.orig}</span>
            ` : `
              <strong class="fc-term small-term">${item.term}</strong>
              <p class="fc-meaning">${item.meaning}</p>
            `}
          </button>

          <div class="flashcard-controls">
            <button type="button" class="btn-sm" data-cact="prev">← Назад</button>
            <div class="fc-grade-group">
              <button type="button" class="btn-sm" data-cact="repeat">Повторить позже (1)</button>
              <button type="button" class="btn-sm btn-done" data-cact="know">✓ Знаю (2)</button>
            </div>
            <button type="button" class="btn-sm" data-cact="next">Дальше →</button>
          </div>
          <p class="small muted" style="text-align:center; margin-top:12px;">Горячие клавиши: <code>Пробел</code> — перевернуть, <code>1</code> — повторить, <code>2</code> — знаю, <code>←/→</code> — листать.</p>
        </div>
      `;
    }

    function renderTableBody(list) {
      return `
        <div class="search-row">
          <input type="search" class="search-input" data-term-search placeholder="Поиск по термину, расшифровке или смыслу…" value="${escapeHtml(search)}">
        </div>
        <table class="responsive">
          <thead>
            <tr><th>Термин</th><th>Оригинал</th><th>Смысл</th><th>Занятие</th><th>Статус</th></tr>
          </thead>
          <tbody>
            ${list.map(t => {
              const known = !!state.knownTerms[t.id];
              return `
                <tr>
                  <td data-label="Термин"><strong>${t.term}</strong></td>
                  <td data-label="Оригинал" class="muted">${t.orig}</td>
                  <td data-label="Смысл">${t.meaning}</td>
                  <td data-label="Занятие"><span class="tag">${t.lesson} · ${t.tag}</span></td>
                  <td data-label="Статус">
                    <button type="button" class="btn-xs ${known ? "btn-done" : ""}" data-toggle-known="${t.id}">
                      ${known ? "✓ Знаю" : "Учу"}
                    </button>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      `;
    }

    // Keyboard shortcuts for flashcards
    const onKey = (e) => {
      if (view !== "cards") return;
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      const list = getFilteredDeck();
      if (!list.length) return;
      if (e.code === "Space") {
        e.preventDefault();
        flipped = !flipped;
        render();
      } else if (e.key === "ArrowRight") {
        cardIdx = (cardIdx + 1) % list.length; flipped = false; render();
      } else if (e.key === "ArrowLeft") {
        cardIdx = (cardIdx - 1 + list.length) % list.length; flipped = false; render();
      } else if (e.key === "2") {
        const item = list[cardIdx];
        if (item) { state.knownTerms[item.id] = true; saveState(); flipped = false; render(); }
      } else if (e.key === "1") {
        const item = list[cardIdx];
        if (item) { delete state.knownTerms[item.id]; saveState(); flipped = false; cardIdx = (cardIdx + 1) % list.length; render(); }
      }
    };
    window.addEventListener("keydown", onKey);
    routeCleanup = () => window.removeEventListener("keydown", onKey);

    render();
  }

  /* ========================================================================
     РОУТЕР И ИНИЦИАЛИЗАЦИЯ
     ======================================================================== */
  function navigate() {
    if (routeCleanup) {
      routeCleanup();
      routeCleanup = null;
    }
    window.TelecomSims.cleanupAll();
    progressBar.style.width = "0";

    const hash = (location.hash || "#home").replace(/^#/, "");
    const route = ["home", "lesson-01", "lesson-02", "tests", "labs", "glossary"].includes(hash) ? hash : "home";

    // Highlight active nav links
    document.querySelectorAll("[data-route]").forEach(a => {
      a.classList.toggle("active", a.dataset.route === route);
    });

    // Close mobile nav
    const mNav = document.getElementById("mobile-nav");
    const mBtn = document.getElementById("mobile-menu-toggle");
    if (mNav) mNav.hidden = true;
    if (mBtn) mBtn.setAttribute("aria-expanded", "false");

    if (route === "home") renderHome();
    else if (route === "lesson-01" || route === "lesson-02") renderLesson(route);
    else if (route === "tests") renderTests();
    else if (route === "labs") renderLabs();
    else if (route === "glossary") renderGlossary();

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Global controls
  applyTheme(state.theme);
  updateMasteryUI();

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
    const q1 = state.quizScores["lesson-01"];
    const q2 = state.quizScores["lesson-02"];
    const qc = state.quizScores["cases"];
    const qe = state.quizScores["exam"];
    const lines = [
      `CoachCHAT · Отчёт о прогрессе (${new Date().toLocaleDateString("ru-RU")})`,
      `Общий прогресс: ${m.pct}%`,
      `• Тест 01 (Карта сети 2G–5G): ${q1 ? `${q1.best}/${q1.total}` : "не пройден"}`,
      `• Тест 02 (Сигналы и процессы): ${q2 ? `${q2.best}/${q2.total}` : "не пройден"}`,
      `• Кейсы по логам RAN: ${qc ? `${qc.best}/${qc.total}` : "не пройден"}`,
      `• Итоговый экзамен: ${qe ? `${qe.best}/${qe.total}` : "не пройден"}`,
      `• Самопроверка (открытые вопросы): ${m.openDone}/${m.openTotal}`,
      `• Термины (карточки): ${m.termsKnown}/${m.termsTotal}`
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      showToast("Отчёт скопирован в буфер — можно отправить в чат!");
    } catch (_) {
      prompt("Скопируй отчёт:", lines);
    }
  });

  document.getElementById("reset-progress-btn").addEventListener("click", () => {
    if (!confirm("Сбросить весь сохранённый прогресс по тестам, ответам и карточкам?")) return;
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
