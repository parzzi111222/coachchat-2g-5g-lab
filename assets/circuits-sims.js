/* ==========================================================================
   CoachCHAT · Circuit Theory Interactive Simulators (circuits-sims.js)
   7 интерактивных лабораторий по Теории Электрических Цепей (Ч. 1):
   1. dc-source-lab       — Реальный источник (ВАХ, КЗ, ХХ, согласование Pmax и КПД)
   2. phasor-lab          — Конвертер Синусоида ↔ Комплекс (Задачи 1 и 2 РГЗ!)
   3. rlc-vector-lab      — RLC-цепь, векторная диаграмма U/I/Z и мощности (Задача 3 РГЗ!)
   4. methods-solver-lab  — Живой решатель 2-контурной цепи (МКТ/МУН/Наложение/Тевенен)
   5. filter-bode-lab     — АЧХ и ФЧХ RC-четырёхполюсников (ФНЧ и ФВЧ)
   6. resonance-lab       — Последовательный и параллельный RLC-контур (резонанс, Q, полоса)
   7. coupled-lab         — Связанные колебательные контуры (k_св·Q: 1 горб → 2 горба!)
   ========================================================================== */

window.CircuitSims = (() => {
  const cleanups = [];
  function registerCleanup(fn) { cleanups.push(fn); }
  function cleanupAll() { while (cleanups.length) { try { cleanups.pop()(); } catch (_) {} } }

  function getCssVar(name, fallback) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  }

  /* ========================================================================
     1. РЕАЛЬНЫЙ ИСТОЧНИК: ВАХ, РЕЖИМЫ ХХ / КЗ / МАКС. МОЩНОСТЬ / МАКС. КПД
     ======================================================================== */
  function mountDcSourceLab(container) {
    const state = { E: 12, Ri: 4, Rn: 4 };

    container.innerHTML = `
      <div class="sim-header">
        <div>
          <span class="sim-kicker">СИМУЛЯТОР · РЕАЛЬНЫЙ ИСТОЧНИК И СОГЛАСОВАНИЕ</span>
          <h4 class="sim-title">ВАХ источника U(I), мощность на нагрузке и КПД</h4>
        </div>
        <div class="preset-row" style="margin:0;">
          <button type="button" class="preset-btn" data-pr="xx">Холостой ход (Rн → ∞)</button>
          <button type="button" class="preset-btn active" data-pr="pmax">Макс. мощность (Rн = Ri)</button>
          <button type="button" class="preset-btn" data-pr="kpd">Высокий КПД (Rн = 10·Ri)</button>
          <button type="button" class="preset-btn" data-pr="kz">Почти КЗ (Rн → 0)</button>
        </div>
      </div>

      <div class="wave-canvas-grid">
        <div class="canvas-panel">
          <div class="canvas-label">ВАХ источника U(I) = E − I·Ri</div>
          <canvas class="sim-canvas" data-cv="vax" width="380" height="190"></canvas>
        </div>
        <div class="canvas-panel">
          <div class="canvas-label">Мощность Pн(Rн) и КПД η(Rн)</div>
          <canvas class="sim-canvas" data-cv="pwr" width="340" height="190"></canvas>
        </div>
      </div>

      <div class="slider-grid">
        <label class="slider-item">
          <div class="slider-top"><span>ЭДС источника E</span><strong data-out="E">12 В</strong></div>
          <input type="range" data-in="E" min="5" max="30" step="1" value="12">
        </label>
        <label class="slider-item">
          <div class="slider-top"><span>Внутреннее сопр. Ri</span><strong data-out="Ri">4 Ом</strong></div>
          <input type="range" data-in="Ri" min="1" max="15" step="1" value="4">
        </label>
        <label class="slider-item">
          <div class="slider-top"><span>Сопр. нагрузки Rн</span><strong data-out="Rn">4 Ом</strong></div>
          <input type="range" data-in="Rn" min="0.2" max="50" step="0.2" value="4">
        </label>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><span>Ток I = E/(Ri+Rн)</span><strong data-kpi="I">—</strong></div>
        <div class="kpi-box"><span>Напряжение Uн</span><strong data-kpi="U">—</strong></div>
        <div class="kpi-box"><span>Мощность Pн</span><strong data-kpi="P" class="accent-text">—</strong></div>
        <div class="kpi-box"><span>КПД η = Rн/(Ri+Rн)</span><strong data-kpi="eta">—</strong></div>
      </div>
      <p class="small" data-kpi="note" style="margin:10px 0 0;"></p>
    `;

    const cVax = container.querySelector('[data-cv="vax"]');
    const cPwr = container.querySelector('[data-cv="pwr"]');
    const inE = container.querySelector('[data-in="E"]');
    const inRi = container.querySelector('[data-in="Ri"]');
    const inRn = container.querySelector('[data-in="Rn"]');

    function draw() {
      const { E, Ri, Rn } = state;
      const I = E / (Ri + Rn);
      const U = I * Rn;
      const P = U * I;
      const Pmax = (E * E) / (4 * Ri);
      const Ikz = E / Ri;
      const eta = (Rn / (Ri + Rn)) * 100;

      container.querySelector('[data-out="E"]').textContent = `${E} В`;
      container.querySelector('[data-out="Ri"]').textContent = `${Ri} Ом`;
      container.querySelector('[data-out="Rn"]').textContent = `${Rn.toFixed(1)} Ом`;
      container.querySelector('[data-kpi="I"]').textContent = `${I.toFixed(2)} А (Iкз=${Ikz.toFixed(1)} А)`;
      container.querySelector('[data-kpi="U"]').textContent = `${U.toFixed(2)} В`;
      container.querySelector('[data-kpi="P"]').textContent = `${P.toFixed(2)} Вт (max ${Pmax.toFixed(1)})`;
      container.querySelector('[data-kpi="eta"]').textContent = `${eta.toFixed(1)}%`;

      let note = `Эквивалентный источник тока: J = E/Ri = ${Ikz.toFixed(2)} А, Gi = 1/Ri = ${(1 / Ri).toFixed(2)} См.`;
      if (Math.abs(Rn - Ri) < 0.5) note = `⚡ Режим максимальной мощности (Rн = Ri): Pmax = E²/(4Ri) = ${Pmax.toFixed(2)} Вт, КПД ровно 50%!`;
      else if (Rn > Ri * 5) note = `✓ Режим высокого КПД (Rн ≫ Ri): КПД ${eta.toFixed(1)}%, но мощность меньше максимальной.`;
      else if (Rn < Ri * 0.25) note = `⚠ Близко к короткому замыканию: ток огромный, почти вся мощность греет сам источник (Ri)!`;
      container.querySelector('[data-kpi="note"]').textContent = note;

      const bg = getCssVar("--code-bg", "#060608");
      const grid = getCssVar("--line", "#2a2a30");
      const accent = getCssVar("--accent", "#ff4438");
      const copper = getCssVar("--copper", "#f2b544");
      const ok = "#38d39f";
      const muted = getCssVar("--muted", "#9b9891");

      // 1. VAX plot U(I)
      const ctx1 = cVax.getContext("2d");
      const w1 = cVax.width, h1 = cVax.height;
      ctx1.fillStyle = bg; ctx1.fillRect(0, 0, w1, h1);
      const pL = 36, pB = 24, pT = 16, pR = 18;
      const pw1 = w1 - pL - pR, ph1 = h1 - pT - pB;

      ctx1.strokeStyle = grid; ctx1.lineWidth = 1;
      ctx1.beginPath(); ctx1.moveTo(pL, pT); ctx1.lineTo(pL, h1 - pB); ctx1.lineTo(w1 - pR, h1 - pB); ctx1.stroke();

      // Line from (0, E) to (Ikz, 0)
      ctx1.strokeStyle = copper; ctx1.lineWidth = 2.4;
      ctx1.beginPath(); ctx1.moveTo(pL, pT + 8); ctx1.lineTo(w1 - pR - 8, h1 - pB); ctx1.stroke();

      // Operating point
      const px = pL + (I / Ikz) * (pw1 - 8);
      const py = h1 - pB - (U / E) * (ph1 - 8);
      ctx1.setLineDash([4, 4]); ctx1.strokeStyle = accent; ctx1.lineWidth = 1;
      ctx1.beginPath(); ctx1.moveTo(px, h1 - pB); ctx1.lineTo(px, py); ctx1.lineTo(pL, py); ctx1.stroke();
      ctx1.setLineDash([]);
      ctx1.fillStyle = accent; ctx1.beginPath(); ctx1.arc(px, py, 5.5, 0, Math.PI * 2); ctx1.fill();

      ctx1.fillStyle = muted; ctx1.font = "10.5px monospace";
      ctx1.fillText(`E=${E}В`, 4, pT + 12);
      ctx1.fillText(`Iкз=${Ikz.toFixed(1)}А`, w1 - 74, h1 - 7);

      // 2. Power P(Rn) & Efficiency eta(Rn)
      const ctx2 = cPwr.getContext("2d");
      const w2 = cPwr.width, h2 = cPwr.height;
      ctx2.fillStyle = bg; ctx2.fillRect(0, 0, w2, h2);
      const pw2 = w2 - pL - pR, ph2 = h2 - pT - pB;
      const maxRn = 50;

      ctx2.strokeStyle = grid; ctx2.lineWidth = 1;
      ctx2.beginPath(); ctx2.moveTo(pL, pT); ctx2.lineTo(pL, h2 - pB); ctx2.lineTo(w2 - pR, h2 - pB); ctx2.stroke();

      // P(Rn) curve
      ctx2.strokeStyle = accent; ctx2.lineWidth = 2.2;
      ctx2.beginPath();
      for (let r = 0.2; r <= maxRn; r += 0.5) {
        const pr = (E * E * r) / Math.pow(Ri + r, 2);
        const x = pL + (r / maxRn) * pw2;
        const y = h2 - pB - (pr / (Pmax * 1.15)) * ph2;
        if (r === 0.2) ctx2.moveTo(x, y); else ctx2.lineTo(x, y);
      }
      ctx2.stroke();

      // eta(Rn) curve
      ctx2.strokeStyle = ok; ctx2.lineWidth = 1.8;
      ctx2.beginPath();
      for (let r = 0.2; r <= maxRn; r += 0.5) {
        const et = r / (Ri + r);
        const x = pL + (r / maxRn) * pw2;
        const y = h2 - pB - et * ph2;
        if (r === 0.2) ctx2.moveTo(x, y); else ctx2.lineTo(x, y);
      }
      ctx2.stroke();

      // Current Rn marker
      const rx = pL + (Math.min(Rn, maxRn) / maxRn) * pw2;
      const ryP = h2 - pB - (P / (Pmax * 1.15)) * ph2;
      ctx2.fillStyle = accent; ctx2.beginPath(); ctx2.arc(rx, ryP, 5, 0, Math.PI * 2); ctx2.fill();

      ctx2.fillStyle = accent; ctx2.font = "10px monospace"; ctx2.fillText("Pн", pL + 6, pT + 10);
      ctx2.fillStyle = ok; ctx2.fillText("КПД η", pL + 30, pT + 10);
      ctx2.fillStyle = muted; ctx2.fillText("Rн (Ом) →", w2 - 70, h2 - 7);
    }

    inE.addEventListener("input", () => { state.E = Number(inE.value); draw(); });
    inRi.addEventListener("input", () => { state.Ri = Number(inRi.value); draw(); });
    inRn.addEventListener("input", () => { state.Rn = Number(inRn.value); draw(); });

    container.querySelectorAll("[data-pr]").forEach(btn => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("[data-pr]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const p = btn.dataset.pr;
        if (p === "xx") state.Rn = 50;
        else if (p === "pmax") state.Rn = state.Ri;
        else if (p === "kpd") state.Rn = Math.min(50, state.Ri * 10);
        else if (p === "kz") state.Rn = 0.2;
        inRn.value = state.Rn;
        draw();
      });
    });

    const onT = () => draw();
    window.addEventListener("themechange", onT);
    registerCleanup(() => window.removeEventListener("themechange", onT));
    draw();
  }

  /* ========================================================================
     2. КОНВЕРТЕР: СИНУСОИДА ↔ КОМПЛЕКСНЫЙ ВЕКТОР (ЗАДАЧИ 1 И 2 РГЗ!)
     ======================================================================== */
  function mountPhasorLab(container) {
    const state = { a: -3, b: -3, isEffective: false };

    container.innerHTML = `
      <div class="sim-header">
        <div>
          <span class="sim-kicker">СИМУЛЯТОР МКА · ЗАДАЧИ 1 И 2 РГЗ</span>
          <h4 class="sim-title">Перевод: алгебраическая (a+jb) ↔ показательная ↔ синусоида u(t)</h4>
        </div>
        <div class="preset-row" style="margin:0;">
          <button type="button" class="preset-btn" data-q="q1">I квадр. (3+j4)</button>
          <button type="button" class="preset-btn" data-q="q2">II квадр. (−4+j3)</button>
          <button type="button" class="preset-btn active" data-q="q3">III квадр. (−3−j3)</button>
          <button type="button" class="preset-btn" data-q="q4">IV квадр. (4−j4)</button>
        </div>
      </div>

      <div class="wave-canvas-grid">
        <div class="canvas-panel">
          <div class="canvas-label">Комплексная плоскость (Векторная диаграмма)</div>
          <canvas class="sim-canvas" data-cv="vec" width="280" height="220"></canvas>
        </div>
        <div class="canvas-panel">
          <div class="canvas-label">Временная диаграмма u(t) = Um·cos(ωt + ψ)</div>
          <canvas class="sim-canvas" data-cv="wave" width="380" height="220"></canvas>
        </div>
      </div>

      <div class="slider-grid" style="grid-template-columns:1fr 1fr;">
        <label class="slider-item">
          <div class="slider-top"><span>Вещественная часть a = Re(U̇m)</span><strong data-out="a">-3</strong></div>
          <input type="range" data-in="a" min="-10" max="10" step="0.5" value="-3">
        </label>
        <label class="slider-item">
          <div class="slider-top"><span>Мнимая часть b = Im(U̇m)</span><strong data-out="b">-3</strong></div>
          <input type="range" data-in="b" min="-10" max="10" step="0.5" value="-3">
        </label>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><span>Модуль Um = √(a²+b²)</span><strong data-kpi="mod">—</strong></div>
        <div class="kpi-box"><span>Фаза ψ (аргумент)</span><strong data-kpi="ang" class="accent-text">—</strong></div>
        <div class="kpi-box"><span>Действующее U = Um/√2</span><strong data-kpi="rms">—</strong></div>
        <div class="kpi-box"><span>Показательная форма</span><strong data-kpi="exp">—</strong></div>
      </div>

      <div class="verdict-box warn" data-kpi="formula" style="margin-top:12px;"></div>
    `;

    const cVec = container.querySelector('[data-cv="vec"]');
    const cWave = container.querySelector('[data-cv="wave"]');
    const inA = container.querySelector('[data-in="a"]');
    const inB = container.querySelector('[data-in="b"]');

    function draw() {
      const { a, b } = state;
      const mod = Math.hypot(a, b);
      const rad = Math.atan2(b, a);
      const deg = (rad * 180) / Math.PI;
      const degPos = deg < 0 ? deg + 360 : deg;
      const rms = mod / Math.SQRT2;

      container.querySelector('[data-out="a"]').textContent = `${a}`;
      container.querySelector('[data-out="b"]').textContent = `${b}`;
      container.querySelector('[data-kpi="mod"]').textContent = `${mod.toFixed(2)} В`;
      container.querySelector('[data-kpi="ang"]').textContent = `${deg.toFixed(1)}° (${degPos.toFixed(0)}°)`;
      container.querySelector('[data-kpi="rms"]').textContent = `${rms.toFixed(2)} В`;
      container.querySelector('[data-kpi="exp"]').textContent = `${mod.toFixed(2)}·e^(j${deg.toFixed(0)}°)`;

      const quadRule = a < 0
        ? `⚠ <strong>Внимание (a &lt; 0):</strong> обычный arctg(b/a) даёт угол в I/IV квадранте — обязательно прибавь ±180° (π), чтобы попасть во II/III квадрант!`
        : `✓ Поскольку a ≥ 0, угол берётся напрямую: ψ = arctg(b/a) = ${deg.toFixed(1)}°.`;

      const signB = b >= 0 ? `+ j${b}` : `− j${Math.abs(b)}`;
      const signAng = deg >= 0 ? `+ ${deg.toFixed(0)}°` : `− ${Math.abs(deg).toFixed(0)}°`;
      const sinAng = deg + 90;
      const sinSign = sinAng >= 0 ? `+ ${sinAng.toFixed(0)}°` : `− ${Math.abs(sinAng).toFixed(0)}°`;
      container.querySelector('[data-kpi="formula"]').innerHTML =
        `<code>U̇m = ${a} ${signB} = ${mod.toFixed(2)}·e^(j${deg.toFixed(1)}°)</code><br>` +
        `Оригинал: <code>u(t) = ${mod.toFixed(2)}·cos(ωt ${signAng}) = ${mod.toFixed(2)}·sin(ωt ${sinSign})</code><br>` +
        `<span class="small">${quadRule}</span>`;

      const bg = getCssVar("--code-bg", "#060608");
      const grid = getCssVar("--line", "#2a2a30");
      const accent = getCssVar("--accent", "#ff4438");
      const copper = getCssVar("--copper", "#f2b544");
      const muted = getCssVar("--muted", "#9b9891");

      // Vector diagram
      const ctxV = cVec.getContext("2d");
      const wV = cVec.width, hV = cVec.height;
      const cx = wV / 2, cy = hV / 2;
      ctxV.fillStyle = bg; ctxV.fillRect(0, 0, wV, hV);
      ctxV.strokeStyle = grid; ctxV.lineWidth = 1;
      ctxV.beginPath(); ctxV.moveTo(14, cy); ctxV.lineTo(wV - 14, cy); ctxV.moveTo(cx, 14); ctxV.lineTo(cx, hV - 14); ctxV.stroke();

      const scale = Math.min(wV, hV) * 0.4 / 10;
      const vx = cx + a * scale;
      const vy = cy - b * scale;

      // Projections
      ctxV.setLineDash([3, 3]); ctxV.strokeStyle = copper;
      ctxV.beginPath(); ctxV.moveTo(vx, cy); ctxV.lineTo(vx, vy); ctxV.lineTo(cx, vy); ctxV.stroke();
      ctxV.setLineDash([]);

      // Vector arrow
      ctxV.strokeStyle = accent; ctxV.lineWidth = 2.6;
      ctxV.beginPath(); ctxV.moveTo(cx, cy); ctxV.lineTo(vx, vy); ctxV.stroke();
      ctxV.fillStyle = accent; ctxV.beginPath(); ctxV.arc(vx, vy, 4.5, 0, Math.PI * 2); ctxV.fill();

      ctxV.fillStyle = muted; ctxV.font = "10.5px monospace";
      ctxV.fillText("+Re", wV - 28, cy - 6);
      ctxV.fillText("+jIm", cx + 6, 20);

      // Wave plot u(t) = mod * cos(wt + rad)
      const ctxW = cWave.getContext("2d");
      const wW = cWave.width, hW = cWave.height;
      ctxW.fillStyle = bg; ctxW.fillRect(0, 0, wW, hW);
      ctxW.strokeStyle = grid; ctxW.lineWidth = 1;
      ctxW.beginPath(); ctxW.moveTo(20, hW / 2); ctxW.lineTo(wW - 10, hW / 2); ctxW.moveTo(20, 14); ctxW.lineTo(20, hW - 14); ctxW.stroke();

      // Reference cos(wt) faint
      ctxW.strokeStyle = "rgba(155,152,145,0.28)"; ctxW.lineWidth = 1.2;
      ctxW.beginPath();
      for (let x = 20; x < wW - 10; x++) {
        const wt = ((x - 20) / (wW - 30)) * 2 * Math.PI * 1.5;
        const y = hW / 2 - Math.cos(wt) * (hW * 0.34);
        if (x === 20) ctxW.moveTo(x, y); else ctxW.lineTo(x, y);
      }
      ctxW.stroke();

      // Actual shifted wave
      ctxW.strokeStyle = accent; ctxW.lineWidth = 2.4;
      const ampPx = Math.min(1, mod / 14.2) * (hW * 0.4);
      ctxW.beginPath();
      for (let x = 20; x < wW - 10; x++) {
        const wt = ((x - 20) / (wW - 30)) * 2 * Math.PI * 1.5;
        const y = hW / 2 - Math.cos(wt + rad) * ampPx;
        if (x === 20) ctxW.moveTo(x, y); else ctxW.lineTo(x, y);
      }
      ctxW.stroke();

      ctxW.fillStyle = muted; ctxW.font = "10.5px monospace";
      ctxW.fillText("u(0) = " + a.toFixed(1) + " В", 28, 22);
      ctxW.fillText("ωt →", wW - 42, hW - 8);
    }

    inA.addEventListener("input", () => { state.a = Number(inA.value); draw(); });
    inB.addEventListener("input", () => { state.b = Number(inB.value); draw(); });

    container.querySelectorAll("[data-q]").forEach(btn => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("[data-q]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const map = { q1: [3, 4], q2: [-4, 3], q3: [-3, -3], q4: [4, -4] };
        [state.a, state.b] = map[btn.dataset.q];
        inA.value = state.a; inB.value = state.b;
        draw();
      });
    });

    const onT = () => draw();
    window.addEventListener("themechange", onT);
    registerCleanup(() => window.removeEventListener("themechange", onT));
    draw();
  }

  /* ========================================================================
     3. КАЛЬКУЛЯТОР RLC-ЦЕПИ + ВЕКТОРНАЯ ДИАГРАММА Z И МОЩНОСТЕЙ (ЗАДАЧА 3)
     ======================================================================== */
  function mountRlcVectorLab(container) {
    const state = { R: 30, XL: 60, XC: 20, U: 100 };

    container.innerHTML = `
      <div class="sim-header">
        <div>
          <span class="sim-kicker">СИМУЛЯТОР ЦЕПИ ПЕРЕМЕННОГО ТОКА · ЗАДАЧА 3 РГЗ</span>
          <h4 class="sim-title">Последовательная RLC-цепь: импеданс Z, фаза φ и треугольник мощностей</h4>
        </div>
        <div class="preset-row" style="margin:0;">
          <button type="button" class="preset-btn active" data-t="ind">Индуктивная (XL > XC)</button>
          <button type="button" class="preset-btn" data-t="cap">Ёмкостная (XC > XL)</button>
          <button type="button" class="preset-btn" data-t="res">Резонанс (XL = XC)</button>
        </div>
      </div>

      <div class="qam-layout">
        <div class="canvas-panel">
          <div class="canvas-label">Треугольник сопротивлений Z = R + j(XL − XC)</div>
          <canvas class="sim-canvas" data-cv="tri" width="300" height="240"></canvas>
        </div>
        <div>
          <label class="slider-item">
            <div class="slider-top"><span>Активное R</span><strong data-out="R">30 Ом</strong></div>
            <input type="range" data-in="R" min="5" max="100" step="5" value="30">
          </label>
          <label class="slider-item">
            <div class="slider-top"><span>Индуктивное XL = ωL</span><strong data-out="XL">60 Ом</strong></div>
            <input type="range" data-in="XL" min="0" max="100" step="5" value="60">
          </label>
          <label class="slider-item">
            <div class="slider-top"><span>Ёмкостное XC = 1/(ωC)</span><strong data-out="XC">20 Ом</strong></div>
            <input type="range" data-in="XC" min="0" max="100" step="5" value="20">
          </label>

          <div class="kpi-grid-2">
            <div class="kpi-box"><span>Полное |Z| и фаза φ</span><strong data-kpi="Z">—</strong></div>
            <div class="kpi-box"><span>Ток I (при U=100 В)</span><strong data-kpi="I">—</strong></div>
            <div class="kpi-box"><span>Активная PA / cos φ</span><strong data-kpi="PA">—</strong></div>
            <div class="kpi-box"><span>Реактивная PQ / Полная PS</span><strong data-kpi="PQ">—</strong></div>
          </div>
          <div class="verdict-box ok" data-kpi="char"></div>
        </div>
      </div>
    `;

    const cTri = container.querySelector('[data-cv="tri"]');
    const inR = container.querySelector('[data-in="R"]');
    const inXL = container.querySelector('[data-in="XL"]');
    const inXC = container.querySelector('[data-in="XC"]');

    function draw() {
      const { R, XL, XC, U } = state;
      const X = XL - XC;
      const Z = Math.hypot(R, X);
      const phiRad = Math.atan2(X, R);
      const phiDeg = (phiRad * 180) / Math.PI;
      const I = U / Z;
      const cosphi = R / Z;
      const PA = U * I * cosphi;
      const PQ = U * I * Math.sin(phiRad);
      const PS = U * I;

      container.querySelector('[data-out="R"]').textContent = `${R} Ом`;
      container.querySelector('[data-out="XL"]').textContent = `${XL} Ом`;
      container.querySelector('[data-out="XC"]').textContent = `${XC} Ом`;
      container.querySelector('[data-kpi="Z"]').textContent = `${Z.toFixed(1)} Ом ∠ ${phiDeg.toFixed(1)}°`;
      container.querySelector('[data-kpi="I"]').textContent = `${I.toFixed(2)} А ∠ ${(-phiDeg).toFixed(1)}°`;
      container.querySelector('[data-kpi="PA"]').textContent = `${PA.toFixed(0)} Вт (cos φ = ${cosphi.toFixed(2)})`;
      container.querySelector('[data-kpi="PQ"]').textContent = `${PQ.toFixed(0)} вар · PS = ${PS.toFixed(0)} В·А`;

      const ch = container.querySelector('[data-kpi="char"]');
      if (Math.abs(X) < 0.1) {
        ch.className = "verdict-box ok";
        ch.innerHTML = `<strong>Чисто активный характер (РЕЗОНАНС!):</strong> XL = XC → X = 0, φ = 0°, cos φ = 1, ток максимальный и в фазе с напряжением!`;
      } else if (X > 0) {
        ch.className = "verdict-box warn";
        ch.innerHTML = `<strong>Активно-индуктивный характер (X = +${X} Ом):</strong> напряжение опережает ток на ${phiDeg.toFixed(1)}° (PQ &gt; 0).`;
      } else {
        ch.className = "verdict-box err";
        ch.innerHTML = `<strong>Активно-ёмкостный характер (X = ${X} Ом):</strong> ток опережает напряжение на ${Math.abs(phiDeg).toFixed(1)}° (PQ &lt; 0).`;
      }

      const ctx = cTri.getContext("2d");
      const w = cTri.width, h = cTri.height;
      const bg = getCssVar("--code-bg", "#060608");
      const grid = getCssVar("--line", "#2a2a30");
      const accent = getCssVar("--accent", "#ff4438");
      const copper = getCssVar("--copper", "#f2b544");
      const ok = "#38d39f";
      const muted = getCssVar("--muted", "#9b9891");

      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      const ox = 36, oy = h / 2;
      ctx.strokeStyle = grid; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(14, oy); ctx.lineTo(w - 14, oy); ctx.moveTo(ox, 14); ctx.lineTo(ox, h - 14); ctx.stroke();

      const scale = Math.min((w - 70) / 105, (h * 0.42) / 105);
      const rx = ox + R * scale;
      const zy = oy - X * scale;

      // R leg
      ctx.strokeStyle = ok; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(rx, oy); ctx.stroke();
      // X leg
      ctx.strokeStyle = copper; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(rx, oy); ctx.lineTo(rx, zy); ctx.stroke();
      // Z hypotenuse
      ctx.strokeStyle = accent; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(rx, zy); ctx.stroke();
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(rx, zy, 4.5, 0, Math.PI * 2); ctx.fill();

      ctx.font = "11px monospace";
      ctx.fillStyle = ok; ctx.fillText(`R=${R}`, ox + (rx - ox) * 0.4, oy + (X >= 0 ? 15 : -8));
      ctx.fillStyle = copper; ctx.fillText(`X=${X}`, rx + 6, (oy + zy) / 2);
      ctx.fillStyle = accent; ctx.fillText(`Z=${Z.toFixed(1)}`, (ox + rx) / 2 - 22, (oy + zy) / 2 - (X >= 0 ? 8 : -14));
      ctx.fillStyle = muted; ctx.fillText("+jX (L)", ox + 5, 22); ctx.fillText("-jX (C)", ox + 5, h - 10);
    }

    inR.addEventListener("input", () => { state.R = Number(inR.value); draw(); });
    inXL.addEventListener("input", () => { state.XL = Number(inXL.value); draw(); });
    inXC.addEventListener("input", () => { state.XC = Number(inXC.value); draw(); });

    container.querySelectorAll("[data-t]").forEach(btn => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("[data-t]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const t = btn.dataset.t;
        if (t === "ind") { state.XL = 60; state.XC = 20; }
        else if (t === "cap") { state.XL = 15; state.XC = 65; }
        else { state.XL = 45; state.XC = 45; }
        inXL.value = state.XL; inXC.value = state.XC;
        draw();
      });
    });

    const onT = () => draw();
    window.addEventListener("themechange", onT);
    registerCleanup(() => window.removeEventListener("themechange", onT));
    draw();
  }

  /* ========================================================================
     4. ЖИВОЙ РЕШАТЕЛЬ 2-КОНТУРНОЙ ЦЕПИ ВСЕМИ 4 МЕТОДАМИ (МКТ/МУН/НАЛОЖ/ТЕВЕНЕН)
     ======================================================================== */
  function mountMethodsSolverLab(container) {
    const state = { E1: 24, E2: 12, R1: 4, R2: 6, R3: 4, method: "mkt" };

    function render() {
      const { E1, E2, R1, R2, R3, method } = state;
      // Circuit: Node A (top), Node B (bottom = 0V)
      // Branch 1 (left): E1 (pointing UP) + R1
      // Branch 2 (right): E2 (pointing UP) + R2
      // Branch 3 (middle): R3 (between A and B)
      const G1 = 1 / R1, G2 = 1 / R2, G3 = 1 / R3;
      const phiA = (E1 * G1 + E2 * G2) / (G1 + G2 + G3);
      const I1 = (E1 - phiA) / R1; // UP into A
      const I2 = (E2 - phiA) / R2; // UP into A
      const I3 = phiA / R3;        // DOWN from A to B

      // MKT matrices: Loop 1 (left: R1+R3, E1), Loop 2 (right: R2+R3, -E2)
      const Z11 = R1 + R3, Z22 = R2 + R3, Z12 = -R3;
      const det = Z11 * Z22 - Z12 * Z12;
      const Iloop1 = (E1 * Z22 - (-E2) * Z12) / det;
      const Iloop2 = (Z11 * (-E2) - Z12 * E1) / det;

      // Superposition for I3
      const Req1 = R1 + (R2 * R3) / (R2 + R3);
      const I1_p = E1 / Req1;
      const I3_fromE1 = I1_p * (R2 / (R2 + R3));
      const Req2 = R2 + (R1 * R3) / (R1 + R3);
      const I2_pp = E2 / Req2;
      const I3_fromE2 = I2_pp * (R1 / (R1 + R3));

      // Thevenin for Branch 3 (remove R3)
      const Exx = (E1 * R2 + E2 * R1) / (R1 + R2);
      const Rvh = (R1 * R2) / (R1 + R2);
      const I3_th = Exx / (Rvh + R3);

      let explanation = "";
      if (method === "mkt") {
        explanation = `
          <strong>Метод контурных токов (МКТ):</strong> 2 независимых контура (N = p − q + 1 = 3 − 2 + 1 = 2).<br>
          <code>(${R1}+${R3})·I₁₁ − ${R3}·I₂₂ = ${E1}</code><br>
          <code>−${R3}·I₁₁ + (${R2}+${R3})·I₂₂ = −${E2}</code><br>
          Решаем систему: <strong>I₁₁ = ${Iloop1.toFixed(2)} А</strong>, <strong>I₂₂ = ${Iloop2.toFixed(2)} А</strong>.<br>
          Ток в средней ветви R3: <code>I₃ = I₁₁ − I₂₂ = ${Iloop1.toFixed(2)} − (${Iloop2.toFixed(2)}) = ${I3.toFixed(2)} А</code>.
        `;
      } else if (method === "mun") {
        explanation = `
          <strong>Метод узловых напряжений (МУН):</strong> всего 2 узла → нужно всего <strong>ОДНО</strong> уравнение (M = q − 1 = 1)! Заземляем нижний узел φB = 0.<br>
          <code>φA = (E₁/R₁ + E₂/R₂) / (1/R₁ + 1/R₂ + 1/R₃) = (${(E1 / R1).toFixed(2)} + ${(E2 / R2).toFixed(2)}) / ${(G1 + G2 + G3).toFixed(3)} = ${phiA.toFixed(2)} В</code>.<br>
          Сразу получаем все 3 тока: <strong>I₃ = φA/R₃ = ${I3.toFixed(2)} А</strong>, I₁ = (E₁−φA)/R₁ = ${I1.toFixed(2)} А, I₂ = (E₂−φA)/R₂ = ${I2.toFixed(2)} А!
        `;
      } else if (method === "sup") {
        explanation = `
          <strong>Метод наложения (для I₃):</strong> считаем вклад каждой ЭДС отдельно, вторую заменяем <strong>коротким замыканием</strong>.<br>
          1) Только E₁ (E₂ = 0): R2 || R3 = ${((R2 * R3) / (R2 + R3)).toFixed(2)} Ом → <code>I₃' = ${I3_fromE1.toFixed(2)} А</code>.<br>
          2) Только E₂ (E₁ = 0): R1 || R3 = ${((R1 * R3) / (R1 + R3)).toFixed(2)} Ом → <code>I₃'' = ${I3_fromE2.toFixed(2)} А</code>.<br>
          Складываем: <strong>I₃ = I₃' + I₃'' = ${I3_fromE1.toFixed(2)} + ${I3_fromE2.toFixed(2)} = ${I3.toFixed(2)} А</strong>!
        `;
      } else {
        explanation = `
          <strong>Метод эквивалентного источника (Тевенена, для ветви R₃):</strong><br>
          1) Отключаем R₃ и находим напряжение холостого хода: <code>Uхх = (E₁·R₂ + E₂·R₁)/(R₁+R₂) = ${Exx.toFixed(2)} В</code>.<br>
          2) Закорачиваем E₁ и E₂, ищем входное сопротивление: <code>Rвх = R₁ || R₂ = ${Rvh.toFixed(2)} Ом</code>.<br>
          3) Подключаем R₃ обратно: <strong>I₃ = Uхх / (Rвх + R₃) = ${Exx.toFixed(2)} / (${Rvh.toFixed(2)} + ${R3}) = ${I3_th.toFixed(2)} А</strong>!
        `;
      }

      container.innerHTML = `
        <div class="sim-header">
          <div>
            <span class="sim-kicker">РЕШАТЕЛЬ · ВСЕ 4 МЕТОДА НА ОДНОЙ СХЕМЕ</span>
            <h4 class="sim-title">Сравни МКТ, МУН, Наложение и Тевенена — ответ всегда сходится!</h4>
          </div>
          <div class="seg-group">
            <button type="button" class="seg-btn ${method === "mkt" ? "active" : ""}" data-m="mkt">МКТ</button>
            <button type="button" class="seg-btn ${method === "mun" ? "active" : ""}" data-m="mun">МУН</button>
            <button type="button" class="seg-btn ${method === "sup" ? "active" : ""}" data-m="sup">Наложение</button>
            <button type="button" class="seg-btn ${method === "thv" ? "active" : ""}" data-m="thv">Тевенен</button>
          </div>
        </div>

        <div class="circuit-ascii-card">
          <pre class="mini-log" style="margin:0;"><code>      ┌─── R1 (${R1} Ом) ───●─── R2 (${R2} Ом) ───┐   ← Узел A (φA = ${phiA.toFixed(2)} В)
      │                  │                  │
     [E1=${E1}В] ↑      [R3=${R3}Ом] ↓ I3     [E2=${E2}В] ↑
      │                  │                  │
      └──────────────────●──────────────────┘   ← Узел B (φB = 0 В)</code></pre>
        </div>

        <div class="slider-grid" style="grid-template-columns: repeat(5, minmax(0, 1fr)); margin-top:12px;">
          <label class="slider-item"><div class="slider-top"><span>E1</span><strong>${E1}В</strong></div><input type="range" data-k="E1" min="4" max="36" step="2" value="${E1}"></label>
          <label class="slider-item"><div class="slider-top"><span>E2</span><strong>${E2}В</strong></div><input type="range" data-k="E2" min="4" max="36" step="2" value="${E2}"></label>
          <label class="slider-item"><div class="slider-top"><span>R1</span><strong>${R1}Ом</strong></div><input type="range" data-k="R1" min="2" max="12" step="1" value="${R1}"></label>
          <label class="slider-item"><div class="slider-top"><span>R2</span><strong>${R2}Ом</strong></div><input type="range" data-k="R2" min="2" max="12" step="1" value="${R2}"></label>
          <label class="slider-item"><div class="slider-top"><span>R3</span><strong>${R3}Ом</strong></div><input type="range" data-k="R3" min="2" max="12" step="1" value="${R3}"></label>
        </div>

        <div class="kpi-strip">
          <div class="kpi-box"><span>Ток ветви 1 (I₁)</span><strong>${I1.toFixed(2)} А</strong></div>
          <div class="kpi-box"><span>Ток ветви 2 (I₂)</span><strong>${I2.toFixed(2)} А</strong></div>
          <div class="kpi-box"><span>Ток ветви 3 (I₃)</span><strong class="accent-text">${I3.toFixed(2)} А</strong></div>
          <div class="kpi-box"><span>Проверка 1ЗК (I₁+I₂=I₃)</span><strong class="ok-text">${(I1 + I2).toFixed(2)} = ${I3.toFixed(2)} ✓</strong></div>
        </div>

        <div class="verdict-box ok" style="margin-top:12px; line-height:1.6;">${explanation}</div>
      `;

      container.querySelectorAll("[data-m]").forEach(b => b.addEventListener("click", () => { state.method = b.dataset.m; render(); }));
      container.querySelectorAll("[data-k]").forEach(inp => inp.addEventListener("input", () => { state[inp.dataset.k] = Number(inp.value); render(); }));
    }

    render();
  }

  /* ========================================================================
     5. АЧХ И ФЧХ RC-ЧЕТЫРЁХПОЛЮСНИКОВ (ФНЧ И ФВЧ)
     ======================================================================== */
  function mountFilterBodeLab(container) {
    const state = { type: "lpf", Rk: 1, CuF: 0.16 };

    container.innerHTML = `
      <div class="sim-header">
        <div>
          <span class="sim-kicker">СИМУЛЯТОР ЧЕТЫРЁХПОЛЮСНИКА · АЧХ И ФЧХ</span>
          <h4 class="sim-title">Интегрирующая (ФНЧ) и дифференцирующая (ФВЧ) RC-цепи</h4>
        </div>
        <div class="seg-group">
          <button type="button" class="seg-btn active" data-ft="lpf">RC-ФНЧ (выход с C)</button>
          <button type="button" class="seg-btn" data-ft="hpf">RC-ФВЧ (выход с R)</button>
        </div>
      </div>

      <div class="wave-canvas-grid">
        <div class="canvas-panel">
          <div class="canvas-label">АЧХ: K(f) = |U2 / U1| (уровень 0,707)</div>
          <canvas class="sim-canvas" data-cv="ach" width="360" height="185"></canvas>
        </div>
        <div class="canvas-panel">
          <div class="canvas-label">ФЧХ: φ(f) = arg K(jω), градусы</div>
          <canvas class="sim-canvas" data-cv="fch" width="360" height="185"></canvas>
        </div>
      </div>

      <div class="slider-grid" style="grid-template-columns:1fr 1fr;">
        <label class="slider-item">
          <div class="slider-top"><span>Сопротивление R</span><strong data-out="R">1,0 кОм</strong></div>
          <input type="range" data-in="R" min="0.2" max="5" step="0.2" value="1">
        </label>
        <label class="slider-item">
          <div class="slider-top"><span>Ёмкость C</span><strong data-out="C">0,16 мкФ</strong></div>
          <input type="range" data-in="C" min="0.02" max="1" step="0.02" value="0.16">
        </label>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><span>Постоянная τ = R·C</span><strong data-kpi="tau">—</strong></div>
        <div class="kpi-box"><span>Частота среза fср</span><strong data-kpi="fc" class="accent-text">—</strong></div>
        <div class="kpi-box"><span>На f = fср: K(fср)</span><strong>1/√2 ≈ 0,707</strong></div>
        <div class="kpi-box"><span>Фаза на fср</span><strong data-kpi="phic">—</strong></div>
      </div>
    `;

    const cAch = container.querySelector('[data-cv="ach"]');
    const cFch = container.querySelector('[data-cv="fch"]');
    const inR = container.querySelector('[data-in="R"]');
    const inC = container.querySelector('[data-in="C"]');

    function draw() {
      const R = state.Rk * 1000;
      const C = state.CuF * 1e-6;
      const tau = R * C;
      const fc = 1 / (2 * Math.PI * tau);

      container.querySelector('[data-out="R"]').textContent = `${state.Rk.toFixed(1)} кОм`;
      container.querySelector('[data-out="C"]').textContent = `${state.CuF.toFixed(2)} мкФ`;
      container.querySelector('[data-kpi="tau"]').textContent = `${(tau * 1000).toFixed(2)} мс`;
      container.querySelector('[data-kpi="fc"]').textContent = fc >= 1000 ? `${(fc / 1000).toFixed(2)} кГц` : `${fc.toFixed(0)} Гц`;
      container.querySelector('[data-kpi="phic"]').textContent = state.type === "lpf" ? "−45°" : "+45°";

      const bg = getCssVar("--code-bg", "#060608");
      const grid = getCssVar("--line", "#2a2a30");
      const accent = getCssVar("--accent", "#ff4438");
      const copper = getCssVar("--copper", "#f2b544");
      const ok = "#38d39f";
      const muted = getCssVar("--muted", "#9b9891");

      const fMin = 20, fMax = 20000;
      const logMin = Math.log10(fMin), logMax = Math.log10(fMax);

      // ACH
      const ctx1 = cAch.getContext("2d");
      const w1 = cAch.width, h1 = cAch.height;
      const pL = 34, pB = 22, pT = 14, pR = 12;
      const pw1 = w1 - pL - pR, ph1 = h1 - pT - pB;
      ctx1.fillStyle = bg; ctx1.fillRect(0, 0, w1, h1);
      ctx1.strokeStyle = grid; ctx1.lineWidth = 1;
      ctx1.beginPath(); ctx1.moveTo(pL, pT); ctx1.lineTo(pL, h1 - pB); ctx1.lineTo(w1 - pR, h1 - pB); ctx1.stroke();

      // 0.707 dashed line
      const y707 = h1 - pB - 0.707 * ph1;
      ctx1.setLineDash([4, 4]); ctx1.strokeStyle = copper;
      ctx1.beginPath(); ctx1.moveTo(pL, y707); ctx1.lineTo(w1 - pR, y707); ctx1.stroke();
      ctx1.setLineDash([]);

      ctx1.strokeStyle = accent; ctx1.lineWidth = 2.4;
      ctx1.beginPath();
      for (let i = 0; i <= pw1; i++) {
        const f = Math.pow(10, logMin + (i / pw1) * (logMax - logMin));
        const x = f / fc;
        const K = state.type === "lpf" ? 1 / Math.sqrt(1 + x * x) : x / Math.sqrt(1 + x * x);
        const py = h1 - pB - K * ph1;
        if (i === 0) ctx1.moveTo(pL + i, py); else ctx1.lineTo(pL + i, py);
      }
      ctx1.stroke();

      // Cutoff dot
      const fcx = pL + ((Math.log10(Math.min(fMax, Math.max(fMin, fc))) - logMin) / (logMax - logMin)) * pw1;
      ctx1.fillStyle = ok; ctx1.beginPath(); ctx1.arc(fcx, y707, 4.5, 0, Math.PI * 2); ctx1.fill();
      ctx1.fillStyle = muted; ctx1.font = "10px monospace";
      ctx1.fillText("1.0", 8, pT + 6); ctx1.fillText("0.7", 8, y707 + 3);
      ctx1.fillText("20 Гц", pL, h1 - 6); ctx1.fillText("20 кГц (лог.)", w1 - 78, h1 - 6);

      // FCH
      const ctx2 = cFch.getContext("2d");
      const w2 = cFch.width, h2 = cFch.height;
      const pw2 = w2 - pL - pR, ph2 = h2 - pT - pB;
      ctx2.fillStyle = bg; ctx2.fillRect(0, 0, w2, h2);
      ctx2.strokeStyle = grid; ctx2.lineWidth = 1;
      ctx2.beginPath(); ctx2.moveTo(pL, pT); ctx2.lineTo(pL, h2 - pB); ctx2.lineTo(w2 - pR, h2 - pB); ctx2.stroke();

      ctx2.strokeStyle = ok; ctx2.lineWidth = 2.4;
      ctx2.beginPath();
      for (let i = 0; i <= pw2; i++) {
        const f = Math.pow(10, logMin + (i / pw2) * (logMax - logMin));
        const x = f / fc;
        const deg = state.type === "lpf"
          ? -Math.atan(x) * (180 / Math.PI) // 0 to -90
          : Math.atan(1 / x) * (180 / Math.PI); // +90 to 0
        const norm = state.type === "lpf" ? (deg + 90) / 90 : deg / 90;
        const py = h2 - pB - norm * ph2;
        if (i === 0) ctx2.moveTo(pL + i, py); else ctx2.lineTo(pL + i, py);
      }
      ctx2.stroke();

      ctx2.fillStyle = muted; ctx2.font = "10px monospace";
      ctx2.fillText(state.type === "lpf" ? "0°" : "+90°", 6, pT + 8);
      ctx2.fillText(state.type === "lpf" ? "-90°" : "0°", 6, h2 - pB);
      ctx2.fillText("20 Гц", pL, h2 - 6); ctx2.fillText("20 кГц", w2 - 42, h2 - 6);
    }

    container.querySelectorAll("[data-ft]").forEach(b => b.addEventListener("click", () => {
      state.type = b.dataset.ft;
      container.querySelectorAll("[data-ft]").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      draw();
    }));
    inR.addEventListener("input", () => { state.Rk = Number(inR.value); draw(); });
    inC.addEventListener("input", () => { state.CuF = Number(inC.value); draw(); });

    const onT = () => draw();
    window.addEventListener("themechange", onT);
    registerCleanup(() => window.removeEventListener("themechange", onT));
    draw();
  }

  /* ========================================================================
     6. ЛАБОРАТОРИЯ РЕЗОНАНСА: ПОСЛЕДОВАТЕЛЬНЫЙ И ПАРАЛЛЕЛЬНЫЙ RLC-КОНТУР
     ======================================================================== */
  function mountResonanceLab(container) {
    const state = { kind: "series", Q: 10, rho: 100, f0kHz: 100 };

    container.innerHTML = `
      <div class="sim-header">
        <div>
          <span class="sim-kicker">СИМУЛЯТОР РЕЗОНАНСА · БИЛЕТЫ 36–47 · ЛЗ 5 И ЛЗ 6</span>
          <h4 class="sim-title">Резонансная кривая, добротность Q, полоса пропускания и |Z(ω)|</h4>
        </div>
        <div class="seg-group">
          <button type="button" class="seg-btn active" data-rk="series">Последовательный (U-резонанс)</button>
          <button type="button" class="seg-btn" data-rk="parallel">Параллельный 1-го вида (I-резонанс)</button>
        </div>
      </div>

      <div class="wave-canvas-grid">
        <div class="canvas-panel">
          <div class="canvas-label" data-lbl="curve">Нормированная резонансная кривая I / I₀</div>
          <canvas class="sim-canvas" data-cv="res" width="380" height="190"></canvas>
        </div>
        <div class="canvas-panel">
          <div class="canvas-label">Фазовая характеристика φ(f)</div>
          <canvas class="sim-canvas" data-cv="phi" width="340" height="190"></canvas>
        </div>
      </div>

      <div class="slider-grid">
        <label class="slider-item">
          <div class="slider-top"><span>Добротность Q = ρ/R</span><strong data-out="Q">10</strong></div>
          <input type="range" data-in="Q" min="2" max="40" step="1" value="10">
        </label>
        <label class="slider-item">
          <div class="slider-top"><span>Волновое ρ = √(L/C)</span><strong data-out="rho">100 Ом</strong></div>
          <input type="range" data-in="rho" min="20" max="500" step="20" value="100">
        </label>
        <label class="slider-item">
          <div class="slider-top"><span>Резонансная частота f₀</span><strong data-out="f0">100 кГц</strong></div>
          <input type="range" data-in="f0" min="20" max="500" step="10" value="100">
        </label>
      </div>

      <div class="kpi-strip">
        <div class="kpi-box"><span>Потери R = ρ/Q</span><strong data-kpi="R">—</strong></div>
        <div class="kpi-box"><span>Затухание d = 1/Q</span><strong data-kpi="d">—</strong></div>
        <div class="kpi-box"><span>Полоса 2Δf₀,₇ = f₀/Q</span><strong data-kpi="bw" class="accent-text">—</strong></div>
        <div class="kpi-box"><span data-kpi="extra-lbl">При резонансе</span><strong data-kpi="extra">—</strong></div>
      </div>
    `;

    const cRes = container.querySelector('[data-cv="res"]');
    const cPhi = container.querySelector('[data-cv="phi"]');
    const inQ = container.querySelector('[data-in="Q"]');
    const inRho = container.querySelector('[data-in="rho"]');
    const inF0 = container.querySelector('[data-in="f0"]');

    function draw() {
      const { kind, Q, rho, f0kHz } = state;
      const R = rho / Q;
      const d = 1 / Q;
      const bw = f0kHz / Q;
      const R0par = Q * rho;

      container.querySelector('[data-out="Q"]').textContent = `${Q}`;
      container.querySelector('[data-out="rho"]').textContent = `${rho} Ом`;
      container.querySelector('[data-out="f0"]').textContent = `${f0kHz} кГц`;
      container.querySelector('[data-kpi="R"]').textContent = `${R.toFixed(1)} Ом`;
      container.querySelector('[data-kpi="d"]').textContent = d.toFixed(3);
      container.querySelector('[data-kpi="bw"]').textContent = `${bw.toFixed(2)} кГц`;

      if (kind === "series") {
        container.querySelector('[data-lbl="curve"]').textContent = "Последовательный: нормированный ток I / I₀ (Z мин = R)";
        container.querySelector('[data-kpi="extra-lbl"]').textContent = "Перенапряжение UL=UC";
        container.querySelector('[data-kpi="extra"]').textContent = `${Q} × E (в Q раз!)`;
      } else {
        container.querySelector('[data-lbl="curve"]').textContent = "Параллельный 1-го вида: нормированное |Z| / R₀ (Z макс = Q·ρ)";
        container.querySelector('[data-kpi="extra-lbl"]').textContent = "Резонансное R₀ = Q·ρ";
        container.querySelector('[data-kpi="extra"]').textContent = `${R0par.toFixed(0)} Ом (макс!)`;
      }

      const bg = getCssVar("--code-bg", "#060608");
      const grid = getCssVar("--line", "#2a2a30");
      const accent = getCssVar("--accent", "#ff4438");
      const copper = getCssVar("--copper", "#f2b544");
      const ok = "#38d39f";
      const muted = getCssVar("--muted", "#9b9891");

      // Frequency range 0.5*f0 .. 1.5*f0
      const pL = 32, pB = 22, pT = 14, pR = 12;

      const ctx1 = cRes.getContext("2d");
      const w1 = cRes.width, h1 = cRes.height;
      const pw1 = w1 - pL - pR, ph1 = h1 - pT - pB;
      ctx1.fillStyle = bg; ctx1.fillRect(0, 0, w1, h1);
      ctx1.strokeStyle = grid; ctx1.lineWidth = 1;
      ctx1.beginPath(); ctx1.moveTo(pL, pT); ctx1.lineTo(pL, h1 - pB); ctx1.lineTo(w1 - pR, h1 - pB); ctx1.stroke();

      // 0.707 level
      const y707 = h1 - pB - 0.707 * ph1;
      ctx1.setLineDash([4, 4]); ctx1.strokeStyle = copper;
      ctx1.beginPath(); ctx1.moveTo(pL, y707); ctx1.lineTo(w1 - pR, y707); ctx1.stroke();
      ctx1.setLineDash([]);

      ctx1.strokeStyle = accent; ctx1.lineWidth = 2.5;
      ctx1.beginPath();
      for (let i = 0; i <= pw1; i++) {
        const ratio = 0.6 + (i / pw1) * 0.8; // 0.6*f0 .. 1.4*f0
        const xi = Q * (ratio - 1 / ratio);
        const yVal = 1 / Math.sqrt(1 + xi * xi);
        const py = h1 - pB - yVal * ph1;
        if (i === 0) ctx1.moveTo(pL + i, py); else ctx1.lineTo(pL + i, py);
      }
      ctx1.stroke();

      ctx1.fillStyle = muted; ctx1.font = "10px monospace";
      ctx1.fillText("0.707", 2, y707 + 3);
      ctx1.fillText("f₀", pL + pw1 * 0.5 - 5, h1 - 6);

      // Phase plot
      const ctx2 = cPhi.getContext("2d");
      const w2 = cPhi.width, h2 = cPhi.height;
      const pw2 = w2 - pL - pR, ph2 = h2 - pT - pB;
      ctx2.fillStyle = bg; ctx2.fillRect(0, 0, w2, h2);
      ctx2.strokeStyle = grid; ctx2.lineWidth = 1;
      ctx2.beginPath(); ctx2.moveTo(pL, h2 / 2); ctx2.lineTo(w2 - pR, h2 / 2); ctx2.moveTo(pL, pT); ctx2.lineTo(pL, h2 - pB); ctx2.stroke();

      ctx2.strokeStyle = ok; ctx2.lineWidth = 2.3;
      ctx2.beginPath();
      for (let i = 0; i <= pw2; i++) {
        const ratio = 0.6 + (i / pw2) * 0.8;
        const xi = Q * (ratio - 1 / ratio);
        // For series Z: +atan(xi) (from -90 to +90); for parallel Z: -atan(xi) (from +90 to -90)
        const phiDeg = (kind === "series" ? 1 : -1) * Math.atan(xi) * (180 / Math.PI);
        const py = h2 / 2 - (phiDeg / 90) * (ph2 * 0.46);
        if (i === 0) ctx2.moveTo(pL + i, py); else ctx2.lineTo(pL + i, py);
      }
      ctx2.stroke();

      ctx2.fillStyle = muted; ctx2.font = "10px monospace";
      ctx2.fillText("+90°", 4, pT + 8);
      ctx2.fillText("0°", 12, h2 / 2 + 3);
      ctx2.fillText("-90°", 4, h2 - pB);
      ctx2.fillText(kind === "series" ? "arg Z (C → L)" : "arg Z (L → C)", w2 - 92, pT + 10);
    }

    container.querySelectorAll("[data-rk]").forEach(b => b.addEventListener("click", () => {
      state.kind = b.dataset.rk;
      container.querySelectorAll("[data-rk]").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      draw();
    }));
    inQ.addEventListener("input", () => { state.Q = Number(inQ.value); draw(); });
    inRho.addEventListener("input", () => { state.rho = Number(inRho.value); draw(); });
    inF0.addEventListener("input", () => { state.f0kHz = Number(inF0.value); draw(); });

    const onT = () => draw();
    window.addEventListener("themechange", onT);
    registerCleanup(() => window.removeEventListener("themechange", onT));
    draw();
  }

  /* ========================================================================
     7. СВЯЗАННЫЕ КОЛЕБАТЕЛЬНЫЕ КОНТУРЫ: АЧХ И КРИТИЧЕСКАЯ СВЯЗЬ (БИЛЕТ 50!)
     ======================================================================== */
  function mountCoupledLab(container) {
    const state = { eta: 1.0 }; // eta = k_св * Q

    container.innerHTML = `
      <div class="sim-header">
        <div>
          <span class="sim-kicker">СИМУЛЯТОР БИЛЕТА №50 · СВЯЗАННЫЕ КОНТУРЫ</span>
          <h4 class="sim-title">Фактор связи k_св·Q: переход от одного горба к двугорбой АЧХ</h4>
        </div>
        <div class="preset-row" style="margin:0;">
          <button type="button" class="preset-btn" data-e="0.5">Слабая (k_св·Q = 0,5)</button>
          <button type="button" class="preset-btn active" data-e="1.0">Критическая (k_св·Q = 1,0)</button>
          <button type="button" class="preset-btn" data-e="2.2">Сильная (k_св·Q = 2,2)</button>
        </div>
      </div>

      <div class="canvas-panel" style="margin-bottom:14px;">
        <div class="canvas-label">Нормированная АЧХ I₂ / I₂maxmax от обобщённой расстройки ξ</div>
        <canvas class="sim-canvas" data-cv="cpl" width="680" height="210"></canvas>
      </div>

      <label class="slider-item">
        <div class="slider-top"><span>Фактор связи η = k_св · Q (при η = 1 → k_св = k_кр = 1/Q)</span><strong data-out="eta">1.00</strong></div>
        <input type="range" data-in="eta" min="0.2" max="3.5" step="0.1" value="1.0">
      </label>

      <div class="verdict-box ok" data-kpi="desc"></div>
    `;

    const cCpl = container.querySelector('[data-cv="cpl"]');
    const inEta = container.querySelector('[data-in="eta"]');

    function draw() {
      const a = state.eta; // k_sv * Q
      container.querySelector('[data-out="eta"]').textContent = a.toFixed(1);

      const desc = container.querySelector('[data-kpi="desc"]');
      if (Math.abs(a - 1) < 0.06) {
        desc.className = "verdict-box ok";
        desc.innerHTML = `<strong>Критическая связь (k_св = k_кр = 1/Q):</strong> максимально плоская вершина высотой <strong>1.0</strong> в точке ξ = 0 — идеально для полосовых фильтров!`;
      } else if (a < 1) {
        const peak = (2 * a) / (1 + a * a);
        desc.className = "verdict-box warn";
        desc.innerHTML = `<strong>Слабая связь (k_св &lt; k_кр):</strong> кривая одногорбая, максимум при ξ = 0 равен <strong>${peak.toFixed(2)} &lt; 1</strong> (энергия передаётся во второй контур не полностью).`;
      } else {
        const xiMax = Math.sqrt(a * a - 1);
        const dip = (2 * a) / (1 + a * a);
        desc.className = "verdict-box err";
        desc.innerHTML = `<strong>Сильная связь (k_св &gt; k_кр):</strong> АЧХ становится <strong>ДВУГОРБОЙ</strong>! Два максимума (= 1.0) при <code>ξ = ±${xiMax.toFixed(2)}</code> и провал в центре <code>${dip.toFixed(2)}</code>.`;
      }

      const ctx = cCpl.getContext("2d");
      const w = cCpl.width, h = cCpl.height;
      const bg = getCssVar("--code-bg", "#060608");
      const grid = getCssVar("--line", "#2a2a30");
      const accent = getCssVar("--accent", "#ff4438");
      const copper = getCssVar("--copper", "#f2b544");
      const muted = getCssVar("--muted", "#9b9891");

      const pL = 36, pB = 24, pT = 18, pR = 18;
      const pw = w - pL - pR, ph = h - pT - pB;

      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = grid; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pL, h - pB); ctx.lineTo(w - pR, h - pB);
      ctx.moveTo(pL + pw / 2, pT); ctx.lineTo(pL + pw / 2, h - pB);
      ctx.stroke();

      // Reference critical curve (faint)
      ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(155,152,145,0.35)"; ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i <= pw; i++) {
        const xi = -5 + (i / pw) * 10;
        const val = 2 / Math.sqrt(Math.pow(2 - xi * xi, 2) + 4 * xi * xi);
        const py = h - pB - val * ph;
        if (i === 0) ctx.moveTo(pL + i, py); else ctx.lineTo(pL + i, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Actual curve: 2a / sqrt((1 + a^2 - xi^2)^2 + 4*xi^2)
      ctx.strokeStyle = accent; ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let i = 0; i <= pw; i++) {
        const xi = -5 + (i / pw) * 10;
        const val = (2 * a) / Math.sqrt(Math.pow(1 + a * a - xi * xi, 2) + 4 * xi * xi);
        const py = h - pB - val * ph;
        if (i === 0) ctx.moveTo(pL + i, py); else ctx.lineTo(pL + i, py);
      }
      ctx.stroke();

      // Mark peaks if strong coupling
      if (a > 1) {
        const xiM = Math.sqrt(a * a - 1);
        [-xiM, xiM].forEach(xm => {
          const px = pL + ((xm + 5) / 10) * pw;
          ctx.fillStyle = copper;
          ctx.beginPath(); ctx.arc(px, h - pB - ph, 4.5, 0, Math.PI * 2); ctx.fill();
        });
      }

      ctx.fillStyle = muted; ctx.font = "10.5px monospace";
      ctx.fillText("1.0", 8, pT + 4);
      ctx.fillText("-5", pL, h - 7);
      ctx.fillText("ξ = 0", pL + pw / 2 - 14, h - 7);
      ctx.fillText("+5", w - pR - 14, h - 7);
    }

    inEta.addEventListener("input", () => { state.eta = Number(inEta.value); draw(); });
    container.querySelectorAll("[data-e]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.eta = Number(btn.dataset.e);
        inEta.value = state.eta;
        container.querySelectorAll("[data-e]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        draw();
      });
    });

    const onT = () => draw();
    window.addEventListener("themechange", onT);
    registerCleanup(() => window.removeEventListener("themechange", onT));
    draw();
  }

  const registry = {
    "dc-source-lab": mountDcSourceLab,
    "phasor-lab": mountPhasorLab,
    "rlc-vector-lab": mountRlcVectorLab,
    "methods-solver-lab": mountMethodsSolverLab,
    "filter-bode-lab": mountFilterBodeLab,
    "resonance-lab": mountResonanceLab,
    "coupled-lab": mountCoupledLab
  };

  function mountAll(root = document) {
    root.querySelectorAll("[data-csim]").forEach(el => {
      const name = el.dataset.csim;
      if (registry[name]) registry[name](el);
    });
  }

  return { mountAll, cleanupAll };
})();
