/* ==========================================================================
   CoachCHAT · EPIC 3-ACT CINEMATIC CANVAS TRANSITIONS (transitions.js)
   Акт 1 (0.0 – 3.6 с): Легенда выбранного курса (Г. Кирхгоф или Создатель 4G/5G)
                        выходит с мечом и разрубает пополам гуманитарные предметы!
   Акт 2 (3.6 – 8.8 с): Выходит второй босс — начинается ЖЁСТКАЯ ЗАРУБА МЕЧАМИ
                        (Кирхгоф vs 4G/5G: рывки, прыжки, 8 столкновений, искры,
                        тряска камеры, hit-stop и финальный взрыв клинков!).
   Акт 3 (8.8 – 23.8 с): РОВНО 15 СЕКУНД жёсткой анимации выбранного курса
                        (переплетающиеся 4G/5G сети ИЛИ пересекающиеся цепи).
   ========================================================================== */

window.PortalTransitions = (() => {
  let activeOverlay = null;
  let rafId = null;
  let keyHandler = null;

  function stopCurrent() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (keyHandler) { window.removeEventListener("keydown", keyHandler); keyHandler = null; }
    if (activeOverlay) { activeOverlay.remove(); activeOverlay = null; }
  }

  function play(kind, onDone) {
    stopCurrent();

    const isCircuits = kind === "circuits";
    const ACT1_END = 4000;     // 4.0s: рубка гуманитарных предметов
    const ACT2_END = 9500;     // 5.5s: жёсткая заруба мечами
    const ACT3_DUR = 8500;     // 8.5s: гипер-анимация сетей / цепей
    const TOTAL_DUR = ACT2_END + ACT3_DUR; // ровно 18.0s всего!

    const overlay = document.createElement("div");
    overlay.className = `fx-transition fx-${kind}`;
    overlay.innerHTML = `
      <canvas class="fx-canvas"></canvas>
      <div class="fx-top-bar">
        <span class="fx-act-badge" id="fx-act-badge">АКТ I // ЗАЧИСТКА ГУМАНИТАРИЕВ</span>
        <span class="fx-timer" id="fx-timer">БОЙ</span>
      </div>
      <div class="fx-hud" id="fx-hud" style="opacity:0;">
        <span class="fx-kicker">${isCircuits ? "ТЕОРИЯ ЭЛЕКТРИЧЕСКИХ ЦЕПЕЙ // OVERDRIVE" : "4G LTE × 5G NR // HYPER-SYNC"}</span>
        <strong class="fx-headline">${isCircuits ? "ТЕОРИЯ ЦЕПЕЙ · 7 ДНЕЙ" : "МОБИЛЬНЫЕ СЕТИ 2G–5G"}</strong>
        <span class="fx-sub">${isCircuits ? "КИРХГОФ · МКА · РЕЗОНАНС · 50 БИЛЕТОВ" : "RAN ↔ CORE · OFDM · MIMO · 5GC"}</span>
      </div>
      <button type="button" class="fx-skip" id="fx-skip-btn" aria-label="Пропустить анимацию">Пропустить в курс ↵</button>
    `;
    document.body.appendChild(overlay);
    activeOverlay = overlay;

    const canvas = overlay.querySelector(".fx-canvas");
    const ctx = canvas.getContext("2d");
    const badgeEl = overlay.querySelector("#fx-act-badge");
    const timerEl = overlay.querySelector("#fx-timer");
    const hudEl = overlay.querySelector("#fx-hud");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      if (onDone) onDone();
      overlay.classList.add("is-fading");
      setTimeout(stopCurrent, 320);
    }

    overlay.querySelector("#fx-skip-btn").addEventListener("click", finish);
    keyHandler = (e) => {
      if (e.key === "Escape" || e.key === "Enter") finish();
    };
    window.addEventListener("keydown", keyHandler);

    /* ======================================================================
       ОБЩИЕ ЭФФЕКТЫ: ИСКРЫ, ПОЛОСЫ УДАРОВ, ВСПЛЫВАЮЩИЕ КРИКИ, ТРЯСКА
       ====================================================================== */
    const sparks = [];
    const slashArcs = [];
    const popups = [];
    const paperPages = [];
    let shakePower = 0;
    let flashAlpha = 0;
    let flashColor = "#ffffff";

    function addShake(pwr) { shakePower = Math.max(shakePower, pwr); }
    function addFlash(col, alpha = 0.45) { flashColor = col; flashAlpha = Math.max(flashAlpha, alpha); }

    function spawnSparks(x, y, color, count = 24, speed = 11) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 2 + Math.random() * speed;
        sparks.push({
          x, y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 1.5,
          life: 1,
          decay: 0.02 + Math.random() * 0.03,
          size: 2 + Math.random() * 4,
          color: i % 4 === 0 ? "#ffffff" : color
        });
      }
    }

    function spawnSlash(x1, y1, x2, y2, color) {
      slashArcs.push({ x1, y1, x2, y2, color, life: 1 });
    }

    function spawnPopup(x, y, text, color, scale = 1) {
      popups.push({ x, y, vy: -1.8, text, color, scale, life: 1 });
    }

    function spawnPages(x, y, count = 8) {
      for (let i = 0; i < count; i++) {
        paperPages.push({
          x, y,
          vx: (Math.random() - 0.5) * 10,
          vy: -3 - Math.random() * 7,
          rot: Math.random() * 6,
          vrot: (Math.random() - 0.5) * 0.3,
          life: 1
        });
      }
    }

    function drawLightning(x1, y1, x2, y2, color, jitter = 20, width = 2.4) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      const steps = 9;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        ctx.lineTo(
          x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter,
          y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter
        );
      }
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    /* ======================================================================
       ПРОЦЕДУРНЫЙ АНИМЕ-МЕЧНИК (КИРХГОФ vs СОЗДАТЕЛЬ 4G/5G)
       ====================================================================== */
    function drawWarrior(opts) {
      const { x, y, facing, color, secondary, name, title, swordAngle, pose, time, aura } = opts;
      ctx.save();
      ctx.translate(x, y);

      // Ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath();
      ctx.ellipse(0, 62, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Power aura
      if (aura) {
        const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 74);
        g.addColorStop(0, color + "55");
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 74 + Math.sin(time * 0.02) * 8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.scale(facing, 1);

      // Billowing cape
      const capeWave = Math.sin(time * 0.018) * 14;
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.moveTo(-6, -24);
      ctx.quadraticCurveTo(-48, -6 + capeWave, -64, 48 + capeWave * 0.6);
      ctx.lineTo(-16, 42);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Legs (dynamic combat stance)
      const lunge = pose === "dash" ? 18 : pose === "jump" ? -10 : 0;
      ctx.strokeStyle = "#e8e6e0";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      // Back leg
      ctx.moveTo(-4, 18); ctx.lineTo(-22 - lunge * 0.5, 42); ctx.lineTo(-28 - lunge * 0.5, 60);
      // Front leg
      ctx.moveTo(6, 18); ctx.lineTo(22 + lunge * 0.6, 38); ctx.lineTo(26 + lunge * 0.7, 60);
      ctx.stroke();

      // Torso (long engineer coat / armor)
      ctx.fillStyle = "#161820";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-14, -26);
      ctx.lineTo(15, -24);
      ctx.lineTo(12, 22);
      ctx.lineTo(-15, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing chest core symbol (Circuit node or 5G emblem)
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(3, -6, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Head
      ctx.fillStyle = "#f4f1ea";
      ctx.beginPath();
      ctx.arc(2, -40, 14, 0, Math.PI * 2);
      ctx.fill();

      // Character-distinctive details!
      if (name.includes("КИРХГОФ")) {
        // Classic professor hair, glasses & legendary mustache!
        ctx.strokeStyle = "#111";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(8, -42, 4.5, 0, Math.PI * 2); // glasses
        ctx.stroke();
        // Flowing wild scientist hair
        ctx.fillStyle = "#c8c5bc";
        ctx.beginPath();
        ctx.arc(-6, -44, 11, Math.PI * 0.7, Math.PI * 1.9);
        ctx.fill();
        // Epic mustache
        ctx.fillStyle = "#524c44";
        ctx.beginPath();
        ctx.moveTo(6, -34); ctx.quadraticCurveTo(15, -36, 17, -30); ctx.lineTo(6, -31); ctx.fill();
      } else {
        // 4G/5G Architect: futuristic glowing cyber-visor!
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.fillRect(3, -45, 13, 5);
        ctx.shadowBlur = 0;
        // Spiky hair
        ctx.fillStyle = "#222530";
        ctx.beginPath();
        ctx.moveTo(-12, -46); ctx.lineTo(-18, -56); ctx.lineTo(-4, -52);
        ctx.lineTo(2, -60); ctx.lineTo(10, -52); ctx.lineTo(14, -48);
        ctx.closePath();
        ctx.fill();
      }

      // Glowing anime eyes
      ctx.fillStyle = color;
      ctx.fillRect(7, -43, 4, 2.5);

      // Sword Arm + GIANT GLOWING ENERGY SWORD!
      ctx.save();
      ctx.translate(8, -14);
      ctx.rotate(swordAngle);

      // Arm
      ctx.strokeStyle = "#f4f1ea";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(22, 0);
      ctx.stroke();

      // Guard / Hilt
      ctx.fillStyle = "#f2b544";
      ctx.fillRect(18, -10, 5, 20);

      // Energy Blade!
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 22;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(23, -5);
      ctx.lineTo(126, -2);
      ctx.lineTo(144, 0);
      ctx.lineTo(126, 4);
      ctx.lineTo(23, 5);
      ctx.closePath();
      ctx.fill();

      // White-hot core of blade
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(24, -2);
      ctx.lineTo(132, 0);
      ctx.lineTo(24, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.restore(); // end sword arm
      ctx.restore(); // end facing scale

      // Nameplate above warrior
      ctx.font = "800 12px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = color;
      ctx.fillText(name, 0, -76);
      ctx.font = "600 10px monospace";
      ctx.fillStyle = "rgba(244,241,234,0.8)";
      ctx.fillText(title, 0, -63);

      ctx.restore();
    }

    /* ======================================================================
       БОСС-ГУМАНИТАРИЙ: ГИГАНТСКИЙ БОЕВОЙ ФОЛИАНТ «ФИЛОСОФИЯ» С МЕЧОМ-ПЕРОМ!
       ====================================================================== */
    function drawHumanitiesBoss(opts) {
      const { x, y, swordAngle, time, sliced } = opts;
      ctx.save();
      ctx.translate(x, y);

      if (sliced) {
        // Finisher: boss splits dramatically!
        ctx.globalAlpha = 0.7;
      }

      // Purple-gold ominous aura
      const g = ctx.createRadialGradient(0, -10, 10, 0, -10, 95);
      g.addColorStop(0, "rgba(192, 96, 255, 0.45)");
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, -10, 95 + Math.sin(time * 0.025) * 10, 0, Math.PI * 2); ctx.fill();

      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.beginPath(); ctx.ellipse(0, 66, 44, 11, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.scale(-1, 1); // facing left toward 4G/5G hero

      // Floating parchment wings / cape
      const wv = Math.sin(time * 0.02) * 15;
      ctx.fillStyle = "#3b1c47";
      ctx.strokeStyle = "#d98ca8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -34);
      ctx.quadraticCurveTo(-58, -14 + wv, -76, 44 + wv * 0.7);
      ctx.lineTo(-22, 46);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Massive armored book-golem torso
      ctx.fillStyle = "#2b1635";
      ctx.strokeStyle = "#e0a4ff";
      ctx.lineWidth = 2.6;
      ctx.fillRect(-26, -38, 52, 74);
      ctx.strokeRect(-26, -38, 52, 74);

      // Gold book spine stripes
      ctx.fillStyle = "#f2b544";
      ctx.fillRect(-26, -38, 10, 74);
      ctx.fillRect(-10, -24, 30, 4);
      ctx.fillRect(-10, 18, 30, 4);

      // Glowing angry eyes on the tome!
      ctx.fillStyle = "#f2b544";
      ctx.shadowColor = "#f2b544"; ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(-2, -12); ctx.lineTo(10, -8); ctx.lineTo(-2, -4); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(22, -12); ctx.lineTo(12, -8); ctx.lineTo(22, -4); ctx.fill();
      ctx.shadowBlur = 0;

      // Floating golden crown / laurel on top
      ctx.strokeStyle = "#f2b544"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-14, -44); ctx.lineTo(-10, -58); ctx.lineTo(0, -48);
      ctx.lineTo(10, -60); ctx.lineTo(16, -44); ctx.closePath();
      ctx.stroke();

      // Legs
      ctx.strokeStyle = "#d98ca8"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-10, 36); ctx.lineTo(-20, 62);
      ctx.moveTo(12, 36); ctx.lineTo(24, 62);
      ctx.stroke();

      // GIANT GOLDEN QUILL-SWORD («МЕЧ ВОДЫ НА 500 СТР.»)
      ctx.save();
      ctx.translate(16, -6);
      ctx.rotate(swordAngle);
      ctx.fillStyle = "#d98ca8";
      ctx.fillRect(0, -3, 22, 6);
      ctx.fillStyle = "#f2b544";
      ctx.fillRect(18, -12, 5, 24);
      ctx.save();
      ctx.shadowColor = "#c860ff"; ctx.shadowBlur = 22;
      ctx.fillStyle = "#c860ff";
      ctx.beginPath();
      ctx.moveTo(23, -8);
      ctx.quadraticCurveTo(85, -16, 146, 0);
      ctx.quadraticCurveTo(85, 14, 23, 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f2b544";
      ctx.beginPath(); ctx.moveTo(24, -2); ctx.lineTo(138, 0); ctx.lineTo(24, 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.restore();

      ctx.restore(); // end scale

      // Nameplate
      ctx.font = "800 12px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#e0a4ff";
      ctx.fillText("БОСС: ФИЛОСОФИЯ (500 СТР.)", 0, -80);
      ctx.font = "600 10px monospace";
      ctx.fillStyle = "#f2b544";
      ctx.fillText("ГУМАНИТАРНЫЙ ГОЛЕМ · МЕЧ ВОДЫ", 0, -67);

      ctx.restore();
    }

    /* ======================================================================
       АКТ 1: ГУМАНИТАРНЫЕ ПРЕДМЕТЫ, КОТОРЫЕ ЛЕТЯТ ПОД МЕЧ!
       ====================================================================== */
    const humanitiesNames = isCircuits
      ? ["ФИЛОСОФИЯ", "СОЦИОЛОГИЯ", "КУЛЬТУРОЛОГИЯ", "ПСИХОЛОГИЯ", "РИТОРИКА", "ЭТИКА"]
      : ["ЭКОНОМИКА", "ПРАВОВЕДЕНИЕ", "ИСТОРИЯ", "ЛОГИКА", "СОЦИОЛОГИЯ", "ЭТИКА"];

    const books = humanitiesNames.map((label, idx) => ({
      label,
      hitAt: 550 + idx * 540,
      x: W() * (0.28 + idx * 0.11),
      y: H() * (0.34 + (idx % 2 === 0 ? -0.07 : 0.11)),
      sliced: false,
      sliceProgress: 0,
      topDx: 0, topDy: 0, topRot: 0,
      botDx: 0, botDy: 0, botRot: 0
    }));

    function drawBook(b, t) {
      const bw = 112, bh = 54;
      ctx.save();
      if (!b.sliced) {
        const bob = Math.sin(t * 0.008 + b.x) * 8;
        ctx.translate(b.x, b.y + bob);
        // Book cover
        ctx.fillStyle = "#3a2736";
        ctx.strokeStyle = "#d98ca8";
        ctx.lineWidth = 2;
        ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
        ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
        // Spine
        ctx.fillStyle = "#693855";
        ctx.fillRect(-bw / 2, -bh / 2, 12, bh);
        // Label
        ctx.fillStyle = "#ffeaf2";
        ctx.font = "700 10.5px monospace";
        ctx.textAlign = "center";
        ctx.fillText(b.label, 5, 4);
      } else {
        // Sliced into TWO flying halves!
        const alpha = Math.max(0, 1 - b.sliceProgress * 1.15);
        if (alpha <= 0.01) { ctx.restore(); return; }
        ctx.globalAlpha = alpha;

        // Top-left half
        ctx.save();
        ctx.translate(b.x + b.topDx, b.y + b.topDy);
        ctx.rotate(b.topRot);
        ctx.beginPath();
        ctx.moveTo(-bw / 2, -bh / 2); ctx.lineTo(bw / 2, -bh / 2); ctx.lineTo(-bw / 2, bh / 2);
        ctx.closePath();
        ctx.fillStyle = "#3a2736"; ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#ffeaf2"; ctx.font = "700 9px monospace";
        ctx.fillText(b.label.slice(0, 5), -18, -6);
        ctx.restore();

        // Bottom-right half
        ctx.save();
        ctx.translate(b.x + b.botDx, b.y + b.botDy);
        ctx.rotate(b.botRot);
        ctx.beginPath();
        ctx.moveTo(bw / 2, -bh / 2); ctx.lineTo(bw / 2, bh / 2); ctx.lineTo(-bw / 2, bh / 2);
        ctx.closePath();
        ctx.fillStyle = "#2b1c28"; ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#ffeaf2"; ctx.font = "700 9px monospace";
        ctx.fillText(b.label.slice(5), 14, 14);
        ctx.restore();
      }
      ctx.restore();
    }

    /* ======================================================================
       АКТ 2: ХОРЕОГРАФИЯ ЖЁСТКОЙ ЗАРУБЫ МЕЧАМИ (8 СТОЛКНОВЕНИЙ!)
       Для Цепей: Кирхгоф vs Создатель 4G/5G!
       Для 4G/5G: Создатель 4G/5G vs Гигантский Босс-Гуманитарий «ФИЛОСОФИЯ»!
       ====================================================================== */
    const clashMoments = isCircuits
      ? [
        { t: 4650, text: "КЛАНГ!!", col: "#ffffff", xRatio: 0.50, yRatio: 0.50 },
        { t: 5300, text: "ΣI = 0!!", col: "#00e5ff", xRatio: 0.44, yRatio: 0.44 },
        { t: 5950, text: "256-QAM!!", col: "#ff4438", xRatio: 0.56, yRatio: 0.46 },
        { t: 6600, text: "БАМЦ!!", col: "#f2b544", xRatio: 0.50, yRatio: 0.36 },
        { t: 7200, text: "РЕЗОНАНС!", col: "#00e5ff", xRatio: 0.46, yRatio: 0.54 },
        { t: 7800, text: "OFDM BEAM!", col: "#ff4438", xRatio: 0.54, yRatio: 0.48 },
        { t: 8400, text: "ДЗЫНЬ!!", col: "#ffffff", xRatio: 0.50, yRatio: 0.46 },
        { t: 9100, text: "УЛЬТА: МЕГА-ВЗРЫВ!!", col: "#f2b544", xRatio: 0.50, yRatio: 0.50, mega: true }
      ]
      : [
        { t: 4650, text: "КЛАНГ!!", col: "#ffffff", xRatio: 0.50, yRatio: 0.50 },
        { t: 5300, text: "ЦИТАТА КАНТА?!", col: "#e0a4ff", xRatio: 0.56, yRatio: 0.44 },
        { t: 5950, text: "256-QAM В ЛИЦО!", col: "#ff4438", xRatio: 0.45, yRatio: 0.46 },
        { t: 6600, text: "ВОДА 500 СТР.!", col: "#f2b544", xRatio: 0.52, yRatio: 0.36 },
        { t: 7200, text: "MIMO COMBO!!", col: "#ff4438", xRatio: 0.46, yRatio: 0.54 },
        { t: 7800, text: "OFDM СРЕЗ!", col: "#38d39f", xRatio: 0.54, yRatio: 0.48 },
        { t: 8400, text: "БАМЦ!! ПУМ!!", col: "#ffffff", xRatio: 0.50, yRatio: 0.46 },
        { t: 9100, text: "5G BEAM FINISHER!!", col: "#ff4438", xRatio: 0.50, yRatio: 0.50, mega: true }
      ];
    const clashFired = clashMoments.map(() => false);

    /* ======================================================================
       АКТ 3: ДАННЫЕ ДЛЯ 15-СЕКУНДНОЙ ЖЁСТКОЙ АНИМАЦИИ КУРСА
       ====================================================================== */
    const waves5G = [
      { color: "#ff4438", amp: 76, freq: 0.011, speed: 0.008, phase: 0, width: 3.4, yOff: -65 },
      { color: "#f2b544", amp: 60, freq: 0.015, speed: -0.011, phase: 1.3, width: 2.8, yOff: 60 },
      { color: "#38d39f", amp: 92, freq: 0.008, speed: 0.013, phase: 2.6, width: 2.6, yOff: 0 },
      { color: "#58a6ff", amp: 54, freq: 0.020, speed: -0.015, phase: 3.9, width: 2.2, yOff: -24 },
      { color: "#ff6a5f", amp: 40, freq: 0.026, speed: 0.018, phase: 5.1, width: 1.8, yOff: 28 },
      { color: "#00e5ff", amp: 48, freq: 0.018, speed: -0.009, phase: 0.7, width: 2.0, yOff: -90 }
    ];

    const packets5G = Array.from({ length: 64 }, (_, i) => ({
      x: Math.random() * W(),
      y: Math.random() * H(),
      vx: (i % 2 === 0 ? 1 : -1) * (5 + Math.random() * 14),
      vy: (Math.random() - 0.5) * 3,
      size: 2 + Math.random() * 3.5,
      color: ["#ff4438", "#f2b544", "#38d39f", "#58a6ff", "#ffffff"][i % 5]
    }));

    // Procedural continuous intersecting circuit traces for 15s Circuit Overdrive
    const circuitPal = ["#00e5ff", "#f2b544", "#ff4438", "#38d39f", "#7cdbff"];
    const circuitSymbols = ["R", "jωL", "−j/ωC", "ΣI=0", "Z", "Q=ρ/R", "U̇·İ*", "k_кр"];
    function makeCircuitTrace(idx) {
      const w = W(), h = H();
      const side = idx % 4;
      let x = side === 0 ? 0 : side === 1 ? w : Math.random() * w;
      let y = side === 2 ? 0 : side === 3 ? h : Math.random() * h;
      const pts = [{ x, y }];
      let dx = side === 0 ? 1 : side === 1 ? -1 : (Math.random() > 0.5 ? 1 : -1);
      let dy = side === 2 ? 1 : side === 3 ? -1 : (Math.random() > 0.5 ? 1 : -1);
      for (let s = 0; s < 7; s++) {
        const len = 80 + Math.random() * (Math.max(w, h) * 0.22);
        if (s % 2 === 0) {
          if (side < 2) x += dx * len; else y += dy * len;
        } else {
          if (Math.random() > 0.4) { x += dx * len * 0.55; y += dy * len * 0.55; }
          else if (side < 2) { y += dy * len * 0.6; dy *= -1; }
          else { x += dx * len * 0.6; dx *= -1; }
        }
        pts.push({ x, y });
      }
      return {
        pts,
        color: circuitPal[idx % circuitPal.length],
        width: idx % 3 === 0 ? 3 : 2,
        symbol: circuitSymbols[idx % circuitSymbols.length],
        phase: Math.random(),
        speed: 0.22 + Math.random() * 0.26
      };
    }
    const tracesC = Array.from({ length: 28 }, (_, i) => makeCircuitTrace(i));

    /* ======================================================================
       ГЛАВНЫЙ ЦИКЛ 60 FPS
       ====================================================================== */
    const startTime = performance.now();
    let lastNow = startTime;
    let lastPulseTime = 0;

    function tick(now) {
      const dt = Math.min(40, now - lastNow);
      lastNow = now;
      const elapsed = now - startTime;
      const w = W(), h = H();
      const cx = w / 2, cy = h / 2;
      const floorY = h * 0.58;

      if (elapsed >= TOTAL_DUR) {
        finish();
        return;
      }

      const totalRemainSec = Math.max(0, (TOTAL_DUR - elapsed) / 1000).toFixed(1);
      timerEl.textContent = `${totalRemainSec}s`;

      ctx.save();
      // Apply camera shake
      if (shakePower > 0.3) {
        const sx = (Math.random() - 0.5) * shakePower;
        const sy = (Math.random() - 0.5) * shakePower;
        ctx.translate(sx, sy);
        shakePower *= 0.86;
      }

      /* --------------------------------------------------------------------
         АКТ 1 (0 .. 3.6с): РУБКА ГУМАНИТАРНЫХ ПРЕДМЕТОВ!
         -------------------------------------------------------------------- */
      if (elapsed < ACT1_END) {
        const heroName = isCircuits ? "ГУСТАВ КИРХГОФ (1845)" : "СОЗДАТЕЛЬ 4G / 5G (OFDM)";
        const heroTitle = isCircuits ? "ОТЕЦ ТЕОРИИ ЦЕПЕЙ" : "АРХИТЕКТОР 4G/5G СЕТЕЙ";
        const heroCol = isCircuits ? "#00e5ff" : "#ff4438";
        const heroSec = isCircuits ? "#0b2e3d" : "#401212";

        badgeEl.textContent = `АКТ I // ${isCircuits ? "КИРХГОФ" : "СОЗДАТЕЛЬ 4G/5G"} РУБИТ ГУМАНИТАРИЕВ!`;

        ctx.fillStyle = "rgba(8, 10, 14, 0.36)";
        ctx.fillRect(0, 0, w, h);

        // Arena grid & floor
        ctx.strokeStyle = isCircuits ? "rgba(0,229,255,0.08)" : "rgba(255,68,56,0.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = 0; gx < w; gx += 48) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
        for (let gy = 0; gy < h; gy += 48) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
        ctx.stroke();
        ctx.strokeStyle = heroCol; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, floorY + 62); ctx.lineTo(w, floorY + 62); ctx.stroke();

        // Find current target book for dash motion
        let heroX = w * 0.12 + (elapsed / ACT1_END) * (w * 0.72);
        let heroY = floorY;
        let swordAng = -0.35 + Math.sin(elapsed * 0.03) * 0.3;
        let pose = "dash";

        books.forEach((b, idx) => {
          if (!b.sliced && elapsed >= b.hitAt) {
            b.sliced = true;
            addShake(16);
            addFlash(heroCol, 0.25);
            spawnSparks(b.x, b.y, heroCol, 26, 12);
            spawnPages(b.x, b.y, 10);
            spawnSlash(b.x - 85, b.y + 60, b.x + 95, b.y - 65, heroCol);
            const shouts = ["ВЖУХ!!", "ΣI = 0!", "НА ПОПОЛАМ!", "БАМЦ!!", "5G СРЕЗ!", "ДОМОЙ!"];
            spawnPopup(b.x, b.y - 45, shouts[idx % shouts.length], "#f2b544", 1.15);
          }
          if (b.sliced) {
            b.sliceProgress += dt * 0.0014;
            b.topDx -= 3.2; b.topDy -= 2.4; b.topRot -= 0.06;
            b.botDx += 3.4; b.botDy += 2.6; b.botRot += 0.07;
          }
          // Hero teleports/leaps right next to the book at hit moment!
          if (Math.abs(elapsed - b.hitAt) < 160) {
            heroX = b.x - 56;
            heroY = b.y + 12;
            swordAng = -0.95 + ((elapsed - (b.hitAt - 160)) / 320) * 2.1;
          }
          drawBook(b, elapsed);
        });

        drawWarrior({
          x: heroX, y: heroY, facing: 1,
          color: heroCol, secondary: heroSec,
          name: heroName, title: heroTitle,
          swordAngle: swordAng, pose, time: elapsed, aura: true
        });
      }

      /* --------------------------------------------------------------------
         АКТ 2 (3.6 .. 8.8с): ЖЁСТКАЯ ЗАРУБА МЕЧАМИ!!
         -------------------------------------------------------------------- */
      else if (elapsed < ACT2_END) {
        const duelP = (elapsed - ACT1_END) / (ACT2_END - ACT1_END);
        badgeEl.textContent = isCircuits
          ? "АКТ II // ЖЁСТКАЯ ЗАРУБА: КИРХГОФ vs СОЗДАТЕЛЬ 4G/5G"
          : "АКТ II // ЖЁСТКАЯ ЗАРУБА: СОЗДАТЕЛЬ 4G/5G vs БОСС «ФИЛОСОФИЯ»";

        ctx.fillStyle = "rgba(8, 8, 12, 0.30)";
        ctx.fillRect(0, 0, w, h);

        // Split VS background energy
        const bgGrad = ctx.createLinearGradient(0, 0, w, 0);
        bgGrad.addColorStop(0, isCircuits ? "rgba(0, 217, 255, 0.14)" : "rgba(255, 68, 56, 0.16)");
        bgGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.04)");
        bgGrad.addColorStop(1, isCircuits ? "rgba(255, 68, 56, 0.14)" : "rgba(200, 96, 255, 0.18)");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // Arena floor
        ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, floorY + 62); ctx.lineTo(w, floorY + 62); ctx.stroke();

        // Trigger clash impacts!
        clashMoments.forEach((cm, i) => {
          if (!clashFired[i] && elapsed >= cm.t) {
            clashFired[i] = true;
            const px = w * cm.xRatio;
            const py = h * cm.yRatio;
            const leftCol = isCircuits ? "#00e5ff" : "#ff4438";
            const rightCol = isCircuits ? "#ff4438" : "#d980ff";
            addShake(cm.mega ? 34 : 18);
            addFlash(cm.mega ? "#ffffff" : cm.col, cm.mega ? 0.8 : 0.3);
            spawnSparks(px, py, leftCol, cm.mega ? 55 : 22, cm.mega ? 18 : 13);
            spawnSparks(px, py, rightCol, cm.mega ? 55 : 22, cm.mega ? 18 : 13);
            if (!isCircuits) spawnPages(px + 40, py, cm.mega ? 26 : 6);
            spawnSlash(px - 110, py - 90, px + 110, py + 90, leftCol);
            spawnSlash(px + 110, py - 90, px - 110, py + 90, rightCol);
            spawnPopup(px, py - 58, cm.text, cm.col, cm.mega ? 1.55 : 1.2);
          }
        });

        // Compute dynamic clash choreography for BOTH fighters!
        const osc = Math.sin(duelP * Math.PI * 10);
        const jumpArc = Math.abs(Math.sin(duelP * Math.PI * 5)) * 75;
        const approach = Math.min(1, duelP * 4.5);
        const separation = 105 + Math.abs(osc) * 95 * (1 - Math.max(0, (duelP - 0.82) * 5));

        const leftX = cx - separation * approach - (1 - approach) * (w * 0.35);
        const rightX = cx + separation * approach + (1 - approach) * (w * 0.35);
        const leftY = floorY - (osc > 0 ? jumpArc : jumpArc * 0.3);
        const rightY = floorY - (osc < 0 ? jumpArc : jumpArc * 0.3);

        const leftSword = -0.25 + Math.sin(elapsed * 0.032) * 1.05;
        const rightSword = -0.25 + Math.cos(elapsed * 0.032) * 1.05;

        if (isCircuits) {
          if (approach > 0.8) {
            drawLightning(leftX + 55, leftY - 15, rightX - 55, rightY - 15, "#00e5ff", 24, 2.5);
            drawLightning(rightX - 55, rightY - 15, leftX + 55, leftY - 15, "#ff4438", 24, 2.5);
          }
          drawWarrior({
            x: leftX, y: leftY, facing: 1,
            color: "#00e5ff", secondary: "#0b2e3d",
            name: "ГУСТАВ КИРХГОФ", title: "ТЕОРИЯ ЦЕПЕЙ",
            swordAngle: leftSword, pose: jumpArc > 25 ? "jump" : "dash", time: elapsed, aura: true
          });
          drawWarrior({
            x: rightX, y: rightY, facing: -1,
            color: "#ff4438", secondary: "#451111",
            name: "СОЗДАТЕЛЬ 4G / 5G", title: "OFDM · MIMO · 5GC",
            swordAngle: rightSword, pose: jumpArc > 25 ? "jump" : "dash", time: elapsed, aura: true
          });
        } else {
          if (approach > 0.8) {
            drawLightning(leftX + 55, leftY - 15, rightX - 55, rightY - 15, "#ff4438", 24, 2.6);
            drawLightning(rightX - 55, rightY - 15, leftX + 55, leftY - 15, "#d980ff", 24, 2.4);
          }
          drawWarrior({
            x: leftX, y: leftY, facing: 1,
            color: "#ff4438", secondary: "#451111",
            name: "СОЗДАТЕЛЬ 4G / 5G", title: "OFDM · MIMO · 5GC",
            swordAngle: leftSword, pose: jumpArc > 25 ? "jump" : "dash", time: elapsed, aura: true
          });
          drawHumanitiesBoss({
            x: rightX + (duelP > 0.92 ? 40 : 0),
            y: rightY,
            swordAngle: rightSword,
            time: elapsed,
            sliced: duelP > 0.92
          });
        }

        // Dramatic VS watermark
        ctx.save();
        ctx.font = "900 44px sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(255,255,255,0.14)";
        ctx.fillText("VS", cx, h * 0.2);
        ctx.restore();
      }

      /* --------------------------------------------------------------------
         АКТ 3 (8.8 .. 23.8с): РОВНО 15 СЕКУНД ЖЁСТКОЙ АНИМАЦИИ КУРСА!!
         -------------------------------------------------------------------- */
      else {
        const act3Elapsed = elapsed - ACT2_END;
        const p3 = Math.min(1, act3Elapsed / ACT3_DUR);
        const remainSec = Math.max(0, (ACT3_DUR - act3Elapsed) / 1000).toFixed(1);

        hudEl.style.opacity = String(Math.min(1, act3Elapsed / 700));
        badgeEl.textContent = isCircuits
          ? "АКТ III // ЦЕПИ ПЕРЕСЕКАЮТСЯ · РЕЗОНАНС OVERDRIVE"
          : "АКТ III // 4G × 5G СЕТИ ПЕРЕПЛЕТАЮТСЯ · BEAM OVERDRIVE";

        if (!isCircuits) {
          // ===== 15-SECOND 4G / 5G HYPER-INTERTWINING NETWORK ANIMATION =====
          ctx.fillStyle = "rgba(7, 8, 12, 0.24)";
          ctx.fillRect(0, 0, w, h);

          // Radar grid
          ctx.strokeStyle = "rgba(255,255,255,0.045)"; ctx.lineWidth = 1;
          ctx.beginPath();
          for (let gx = 0; gx < w; gx += 46) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
          for (let gy = 0; gy < h; gy += 46) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
          ctx.stroke();

          // Rhythmic "БАМЦ! ПУМ!" shockwave pulses every 1.4s
          if (act3Elapsed - lastPulseTime > 1400) {
            lastPulseTime = act3Elapsed;
            addShake(11);
            spawnSparks(cx, cy, "#ff4438", 18, 12);
            spawnSparks(cx, cy, "#38d39f", 14, 10);
          }

          // Expanding concentric 4G & 5G signal rings
          for (let rIdx = 0; rIdx < 5; rIdx++) {
            const rp = ((act3Elapsed * 0.00055) + rIdx * 0.2) % 1;
            const rad = rp * Math.max(w, h) * 0.68;
            ctx.save();
            ctx.strokeStyle = rIdx % 2 === 0 ? "#ff4438" : "#38d39f";
            ctx.globalAlpha = (1 - rp) * 0.7;
            ctx.lineWidth = 3 * (1 - rp) + 1;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // 6 wildly intertwining 4G/5G OFDM carrier ribbons!
          const braidPulse = Math.sin(act3Elapsed * 0.0035);
          waves5G.forEach((wv) => {
            ctx.save();
            ctx.strokeStyle = wv.color;
            ctx.lineWidth = wv.width + Math.abs(braidPulse) * 1.4;
            ctx.shadowColor = wv.color;
            ctx.shadowBlur = 16;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 8) {
              const env = 0.55 + 0.65 * Math.sin((x / w) * Math.PI);
              const waveY = Math.sin(x * wv.freq + act3Elapsed * wv.speed + wv.phase) * wv.amp * env;
              const crossY = Math.cos(x * 0.004 - act3Elapsed * 0.0025) * 34;
              const y = cy + wv.yOff * braidPulse + waveY + crossY;
              if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();
          });

          // High-speed 4G eNB <-> 5GC <-> 5G gNB beams
          const tNodes = [
            { x: w * 0.14, y: h * 0.28, lbl: "4G eNB", col: "#58a6ff" },
            { x: w * 0.86, y: h * 0.28, lbl: "5G gNB (CU/DU)", col: "#ff4438" },
            { x: w * 0.14, y: h * 0.74, lbl: "srsRAN UE", col: "#f2b544" },
            { x: w * 0.86, y: h * 0.74, lbl: "Open5GS 5GC", col: "#38d39f" }
          ];
          tNodes.forEach((tn) => {
            ctx.save();
            ctx.strokeStyle = tn.col;
            ctx.lineWidth = 1.8;
            ctx.setLineDash([12, 8]);
            ctx.lineDashOffset = -act3Elapsed * 0.25;
            ctx.beginPath(); ctx.moveTo(tn.x, tn.y); ctx.lineTo(cx, cy); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = tn.col; ctx.shadowColor = tn.col; ctx.shadowBlur = 16;
            ctx.beginPath(); ctx.arc(tn.x, tn.y, 7 + Math.sin(act3Elapsed * 0.01) * 2.5, 0, Math.PI * 2); ctx.fill();
            ctx.font = "700 11px monospace"; ctx.fillStyle = "#f4f1ea"; ctx.textAlign = "center";
            ctx.fillText(tn.lbl, tn.x, tn.y - 14);
            ctx.restore();
          });

          // Flying 5G data packets
          packets5G.forEach(pk => {
            pk.x += pk.vx * 1.4;
            pk.y += pk.vy;
            if (pk.x < 0) pk.x = w;
            if (pk.x > w) pk.x = 0;
            if (pk.y < 0) pk.y = h;
            if (pk.y > h) pk.y = 0;
            ctx.fillStyle = pk.color;
            ctx.fillRect(pk.x, pk.y, pk.size * 4.5, pk.size * 0.9);
          });
        } else {
          // ===== 15-SECOND CIRCUIT THEORY INTERSECTING TRACES & ARCS =====
          ctx.fillStyle = "rgba(6, 9, 14, 0.22)";
          ctx.fillRect(0, 0, w, h);

          // Blueprint grid
          ctx.strokeStyle = "rgba(0, 229, 255, 0.055)"; ctx.lineWidth = 1;
          ctx.beginPath();
          for (let gx = 0; gx < w; gx += 40) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
          for (let gy = 0; gy < h; gy += 40) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
          ctx.stroke();

          // Periodic "БАМЦ! БАМЦ!" intersection shock bursts every 1.2s
          if (act3Elapsed - lastPulseTime > 1200) {
            lastPulseTime = act3Elapsed;
            const bx = w * (0.2 + Math.random() * 0.6);
            const by = h * (0.2 + Math.random() * 0.6);
            addShake(12);
            spawnSparks(bx, by, "#00e5ff", 22, 12);
            spawnSparks(bx, by, "#f2b544", 12, 9);
            drawLightning(bx, by, cx, cy, "#00e5ff", 24, 2.6);
          }

          // Continuous racing & intersecting PCB/circuit traces ("идут тудым-сюдым!")
          tracesC.forEach((tr) => {
            const tp = (tr.phase + (act3Elapsed / 1000) * tr.speed) % 1;
            const totalSegs = tr.pts.length - 1;
            const fSeg = tp * totalSegs;
            const curSeg = Math.min(totalSegs - 1, Math.floor(fSeg));
            const frac = fSeg - curSeg;

            ctx.save();
            ctx.strokeStyle = tr.color;
            ctx.lineWidth = tr.width;
            ctx.shadowColor = tr.color;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(tr.pts[0].x, tr.pts[0].y);
            let hx = tr.pts[0].x, hy = tr.pts[0].y;
            for (let s = 0; s <= curSeg; s++) {
              const pA = tr.pts[s], pB = tr.pts[s + 1];
              if (s < curSeg) {
                ctx.lineTo(pB.x, pB.y);
                ctx.fillStyle = tr.color;
                ctx.fillRect(pB.x - 3, pB.y - 3, 6, 6);
              } else {
                hx = pA.x + (pB.x - pA.x) * frac;
                hy = pA.y + (pB.y - pA.y) * frac;
                ctx.lineTo(hx, hy);
              }
            }
            ctx.stroke();

            // Bright racing current pulse head
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.arc(hx, hy, 4.5, 0, Math.PI * 2); ctx.fill();

            // Circuit symbol
            if (tr.pts.length > 2) {
              ctx.font = "700 11px monospace";
              ctx.fillStyle = tr.color;
              ctx.fillText(tr.symbol, tr.pts[2].x + 8, tr.pts[2].y - 6);
            }
            ctx.restore();
          });

          // Live alternating lightning arcs criss-crossing center
          if (Math.sin(act3Elapsed * 0.015) > 0.3) {
            drawLightning(cx - 240, cy - 80, cx + 240, cy + 80, "#00e5ff", 26, 2.2);
            drawLightning(cx - 240, cy + 80, cx + 240, cy - 80, "#f2b544", 26, 2.0);
          }

          // Resonant standing wave rings
          for (let rIdx = 0; rIdx < 4; rIdx++) {
            const rp = ((act3Elapsed * 0.0005) + rIdx * 0.25) % 1;
            ctx.save();
            ctx.strokeStyle = rIdx % 2 === 0 ? "#00e5ff" : "#f2b544";
            ctx.globalAlpha = (1 - rp) * 0.65;
            ctx.lineWidth = 2.5 * (1 - rp) + 1;
            ctx.beginPath();
            ctx.arc(cx, cy, rp * Math.max(w, h) * 0.58, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      /* --------------------------------------------------------------------
         ОТРИСОВКА ОБЩИХ ЧАСТИЦ (ПОЛОСЫ МЕЧА, ИСКРЫ, СТРАНИЦЫ, КРИКИ, ВСПЫШКИ)
         -------------------------------------------------------------------- */
      for (let i = slashArcs.length - 1; i >= 0; i--) {
        const sl = slashArcs[i];
        sl.life -= 0.06;
        if (sl.life <= 0) { slashArcs.splice(i, 1); continue; }
        ctx.save();
        ctx.strokeStyle = "#ffffff";
        ctx.shadowColor = sl.color;
        ctx.shadowBlur = 22;
        ctx.globalAlpha = sl.life;
        ctx.lineWidth = sl.life * 8;
        ctx.beginPath(); ctx.moveTo(sl.x1, sl.y1); ctx.lineTo(sl.x2, sl.y2); ctx.stroke();
        ctx.restore();
      }

      for (let i = paperPages.length - 1; i >= 0; i--) {
        const pg = paperPages[i];
        pg.x += pg.vx; pg.y += pg.vy; pg.vy += 0.22; pg.rot += pg.vrot; pg.life -= 0.015;
        if (pg.life <= 0) { paperPages.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(pg.x, pg.y); ctx.rotate(pg.rot); ctx.globalAlpha = pg.life;
        ctx.fillStyle = "#f4f1ea";
        ctx.fillRect(-7, -5, 14, 10);
        ctx.restore();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.18; sp.vx *= 0.96; sp.life -= sp.decay;
        if (sp.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.save();
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = sp.life;
        ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
        ctx.restore();
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const pp = popups[i];
        pp.y += pp.vy; pp.life -= 0.022;
        if (pp.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, pp.life * 1.6);
        ctx.font = `900 ${Math.round(24 * pp.scale)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = pp.color;
        ctx.shadowColor = "#000000";
        ctx.shadowBlur = 12;
        ctx.fillText(pp.text, pp.x, pp.y);
        ctx.restore();
      }

      if (flashAlpha > 0.01) {
        ctx.fillStyle = flashColor;
        ctx.globalAlpha = flashAlpha;
        ctx.fillRect(0, 0, w, h);
        flashAlpha *= 0.82;
      }

      ctx.restore(); // end shake transform

      if (!finished) rafId = requestAnimationFrame(tick);
    }

    ctx.fillStyle = "#07080b";
    ctx.fillRect(0, 0, W(), H());
    rafId = requestAnimationFrame(tick);
  }

  return { play, stopCurrent };
})();
