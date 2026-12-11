/* ==========================================================================
   CoachCHAT · Interactive Telecom Simulators (sims.js)
   7 интерактивных визуализаторов и лабораторий без внешних зависимостей.
   ========================================================================== */

window.TelecomSims = (() => {
  const activeCleanups = [];

  function registerCleanup(fn) {
    activeCleanups.push(fn);
  }

  function cleanupAll() {
    while (activeCleanups.length) {
      try { activeCleanups.pop()(); } catch (_) {}
    }
  }

  function getCssVar(name, fallback) {
    const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return val || fallback;
  }

  function gaussRandom() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  /* ========================================================================
     1. ИНТЕРАКТИВНЫЙ КАРКАС СЕТИ (UE -> RAN -> Core -> Внешний мир)
     ======================================================================== */
  function mountNetworkArch(container) {
    const state = { gen: "4g", plane: "all", selected: "ran" };

    const details = {
      "4g": {
        links: ["Uu (LTE)", "S1-MME / S1-U", "SGi"],
        nodes: {
          ue: {
            title: "UE · User Equipment",
            role: "Телефон, модем или srsUE на стенде",
            cplane: "RRC-соединение с eNB, NAS-сообщения к MME (Attach, аутентификация по SIM).",
            uplane: "Отправляет и принимает IP-пакеты (DNS, HTTP, видео) через радиоинтерфейс Uu.",
            lab: "srsUE (из пакета srsRAN 4G) или смартфон с тестовой SIM."
          },
          ran: {
            title: "RAN · eNB (Radio Access Network)",
            role: "Базовая станция 4G LTE и управление радиоресурсами",
            cplane: "Управляет радиоканалами (RRC), решает про handover, общается с MME по S1-MME.",
            uplane: "Шифрует и переносит пользовательский трафик между UE (Uu) и SGW (S1-U).",
            lab: "srsENB (srsRAN 4G). Помни: RAN ≠ Core — его соединяют с Open5GS."
          },
          core: {
            title: "Core · EPC (Evolved Packet Core)",
            role: "Ядро 4G (all-IP): MME, HSS, SGW, PGW",
            cplane: "MME + HSS проверяют SIM, ведут мобильность и создают bearer (S1-MME, S6a).",
            uplane: "SGW → (S5/S8) → PGW маршрутизируют IP-трафик и выдают IP-адрес абоненту.",
            lab: "Open5GS (EPC). Встроенный srsEPC в связке с Open5GS не нужен."
          },
          ext: {
            title: "Внешний мир · Интернет, PSTN, IMS",
            role: "Выход наружу за пределы пакетного ядра",
            cplane: "IMS (SIP) управляет голосовыми вызовами VoLTE поверх пакетной сети.",
            uplane: "Обычный интернет-трафик (через SGi/NAT) и медиапотоки VoLTE.",
            lab: "Интернет-шлюз Linux + IMS4G (голосовая надстройка над LTE)."
          }
        }
      },
      "5g": {
        links: ["NR-Uu", "N2 / N3", "N6"],
        nodes: {
          ue: {
            title: "UE · 5G-устройство",
            role: "Смартфон 5G, 5G-модем или программный UE",
            cplane: "RRC к gNB и 5G NAS к AMF: регистрация, выбор слайса (S-NSSAI), PDU session.",
            uplane: "Передача данных по NR-Uu (полосы до 100/400 МГц, до 256-QAM).",
            lab: "5G UE / тестовый модем в режиме 5G SA."
          },
          ran: {
            title: "RAN · gNB (CU / DU)",
            role: "Базовая станция 5G NR с разделением на CU и DU",
            cplane: "CU-CP общается с AMF по интерфейсу N2 (NGAP), управляет мобильностью.",
            uplane: "DU отвечает за PHY/MAC/RLC в реальном времени; CU-UP шлёт трафик в UPF по N3.",
            lab: "OCUDU (5G CU/DU, преемник srsRAN Project)."
          },
          core: {
            title: "Core · 5GC (Service-Based Architecture)",
            role: "Модульное ядро 5G: AMF, SMF, AUSF, UDM, UPF",
            cplane: "AMF (доступ и мобильность), SMF (управление PDU session), AUSF/UDM (SIM).",
            uplane: "UPF (User Plane Function) — чистый быстрый трафик от gNB (N3) к сети (N6).",
            lab: "Open5GS в режиме 5GC (отдельное 5G-ядро для режима SA)."
          },
          ext: {
            title: "Внешний мир · Интернет, VoNR (IMS)",
            role: "Data Network (DN): интернет, корпоративные сети, IMS",
            cplane: "IMS организует голос VoNR (в 5G SA) поверх PDU session.",
            uplane: "Выход через интерфейс N6 в интернет или локальный сервер приложений.",
            lab: "Data Network за UPF; для 5G NSA голос шёл бы через VoLTE на LTE-якоре."
          }
        }
      }
    };

    const nodeOrder = [
      { id: "ue", label: "UE", sub: "устройство" },
      { id: "ran", label: "RAN", sub: "радиосеть" },
      { id: "core", label: "Core", sub: "ядро сети" },
      { id: "ext", label: "Внешний мир", sub: "интернет · IMS" }
    ];

    function render() {
      const cfg = details[state.gen];
      const info = cfg.nodes[state.selected];

      container.innerHTML = `
        <div class="sim-header">
          <div>
            <span class="sim-kicker">ИНТЕРАКТИВНАЯ СХЕМА · КЛИКНИ ПО УЗЛУ</span>
            <h4 class="sim-title">Каркас мобильной сети и плоскости C/U-plane</h4>
          </div>
          <div class="sim-controls-row">
            <div class="seg-group" role="group" aria-label="Поколение">
              <button type="button" class="seg-btn ${state.gen === "4g" ? "active" : ""}" data-gen="4g">4G LTE</button>
              <button type="button" class="seg-btn ${state.gen === "5g" ? "active" : ""}" data-gen="5g">5G SA</button>
            </div>
            <div class="seg-group" role="group" aria-label="Плоскость">
              <button type="button" class="seg-btn ${state.plane === "all" ? "active" : ""}" data-plane="all">Обе плоскости</button>
              <button type="button" class="seg-btn ${state.plane === "c" ? "active" : ""}" data-plane="c">Control</button>
              <button type="button" class="seg-btn ${state.plane === "u" ? "active" : ""}" data-plane="u">User</button>
            </div>
          </div>
        </div>

        <div class="arch-flow plane-${state.plane}">
          ${nodeOrder.map((n, idx) => `
            <button type="button" class="arch-node ${state.selected === n.id ? "selected" : ""}" data-node="${n.id}">
              <b>${n.label}</b>
              <span>${n.sub}</span>
            </button>
            ${idx < 3 ? `<div class="arch-link"><span>${cfg.links[idx]}</span></div>` : ""}
          `).join("")}
        </div>

        <div class="arch-inspector">
          <div class="arch-inspector-head">
            <strong>${info.title}</strong>
            <span class="muted">${info.role}</span>
          </div>
          <div class="arch-inspector-grid">
            <div class="arch-pane ${state.plane === "u" ? "dimmed" : ""}">
              <span class="badge badge-c">Control plane · сигнализация</span>
              <p>${info.cplane}</p>
            </div>
            <div class="arch-pane ${state.plane === "c" ? "dimmed" : ""}">
              <span class="badge badge-u">User plane · трафик</span>
              <p>${info.uplane}</p>
            </div>
          </div>
          <div class="arch-lab-row">
            <span class="mono-label">На стенде:</span> ${info.lab}
          </div>
        </div>
      `;

      container.querySelectorAll("[data-gen]").forEach(b => b.addEventListener("click", () => {
        state.gen = b.dataset.gen;
        render();
      }));
      container.querySelectorAll("[data-plane]").forEach(b => b.addEventListener("click", () => {
        state.plane = b.dataset.plane;
        render();
      }));
      container.querySelectorAll("[data-node]").forEach(b => b.addEventListener("click", () => {
        state.selected = b.dataset.node;
        render();
      }));
    }

    render();
  }

  /* ========================================================================
     2. ПОШАГОВЫЙ СИМУЛЯТОР «ПУТЬ ПАКЕТА ЗА ПЯТЬ ШАГОВ»
     ======================================================================== */
  function mountPacketFlow(container) {
    let step = 0;
    let timer = null;

    const steps = [
      {
        num: 1,
        title: "UE находит соту и ставит радиосвязь",
        plane: "Control plane",
        planeClass: "badge-c",
        activeNodes: ["ue", "ran"],
        activeLinks: [0],
        desc: "Устройство сканирует частоты, синхронизируется с базовой станцией (eNB в 4G / gNB в 5G) и устанавливает RRC-соединение по радио.",
        log: "[UE → RAN] PSS/SSS sync → RACH → RRC Connection Setup Complete"
      },
      {
        num: 2,
        title: "Core аутентифицирует SIM",
        plane: "Control plane",
        planeClass: "badge-c",
        activeNodes: ["ue", "ran", "core"],
        activeLinks: [0, 1],
        desc: "RAN пробрасывает сигнализацию в ядро (MME/HSS в 4G или AMF/AUSF в 5G). Ядро проверяет ключи SIM-карты и разрешает доступ в сеть.",
        log: "[UE ↔ Core] Attach / Registration Request → AKA Auth OK → Security Mode"
      },
      {
        num: 3,
        title: "Создаётся сессия: Bearer (4G) / PDU Session (5G)",
        plane: "Control plane",
        planeClass: "badge-c",
        activeNodes: ["ue", "ran", "core"],
        activeLinks: [0, 1],
        desc: "Ядро выделяет UE IP-адрес и настраивает туннель пользовательской плоскости (SGW/PGW в 4G или SMF/UPF в 5G).",
        log: "[Core → RAN/UE] Default EPS Bearer (4G) / PDU Session (5G) Established · IP 10.45.0.2"
      },
      {
        num: 4,
        title: "Трафик идёт по User plane до интернета",
        plane: "User plane",
        planeClass: "badge-u",
        activeNodes: ["ue", "ran", "core", "ext"],
        activeLinks: [0, 1, 2],
        desc: "Теперь «багаж» поехал: DNS-запросы, HTTP, видео идут сквозь UE → RAN → транспорт → Core (SGW/PGW или UPF) → интернет.",
        log: "[U-PLANE] UE(10.45.0.2) → RAN → GTP-U → Core → Internet (DNS/HTTPS)"
      },
      {
        num: 5,
        title: "Handover: переезд на другую соту без разрыва",
        plane: "Control + User plane",
        planeClass: "badge-both",
        activeNodes: ["ue", "ran", "core", "ext"],
        activeLinks: [0, 1, 2],
        desc: "Пока ты смотришь видео по User plane, Control plane замечает падение сигнала и переводит UE на соседнюю базовую станцию — сессия сохраняется!",
        log: "[C-PLANE] MeasurementReport → Handover Command → Path Switch (сессия жива)"
      }
    ];

    function stopAuto() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }
    registerCleanup(stopAuto);

    function render() {
      const s = steps[step];
      const nodes = [
        { id: "ue", label: "UE" },
        { id: "ran", label: "RAN" },
        { id: "core", label: "Core" },
        { id: "ext", label: "Интернет" }
      ];

      container.innerHTML = `
        <div class="sim-header">
          <div>
            <span class="sim-kicker">ПОШАГОВЫЙ ТРЕЙС · ШАГ ${s.num} ИЗ 5</span>
            <h4 class="sim-title">${s.title}</h4>
          </div>
          <div class="sim-controls-row">
            <button type="button" class="btn-sm" data-act="prev" ${step === 0 ? "disabled" : ""}>← Назад</button>
            <button type="button" class="btn-sm ${timer ? "btn-accent" : ""}" data-act="auto">${timer ? "⏸ Пауза" : "▶ Авто"}</button>
            <button type="button" class="btn-sm btn-accent" data-act="next">${step === 4 ? "↻ Сначала" : "Дальше →"}</button>
          </div>
        </div>

        <div class="pflow-track">
          ${nodes.map((n, i) => `
            <div class="pflow-node ${s.activeNodes.includes(n.id) ? "is-active" : ""}">
              <span>${n.label}</span>
            </div>
            ${i < 3 ? `<div class="pflow-wire ${s.activeLinks.includes(i) ? "is-active" : ""}"></div>` : ""}
          `).join("")}
        </div>

        <div class="pflow-body">
          <div class="pflow-meta">
            <span class="badge ${s.planeClass}">${s.plane}</span>
            <div class="pflow-dots">
              ${steps.map((_, idx) => `<button type="button" class="dot-btn ${idx === step ? "active" : ""}" data-step="${idx}" aria-label="Шаг ${idx + 1}">${idx + 1}</button>`).join("")}
            </div>
          </div>
          <p>${s.desc}</p>
          <pre class="mini-log"><code>${s.log}</code></pre>
        </div>
      `;

      container.querySelector('[data-act="prev"]').addEventListener("click", () => {
        stopAuto();
        step = Math.max(0, step - 1);
        render();
      });
      container.querySelector('[data-act="next"]').addEventListener("click", () => {
        stopAuto();
        step = (step + 1) % steps.length;
        render();
      });
      container.querySelector('[data-act="auto"]').addEventListener("click", () => {
        if (timer) {
          stopAuto();
        } else {
          timer = setInterval(() => {
            step = (step + 1) % steps.length;
            render();
          }, 2600);
        }
        render();
      });
      container.querySelectorAll("[data-step]").forEach(btn => btn.addEventListener("click", () => {
        stopAuto();
        step = Number(btn.dataset.step);
        render();
      }));
    }

    render();
  }

  /* ========================================================================
     3. СИМУЛЯТОР ВОЛНЫ, ЧАСТОТЫ И СПЕКТРА (T = 1/f, λ = c/f)
     ======================================================================== */
  function mountWaveLab(container) {
    const state = { freqMhz: 3500, amp: 0.85, phaseDeg: 0 };

    container.innerHTML = `
      <div class="sim-header">
        <div>
          <span class="sim-kicker">ИНТЕРАКТИВНАЯ ЛАБОРАТОРИЯ · ВРЕМЯ И СПЕКТР</span>
          <h4 class="sim-title">Осциллограмма, спектр и калькулятор длины волны</h4>
        </div>
        <div class="preset-row">
          <button type="button" class="preset-btn" data-f="100">100 МГц</button>
          <button type="button" class="preset-btn" data-f="700">700 МГц</button>
          <button type="button" class="preset-btn" data-f="2600">2,6 ГГц</button>
          <button type="button" class="preset-btn active" data-f="3500">3,5 ГГц</button>
          <button type="button" class="preset-btn" data-f="28000">28 ГГц</button>
        </div>
      </div>

      <div class="wave-canvas-grid">
        <div class="canvas-panel">
          <div class="canvas-label">Во времени · осциллограмма s(t)</div>
          <canvas class="sim-canvas" data-canvas="time" width="440" height="170"></canvas>
        </div>
        <div class="canvas-panel">
          <div class="canvas-label">По частотам · спектр |S(f)|</div>
          <canvas class="sim-canvas" data-canvas="freq" width="260" height="170"></canvas>
        </div>
      </div>

      <div class="slider-grid">
        <label class="slider-item">
          <div class="slider-top"><span>Частота f</span><strong data-out="freq"></strong></div>
          <input type="range" data-in="freq" min="100" max="28000" step="50" value="3500">
        </label>
        <label class="slider-item">
          <div class="slider-top"><span>Амплитуда A</span><strong data-out="amp"></strong></div>
          <input type="range" data-in="amp" min="0.2" max="1" step="0.05" value="0.85">
        </label>
        <label class="slider-item">
          <div class="slider-top"><span>Фаза φ</span><strong data-out="phase"></strong></div>
          <input type="range" data-in="phase" min="0" max="360" step="15" value="0">
        </label>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><span>Период T = 1/f</span><strong data-kpi="period">—</strong></div>
        <div class="kpi-box"><span>Длина волны λ = c/f</span><strong data-kpi="lambda">—</strong></div>
        <div class="kpi-box"><span>Проникновение сквозь стены</span><strong data-kpi="wall">—</strong></div>
        <div class="kpi-box"><span>Диапазон</span><strong data-kpi="band">—</strong></div>
      </div>
    `;

    const cTime = container.querySelector('[data-canvas="time"]');
    const cFreq = container.querySelector('[data-canvas="freq"]');
    const inFreq = container.querySelector('[data-in="freq"]');
    const inAmp = container.querySelector('[data-in="amp"]');
    const inPhase = container.querySelector('[data-in="phase"]');

    function formatFreq(mhz) {
      return mhz >= 1000 ? `${(mhz / 1000).toFixed(2).replace(/\.00$/, "").replace(".", ",")} ГГц` : `${mhz} МГц`;
    }

    function formatPeriod(mhz) {
      const ns = 1000 / mhz; // 1 / (mhz * 1e6) * 1e9 = 1000 / mhz
      if (ns >= 1) return `${ns.toFixed(2).replace(/\.00$/, "").replace(".", ",")} нс`;
      return `${(ns * 1000).toFixed(1).replace(".", ",")} пс`;
    }

    function formatLambda(mhz) {
      const m = 3e8 / (mhz * 1e6);
      if (m >= 1) return `≈ ${m.toFixed(2).replace(".", ",")} м`;
      return `≈ ${(m * 100).toFixed(1).replace(".", ",")} см`;
    }

    function draw() {
      const f = state.freqMhz;
      const amp = state.amp;
      const phaseRad = (state.phaseDeg * Math.PI) / 180;

      container.querySelector('[data-out="freq"]').textContent = formatFreq(f);
      container.querySelector('[data-out="amp"]').textContent = amp.toFixed(2);
      container.querySelector('[data-out="phase"]').textContent = `${state.phaseDeg}°`;

      container.querySelector('[data-kpi="period"]').textContent = formatPeriod(f);
      container.querySelector('[data-kpi="lambda"]').textContent = formatLambda(f);

      let wall = "Среднее";
      let band = "FR1 (средний 4G/5G)";
      if (f <= 1000) { wall = "Высокое (лучше огибает)"; band = "Низкий диапазон"; }
      else if (f <= 6000) { wall = "Среднее"; band = "5G FR1 / C-band"; }
      else { wall = "Низкое (быстро затухает)"; band = "5G FR2 · mmWave"; }
      container.querySelector('[data-kpi="wall"]').textContent = wall;
      container.querySelector('[data-kpi="band"]').textContent = band;

      const bg = getCssVar("--code-bg", "#050506");
      const grid = getCssVar("--line", "#2a2a2e");
      const accent = getCssVar("--accent", "#ff4438");
      const copper = getCssVar("--copper", "#f2b544");
      const muted = getCssVar("--muted", "#9b9891");

      // Time domain canvas
      const ctxT = cTime.getContext("2d");
      const wT = cTime.width, hT = cTime.height;
      ctxT.fillStyle = bg;
      ctxT.fillRect(0, 0, wT, hT);

      // Grid
      ctxT.strokeStyle = grid;
      ctxT.lineWidth = 1;
      ctxT.beginPath();
      ctxT.moveTo(0, hT / 2);
      ctxT.lineTo(wT, hT / 2);
      for (let x = 0; x <= wT; x += wT / 8) {
        ctxT.moveTo(x, 0); ctxT.lineTo(x, hT);
      }
      ctxT.stroke();

      // Logarithmic visual cycles so wave stays readable across 100 MHz..28 GHz
      const cycles = 1.5 + (Math.log10(f / 100) / Math.log10(280)) * 10.5;
      ctxT.strokeStyle = accent;
      ctxT.lineWidth = 2.2;
      ctxT.beginPath();
      for (let x = 0; x < wT; x++) {
        const t = x / wT;
        const y = hT / 2 - Math.sin(2 * Math.PI * cycles * t + phaseRad) * (amp * (hT * 0.38));
        if (x === 0) ctxT.moveTo(x, y);
        else ctxT.lineTo(x, y);
      }
      ctxT.stroke();

      ctxT.fillStyle = muted;
      ctxT.font = "11px monospace";
      ctxT.fillText("t (время)", wT - 68, hT - 8);

      // Frequency domain canvas
      const ctxF = cFreq.getContext("2d");
      const wF = cFreq.width, hF = cFreq.height;
      ctxF.fillStyle = bg;
      ctxF.fillRect(0, 0, wF, hF);

      ctxF.strokeStyle = grid;
      ctxF.lineWidth = 1;
      ctxF.beginPath();
      ctxF.moveTo(20, hF - 24);
      ctxF.lineTo(wF - 12, hF - 24);
      ctxF.moveTo(20, 14);
      ctxF.lineTo(20, hF - 24);
      ctxF.stroke();

      const normPos = Math.log10(f / 80) / Math.log10(35000 / 80);
      const px = 28 + normPos * (wF - 52);
      const barH = amp * (hF - 50);

      // Glow spike
      ctxF.strokeStyle = copper;
      ctxF.lineWidth = 4;
      ctxF.beginPath();
      ctxF.moveTo(px, hF - 24);
      ctxF.lineTo(px, hF - 24 - barH);
      ctxF.stroke();

      ctxF.fillStyle = accent;
      ctxF.beginPath();
      ctxF.arc(px, hF - 24 - barH, 4.5, 0, Math.PI * 2);
      ctxF.fill();

      ctxF.fillStyle = muted;
      ctxF.font = "11px monospace";
      ctxF.fillText("f_c = " + formatFreq(f), Math.max(24, Math.min(wF - 105, px - 36)), hF - 7);
    }

    inFreq.addEventListener("input", () => {
      state.freqMhz = Number(inFreq.value);
      container.querySelectorAll(".preset-btn").forEach(b => b.classList.toggle("active", Number(b.dataset.f) === state.freqMhz));
      draw();
    });
    inAmp.addEventListener("input", () => { state.amp = Number(inAmp.value); draw(); });
    inPhase.addEventListener("input", () => { state.phaseDeg = Number(inPhase.value); draw(); });

    container.querySelectorAll(".preset-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.freqMhz = Number(btn.dataset.f);
        inFreq.value = state.freqMhz;
        container.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        draw();
      });
    });

    const onTheme = () => draw();
    window.addEventListener("themechange", onTheme);
    registerCleanup(() => window.removeEventListener("themechange", onTheme));

    draw();
  }

  /* ========================================================================
     4. ИНТЕРАКТИВНОЕ СОЗВЕЗДИЕ QAM + ШУМ (SINR)
     ======================================================================== */
  function mountQamLab(container) {
    const state = { order: 64, sinrDb: 18, rsMsps: 20 };

    container.innerHTML = `
      <div class="sim-header">
        <div>
          <span class="sim-kicker">ИНТЕРАКТИВНОЕ СОЗВЕЗДИЕ · QAM &amp; SINR</span>
          <h4 class="sim-title">Смотри, как шум «смазывает» точки созвездия</h4>
        </div>
        <div class="seg-group" role="group" aria-label="Порядок модуляции">
          <button type="button" class="seg-btn" data-m="4">QPSK (4)</button>
          <button type="button" class="seg-btn" data-m="16">16-QAM</button>
          <button type="button" class="seg-btn active" data-m="64">64-QAM</button>
          <button type="button" class="seg-btn" data-m="256">256-QAM</button>
        </div>
      </div>

      <div class="qam-layout">
        <div class="canvas-panel qam-canvas-wrap">
          <canvas class="sim-canvas" data-canvas="qam" width="320" height="320"></canvas>
          <div class="qam-legend">
            <span><i class="dot-ideal"></i> Идеальные точки</span>
            <span><i class="dot-ok"></i> Верно принят</span>
            <span><i class="dot-err"></i> Ошибка декодирования</span>
          </div>
        </div>

        <div class="qam-controls">
          <label class="slider-item">
            <div class="slider-top"><span>Качество канала SINR</span><strong data-out="sinr">18 дБ</strong></div>
            <input type="range" data-in="sinr" min="0" max="32" step="1" value="18">
          </label>

          <label class="slider-item">
            <div class="slider-top"><span>Символьная скорость R_s</span><strong data-out="rs">20 млн симв/с</strong></div>
            <input type="range" data-in="rs" min="5" max="40" step="5" value="20">
          </label>

          <div class="kpi-grid-2">
            <div class="kpi-box"><span>Бит на символ log₂(M)</span><strong data-kpi="bits">6</strong></div>
            <div class="kpi-box"><span>Сырая скорость R_b</span><strong data-kpi="rb">120 Мбит/с</strong></div>
            <div class="kpi-box"><span>Ошибки символов (SER)</span><strong data-kpi="ser">0%</strong></div>
            <div class="kpi-box"><span>Рекомендация RAN</span><strong data-kpi="rec">64-QAM</strong></div>
          </div>

          <div class="verdict-box" data-kpi="verdict"></div>

          <button type="button" class="btn-sm" data-act="resample">↻ Новый пакет шума</button>
        </div>
      </div>
    `;

    const canvas = container.querySelector('[data-canvas="qam"]');
    const inSinr = container.querySelector('[data-in="sinr"]');
    const inRs = container.querySelector('[data-in="rs"]');

    function draw() {
      const M = state.order;
      const side = Math.sqrt(M); // 2, 4, 8, 16
      const bits = Math.log2(M);
      const sinrLinear = Math.pow(10, state.sinrDb / 10);

      container.querySelector('[data-out="sinr"]').textContent = `${state.sinrDb} дБ`;
      container.querySelector('[data-out="rs"]').textContent = `${state.rsMsps} млн симв/с`;
      container.querySelector('[data-kpi="bits"]').textContent = `${bits} бит`;
      container.querySelector('[data-kpi="rb"]').textContent = `${state.rsMsps * bits} Мбит/с`;

      let rec = "QPSK";
      if (state.sinrDb >= 22) rec = "256-QAM";
      else if (state.sinrDb >= 15) rec = "64-QAM";
      else if (state.sinrDb >= 9) rec = "16-QAM";
      container.querySelector('[data-kpi="rec"]').textContent = rec;

      const ctx = canvas.getContext("2d");
      const size = canvas.width;
      const bg = getCssVar("--code-bg", "#050506");
      const grid = getCssVar("--line", "#2a2a2e");
      const ink = getCssVar("--ink", "#f4f1ea");
      const accent = getCssVar("--accent", "#ff4438");
      const okCol = "#38d39f";

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      // Axes I / Q
      ctx.strokeStyle = grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(size / 2, 10); ctx.lineTo(size / 2, size - 10);
      ctx.moveTo(10, size / 2); ctx.lineTo(size - 10, size / 2);
      ctx.stroke();

      // Normalized QAM constellation levels: -(side-1), ..., +(side-1)
      const levels = [];
      for (let i = 0; i < side; i++) levels.push(2 * i - (side - 1));
      // Average symbol energy Es = 2 * (M - 1) / 3
      const avgEs = (2 * (M - 1)) / 3;
      const noiseVarPerDim = avgEs / (2 * sinrLinear);
      const sigma = Math.sqrt(noiseVarPerDim);

      const maxCoord = side + 0.8;
      const mapX = v => size / 2 + (v / maxCoord) * (size * 0.44);
      const mapY = v => size / 2 - (v / maxCoord) * (size * 0.44);

      // Generate received noisy samples
      const totalSamples = M <= 16 ? 320 : 512;
      let errors = 0;

      for (let s = 0; s < totalSamples; s++) {
        const ix = levels[Math.floor(Math.random() * side)];
        const iy = levels[Math.floor(Math.random() * side)];
        const rx = ix + gaussRandom() * sigma;
        const ry = iy + gaussRandom() * sigma;

        // Nearest decision boundary: distance 1 from ideal point on each axis
        const err = Math.abs(rx - ix) > 1 || Math.abs(ry - iy) > 1;
        if (err) errors++;

        ctx.fillStyle = err ? accent : okCol;
        ctx.globalAlpha = err ? 0.85 : 0.6;
        ctx.beginPath();
        ctx.arc(mapX(rx), mapY(ry), M === 256 ? 1.8 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Draw ideal constellation reference points on top
      ctx.fillStyle = ink;
      for (const lx of levels) {
        for (const ly of levels) {
          ctx.beginPath();
          ctx.arc(mapX(lx), mapY(ly), M === 256 ? 1.4 : 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const serPct = (errors / totalSamples) * 100;
      const serEl = container.querySelector('[data-kpi="ser"]');
      serEl.textContent = `${serPct.toFixed(1)}%`;

      const vBox = container.querySelector('[data-kpi="verdict"]');
      if (serPct < 1.5) {
        vBox.className = "verdict-box ok";
        vBox.innerHTML = `<strong>Чисто декодируется!</strong> Точки хорошо разделены — станция уверенно держит ${M === 4 ? "QPSK" : M + "-QAM"}.`;
      } else if (serPct < 12) {
        vBox.className = "verdict-box warn";
        vBox.innerHTML = `<strong>На грани:</strong> заметны промахи (${serPct.toFixed(1)}%). Кодирование и HARQ ещё вытягивают, но пора снижать MCS.`;
      } else {
        vBox.className = "verdict-box err";
        vBox.innerHTML = `<strong>Разваливается!</strong> Шум смешивает соседние точки. RAN немедленно снизит модуляцию до <strong>${rec}</strong>.`;
      }
    }

    container.querySelectorAll("[data-m]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.order = Number(btn.dataset.m);
        container.querySelectorAll("[data-m]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        draw();
      });
    });

    inSinr.addEventListener("input", () => { state.sinrDb = Number(inSinr.value); draw(); });
    inRs.addEventListener("input", () => { state.rsMsps = Number(inRs.value); draw(); });
    container.querySelector('[data-act="resample"]').addEventListener("click", draw);

    const onTheme = () => draw();
    window.addEventListener("themechange", onTheme);
    registerCleanup(() => window.removeEventListener("themechange", onTheme));

    draw();
  }

  /* ========================================================================
     5. ВИЗУАЛИЗАТОР НУМЕРОЛОГИИ 5G NR (μ = 0..4)
     ======================================================================== */
  function mountNumerologyLab(container) {
    let mu = 1;
    const info = [
      { mu: 0, scs: 15, slot: 1, slotsPerMs: 1, cp: "~4,7 мкс", band: "FR1 · совместимость с LTE", note: "Самый длинный символ: лучше переносит сильную многолучевость в макросотах." },
      { mu: 1, scs: 30, slot: 0.5, slotsPerMs: 2, cp: "~2,3 мкс", band: "FR1 · типовой 5G (3,5 ГГц)", note: "Золотая середина 5G NR: в 2 раза короче слот и ниже задержка, чем в LTE." },
      { mu: 2, scs: 60, slot: 0.25, slotsPerMs: 4, cp: "~1,2 мкс", band: "FR1 / FR2 · низкие задержки", note: "4 слота в 1 мс — удобно для широких каналов и чувствительного к задержке трафика." },
      { mu: 3, scs: 120, slot: 0.125, slotsPerMs: 8, cp: "~0,59 мкс", band: "FR2 · миллиметровый диапазон", note: "Устойчив к фазовому шуму на 28 ГГц, 8 слотов на 1 мс." },
      { mu: 4, scs: 240, slot: 0.0625, slotsPerMs: 16, cp: "~0,29 мкс", band: "FR2 · синхросигналы / широкие полосы", note: "16 слотов в 1 мс: ультракороткий слот для сверхшироких миллиметровых полос." }
    ];

    function render() {
      const cur = info[mu];
      const prbKhz = 12 * cur.scs;
      const tuUs = (1000 / cur.scs).toFixed(1).replace(".", ",");

      container.innerHTML = `
        <div class="sim-header">
          <div>
            <span class="sim-kicker">ВИЗУАЛИЗАТОР СЕТКИ · 5G NR НУМЕРОЛОГИЯ</span>
            <h4 class="sim-title">Как параметр μ меняет разнос поднесущих и длину слота</h4>
          </div>
          <div class="seg-group">
            ${info.map(item => `<button type="button" class="seg-btn ${item.mu === mu ? "active" : ""}" data-mu="${item.mu}">μ = ${item.mu}</button>`).join("")}
          </div>
        </div>

        <div class="num-timeline-wrap">
          <div class="num-timeline-label">Отрезок времени: <strong>1 мс (1 подкадр)</strong> → умещается <strong>${cur.slotsPerMs}</strong> ${cur.slotsPerMs === 1 ? "слот" : cur.slotsPerMs < 5 ? "слота" : "слотов"} по ${cur.slot} мс</div>
          <div class="num-slots" style="grid-template-columns: repeat(${cur.slotsPerMs}, minmax(0, 1fr));">
            ${Array.from({ length: cur.slotsPerMs }, (_, i) => `<div class="num-slot">${cur.slotsPerMs <= 8 ? `Слот ${i}` : i}</div>`).join("")}
          </div>
        </div>

        <div class="kpi-strip">
          <div class="kpi-box"><span>Разнос Δf (SCS)</span><strong>${cur.scs} кГц</strong></div>
          <div class="kpi-box"><span>Символ T_u = 1/Δf</span><strong>${tuUs} мкс</strong></div>
          <div class="kpi-box"><span>Ширина 1 PRB (12 SCS)</span><strong>${prbKhz >= 1000 ? (prbKhz / 1000).toFixed(2) + " МГц" : prbKhz + " кГц"}</strong></div>
          <div class="kpi-box"><span>Норм. CP</span><strong>${cur.cp}</strong></div>
        </div>
        <p class="small" style="margin:10px 0 0;"><strong>${cur.band}.</strong> ${cur.note}</p>
      `;

      container.querySelectorAll("[data-mu]").forEach(btn => btn.addEventListener("click", () => {
        mu = Number(btn.dataset.mu);
        render();
      }));
    }

    render();
  }

  /* ========================================================================
     6. КАЛЬКУЛЯТОР ПРЕДЕЛА ШЕННОНА: C = B · log₂(1 + SINR)
     ======================================================================== */
  function mountShannonLab(container) {
    const state = { bwMhz: 20, sinrDb: 15 };

    container.innerHTML = `
      <div class="sim-header">
        <div>
          <span class="sim-kicker">ПРЕДЕЛ ШЕННОНА · C = B · log₂(1 + SINR)</span>
          <h4 class="sim-title">Почему удвоить полосу выгоднее, чем бесконечно повышать мощность</h4>
        </div>
        <div class="sim-controls-row">
          <button type="button" class="btn-sm" data-act="double-bw">×2 Полоса B</button>
          <button type="button" class="btn-sm" data-act="double-pwr">×2 Мощность (+3 дБ)</button>
        </div>
      </div>

      <div class="shannon-grid">
        <div>
          <label class="slider-item">
            <div class="slider-top"><span>Полоса канала B</span><strong data-out="bw">20 МГц</strong></div>
            <input type="range" data-in="bw" min="5" max="200" step="5" value="20">
          </label>
          <label class="slider-item">
            <div class="slider-top"><span>SINR (дБ)</span><strong data-out="sinr">15 дБ</strong></div>
            <input type="range" data-in="sinr" min="-5" max="30" step="1" value="15">
          </label>
          <div class="kpi-grid-2">
            <div class="kpi-box"><span>Предел Шеннона C</span><strong data-kpi="cap" class="accent-text">—</strong></div>
            <div class="kpi-box"><span>Спектр. эффективность</span><strong data-kpi="se">—</strong></div>
          </div>
          <p class="small" data-kpi="note" style="margin:10px 0 0;"></p>
        </div>
        <div class="canvas-panel">
          <div class="canvas-label">Зависимость C от SINR при текущей полосе B</div>
          <canvas class="sim-canvas" data-canvas="shannon" width="380" height="190"></canvas>
        </div>
      </div>
    `;

    const inBw = container.querySelector('[data-in="bw"]');
    const inSinr = container.querySelector('[data-in="sinr"]');
    const canvas = container.querySelector('[data-canvas="shannon"]');

    function calcCap(bw, sinrDb) {
      const lin = Math.pow(10, sinrDb / 10);
      return bw * Math.log2(1 + lin);
    }

    function draw() {
      const bw = state.bwMhz;
      const sinr = state.sinrDb;
      const cap = calcCap(bw, sinr);
      const se = Math.log2(1 + Math.pow(10, sinr / 10));
      const cap2Bw = calcCap(bw * 2, sinr);
      const cap2Pwr = calcCap(bw, sinr + 3);

      container.querySelector('[data-out="bw"]').textContent = `${bw} МГц`;
      container.querySelector('[data-out="sinr"]').textContent = `${sinr} дБ (×${Math.pow(10, sinr / 10).toFixed(1)})`;
      container.querySelector('[data-kpi="cap"]').textContent = `${cap.toFixed(1)} Мбит/с`;
      container.querySelector('[data-kpi="se"]').textContent = `${se.toFixed(2)} бит/с/Гц`;
      container.querySelector('[data-kpi="note"]').innerHTML =
        `Если удвоить полосу (до ${bw * 2} МГц): <strong>${cap2Bw.toFixed(0)} Мбит/с (+100%)</strong>. ` +
        `Если удвоить мощность (+3 дБ): всего <strong>${cap2Pwr.toFixed(0)} Мбит/с (+${(((cap2Pwr - cap) / cap) * 100).toFixed(0)}%)</strong>.`;

      const ctx = canvas.getContext("2d");
      const w = canvas.width, h = canvas.height;
      const bg = getCssVar("--code-bg", "#050506");
      const grid = getCssVar("--line", "#2a2a2e");
      const accent = getCssVar("--accent", "#ff4438");
      const copper = getCssVar("--copper", "#f2b544");
      const muted = getCssVar("--muted", "#9b9891");

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const padL = 42, padB = 26, padT = 16, padR = 14;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const maxCap = Math.max(200, calcCap(bw, 30) * 1.15);

      ctx.strokeStyle = grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, padT); ctx.lineTo(padL, h - padB); ctx.lineTo(w - padR, h - padB);
      ctx.stroke();

      // Curve
      ctx.strokeStyle = copper;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let db = -5; db <= 30; db += 0.5) {
        const x = padL + ((db + 5) / 35) * plotW;
        const y = h - padB - (calcCap(bw, db) / maxCap) * plotH;
        if (db === -5) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Current point
      const cx = padL + ((sinr + 5) / 35) * plotW;
      const cy = h - padB - (cap / maxCap) * plotH;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, h - padB); ctx.lineTo(cx, cy); ctx.lineTo(padL, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = muted;
      ctx.font = "10.5px monospace";
      ctx.fillText("-5 дБ", padL, h - 8);
      ctx.fillText("SINR → +30 дБ", w - 98, h - 8);
      ctx.fillText(`${Math.round(maxCap)}M`, 4, padT + 8);
    }

    inBw.addEventListener("input", () => { state.bwMhz = Number(inBw.value); draw(); });
    inSinr.addEventListener("input", () => { state.sinrDb = Number(inSinr.value); draw(); });

    container.querySelector('[data-act="double-bw"]').addEventListener("click", () => {
      state.bwMhz = Math.min(200, state.bwMhz * 2);
      inBw.value = state.bwMhz;
      draw();
    });
    container.querySelector('[data-act="double-pwr"]').addEventListener("click", () => {
      state.sinrDb = Math.min(30, state.sinrDb + 3);
      inSinr.value = state.sinrDb;
      draw();
    });

    const onTheme = () => draw();
    window.addEventListener("themechange", onTheme);
    registerCleanup(() => window.removeEventListener("themechange", onTheme));

    draw();
  }

  /* ========================================================================
     7. СИМУЛЯТОР ЛОГОВ srsRAN / OCUDU И LINK ADAPTATION
     ======================================================================== */
  function mountRanLogLab(container) {
    const state = { distM: 120, interference: 2, wall: false, mimo2x2: true, mode5g: true };

    container.innerHTML = `
      <div class="sim-header">
        <div>
          <span class="sim-kicker">СИМУЛЯТОР СТЕНДА · srsRAN / OCUDU LIVE LOG</span>
          <h4 class="sim-title">Смотри, как условия канала меняют RSRP, SINR, MCS и rank</h4>
        </div>
        <div class="preset-row">
          <button type="button" class="preset-btn active" data-sc="good">Близко к БС</button>
          <button type="button" class="preset-btn" data-sc="drop">Уход за здание</button>
          <button type="button" class="preset-btn" data-sc="trap">Ловушка: RSRP высокий, SINR плохой</button>
        </div>
      </div>

      <div class="ran-grid">
        <div class="ran-controls">
          <label class="slider-item">
            <div class="slider-top"><span>Расстояние до станции (Path loss)</span><strong data-out="dist">120 м</strong></div>
            <input type="range" data-in="dist" min="20" max="1500" step="20" value="120">
          </label>

          <label class="slider-item">
            <div class="slider-top"><span>Помехи соседней соты (Interference)</span><strong data-out="interf">2 дБ</strong></div>
            <input type="range" data-in="interf" min="0" max="26" step="1" value="2">
          </label>

          <div class="toggle-row">
            <label class="check-chip"><input type="checkbox" data-in="wall"> Здание / стена (Shadowing -14 дБ)</label>
            <label class="check-chip"><input type="checkbox" data-in="mimo" checked> Антенны 2×2 MIMO</label>
            <label class="check-chip"><input type="checkbox" data-in="mode5g" checked> 5G NR (100 МГц, SCS 30 кГц)</label>
          </div>
        </div>

        <div class="ran-terminal">
          <div class="term-bar">
            <span class="term-dot"></span>
            <span data-term="title">ocudu-gnb · cell_id=1 · realtime</span>
          </div>
          <pre class="term-out" data-term="log"></pre>
          <div class="term-explain" data-term="explain"></div>
        </div>
      </div>
    `;

    const inDist = container.querySelector('[data-in="dist"]');
    const inInterf = container.querySelector('[data-in="interf"]');
    const inWall = container.querySelector('[data-in="wall"]');
    const inMimo = container.querySelector('[data-in="mimo"]');
    const inMode5g = container.querySelector('[data-in="mode5g"]');

    function compute() {
      // Simplified physically plausible path loss & link adaptation model
      const pathLoss = 20 * Math.log10(state.distM / 20);
      const wallLoss = state.wall ? 14 : 0;
      const rsrp = Math.round(-64 - pathLoss - wallLoss);
      const baseSinr = 28 - pathLoss * 0.68 - wallLoss * 0.72 - state.interference;
      const sinr = Math.max(-4, Math.min(28, Math.round(baseSinr)));

      let mcs, mod, cqi, bler;
      if (sinr >= 22) { mcs = 27; mod = "256-QAM"; cqi = 15; bler = 1.2; }
      else if (sinr >= 17) { mcs = 22; mod = "64-QAM"; cqi = 12; bler = 2.4; }
      else if (sinr >= 11) { mcs = 16; mod = "64-QAM"; cqi = 9; bler = 4.1; }
      else if (sinr >= 6) { mcs = 11; mod = "16-QAM"; cqi = 6; bler = 6.5; }
      else if (sinr >= 1) { mcs = 6; mod = "QPSK"; cqi = 4; bler = 9.2; }
      else { mcs = 2; mod = "QPSK"; cqi = 2; bler = 18.5; }

      const rank = state.mimo2x2 && sinr >= 10 ? 2 : 1;
      const bw = state.mode5g ? 100 : 20;
      const scs = state.mode5g ? 30 : 15;
      const prb = state.mode5g ? 273 : 100;

      // Approximate downlink throughput
      const bitsMap = { "QPSK": 1.1, "16-QAM": 2.6, "64-QAM": 4.4, "256-QAM": 6.4 };
      const effBits = bitsMap[mod] * (0.7 + (mcs % 6) * 0.045);
      const dlMbps = Math.max(1.2, (prb * (scs / 15) * 0.14 * effBits * rank * (1 - bler / 100))).toFixed(1);

      container.querySelector('[data-out="dist"]').textContent = `${state.distM} м`;
      container.querySelector('[data-out="interf"]').textContent = `${state.interference} дБ`;
      container.querySelector('[data-term="title"]').textContent = state.mode5g
        ? "ocudu-gnb · 5G NR FR1 · bandwidth=100MHz · SCS=30kHz"
        : "srsenb · 4G LTE · bandwidth=20MHz · SCS=15kHz";

      const logEl = container.querySelector('[data-term="log"]');
      logEl.innerHTML =
`[PHY]   ue=0x4601  RSRP=${rsrp} dBm  SINR=${sinr} dB  CQI=${cqi}  RI=${rank}
[SCHED] bandwidth=${bw}MHz  SCS=${scs}kHz  PRB=${prb}  layers=${rank}
[MAC]   MCS=${mcs} (${mod})  BLER=${bler.toFixed(1)}%  HARQ_retx=${bler > 10 ? "HIGH" : "low"}
[RATE]  DL_throughput ≈ <span class="hl-rate">${dlMbps} Mbps</span>`;

      const exp = container.querySelector('[data-term="explain"]');
      if (rsrp >= -78 && sinr <= 5) {
        exp.className = "term-explain warn";
        exp.innerHTML = `<strong>Ловушка RSRP vs SINR!</strong> Станцию слышно громко (<code>RSRP ${rsrp} дБм</code>), но из-за помех <code>SINR = ${sinr} дБ</code>. Планировщик вынужден сбросить модуляцию до <strong>${mod} (MCS ${mcs})</strong> и <strong>rank ${rank}</strong>.`;
      } else if (sinr <= 4) {
        exp.className = "term-explain err";
        exp.innerHTML = `<strong>Link adaptation в действии:</strong> это не обрыв связи! Канал сильно ухудшился, поэтому станция переключилась на живучий <strong>${mod} (MCS ${mcs})</strong>, 1 слой MIMO и активно подключает HARQ (BLER ${bler}%).`;
      } else if (rank === 1 && state.mimo2x2) {
        exp.className = "term-explain warn";
        exp.innerHTML = `<strong>2×2 MIMO не удваивает скорость:</strong> антенн две, но при <code>SINR ${sinr} дБ</code> второй пространственный слой не отделяется — станция держит <strong>rank 1</strong>.`;
      } else {
        exp.className = "term-explain ok";
        exp.innerHTML = `<strong>Отличный канал:</strong> чистый <code>SINR ${sinr} дБ</code> позволяет агрессивный <strong>MCS ${mcs} (${mod})</strong> и <strong>rank ${rank}</strong> на всех ${prb} PRB.`;
      }
    }

    function applyScenario(sc) {
      if (sc === "good") {
        state.distM = 120; state.interference = 2; state.wall = false; state.mimo2x2 = true;
      } else if (sc === "drop") {
        state.distM = 620; state.interference = 5; state.wall = true; state.mimo2x2 = true;
      } else if (sc === "trap") {
        state.distM = 40; state.interference = 23; state.wall = false; state.mimo2x2 = true;
      }
      inDist.value = state.distM;
      inInterf.value = state.interference;
      inWall.checked = state.wall;
      inMimo.checked = state.mimo2x2;
      compute();
    }

    inDist.addEventListener("input", () => { state.distM = Number(inDist.value); compute(); });
    inInterf.addEventListener("input", () => { state.interference = Number(inInterf.value); compute(); });
    inWall.addEventListener("change", () => { state.wall = inWall.checked; compute(); });
    inMimo.addEventListener("change", () => { state.mimo2x2 = inMimo.checked; compute(); });
    inMode5g.addEventListener("change", () => { state.mode5g = inMode5g.checked; compute(); });

    container.querySelectorAll("[data-sc]").forEach(btn => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("[data-sc]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        applyScenario(btn.dataset.sc);
      });
    });

    compute();
  }

  /* ========================================================================
     8. ИНТЕРАКТИВНЫЙ МАППЕР 4G EPC ↔ 5G 5GC (SBA)
     ======================================================================== */
  function mountEpc5gcLab(container) {
    let selected = "mme";
    const pairs = [
      {
        id: "mme",
        epc: "MME",
        epcSub: "Control plane · S1-MME",
        gc5: "AMF + SMF",
        gc5Sub: "Доступ (N2) + Сессии (N11)",
        mnemonic: "В 4G MME делал всё управление сам («думает»), а в 5G его разделили: AMF — доступ и мобильность, SMF — сессии и IP.",
        open5gs: "4G: open5gs-mmed  →  5G: open5gs-amfd + open5gs-smfd"
      },
      {
        id: "hss",
        epc: "HSS",
        epcSub: "SIM и профили · S6a",
        gc5: "UDM + AUSF + UDR",
        gc5Sub: "Данные + Аутентификация (SBA)",
        mnemonic: "«HSS помнит». В 5G хранение профилей (UDM/UDR) отделили от сервера аутентификации (AUSF).",
        open5gs: "4G: open5gs-hssd  →  5G: open5gs-udmd + open5gs-ausfd + open5gs-udrd"
      },
      {
        id: "sgw",
        epc: "SGW",
        epcSub: "Якорь трафика · S1-U",
        gc5: "UPF (Edge / Anchor)",
        gc5Sub: "Плоскость данных · N3",
        mnemonic: "«SGW везёт». В 5G функции пересылки трафика SGW и PGW слились в единый быстрый UPF.",
        open5gs: "4G: open5gs-sgwcd / sgwud  →  5G: open5gs-upfd"
      },
      {
        id: "pgw",
        epc: "PGW",
        epcSub: "IP и выход · S5/S8 → SGi",
        gc5: "UPF + SMF",
        gc5Sub: "Трафик (N6) + управление (N4)",
        mnemonic: "«PGW выпускает». В 5G IP и политику назначает SMF, а выпускает трафик наружу UPF через интерфейс N6.",
        open5gs: "4G: open5gs-smfd + upfd (CUPS)  →  5G: open5gs-smfd + upfd"
      },
      {
        id: "sba",
        epc: "Статические конфиги",
        epcSub: "Точка-точка (Diameter / GTP-C)",
        gc5: "NRF (SBA)",
        gc5Sub: "Каталог сервисов HTTP/2",
        mnemonic: "В 4G узлы знали IP друг друга из конфигов. В 5G они регистрируются в NRF и находят друг друга по API.",
        open5gs: "5G: open5gs-nrfd + open5gs-scpd"
      }
    ];

    function render() {
      const cur = pairs.find(p => p.id === selected) || pairs[0];
      container.innerHTML = `
        <div class="sim-header">
          <div>
            <span class="sim-kicker">ИНТЕРАКТИВНОЕ СРАВНЕНИЕ · 4G EPC ↔ 5G 5GC</span>
            <h4 class="sim-title">Выбери узел 4G EPC — посмотри, во что он превратился в 5G SA</h4>
          </div>
        </div>

        <div class="epc-map-grid">
          <div class="epc-col">
            <span class="mono-kicker" style="margin-bottom:8px;">4G EPC (LTE)</span>
            ${pairs.map(p => `
              <button type="button" class="epc-btn ${p.id === selected ? "active" : ""}" data-epc="${p.id}">
                <strong>${p.epc}</strong>
                <span>${p.epcSub}</span>
              </button>
            `).join("")}
          </div>
          <div class="epc-detail">
            <div class="epc-arrow-row">
              <div class="epc-pill"><span>4G EPC</span><strong>${cur.epc}</strong></div>
              <div class="epc-arrow">⟶</div>
              <div class="epc-pill is-5g"><span>5G 5GC (SBA)</span><strong>${cur.gc5}</strong></div>
            </div>
            <p style="margin:12px 0 10px;">${cur.mnemonic}</p>
            <div class="arch-lab-row">
              <span class="mono-label">Демоны Open5GS:</span> <code>${cur.open5gs}</code>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll("[data-epc]").forEach(btn => {
        btn.addEventListener("click", () => {
          selected = btn.dataset.epc;
          render();
        });
      });
    }

    render();
  }

  /* ========================================================================
     9. СИМУЛЯТОР ОРБИТ 5G NTN (LEO / MEO / GEO: ЗАДЕРЖКА И ДОПЛЕР)
     ======================================================================== */
  function mountNtnOrbitLab(container) {
    const orbits = {
      leo: { name: "LEO (Низкая орбита)", altKm: 600, velKms: 7.56, note: "Малая задержка (как в хорошем 4G), но спутник пролетает горизонт за 5–10 минут — гигантский доплер и частые handover!" },
      meo: { name: "MEO (Средняя орбита)", altKm: 10000, velKms: 4.93, note: "Компромисс между задержкой и зоной покрытия; доплер умеренный, задержка ощутима для интерактивных протоколов." },
      geo: { name: "GEO (Геостационарная)", altKm: 35786, velKms: 0.0, note: "Спутник «висит» неподвижно над одной точкой (доплер ≈ 0), но задержка RTT > 470 мс ломает стандартные таймеры HARQ и TCP." }
    };
    const state = { orbit: "leo", freqGhz: 2.0, elevDeg: 60 };

    function render() {
      const o = orbits[state.orbit];
      const Re = 6371; // km
      const h = o.altKm;
      const elRad = (state.elevDeg * Math.PI) / 180;
      // Slant range formula: d = -Re*sin(el) + sqrt((Re*sin(el))^2 + h^2 + 2*Re*h)
      const slantKm = -Re * Math.sin(elRad) + Math.sqrt(Math.pow(Re * Math.sin(elRad), 2) + h * h + 2 * Re * h);
      const oneWayMs = (slantKm / 299792.458) * 1000;
      // Transparent payload RTT ≈ 4 * oneWay (UE -> sat -> gw -> sat -> UE)
      const rttMs = oneWayMs * 4;
      // Max radial velocity component ≈ v * cos(el) * (Re / (Re + h))
      const vRad = o.velKms * Math.cos(elRad) * (Re / (Re + h));
      const dopplerKhz = ((vRad * 1000) / 3e8) * (state.freqGhz * 1e9) / 1000;
      // Free-space path loss (dB) = 32.45 + 20*log10(d_km) + 20*log10(f_MHz)
      const fsplDb = 32.45 + 20 * Math.log10(slantKm) + 20 * Math.log10(state.freqGhz * 1000);

      container.innerHTML = `
        <div class="sim-header">
          <div>
            <span class="sim-kicker">СИМУЛЯТОР ФИЗИКИ · 5G NTN (3GPP REL-17+)</span>
            <h4 class="sim-title">Орбиты LEO / MEO / GEO: задержка RTT, доплер и потери пути</h4>
          </div>
          <div class="seg-group">
            <button type="button" class="seg-btn ${state.orbit === "leo" ? "active" : ""}" data-orb="leo">LEO · 600 км</button>
            <button type="button" class="seg-btn ${state.orbit === "meo" ? "active" : ""}" data-orb="meo">MEO · 10 000 км</button>
            <button type="button" class="seg-btn ${state.orbit === "geo" ? "active" : ""}" data-orb="geo">GEO · 35 786 км</button>
          </div>
        </div>

        <div class="slider-grid" style="grid-template-columns:1fr 1fr;">
          <label class="slider-item">
            <div class="slider-top"><span>Частота несущей</span><strong>${state.freqGhz.toFixed(1)} ГГц (${state.freqGhz <= 4 ? "S-band" : "Ka-band"})</strong></div>
            <input type="range" data-in="freq" min="2" max="20" step="1" value="${state.freqGhz}">
          </label>
          <label class="slider-item">
            <div class="slider-top"><span>Угол возвышения (Elevation)</span><strong>${state.elevDeg}°</strong></div>
            <input type="range" data-in="elev" min="15" max="90" step="5" value="${state.elevDeg}">
          </label>
        </div>

        <div class="kpi-strip">
          <div class="kpi-box"><span>Наклонная дальность</span><strong>${Math.round(slantKm).toLocaleString("ru-RU")} км</strong></div>
          <div class="kpi-box"><span>Задержка RTT (прозрачн.)</span><strong>${rttMs.toFixed(1)} мс</strong></div>
          <div class="kpi-box"><span>Сдвиг Доплера (макс.)</span><strong>±${dopplerKhz.toFixed(1)} кГц</strong></div>
          <div class="kpi-box"><span>Потери пути (FSPL)</span><strong>${fsplDb.toFixed(1)} дБ</strong></div>
        </div>

        <p class="small" style="margin:12px 0 0;"><strong>${o.name}:</strong> ${o.note}</p>
      `;

      container.querySelectorAll("[data-orb]").forEach(b => b.addEventListener("click", () => {
        state.orbit = b.dataset.orb;
        render();
      }));
      container.querySelector('[data-in="freq"]').addEventListener("input", (e) => {
        state.freqGhz = Number(e.target.value);
        render();
      });
      container.querySelector('[data-in="elev"]').addEventListener("input", (e) => {
        state.elevDeg = Number(e.target.value);
        render();
      });
    }

    render();
  }

  /* ========================================================================
     PUBLIC API
     ======================================================================== */
  const registry = {
    "network-arch": mountNetworkArch,
    "packet-flow": mountPacketFlow,
    "wave-lab": mountWaveLab,
    "qam-lab": mountQamLab,
    "numerology-lab": mountNumerologyLab,
    "shannon-lab": mountShannonLab,
    "ran-log-lab": mountRanLogLab,
    "epc-5gc-lab": mountEpc5gcLab,
    "ntn-orbit-lab": mountNtnOrbitLab
  };

  function mountAll(root = document) {
    root.querySelectorAll("[data-sim]").forEach(el => {
      const name = el.dataset.sim;
      if (registry[name]) {
        registry[name](el);
      }
    });
  }

  return { mountAll, cleanupAll };
})();
