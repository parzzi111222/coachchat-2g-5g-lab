/* ==========================================================================
   CoachCHAT · Circuit Theory Module Controller (circuits-app.js)
   Рендеринг 7-дневного плана, уроков, генератора задач РГЗ/экзамена,
   тестов, 7 симуляторов, всех 50 билетов (со случайным билетом) и шпаргалки.
   ========================================================================== */

window.CircuitsApp = (() => {
  const CD = window.CIRCUITS_DATA;

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function allCircuitQuestions() {
    const out = [];
    Object.values(CD.quizzes).forEach(qz => qz.questions.forEach(q => out.push(q)));
    return out;
  }

  function computeCircuitsMastery(state) {
    const cs = state.circuits;
    let qOk = 0, qTot = 0;
    Object.values(CD.quizzes).forEach(qz => {
      qTot += qz.questions.length;
      qOk += Math.min(qz.questions.length, cs.quizScores[qz.id]?.best || 0);
    });
    const tKnown = Object.values(cs.ticketsKnown).filter(Boolean).length;
    const tTot = CD.tickets.length;
    const dDone = Object.values(cs.daysDone).filter(Boolean).length;
    const weakCount = Object.keys(cs.weakSpots).length;

    const pct = Math.round(
      (qTot ? (qOk / qTot) * 50 : 0) +
      (tTot ? (tKnown / tTot) * 35 : 0) +
      (dDone / CD.days.length) * 15
    );
    return {
      pct: Math.min(100, pct),
      qOk, qTot, tKnown, tTot, dDone, weakCount,
      solvedProblems: cs.solvedProblems || 0
    };
  }

  function getDayStatus(state, dayId) {
    const cs = state.circuits;
    const qz = CD.quizzes[dayId];
    const sc = cs.quizScores[qz?.id];
    const tot = qz?.questions.length || 0;
    if (sc && tot > 0 && sc.best >= Math.ceil(tot * 0.8)) return { text: `сдан · ${sc.best}/${tot}`, cls: "done" };
    if (sc && sc.best > 0) return { text: `тест · ${sc.best}/${tot}`, cls: "progress" };
    if (cs.daysDone[dayId]) return { text: "пройден", cls: "progress" };
    return { text: "начать →", cls: "ready" };
  }

  /* ========================================================================
     ГЕНЕРАТОР ЗАДАЧ РГЗ И ЭКЗАМЕНА (6 ТИПОВ С ПОШАГОВЫМ РЕШЕНИЕМ)
     ======================================================================== */
  function generateCircuitProblem(kind = "mix") {
    const types = kind === "mix" ? ["dc", "complex", "rlc", "mutual", "resonance", "coupled"] : [kind];
    const pick = types[Math.floor(Math.random() * types.length)];

    if (pick === "dc") {
      const E = [12, 16, 20, 24, 30][Math.floor(Math.random() * 5)];
      const Ri = [2, 3, 4, 5, 6][Math.floor(Math.random() * 5)];
      const variant = Math.random() > 0.5;
      if (variant) {
        const ans = Number(((E * E) / (4 * Ri)).toFixed(2));
        return {
          cat: "Согласование · P_maxmax",
          prompt: `У реального источника <strong>E = ${E} В</strong> и внутреннее сопротивление <strong>R_i = ${Ri} Ом</strong>. Какую <strong>максимальную мощность P_maxmax</strong> он может отдать в нагрузку (в ваттах)?`,
          unit: "Вт", answer: ans, tol: Math.max(0.1, ans * 0.02),
          steps: `Условие максимума мощности: R_н = R_i = ${Ri} Ом. Тогда P_maxmax = E² / (4·R_i) = ${E * E} / (4·${Ri}) = <strong>${ans} Вт</strong> (при КПД 50%).`
        };
      }
      const Rn = [4, 6, 8, 10, 12][Math.floor(Math.random() * 5)];
      const I = Number((E / (Ri + Rn)).toFixed(2));
      return {
        cat: "Постоянный ток · Закон Ома",
        prompt: `К источнику <strong>E = ${E} В</strong> с внутренним сопротивлением <strong>R_i = ${Ri} Ом</strong> подключили нагрузку <strong>R_н = ${Rn} Ом</strong>. Найди ток в цепи <strong>I</strong> (в амперах, округли до сотых).`,
        unit: "А", answer: I, tol: 0.05,
        steps: `I = E / (R_i + R_н) = ${E} / (${Ri} + ${Rn}) = ${E} / ${Ri + Rn} ≈ <strong>${I} А</strong>.`
      };
    }

    if (pick === "complex") {
      const sub = Math.random();
      if (sub < 0.45) {
        // Quadrant angle trap!
        const cases = [
          { a: -4, b: 4, deg: 135, q: "II квадрант" },
          { a: -5, b: -5, deg: -135, degAlt: 225, q: "III квадрант" },
          { a: 6, b: -6, deg: -45, q: "IV квадрант" },
          { a: 3, b: 3, deg: 45, q: "I квадрант" }
        ];
        const c = cases[Math.floor(Math.random() * cases.length)];
        const sign = c.b >= 0 ? `+ j${c.b}` : `− j${Math.abs(c.b)}`;
        return {
          cat: "Задача 2 РГЗ · Аргумент комплекса",
          prompt: `Дана комплексная амплитуда <strong>U̇m = ${c.a} ${sign} В</strong>. Найди её фазу <strong>ψ</strong> в градусах (от −180° до +180°).`,
          unit: "°", answer: c.deg, altAnswer: c.degAlt, tol: 0.5,
          steps: `Точка (${c.a}; ${c.b}) лежит в <strong>${c.q}</strong>. ${c.a < 0 ? "Поскольку a < 0, к arctg(b/a) прибавляем/вычитаем 180°!" : "a > 0, берём arctg(b/a)."} Ответ: <strong>${c.deg}°</strong>${c.degAlt ? ` (или +${c.degAlt}°)` : ""}.`
        };
      }
      // Pythagorean modulus
      const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
      const [a, b, c] = triples[Math.floor(Math.random() * triples.length)];
      const sa = Math.random() > 0.5 ? a : -a;
      const sb = Math.random() > 0.5 ? b : -b;
      const sign = sb >= 0 ? `+ j${sb}` : `− j${Math.abs(sb)}`;
      return {
        cat: "Задача 2 РГЗ · Модуль комплекса",
        prompt: `Найди модуль (амплитуду) комплексного тока <strong>İm = ${sa} ${sign} А</strong>.`,
        unit: "А", answer: c, tol: 0.1,
        steps: `|İm| = √((${sa})² + (${sb})²) = √(${a * a} + ${b * b}) = √${c * c} = <strong>${c} А</strong>.`
      };
    }

    if (pick === "rlc") {
      const triples = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [15, 20, 25], [30, 40, 50]];
      const [R, Xnet, Z] = triples[Math.floor(Math.random() * triples.length)];
      const XC = 10 + Math.floor(Math.random() * 4) * 5;
      const XL = XC + Xnet;
      const U = Z * (1 + Math.floor(Math.random() * 4));
      const I = U / Z;
      return {
        cat: "Задача 3 РГЗ · Последовательная RLC",
        prompt: `В последовательной цепи <strong>R = ${R} Ом</strong>, <strong>X_L = ${XL} Ом</strong>, <strong>X_C = ${XC} Ом</strong>, действующее напряжение <strong>U = ${U} В</strong>. Найди действующий ток <strong>I</strong> (в амперах).`,
        unit: "А", answer: I, tol: 0.05,
        steps: `1) X = X_L − X_C = ${XL} − ${XC} = ${Xnet} Ом (активно-индуктивный характер).<br>2) |Z| = √(${R}² + ${Xnet}²) = ${Z} Ом.<br>3) I = U / |Z| = ${U} / ${Z} = <strong>${I} А</strong>.`
      };
    }

    if (pick === "mutual") {
      const L1 = [4, 9, 16, 25][Math.floor(Math.random() * 4)];
      const L2 = [4, 9, 16, 25][Math.floor(Math.random() * 4)];
      const root = Math.sqrt(L1 * L2);
      const k = [0.25, 0.5, 0.75][Math.floor(Math.random() * 3)];
      const M = Number((k * root).toFixed(2));
      const aiding = Math.random() > 0.5;
      const ans = Number((aiding ? L1 + L2 + 2 * M : L1 + L2 - 2 * M).toFixed(2));
      return {
        cat: "День 5 · Взаимная индукция",
        prompt: `Катушки <strong>L₁ = ${L1} мГн</strong> и <strong>L₂ = ${L2} мГн</strong> (взаимная <strong>M = ${M} мГн</strong>) включены последовательно <strong>${aiding ? "СОГЛАСНО" : "ВСТРЕЧНО"}</strong>. Чему равна эквивалентная индуктивность <strong>L_экв</strong> (в мГн)?`,
        unit: "мГн", answer: ans, tol: 0.1,
        steps: `При ${aiding ? "согласном (+)" : "встречном (−)"} включении: L_экв = L₁ + L₂ ${aiding ? "+" : "−"} 2M = ${L1} + ${L2} ${aiding ? "+" : "−"} 2·${M} = <strong>${ans} мГн</strong> (k = M/√(L₁L₂) = ${k}).`
      };
    }

    if (pick === "resonance") {
      const rho = [100, 150, 200, 250, 300, 400][Math.floor(Math.random() * 6)];
      const R = [5, 10, 20, 25][Math.floor(Math.random() * 4)];
      const Q = rho / R;
      const sub = Math.floor(Math.random() * 3);
      if (sub === 0) {
        const E = [2, 4, 5, 10][Math.floor(Math.random() * 4)];
        const Uc = Q * E;
        return {
          cat: "День 6 · Последовательный резонанс",
          prompt: `Последовательный контур имеет <strong>ρ = ${rho} Ом</strong>, потери <strong>R = ${R} Ом</strong>, ЭДС источника <strong>E = ${E} В</strong>. Найди напряжение на конденсаторе <strong>U_C</strong> при резонансе (в вольтах).`,
          unit: "В", answer: Uc, tol: 0.2,
          steps: `Добротность Q = ρ / R = ${rho} / ${R} = ${Q}. При резонансе U_C = U_L = Q · E = ${Q} · ${E} = <strong>${Uc} В</strong>.`
        };
      }
      if (sub === 1) {
        const R0 = Q * rho;
        return {
          cat: "День 6 · Параллельный контур 1-го вида",
          prompt: `Параллельный контур 1-го вида имеет <strong>ρ = ${rho} Ом</strong> и потери <strong>R = ${R} Ом</strong>. Найди его резонансное сопротивление <strong>R₀ = ρ²/R</strong> (в омах).`,
          unit: "Ом", answer: R0, tol: 1,
          steps: `Добротность Q = ρ/R = ${Q}. Резонансное сопротивление R₀ = ρ²/R = Q·ρ = ${Q} · ${rho} = <strong>${R0} Ом</strong> (максимум!).`
        };
      }
      const f0 = [200, 400, 500, 1000][Math.floor(Math.random() * 4)];
      const bw = Number((f0 / Q).toFixed(2));
      return {
        cat: "День 6 · Полоса пропускания контура",
        prompt: `Контур настроен на <strong>f₀ = ${f0} кГц</strong> с добротностью <strong>Q = ${Q}</strong>. Найди полосу пропускания <strong>2Δf₀,₇</strong> на уровне 0,707 (в кГц).`,
        unit: "кГц", answer: bw, tol: 0.1,
        steps: `2Δf₀,₇ = f₀ / Q = ${f0} / ${Q} = <strong>${bw} кГц</strong>.`
      };
    }

    // coupled
    const Q = [20, 25, 40, 50, 100][Math.floor(Math.random() * 5)];
    const kkr = Number((1 / Q).toFixed(3));
    return {
      cat: "День 7 · Билет №50 · Связанные контуры",
      prompt: `Два идентичных связанных контура имеют добротность <strong>Q = ${Q}</strong>. Чему равен <strong>критический коэффициент связи k_кр</strong>, выше которого АЧХ становится двугорбой?`,
      unit: "", answer: kkr, tol: 0.002,
      steps: `Критическая связь выполняется при k_св · Q = 1 → k_кр = 1 / Q = 1 / ${Q} = <strong>${kkr}</strong>.`
    };
  }

  function mountProblemGenerator(container, shared) {
    let kind = "mix";
    let task = null;
    let userVal = "";
    let checked = null;

    function nextTask() {
      const prevPrompt = task?.prompt;
      let cand = generateCircuitProblem(kind);
      for (let i = 0; i < 6 && prevPrompt && cand.prompt === prevPrompt; i++) {
        cand = generateCircuitProblem(kind);
      }
      task = cand;
      userVal = "";
      checked = null;
      render();
    }

    function render() {
      if (!task) task = generateCircuitProblem(kind);
      container.innerHTML = `
        <div class="formula-box">
          <div class="sim-header">
            <div>
              <span class="sim-kicker">ГЕНЕРАТОР ЗАДАЧ РГЗ И ЭКЗАМЕНА · РЕШЕНО: ${shared.state.circuits.solvedProblems || 0}</span>
              <h4 class="sim-title">${task.cat}</h4>
            </div>
            <div class="seg-group" style="flex-wrap:wrap;">
              <button type="button" class="seg-btn ${kind === "mix" ? "active" : ""}" data-gk="mix">Микс</button>
              <button type="button" class="seg-btn ${kind === "dc" ? "active" : ""}" data-gk="dc">DC / Pmax</button>
              <button type="button" class="seg-btn ${kind === "complex" ? "active" : ""}" data-gk="complex">РГЗ 1–2 (МКА)</button>
              <button type="button" class="seg-btn ${kind === "rlc" ? "active" : ""}" data-gk="rlc">РГЗ 3 (RLC)</button>
              <button type="button" class="seg-btn ${kind === "mutual" ? "active" : ""}" data-gk="mutual">Катушки M</button>
              <button type="button" class="seg-btn ${kind === "resonance" ? "active" : ""}" data-gk="resonance">Резонанс</button>
              <button type="button" class="seg-btn ${kind === "coupled" ? "active" : ""}" data-gk="coupled">Билет 50</button>
            </div>
          </div>

          <p class="quiz-question-text" style="font-size:17.5px; margin-bottom:14px;">${task.prompt}</p>

          <form class="numeric-form" data-cp-form>
            <div class="numeric-input-row">
              <input type="text" inputmode="decimal" class="num-input" data-cp-in placeholder="Введи число…" value="${escapeHtml(userVal)}">
              ${task.unit ? `<span class="num-unit">${task.unit}</span>` : ""}
              <button type="submit" class="btn-sm btn-accent">Проверить</button>
              <button type="button" class="btn-sm" data-cp-next>Новая задача →</button>
            </div>
          </form>

          ${checked !== null ? `
            <div class="feedback-banner ${checked ? "ok" : "err"}">
              <strong>${checked ? "✓ Верно! Задача взята!" : "✕ Пока не сошлось — разбери шаги:"}</strong>
              <p>${task.steps}</p>
            </div>
          ` : ""}
        </div>
      `;

      container.querySelectorAll("[data-gk]").forEach(b => b.addEventListener("click", () => { kind = b.dataset.gk; nextTask(); }));
      container.querySelector("[data-cp-next]").addEventListener("click", nextTask);
      container.querySelector("[data-cp-form]").addEventListener("submit", (e) => {
        e.preventDefault();
        userVal = container.querySelector("[data-cp-in]").value.trim();
        const num = parseFloat(userVal.replace(",", "."));
        if (Number.isNaN(num)) return;
        const firstTry = checked === null;
        const okMain = Math.abs(num - task.answer) <= task.tol;
        const okAlt = task.altAnswer !== undefined && Math.abs(num - task.altAnswer) <= task.tol;
        checked = okMain || okAlt;
        if (checked && firstTry) {
          shared.state.circuits.solvedProblems = (shared.state.circuits.solvedProblems || 0) + 1;
          shared.saveState();
        }
        render();
      });
    }
    render();
  }

  /* ========================================================================
     1. ГЛАВНАЯ ТЕОРИИ ЦЕПЕЙ (#circuits/home) — ПЛАН НА 7 ДНЕЙ С НУЛЯ
     ======================================================================== */
  function renderHome(app, shared) {
    const m = computeCircuitsMastery(shared.state);
    const lastId = CD.lessons[shared.state.circuits.lastDay] ? shared.state.circuits.lastDay : "day-01";
    const lastDay = CD.days.find(d => d.id === lastId) || CD.days[0];
    const lastSt = getDayStatus(shared.state, lastId);

    app.innerHTML = `
      <div class="wrap">
        <header class="masthead">
          <p class="eyebrow"><a href="#portal">Выбор предмета</a> <span class="sep">/</span> ${CD.meta.eyebrow}</p>
          <h1>${CD.meta.title}</h1>
          <p class="lede">${CD.meta.lede}</p>
          <div class="meta">
            <span class="chip">Темп: <strong>7 дней · 1,5–2 ч/день</strong></span>
            <span class="chip">Уровень старта: <strong>с полного нуля</strong></span>
            <span class="chip">Охват: <strong>50 билетов + 4 задачи РГЗ</strong></span>
          </div>
        </header>

        <section class="continue-banner">
          <div class="continue-main" style="border-left-color: var(--cyan);">
            <span class="mono-kicker" style="color: var(--cyan);">ПРОДОЛЖИТЬ ПОДГОТОВКУ К СЕССИИ</span>
            <h2>День ${lastDay.num}: ${lastDay.title}</h2>
            <p class="small" style="margin:6px 0 16px;">${lastDay.tickets} · Время: <strong>${lastDay.time}</strong> · Статус: <strong>${lastSt.text}</strong></p>
            <div class="continue-btns">
              <a class="btn-sm btn-accent" href="#circuits/${lastId}">Открыть День ${lastDay.num} →</a>
              <a class="btn-sm" href="#circuits/tickets?draw=1">🎲 Вытянуть билет экзамена</a>
              <a class="btn-sm" href="#circuits/tests?mode=drill">Решать задачи РГЗ</a>
            </div>
          </div>

          <div class="mastery-card" style="border-top-color: var(--cyan);">
            <div class="mastery-head">
              <span class="mono-kicker" style="color: var(--cyan);">ГОТОВНОСТЬ К ЭКЗАМЕНУ</span>
              <strong class="mastery-big">${m.pct}%</strong>
            </div>
            <div class="meter"><div class="meter-fill" style="width:${m.pct}%; background:var(--cyan);"></div></div>
            <div class="mastery-stats">
              <div><span>Тесты (7 дней)</span><strong>${m.qOk} / ${m.qTot}</strong></div>
              <div><span>Билеты выучено</span><strong>${m.tKnown} / ${m.tTot}</strong></div>
              <div><span>Решено задач</span><strong>${m.solvedProblems}</strong></div>
              <div><span>Слабые места</span><strong>${m.weakCount}</strong></div>
            </div>
          </div>
        </section>

        <div class="quick-actions-grid four-cols">
          <a class="quick-tile" href="#circuits/tests">
            <span class="r-k" style="color:var(--cyan);">Практика руками</span>
            <span class="r-t">Задачи и тесты</span>
            <span class="r-d">Генератор всех типов задач РГЗ + 42 вопроса по 7 дням и дневник ошибок.</span>
          </a>
          <a class="quick-tile" href="#circuits/tickets">
            <span class="r-k" style="color:var(--cyan);">Экзамен · 100%</span>
            <span class="r-t">50 билетов</span>
            <span class="r-d">Все 50 реальных экзаменационных вопросов с чёткими ответами и симулятором билета.</span>
          </a>
          <a class="quick-tile" href="#circuits/labs">
            <span class="r-k" style="color:var(--cyan);">Наглядно</span>
            <span class="r-t">7 симуляторов</span>
            <span class="r-d">ВАХ, комплексный вектор, RLC-диаграммы, МКТ/МУН, ФНЧ/ФВЧ, резонанс и 2 горба.</span>
          </a>
          <a class="quick-tile" href="#circuits/cheatsheet">
            <span class="r-k" style="color:var(--cyan);">1 лист · PDF</span>
            <span class="r-t">Шпаргалка ТЭЦ</span>
            <span class="r-d">Все формулы, мнемоника CIVIL, Кирхгоф, 4 метода и резонанс для печати.</span>
          </a>
        </div>

        <section class="section-block" style="margin-top:38px;">
          <div class="section-head-row">
            <h2>План на 7 дней (по 1,5–2 часа в день)</h2>
            <span class="mono small muted">Проходи строго по порядку — каждый день закрывает блок билетов</span>
          </div>

          <ol class="lesson-list">
            ${CD.days.map(d => {
              const st = getDayStatus(shared.state, d.id);
              return `
                <li class="is-available">
                  <span class="num" style="color:var(--cyan);">${d.num}</span>
                  <div>
                    <a class="title-link title" href="#circuits/${d.id}">${d.title}</a>
                    <div class="sub">${d.sub} · <strong>${d.time}</strong> · <span class="tag">${d.tickets}</span></div>
                    <p class="lesson-summary">${d.goal}</p>
                  </div>
                  <a class="status ${st.cls}" href="#circuits/${d.id}">${st.text}</a>
                </li>
              `;
            }).join("")}
          </ol>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     2. УРОК ДНЯ (day-01 .. day-07)
     ======================================================================== */
  function renderDay(app, dayId, shared) {
    const lesson = CD.lessons[dayId];
    if (!lesson) return renderHome(app, shared);

    shared.state.circuits.lastDay = dayId;
    shared.saveState();
    const st = getDayStatus(shared.state, dayId);
    const dayTickets = CD.tickets.filter(t => t.day === dayId);

    app.innerHTML = `
      <div class="lesson-layout">
        <aside class="lesson-sidebar">
          <div class="sidebar-sticky">
            <a class="back-link" href="#circuits/home">← План 7 дней</a>
            <div class="lesson-switcher">
              ${CD.days.map(d => `
                <a href="#circuits/${d.id}" class="ls-pill ${d.id === dayId ? "active" : ""} ${getDayStatus(shared.state, d.id).cls}" title="День ${d.num}: ${d.title}">${d.num}</a>
              `).join("")}
            </div>
            <div class="sidebar-label">ДЕНЬ ${lesson.num} · СОДЕРЖАНИЕ</div>
            <ol class="sidebar-toc">
              ${lesson.toc.map((t, i) => `
                <li><a href="#sec-${t.id}" data-scroll-target="${t.id}"><span class="toc-idx">${String(i + 1).padStart(2, "0")}</span><span>${t.title}</span></a></li>
              `).join("")}
            </ol>
            <div class="sidebar-actions">
              <button type="button" class="btn-sm full-w ${shared.state.circuits.daysDone[dayId] ? "btn-done" : ""}" id="c-mark-done">
                ${shared.state.circuits.daysDone[dayId] ? "✓ День пройден" : "Отметить день пройденным"}
              </button>
              <a class="btn-sm full-w" href="#circuits/tickets?day=${dayId}">Билеты дня (${dayTickets.length}) →</a>
            </div>
          </div>
        </aside>

        <article class="wrap lesson">
          <header class="masthead">
            <p class="eyebrow"><a href="#circuits/home">Теория цепей</a> <span class="sep">/</span> день ${lesson.num} из 7</p>
            <h1>${lesson.title}</h1>
            <p class="lede">${lesson.lede}</p>
            <div class="meta">
              ${lesson.chips.map(c => `<span class="chip">${c.k}: <strong>${c.v}</strong></span>`).join("")}
              <span class="chip status-chip-${st.cls}">Статус: <strong>${st.text}</strong></span>
            </div>
          </header>

          <div class="callout memo">
            <p class="label">Главная суть дня</p>
            <p>${lesson.memo}</p>
          </div>
          <div class="callout why">
            <p class="label">Зачем на экзамене и в РГЗ</p>
            <p>${lesson.why}</p>
          </div>

          <nav class="toc mobile-toc"><p class="label">В этом дне</p><ol>
            ${lesson.toc.map(t => `<li><a href="#sec-${t.id}" data-scroll-target="${t.id}">${t.title}</a></li>`).join("")}
          </ol></nav>

          ${lesson.bodyHtml}

          <div class="footer-nav">
            ${lesson.prevDay ? `<a href="#circuits/${lesson.prevDay.id}">${lesson.prevDay.label}</a>` : `<a href="#circuits/home">← План 7 дней</a>`}
            ${lesson.nextDay ? `<a href="#circuits/${lesson.nextDay.id}">${lesson.nextDay.label}</a>` : `<a href="#circuits/tickets?draw=1">🎲 Симулятор экзамена (50 билетов) →</a>`}
          </div>
        </article>
      </div>
    `;

    app.querySelectorAll("[data-scroll-target]").forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        document.getElementById(link.dataset.scrollTarget)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    const markBtn = document.getElementById("c-mark-done");
    markBtn?.addEventListener("click", () => {
      shared.state.circuits.daysDone[dayId] = !shared.state.circuits.daysDone[dayId];
      shared.saveState();
      markBtn.textContent = shared.state.circuits.daysDone[dayId] ? "✓ День пройден" : "Отметить день пройденным";
      markBtn.classList.toggle("btn-done", !!shared.state.circuits.daysDone[dayId]);
      shared.showToast(shared.state.circuits.daysDone[dayId] ? `День ${lesson.num} отмечен пройденным!` : "Отметка снята");
    });

    window.CircuitSims.mountAll(app);

    const qSlot = app.querySelector("[data-cquiz]");
    if (qSlot && CD.quizzes[dayId]) {
      shared.mountQuizRunner(qSlot, {
        quizId: CD.quizzes[dayId].id,
        questions: CD.quizzes[dayId].questions,
        mode: "practice",
        compact: false,
        storeScope: "circuits"
      });
    }

    // Scroll spy
    const headings = lesson.toc.map(t => document.getElementById(t.id)).filter(Boolean);
    const tocLinks = Array.from(app.querySelectorAll(".sidebar-toc a"));
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const ratio = max > 0 ? doc.scrollTop / max : 0;
      document.getElementById("read-progress").style.width = `${(Math.min(1, Math.max(0, ratio)) * 100).toFixed(2)}%`;
      let cur = headings[0]?.id;
      for (const h of headings) if (h.getBoundingClientRect().top <= 130) cur = h.id;
      tocLinks.forEach(a => a.classList.toggle("active", a.dataset.scrollTarget === cur));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }

  /* ========================================================================
     3. ЗАДАЧИ И ТЕСТЫ (#circuits/tests)
     ======================================================================== */
  function renderTests(app, params, shared) {
    const cs = shared.state.circuits;

    function renderCatalog() {
      const weakIds = Object.keys(cs.weakSpots).filter(id => allCircuitQuestions().some(q => q.id === id));

      const scoreBadge = (qid, tot) => {
        const s = cs.quizScores[qid];
        if (!s) return `<span class="badge">Не пройден</span>`;
        return `<span class="badge ${s.best >= Math.ceil(tot * 0.8) ? "badge-ok" : "badge-warn"}">Лучший: ${s.best}/${tot}</span>`;
      };

      app.innerHTML = `
        <div class="wrap">
          <header class="masthead">
            <p class="eyebrow"><a href="#circuits/home">Теория цепей</a> <span class="sep">/</span> практика и проверка</p>
            <h1>Задачи РГЗ и тесты по ТЭЦ</h1>
            <p class="lede">Решай бесконечный генератор типовых задач (как на экзамене и в РГЗ), проходи тесты по всем 7 дням и добивай слабые места.</p>
          </header>

          <section class="weak-panel ${weakIds.length ? "has-weak" : ""}">
            <div>
              <span class="mono-kicker">ДНЕВНИК СЛАБЫХ МЕСТ (ТЭЦ)</span>
              <h3>${weakIds.length ? `Вопросов к отработке: ${weakIds.length}` : "Ошибок нет — чистый лист!"}</h3>
              <p class="small" style="margin:4px 0 0;">Ошибки из тестов по теории цепей автоматически копятся здесь и исчезают после верного ответа.</p>
            </div>
            <div class="weak-actions">
              ${weakIds.length ? `<button type="button" class="btn-sm btn-accent" data-cstart="weak">Отработать ошибки (${weakIds.length}) →</button>` : ""}
              <button type="button" class="btn-sm btn-accent" data-cstart="exam">Итоговый тест (20 вопр.) →</button>
            </div>
          </section>

          <section id="c-drill-section" style="margin:26px 0 36px;">
            <div id="c-problem-gen-slot"></div>
          </section>

          <h2>Тесты по каждому дню подготовки</h2>
          <div class="test-cards-grid">
            ${CD.days.map(d => {
              const qz = CD.quizzes[d.id];
              return `
                <div class="test-card">
                  <div class="test-card-top">
                    <span class="mono-kicker" style="color:var(--cyan);">ДЕНЬ ${d.num} · ${d.tickets}</span>
                    ${scoreBadge(qz.id, qz.questions.length)}
                  </div>
                  <h3>${qz.shortTitle}</h3>
                  <p class="small">${qz.desc}</p>
                  <div class="test-card-foot">
                    <span class="mono small muted">${qz.questions.length} вопросов</span>
                    <button type="button" class="btn-sm btn-accent" data-cstart="${d.id}">Начать →</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;

      mountProblemGenerator(document.getElementById("c-problem-gen-slot"), shared);
      app.querySelectorAll("[data-cstart]").forEach(b => b.addEventListener("click", () => startQuiz(b.dataset.cstart)));
      if (params.get("mode") === "drill") {
        document.getElementById("c-drill-section")?.scrollIntoView({ behavior: "smooth" });
      }
    }

    function startQuiz(key) {
      let qz, mode = "practice", isWeak = false;
      if (key === "weak") {
        const list = Object.keys(cs.weakSpots).map(id => allCircuitQuestions().find(q => q.id === id)).filter(Boolean);
        if (!list.length) { shared.showToast("Ошибок нет!"); return renderCatalog(); }
        qz = { id: null, title: `Отработка ошибок по ТЭЦ (${list.length})`, questions: list };
        isWeak = true;
      } else if (key === "exam") {
        const pool = allCircuitQuestions();
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
        }
        qz = { id: "c-exam", title: "Итоговый экзаменационный тест по ТЭЦ (20 вопросов)", questions: pool.slice(0, 20) };
        mode = "exam";
      } else {
        qz = CD.quizzes[key];
      }

      app.innerHTML = `
        <div class="wrap">
          <header class="masthead" style="margin-bottom:20px;">
            <p class="eyebrow"><a href="#circuits/tests" data-cback>Задачи и тесты</a> <span class="sep">/</span> прохождение</p>
            <h1 style="font-size:clamp(26px,4vw,40px); max-width:none;">${qz.title}</h1>
          </header>
          <div id="c-active-quiz"></div>
        </div>
      `;
      app.querySelector("[data-cback]").addEventListener("click", (e) => { e.preventDefault(); renderCatalog(); });

      shared.mountQuizRunner(document.getElementById("c-active-quiz"), {
        quizId: qz.id,
        questions: qz.questions,
        mode,
        isWeakDrill: isWeak,
        storeScope: "circuits",
        onBack: () => renderCatalog()
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    renderCatalog();
  }

  /* ========================================================================
     4. ЛАБОРАТОРИЯ ТЭЦ (#circuits/labs) — ВСЕ 7 СИМУЛЯТОРОВ
     ======================================================================== */
  function renderLabs(app) {
    app.innerHTML = `
      <div class="wrap">
        <header class="masthead">
          <p class="eyebrow"><a href="#circuits/home">Теория цепей</a> <span class="sep">/</span> интерактивная лаборатория</p>
          <h1>7 симуляторов Теории Цепей</h1>
          <p class="lede">Вся наглядная физика семестра: ВАХ источника, перевод синусоида ↔ комплекс, треугольник сопротивлений, 4 метода расчёта, фильтры, резонанс и двугорбая АЧХ.</p>
        </header>
        <div class="labs-stack">
          <div class="sim-box" data-csim="phasor-lab"></div>
          <div class="sim-box" data-csim="rlc-vector-lab"></div>
          <div class="sim-box" data-csim="methods-solver-lab"></div>
          <div class="sim-box" data-csim="resonance-lab"></div>
          <div class="sim-box" data-csim="coupled-lab"></div>
          <div class="sim-box" data-csim="filter-bode-lab"></div>
          <div class="sim-box" data-csim="dc-source-lab"></div>
        </div>
      </div>
    `;
    window.CircuitSims.mountAll(app);
  }

  /* ========================================================================
     5. ВСЕ 50 ЭКЗАМЕНАЦИОННЫХ БИЛЕТОВ + СИМУЛЯТОР БИЛЕТА (#circuits/tickets)
        С ПОДДЕРЖКОЙ ОБЫЧНОГО РЕЖИМА И АВТОПРОВЕРКИ GEMINI AI!
     ======================================================================== */
  function renderTickets(app, params, shared) {
    let dayFilter = params.get("day") || "all";
    let search = "";
    let drawnTicket = params.get("draw") === "1" ? drawRandomTicket() : null;
    const AI = window.AIGrader;
    const aiLoading = {};
    const aiErrors = {};
    const localChecked = {};
    const openPractice = {};

    if (!shared.state.circuits.ticketAnswers) shared.state.circuits.ticketAnswers = {};
    if (!shared.state.circuits.ticketAiReviews) shared.state.circuits.ticketAiReviews = {};

    function drawRandomTicket() {
      const part1 = CD.tickets.slice(0, 25);
      const part2 = CD.tickets.slice(25);
      return {
        q1: part1[Math.floor(Math.random() * part1.length)],
        q2: part2[Math.floor(Math.random() * part2.length)],
        problem: generateCircuitProblem("mix")
      };
    }

    function renderTicketCheckBlock(t, prefix) {
      const key = `${prefix}-${t.n}`;
      const aiOn = !!(AI && AI.isAiActive());
      const ans = shared.state.circuits.ticketAnswers[t.n] || "";
      const rev = shared.state.circuits.ticketAiReviews[t.n] || null;
      const busy = !!aiLoading[t.n];
      const err = aiErrors[t.n] || "";
      const isLoc = !!localChecked[t.n];

      return `
        <div class="ticket-practice-body">
          <textarea class="open-input" rows="2" placeholder="Напиши ответ на вопрос № ${t.n} своими словами (формулы, определения, условия)…" data-t-ans="${t.n}">${escapeHtml(ans)}</textarea>
          <div class="open-btn-bar">
            ${aiOn ? `
              <button type="button" class="btn-xs btn-accent" data-t-ai="${t.n}" ${busy ? "disabled" : ""}>
                ${busy ? "✦ Gemini проверяет…" : (rev ? "✦ Обновить AI-оценку" : "✦ Проверить с Gemini")}
              </button>
              <button type="button" class="btn-xs" data-t-loc="${t.n}" ${busy ? "disabled" : ""}>Сверить локально</button>
            ` : `
              <button type="button" class="btn-xs btn-accent" data-t-loc="${t.n}">Сверить с эталоном</button>
              <button type="button" class="btn-xs" data-t-ai-cfg>✦ Включить Gemini AI</button>
            `}
          </div>

          ${err ? `
            <div class="ai-error-box">
              <span class="mono-kicker">ОШИБКА GEMINI API</span>
              <p>${escapeHtml(err)}</p>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn-xs btn-accent" data-t-ai-cfg>⚙ Настроить ключ / прокси</button>
                <button type="button" class="btn-xs" data-t-loc="${t.n}">Сверить локально</button>
              </div>
            </div>
          ` : ""}

          ${(rev || isLoc) ? `
            <div class="open-review-card" id="rev-${key}">
              ${rev && AI ? AI.renderAiReviewHtml(rev) : ""}
              ${!rev && isLoc ? `
                <div class="open-review-row">
                  <span class="mono-kicker">ТВОЙ ОТВЕТ</span>
                  <p>${ans.trim() ? escapeHtml(ans) : "<em class='muted'>Пусто — попробуй сначала сформулировать ответ сам.</em>"}</p>
                </div>
              ` : ""}
              <div class="open-review-row">
                <span class="mono-kicker">ЭТАЛОННЫЙ ОТВЕТ (БИЛЕТ № ${t.n})</span>
                <p>${t.a}</p>
              </div>
            </div>
          ` : ""}
        </div>
      `;
    }

    function render() {
      const known = shared.state.circuits.ticketsKnown;
      const knownCount = CD.tickets.filter(t => known[t.n]).length;
      const aiOn = !!(AI && AI.isAiActive());
      const aiCfg = AI ? AI.getConfig() : null;
      const aiModel = AI ? AI.getEffectiveModel() : "";

      const filtered = CD.tickets.filter(t => {
        if (dayFilter === "unknown" && known[t.n]) return false;
        if (dayFilter.startsWith("day-") && t.day !== dayFilter) return false;
        if (search) {
          const s = search.toLowerCase();
          return (`${t.n} ${t.q} ${t.a}`).toLowerCase().includes(s);
        }
        return true;
      });

      app.innerHTML = `
        <div class="wrap" data-tickets-root>
          <header class="masthead">
            <p class="eyebrow"><a href="#circuits/home">Теория цепей</a> <span class="sep">/</span> официальный список</p>
            <div class="section-head-row">
              <h1>50 экзаменационных вопросов</h1>
              <button type="button" class="btn-sm btn-accent" id="draw-ticket-btn">🎲 Вытянуть случайный билет</button>
            </div>
            <p class="lede">Выучено <strong>${knownCount} из 50</strong> вопросов. Отвечай письменно в обычном режиме или с автооценкой через Gemini AI.</p>
          </header>

          <div class="ai-mode-bar ${aiOn ? "is-ai-on" : ""}">
            <div class="ai-mode-bar-text">
              <strong>${aiOn
                ? `✦ AI-экзаменатор Gemini (${escapeHtml(aiModel)}${aiCfg?.proxyUrl?.trim() ? " · прокси" : ""})`
                : "Обычный режим (самопроверка билетов без API)"}</strong>
              <span>${aiOn
                ? `Отвечай на любой билет письменно — Gemini проверит формулы, поставит оценку 0–10 и сам отметит «✓ Знаю» от ${aiCfg?.passThreshold || 7}/10.`
                : "Можно отвечать вслух/письменно и сверять с эталоном, либо подключить бесплатный ключ Gemini (с поддержкой прокси) для автооценки."}</span>
            </div>
            <div class="ai-mode-bar-actions">
              ${aiOn ? `
                <button type="button" class="btn-xs" data-t-ai-cfg>⚙ Настроить / Прокси</button>
                <button type="button" class="btn-xs" data-t-ai-off>Обычный режим</button>
              ` : `
                <button type="button" class="btn-xs btn-accent" data-t-ai-cfg>✦ Подключить Gemini AI</button>
              `}
            </div>
          </div>

          ${drawnTicket ? `
            <section class="exam-ticket-box">
              <div class="sim-header" style="margin-bottom:12px;">
                <div>
                  <span class="sim-kicker" style="color:var(--cyan);">СИМУЛЯТОР ЭКЗАМЕНА · БИЛЕТ СФОРМИРОВАН</span>
                  <h4 class="sim-title">2 теоретических вопроса + 1 расчётная задача</h4>
                </div>
                <div style="display:flex; gap:8px;">
                  <button type="button" class="btn-sm btn-accent" id="redraw-btn">↻ Другой билет</button>
                  <button type="button" class="btn-sm" id="close-draw-btn">Скрыть</button>
                </div>
              </div>
              <div class="ticket-draw-list">
                <div class="ticket-draw-item">
                  <strong>Вопрос 1 (№ ${drawnTicket.q1.n}):</strong> ${drawnTicket.q1.q}
                  ${renderTicketCheckBlock(drawnTicket.q1, "draw1")}
                  <details style="margin-top:8px;"><summary>Эталонный ответ</summary><p class="answer">${drawnTicket.q1.a}</p></details>
                </div>
                <div class="ticket-draw-item">
                  <strong>Вопрос 2 (№ ${drawnTicket.q2.n}):</strong> ${drawnTicket.q2.q}
                  ${renderTicketCheckBlock(drawnTicket.q2, "draw2")}
                  <details style="margin-top:8px;"><summary>Эталонный ответ</summary><p class="answer">${drawnTicket.q2.a}</p></details>
                </div>
                <div class="ticket-draw-item">
                  <strong>Задача (${drawnTicket.problem.cat}):</strong> ${drawnTicket.problem.prompt}
                  <details style="margin-top:6px;"><summary>Пошаговое решение</summary><p class="answer">${drawnTicket.problem.steps}</p></details>
                </div>
              </div>
            </section>
          ` : ""}

          <div class="glossary-toolbar">
            <div class="filter-bar" style="margin:0;">
              <button type="button" class="filter-chip ${dayFilter === "all" ? "active" : ""}" data-df="all">Все 50</button>
              <button type="button" class="filter-chip ${dayFilter === "unknown" ? "active" : ""}" data-df="unknown">Не выучено (${50 - knownCount})</button>
              ${CD.days.map(d => `<button type="button" class="filter-chip ${dayFilter === d.id ? "active" : ""}" data-df="${d.id}">День ${d.num}</button>`).join("")}
            </div>
          </div>

          <div class="search-row">
            <input type="search" class="search-input" id="ticket-search" placeholder="Поиск по номеру, термину или формуле среди 50 вопросов…" value="${escapeHtml(search)}">
          </div>

          <div class="tickets-list">
            ${filtered.map(t => {
              const isOk = !!known[t.n];
              const rev = shared.state.circuits.ticketAiReviews[t.n];
              const isOpen = !!(openPractice[t.n] || rev || aiErrors[t.n] || localChecked[t.n]);
              return `
                <div class="ticket-card ${isOk ? "is-known" : ""}">
                  <div class="ticket-head">
                    <span class="ticket-num">№ ${String(t.n).padStart(2, "0")}</span>
                    <div class="ticket-q-wrap">
                      <strong>${t.q}</strong>
                      <div class="ticket-meta">
                        <a class="tag" href="#circuits/${t.day}" style="text-decoration:none;">День ${t.day.slice(-2)} ↗</a>
                        ${rev ? `<span class="badge ${rev.passed ? "badge-ok" : "badge-warn"}">Gemini: ${rev.score}/10</span>` : ""}
                        <button type="button" class="btn-xs ${isOk ? "btn-done" : ""}" data-tk="${t.n}">
                          ${isOk ? "✓ Знаю" : "Отметить «Знаю»"}
                        </button>
                      </div>
                    </div>
                  </div>
                  <details class="ticket-practice" data-t-prac="${t.n}" ${isOpen ? "open" : ""}>
                    <summary>${aiOn ? "✦ Написать и проверить ответ с Gemini" : "✍ Написать и проверить свой ответ"}</summary>
                    ${renderTicketCheckBlock(t, "list")}
                  </details>
                  <details class="ticket-ans">
                    <summary>Показать чёткий ответ и формулы</summary>
                    <p>${t.a}</p>
                  </details>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;

      document.getElementById("draw-ticket-btn")?.addEventListener("click", () => { drawnTicket = drawRandomTicket(); render(); });
      document.getElementById("redraw-btn")?.addEventListener("click", () => { drawnTicket = drawRandomTicket(); render(); });
      document.getElementById("close-draw-btn")?.addEventListener("click", () => { drawnTicket = null; render(); });

      app.querySelectorAll("[data-t-ai-cfg]").forEach(b => b.addEventListener("click", () => AI?.openSettingsModal(shared.showToast)));
      app.querySelector("[data-t-ai-off]")?.addEventListener("click", () => {
        AI?.saveConfig({ mode: "local" });
        shared.showToast("Переключено на обычный режим (без API)");
      });

      app.querySelectorAll("[data-t-prac]").forEach(det => {
        det.addEventListener("toggle", () => {
          openPractice[Number(det.dataset.tPrac)] = det.open;
        });
      });

      app.querySelectorAll("[data-t-ans]").forEach(ta => {
        ta.addEventListener("input", () => {
          const n = Number(ta.dataset.tAns);
          shared.state.circuits.ticketAnswers[n] = ta.value;
          shared.saveState();
        });
      });

      app.querySelectorAll("[data-t-loc]").forEach(b => {
        b.addEventListener("click", () => {
          const n = Number(b.dataset.tLoc);
          delete aiErrors[n];
          localChecked[n] = true;
          openPractice[n] = true;
          render();
        });
      });

      app.querySelectorAll("[data-t-ai]").forEach(b => {
        b.addEventListener("click", async () => {
          const n = Number(b.dataset.tAi);
          const ticket = CD.tickets.find(x => x.n === n);
          if (!ticket || !AI) return;
          aiLoading[n] = true;
          openPractice[n] = true;
          delete aiErrors[n];
          render();

          try {
            const review = await AI.gradeAnswer({
              subject: "Теория электрических цепей (Ч. 1, подготовка к экзамену)",
              question: `Экзаменационный вопрос № ${ticket.n}: ${ticket.q}`,
              referenceAnswer: ticket.a,
              studentAnswer: shared.state.circuits.ticketAnswers[n] || ""
            });
            shared.state.circuits.ticketAiReviews[n] = review;
            if (review.passed) shared.state.circuits.ticketsKnown[n] = true;
            shared.saveState();
            shared.showToast(review.passed
              ? `✦ Gemini: ${review.score}/10 — Билет № ${n} засчитан!`
              : `Gemini: ${review.score}/10 — Доработай формулы и проверь снова`);
          } catch (err) {
            aiErrors[n] = err?.message || "Ошибка при обращении к Gemini API.";
          } finally {
            delete aiLoading[n];
            render();
          }
        });
      });

      app.querySelectorAll("[data-df]").forEach(b => b.addEventListener("click", () => { dayFilter = b.dataset.df; render(); }));
      const sIn = document.getElementById("ticket-search");
      if (sIn) {
        sIn.addEventListener("input", () => { search = sIn.value; render(); });
        if (search) { sIn.focus(); sIn.setSelectionRange(search.length, search.length); }
      }
      app.querySelectorAll("[data-tk]").forEach(b => {
        b.addEventListener("click", () => {
          const n = Number(b.dataset.tk);
          shared.state.circuits.ticketsKnown[n] = !shared.state.circuits.ticketsKnown[n];
          shared.saveState();
          render();
        });
      });
    }

    if (AI) {
      const unsub = AI.onChange(() => {
        if (!app.querySelector("[data-tickets-root]")) { unsub(); return; }
        render();
      });
    }
    render();
  }

  /* ========================================================================
     6. ШПАРГАЛКА-ОДНОСТРАНИЧНИК ПО ТЭЦ (#circuits/cheatsheet) — ПЕЧАТЬ / PDF
     ======================================================================== */
  function renderCheatsheet(app) {
    app.innerHTML = `
      <div class="wrap cheatsheet-page">
        <header class="masthead">
          <p class="eyebrow"><a href="#circuits/home">Теория цепей</a> <span class="sep">/</span> шпаргалка к экзамену</p>
          <div class="section-head-row">
            <h1>Шпаргалка по Теории Цепей (Ч. 1)</h1>
            <button type="button" class="btn-sm btn-accent no-print" id="c-print-btn">⎙ Печать / Сохранить PDF</button>
          </div>
          <p class="lede">Все ключевые формулы, правила знаков, мнемоники и таблицы 1-й части ТЭЦ на одном листе.</p>
        </header>

        <h2 style="margin-top:20px;">1. Элементы, МКА и мнемоника CIVIL</h2>
        <div class="formula-cards-grid">
          <div class="fcard"><span>Резистор R</span><code>u = R·i · Z = R</code><small>φ = 0° · PA = UI = RI² ≥ 0</small></div>
          <div class="fcard"><span>Индуктивность L</span><code>u = L·di/dt · Z = jωL</code><small>DC: КЗ · AC: U опережает I (+90°) · PQ &gt; 0</small></div>
          <div class="fcard"><span>Ёмкость C</span><code>i = C·du/dt · Z = −j/(ωC)</code><small>DC: разрыв · AC: I опережает U (−90°) · PQ &lt; 0</small></div>
          <div class="fcard"><span>Перевод синуса и RMS</span><code>sin α = cos(α−90°)</code><small>U = Um/√2 · j² = −1 · 1/j = −j · a&lt;0 → +180°</small></div>
          <div class="fcard"><span>Топология и Кирхгоф</span><code>1ЗК: q−1 · 2ЗК: p−q+1</code><small>Исключение: E → КЗ (Ri=0), J → разрыв (Ri=∞)</small></div>
          <div class="fcard"><span>Мощность и согласование</span><code>P̃S = U̇·İ* = PA + jPQ</code><small>Pmax: Zн = Zi* → E²/(4ri), КПД = 50%</small></div>
        </div>

        <h2>2. Сравнение 4 методов расчёта сложных цепей</h2>
        <table class="responsive">
          <thead><tr><th>Метод</th><th>Число уравнений</th><th>Когда выбирать</th><th>Главное правило</th></tr></thead>
          <tbody>
            <tr><td data-label="Метод"><strong>МКТ (Контурных токов)</strong></td><td data-label="Уравнений"><code>N = p − q + 1</code></td><td data-label="Когда">Мало контуров, много узлов</td><td data-label="Правило">Z_kk с «+»; Z_km с «+» при сонаправленных токах, «−» при встречных; ветвь с J — только в 1 контуре!</td></tr>
            <tr><td data-label="Метод"><strong>МУН (Узловых напряжений)</strong></td><td data-label="Уравнений"><code>M = q − 1</code></td><td data-label="Когда">Мало узлов (особенно 2 узла!)</td><td data-label="Правило">Один узел = 0; Y_kk с «+», Y_km с «−». Для 2 узлов: <code>φA = (ΣEY + ΣJ)/ΣY</code></td></tr>
            <tr><td data-label="Метод"><strong>Наложения</strong></td><td data-label="Уравнений">По числу источников</td><td data-label="Когда">Источники разных частот</td><td data-label="Правило">E → КЗ, J → разрыв. Складываем токи и напряжения, <strong>но НЕ мощности</strong>!</td></tr>
            <tr><td data-label="Метод"><strong>Тевенена (Экв. ист.)</strong></td><td data-label="Уравнений">1 (для одной ветви)</td><td data-label="Когда">Нужен ток одной ветви Zн</td><td data-label="Правило"><code>Iн = Uхх / (Zвх + Zн)</code> (Uхх при обрыве Zн, Zвх при пассивной цепи)</td></tr>
          </tbody>
        </table>

        <h2>3. Взаимоиндукция, трансформатор и RC-фильтры</h2>
        <div class="formula-cards-grid">
          <div class="fcard"><span>Связанные катушки</span><code>Lэкв = L1 + L2 ± 2M</code><small>k = M/√(L1L2) ≤ 1 · «+» согласное, «−» встречное</small></div>
          <div class="fcard"><span>Линейный трансформатор</span><code>Zвн = (ωM)² / (Z2 + Zн)</code><small>Zвх = Z1 + Zвн · Идеальный: U1/U2 = n, Zвх = n²Zн</small></div>
          <div class="fcard"><span>RC-ФНЧ / ФВЧ</span><code>ωср = 1 / (RC)</code><small>На ωср: K = 1/√2 ≈ 0,707; ФНЧ φ = −45°, ФВЧ +45°</small></div>
        </div>

        <h2>4. Колебательные контуры (Билеты № 36–50)</h2>
        <table class="responsive">
          <thead><tr><th>Тип контура</th><th>Главные формулы</th><th>На резонансе (ω₀ = 1/√LC)</th><th>Характер / особенность</th></tr></thead>
          <tbody>
            <tr><td data-label="Тип"><strong>Последовательный</strong></td><td data-label="Формулы"><code>ρ = √(L/C)</code> · <code>Q = ρ/R</code> · <code>2Δω₀,₇ = ω₀/Q</code></td><td data-label="Резонанс"><code>|Z| мин = R</code> · <code>I макс = E/R</code> · <code>UL = UC = Q·E</code></td><td data-label="Характер">ω&lt;ω₀: ёмкостный · ω&gt;ω₀: индуктивный</td></tr>
            <tr><td data-label="Тип"><strong>Параллельный 1-го вида</strong></td><td data-label="Формулы"><code>R₀ = ρ²/R = Q·ρ</code></td><td data-label="Резонанс"><code>|Z| макс = R₀</code> · <code>I мин</code></td><td data-label="Характер">ω&lt;ω₀: индуктивный · ω&gt;ω₀: ёмкостный</td></tr>
            <tr><td data-label="Тип"><strong>Параллельный 2-го и 3-го вида</strong></td><td data-label="Формулы"><code>R₀' = m² · R₀</code> (m &lt; 1)</td><td data-label="Резонанс">Частичное включение снижает R₀ в m² раз</td><td data-label="Характер">2-й вид (L-дел.): <code>ωп &gt; ω₀</code> · 3-й вид (C-дел.): <code>ωп &lt; ω₀</code></td></tr>
            <tr><td data-label="Тип"><strong>Связанные контуры</strong></td><td data-label="Формулы"><code>kкр = 1/Q</code> · <code>ξ = ±√((kсв·Q)²−1)</code></td><td data-label="Резонанс">kсв = kкр → плоская вершина = 1</td><td data-label="Характер">kсв &gt; kкр → <strong>ДВУГОРБАЯ АЧХ</strong> с провалом в центре!</td></tr>
          </tbody>
        </table>
      </div>
    `;
    document.getElementById("c-print-btn")?.addEventListener("click", () => window.print());
  }

  return {
    computeCircuitsMastery,
    allCircuitQuestions,
    renderHome,
    renderDay,
    renderTests,
    renderLabs,
    renderTickets,
    renderCheatsheet
  };
})();
