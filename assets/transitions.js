/* ==========================================================================
   CoachCHAT · CINEMATIC 2D ANIME TRANSITIONS + WEB AUDIO SFX (transitions.js)
   Вариант 2: Высокодетализированный аниме-арт + 2D-режиссура + процедурный звук.
   Полная длительность: 18.0 секунд (3 акта) для обоих предметов:
   - Акт I  (0.0 – 4.0 с): Герой (Кирхгоф / Создатель 4G/5G) на дождливой крыше
                           арены рубит пополам 6 гуманитарных учебников с рывками
                           и шлейфами-призраками.
   - Акт II (4.0 – 9.5 с): Диагональный аниме CUT-IN («Persona / Demon Slayer»),
                           жёсткая заруба мечами с зумом камеры, hit-stop
                           стоп-кадрами, impact-фреймами и финальным ДИАГОНАЛЬНЫМ
                           РАЗРЕЗОМ ЭКРАНА!
   - Акт III(9.5 – 18.0 с): 8.5 с гипер-анимации курса Overdrive поверх арены
                           (переплетающиеся сети 4G/5G или пересекающиеся цепи)
                           + плавный выход в выбранный курс.
   ========================================================================== */

window.PortalTransitions = (() => {
  let activeOverlay = null;
  let rafId = null;
  let keyHandler = null;
  let resizeHandler = null;
  let activeSound = null;

  /* ------------------------------------------------------------------------
     ПРЕДЗАГРУЗКА АНИМЕ-АРТОВ (мгновенный старт без пустых кадров)
     ------------------------------------------------------------------------ */
  const ART_PATHS = {
    arena: "assets/art/arena_bg.webp",
    kirchhoff: "assets/art/kirchhoff.webp",
    architect: "assets/art/architect_5g.webp",
    boss: "assets/art/philosophy_boss.webp"
  };

  const ART = {};
  Object.keys(ART_PATHS).forEach((key) => {
    const img = new Image();
    img.decoding = "async";
    img.src = ART_PATHS[key];
    ART[key] = img;
  });

  function isReady(img) {
    return !!(img && img.complete && img.naturalWidth > 0);
  }

  /* ------------------------------------------------------------------------
     ПРОЦЕДУРНЫЙ WEB AUDIO ДВИЖОК БОЕВЫХ SFX (0 внешних MP3, 100% офлайн)
     ------------------------------------------------------------------------ */
  function readMutedPref() {
    try { return localStorage.getItem("coachchat_fx_muted") === "1"; }
    catch (_) { return false; }
  }
  function saveMutedPref(v) {
    try { localStorage.setItem("coachchat_fx_muted", v ? "1" : "0"); }
    catch (_) {}
  }

  function createSoundEngine() {
    let muted = readMutedPref();
    let ctx = null;
    let master = null;
    let noiseBuf = null;
    let closed = false;

    function init() {
      if (ctx || closed) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.003;
        comp.release.value = 0.14;

        master = ctx.createGain();
        master.gain.value = muted ? 0.0001 : 0.38;
        master.connect(comp);
        comp.connect(ctx.destination);

        // Pre-build 1.5s white noise buffer for slashes, clangs & thunder
        const len = Math.floor(ctx.sampleRate * 1.5);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

        if (ctx.state === "suspended") ctx.resume().catch(() => {});
      } catch (_) {
        ctx = null;
      }
    }

    function ready() {
      if (closed || muted) return false;
      if (!ctx) init();
      if (!ctx || !master) return false;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return true;
    }

    function setMuted(val) {
      muted = !!val;
      saveMutedPref(muted);
      if (ctx && master && !closed) {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(muted ? 0.0001 : 0.38, now, 0.02);
      }
    }

    // 1) Anime Katana Whoosh
    function whoosh(pitch = 1.0) {
      if (!ready()) return;
      try {
        const now = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.Q.value = 2.6;
        bp.frequency.setValueAtTime(280 * pitch, now);
        bp.frequency.exponentialRampToValueAtTime(2600 * pitch, now + 0.09);
        bp.frequency.exponentialRampToValueAtTime(360 * pitch, now + 0.24);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.45, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        src.connect(bp); bp.connect(g); g.connect(master);
        src.start(now); src.stop(now + 0.26);
      } catch (_) {}
    }

    // 2) Book Slice (blade steel + paper rip + sub punch)
    function bookSlice(idx = 0) {
      if (!ready()) return;
      try {
        const now = ctx.currentTime;
        whoosh(0.95 + (idx % 3) * 0.14);

        // High steel shimmer
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1600 + (idx % 4) * 220, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.14);
        const og = ctx.createGain();
        og.gain.setValueAtTime(0.22, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(og); og.connect(master);
        osc.start(now); osc.stop(now + 0.16);

        // Sub thump
        const sub = ctx.createOscillator();
        sub.type = "sine";
        sub.frequency.setValueAtTime(145, now);
        sub.frequency.exponentialRampToValueAtTime(42, now + 0.16);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.55, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        sub.connect(sg); sg.connect(master);
        sub.start(now); sub.stop(now + 0.19);
      } catch (_) {}
    }

    // 3) Persona/Demon Slayer Cut-In Slam!
    function cutInImpact() {
      if (!ready()) return;
      try {
        const now = ctx.currentTime;
        // Massive cinematic sub slam
        const sub = ctx.createOscillator();
        sub.type = "sine";
        sub.frequency.setValueAtTime(125, now);
        sub.frequency.exponentialRampToValueAtTime(30, now + 0.48);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.85, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        sub.connect(sg); sg.connect(master);
        sub.start(now); sub.stop(now + 0.58);

        // Dramatic anime steel chime chord
        [880, 1318.5, 1760].forEach((freq, i) => {
          const o = ctx.createOscillator();
          o.type = "sawtooth";
          o.frequency.setValueAtTime(freq, now + i * 0.025);
          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(3800, now);
          lp.frequency.exponentialRampToValueAtTime(700, now + 0.45);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.11, now + i * 0.025);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.50);
          o.connect(lp); lp.connect(g); g.connect(master);
          o.start(now + i * 0.025); o.stop(now + 0.52);
        });
      } catch (_) {}
    }

    // 4) Metallic Anime Sword Clash (CLANG!!)
    function swordClash(heavy = false) {
      if (!ready()) return;
      try {
        const now = ctx.currentTime;
        const dur = heavy ? 0.42 : 0.28;
        // Inharmonic steel ring partials
        const partials = heavy
          ? [980, 1620, 2490, 3540, 4820]
          : [1140, 1820, 2760, 3910];
        partials.forEach((f, i) => {
          const o = ctx.createOscillator();
          o.type = i % 2 === 0 ? "square" : "triangle";
          const jitter = 1 + (Math.random() - 0.5) * 0.08;
          o.frequency.setValueAtTime(f * jitter, now);
          o.frequency.exponentialRampToValueAtTime(f * jitter * 0.86, now + dur);
          const g = ctx.createGain();
          g.gain.setValueAtTime((heavy ? 0.14 : 0.10) / (1 + i * 0.35), now);
          g.gain.exponentialRampToValueAtTime(0.001, now + dur);
          o.connect(g); g.connect(master);
          o.start(now); o.stop(now + dur + 0.02);
        });

        // Bright spark burst
        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 2600;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(heavy ? 0.42 : 0.26, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        n.connect(hp); hp.connect(ng); ng.connect(master);
        n.start(now); n.stop(now + 0.16);

        // Chest punch sub
        const sub = ctx.createOscillator();
        sub.type = "sine";
        sub.frequency.setValueAtTime(heavy ? 135 : 115, now);
        sub.frequency.exponentialRampToValueAtTime(34, now + (heavy ? 0.26 : 0.16));
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(heavy ? 0.72 : 0.42, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.28 : 0.18));
        sub.connect(sg); sg.connect(master);
        sub.start(now); sub.stop(now + 0.30);
      } catch (_) {}
    }

    // 5) Electric Arc / 5G Beam Zap
    function electricZap() {
      if (!ready()) return;
      try {
        const now = ctx.currentTime;
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(420, now);
        o.frequency.linearRampToValueAtTime(140, now + 0.06);
        o.frequency.linearRampToValueAtTime(680, now + 0.11);
        o.frequency.exponentialRampToValueAtTime(95, now + 0.22);
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 1400;
        bp.Q.value = 1.5;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
        o.connect(bp); bp.connect(g); g.connect(master);
        o.start(now); o.stop(now + 0.25);
      } catch (_) {}
    }

    // 6) DIAGONAL SCREEN-SLICE FINISHER («SHING -> VACUUM -> MASSIVE BASS DROP!»)
    function screenSliceFinisher() {
      if (!ready()) return;
      try {
        const now = ctx.currentTime;
        // Phase A (0ms): Razor-sharp blade SHING!
        const shing = ctx.createOscillator();
        shing.type = "sine";
        shing.frequency.setValueAtTime(2200, now);
        shing.frequency.exponentialRampToValueAtTime(5400, now + 0.15);
        const shg = ctx.createGain();
        shg.gain.setValueAtTime(0.24, now);
        shg.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
        shing.connect(shg); shg.connect(master);
        shing.start(now); shing.stop(now + 0.22);

        // Phase B (170ms): Reality splits apart — HUGE cinematic sub bass drop + shatter!
        const dropT = now + 0.17;
        const sub = ctx.createOscillator();
        sub.type = "sine";
        sub.frequency.setValueAtTime(140, dropT);
        sub.frequency.exponentialRampToValueAtTime(26, dropT + 0.72);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.95, dropT);
        sg.gain.exponentialRampToValueAtTime(0.001, dropT + 0.80);
        sub.connect(sg); sg.connect(master);
        sub.start(dropT); sub.stop(dropT + 0.82);

        const n = ctx.createBufferSource();
        n.buffer = noiseBuf;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(4800, dropT);
        lp.frequency.exponentialRampToValueAtTime(280, dropT + 0.65);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.55, dropT);
        ng.gain.exponentialRampToValueAtTime(0.001, dropT + 0.68);
        n.connect(lp); lp.connect(ng); ng.connect(master);
        n.start(dropT); n.stop(dropT + 0.70);
      } catch (_) {}
    }

    // 7) Act III Driving Cyber-Trailer Heartbeat Pulse
    function act3Pulse(isCircuits, step) {
      if (!ready()) return;
      try {
        const now = ctx.currentTime;
        const notes = isCircuits ? [55, 65.4, 73.4, 82.4] : [61.7, 73.4, 82.4, 92.5];
        const f = notes[step % notes.length];

        const bass = ctx.createOscillator();
        bass.type = "sawtooth";
        bass.frequency.setValueAtTime(f, now);
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(520, now);
        lp.frequency.exponentialRampToValueAtTime(110, now + 0.34);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.26, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        bass.connect(lp); lp.connect(g); g.connect(master);
        bass.start(now); bass.stop(now + 0.38);

        // Harmonic tech ping
        const ping = ctx.createOscillator();
        ping.type = "triangle";
        ping.frequency.setValueAtTime(f * 8, now);
        const pg = ctx.createGain();
        pg.gain.setValueAtTime(0.08, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        ping.connect(pg); pg.connect(master);
        ping.start(now); ping.stop(now + 0.25);
      } catch (_) {}
    }

    function stop() {
      if (closed) return;
      closed = true;
      try {
        if (ctx && master) {
          const now = ctx.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setTargetAtTime(0.0001, now, 0.03);
          const toClose = ctx;
          setTimeout(() => { try { toClose.close(); } catch (_) {} }, 140);
        }
      } catch (_) {}
      ctx = null;
      master = null;
    }

    // Unlock audio immediately inside user click gesture
    init();

    return {
      isMuted: () => muted,
      toggleMute: () => { setMuted(!muted); return muted; },
      whoosh,
      bookSlice,
      cutInImpact,
      swordClash,
      electricZap,
      screenSliceFinisher,
      act3Pulse,
      stop
    };
  }

  function stopCurrent() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (keyHandler) { window.removeEventListener("keydown", keyHandler); keyHandler = null; }
    if (resizeHandler) { window.removeEventListener("resize", resizeHandler); resizeHandler = null; }
    if (activeSound) { activeSound.stop(); activeSound = null; }
    if (activeOverlay) { activeOverlay.remove(); activeOverlay = null; }
  }

  /* ========================================================================
     ГЛАВНЫЙ ЗАПУСК КИНЕМАТОГРАФИЧНОГО ПЕРЕХОДА (18.0 СЕКУНД)
     ======================================================================== */
  function play(kind, onDone) {
    stopCurrent();

    const isCircuits = kind === "circuits";
    const ACT1_END = 4000;      // 0.0 – 4.0 с: рубка гуманитарных учебников
    const CUTIN_END = 5200;     // 4.0 – 5.2 с: аниме CUT-IN противостояния
    const SLICE_START = 9000;   // 9.0 – 9.75 с: ФИНИШЕР — ДИАГОНАЛЬНЫЙ РАЗРЕЗ ЭКРАНА!
    const SLICE_END = 9750;
    const ACT3_START = 9500;    // 9.5 – 18.0 с: гипер-анимация курса Overdrive
    const TOTAL_DUR = 18000;    // ровно 18.0 секунд всего!

    const sfx = createSoundEngine();
    activeSound = sfx;

    const overlay = document.createElement("div");
    overlay.className = `fx-transition fx-${kind}`;
    overlay.innerHTML = `
      <canvas class="fx-canvas"></canvas>
      <div class="fx-top-bar">
        <span class="fx-act-badge" id="fx-act-badge">АКТ I // ЗАЧИСТКА ГУМАНИТАРИЕВ</span>
        <div class="fx-top-right">
          <button type="button" class="fx-sound-btn ${sfx.isMuted() ? "is-muted" : ""}" id="fx-sound-btn" aria-label="Включить или выключить звук">${sfx.isMuted() ? "🔇 БЕЗ ЗВУКА" : "🔊 ЗВУК ВКЛ"}</button>
          <span class="fx-timer" id="fx-timer">18.0s</span>
        </div>
      </div>
      <div class="fx-hud" id="fx-hud">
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
    const soundBtn = overlay.querySelector("#fx-sound-btn");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Offscreen snapshot buffer for the diagonal Screen-Slice Finisher
    const sliceCanvas = document.createElement("canvas");
    const sliceCtx = sliceCanvas.getContext("2d");
    let sliceCaptured = false;

    function resize() {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    resizeHandler = resize;
    window.addEventListener("resize", resizeHandler);

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      if (activeSound) { activeSound.stop(); activeSound = null; }
      if (onDone) onDone();
      overlay.classList.add("is-fading");
      setTimeout(stopCurrent, 320);
    }

    overlay.querySelector("#fx-skip-btn").addEventListener("click", finish);
    soundBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const nowMuted = sfx.toggleMute();
      soundBtn.classList.toggle("is-muted", nowMuted);
      soundBtn.textContent = nowMuted ? "🔇 БЕЗ ЗВУКА" : "🔊 ЗВУК ВКЛ";
    });
    keyHandler = (e) => {
      if (e.key === "Escape" || e.key === "Enter") finish();
      if (e.key === "m" || e.key === "M") soundBtn.click();
    };
    window.addEventListener("keydown", keyHandler);

    /* ======================================================================
       СИСТЕМА КАМЕРЫ, HIT-STOP, ЧАСТИЦ, ДОЖДЯ, ШЛЕЙФОВ И СЛЕШ-ДУГ
       ====================================================================== */
    const sparks = [];
    const slashArcs = [];
    const crescentSlashes = [];
    const popups = [];
    const paperPages = [];
    const ghosts = [];

    let shakePower = 0;
    let flashAlpha = 0;
    let flashColor = "#ffffff";
    let hitStopMs = 0;
    let impactFrameMs = 0;
    let impactOrigin = { x: W() / 2, y: H() / 2 };

    // Virtual anime camera (smooth zoom + pan)
    let camZoom = 1.04;
    let camTargetZoom = 1.04;
    let camPanX = 0;
    let camPanY = 0;
    let camTargetX = 0;
    let camTargetY = 0;
    let letterboxH = 26;

    // Cyber rain droplets
    const rainDrops = Array.from({ length: 84 }, () => ({
      x: Math.random() * W(),
      y: Math.random() * H(),
      len: 18 + Math.random() * 28,
      speed: 14 + Math.random() * 14,
      alpha: 0.14 + Math.random() * 0.28
    }));

    function addShake(pwr) { shakePower = Math.max(shakePower, pwr); }
    function addFlash(col, alpha = 0.45) { flashColor = col; flashAlpha = Math.max(flashAlpha, alpha); }

    function spawnSparks(x, y, color, count = 26, speed = 13) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 2.5 + Math.random() * speed;
        sparks.push({
          x, y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 1.6,
          life: 1,
          decay: 0.02 + Math.random() * 0.032,
          size: 2.2 + Math.random() * 4.2,
          color: i % 4 === 0 ? "#ffffff" : color
        });
      }
    }

    function spawnSlash(x1, y1, x2, y2, color, width = 10) {
      slashArcs.push({ x1, y1, x2, y2, color, width, life: 1 });
    }

    function spawnCrescent(x, y, radius, startAngle, endAngle, color, dir = 1) {
      crescentSlashes.push({ x, y, radius, startAngle, endAngle, color, dir, life: 1 });
    }

    function spawnPopup(x, y, text, color, scale = 1) {
      popups.push({ x, y, vy: -1.7, text, color, scale, life: 1 });
    }

    function spawnPages(x, y, count = 10) {
      for (let i = 0; i < count; i++) {
        paperPages.push({
          x, y,
          vx: (Math.random() - 0.5) * 11,
          vy: -3.5 - Math.random() * 7.5,
          rot: Math.random() * 6.28,
          vrot: (Math.random() - 0.5) * 0.34,
          life: 1
        });
      }
    }

    function pushGhost(img, x, y, hSize, flipX, tilt, tintColor) {
      if (!isReady(img)) return;
      if (ghosts.length > 18) ghosts.shift();
      ghosts.push({ img, x, y, hSize, flipX, tilt, tintColor, life: 0.62 });
    }

    function drawLightning(x1, y1, x2, y2, color, jitter = 22, width = 2.6) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.shadowColor = color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      const steps = 10;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        ctx.lineTo(
          x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter,
          y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter
        );
      }
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Thin white-hot core
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1, width * 0.42);
      ctx.shadowBlur = 0;
      ctx.stroke();
      ctx.restore();
    }

    /* ======================================================================
       ОТРИСОВКА ДОЖДЛИВОЙ АНИМЕ-АРЕНЫ (arena_bg.webp + ДОЖДЬ + АТМОСФЕРА)
       ====================================================================== */
    function drawArenaBackground(w, h, elapsed, darken = 0.25, tint = null) {
      if (isReady(ART.arena)) {
        const iw = ART.arena.naturalWidth;
        const ih = ART.arena.naturalHeight;
        const scale = Math.max(w / iw, h / ih) * 1.06;
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (w - dw) * 0.5 + Math.sin(elapsed * 0.0005) * 14;
        const dy = (h - dh) * 0.5 + Math.cos(elapsed * 0.0004) * 6;
        ctx.drawImage(ART.arena, dx, dy, dw, dh);
      } else {
        ctx.fillStyle = "#080b12";
        ctx.fillRect(0, 0, w, h);
      }

      if (darken > 0) {
        ctx.fillStyle = `rgba(6, 8, 14, ${darken})`;
        ctx.fillRect(0, 0, w, h);
      }
      if (tint) {
        ctx.fillStyle = tint;
        ctx.fillRect(0, 0, w, h);
      }

      // Vignette for theatrical anime depth
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.24, w * 0.5, h * 0.5, Math.max(w, h) * 0.74);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(2,4,10,0.68)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // Cyber rain streaks
      ctx.save();
      ctx.lineWidth = 1.1;
      for (let i = 0; i < rainDrops.length; i++) {
        const r = rainDrops[i];
        r.y += r.speed;
        r.x -= r.speed * 0.22;
        if (r.y > h + 30) { r.y = -30; r.x = Math.random() * (w + 180); }
        if (r.x < -40) r.x = w + 40;
        ctx.strokeStyle = i % 3 === 0 ? `rgba(140, 230, 255, ${r.alpha})` : `rgba(255, 255, 255, ${r.alpha * 0.65})`;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.22, r.y + r.len);
        ctx.stroke();
      }
      ctx.restore();
    }

    /* ======================================================================
       ОТРИСОВКА ВЫСОКОДЕТАЛИЗИРОВАННОГО АНИМЕ-СПРАЙТА БОЙЦА
       ====================================================================== */
    function drawAnimeFighter(opts) {
      const {
        img, x, y, hSize, facing, nativeFacing,
        color, name, title, tilt = 0, scaleX = 1, scaleY = 1,
        time, hitFlash = false, slicedSplit = 0
      } = opts;

      const flipX = facing * nativeFacing; // +1 = original orientation, -1 = mirrored

      ctx.save();
      ctx.translate(x, y);

      // Soft feathered rooftop contact shadow
      const shGrad = ctx.createRadialGradient(0, hSize * 0.44, 4, 0, hSize * 0.44, hSize * 0.38);
      shGrad.addColorStop(0, "rgba(0, 0, 0, 0.62)");
      shGrad.addColorStop(0.6, "rgba(0, 0, 0, 0.28)");
      shGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(0, hSize * 0.44, hSize * 0.38, hSize * 0.075, 0, 0, Math.PI * 2);
      ctx.fill();

      // Colored neon ground glow
      const groundGlow = ctx.createRadialGradient(0, hSize * 0.42, 6, 0, hSize * 0.42, hSize * 0.45);
      groundGlow.addColorStop(0, color + "55");
      groundGlow.addColorStop(1, "transparent");
      ctx.fillStyle = groundGlow;
      ctx.beginPath();
      ctx.ellipse(0, hSize * 0.42, hSize * 0.45, hSize * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pulsing anime battle aura behind character
      const auraR = hSize * (0.58 + Math.sin(time * 0.015) * 0.04);
      const auraGrad = ctx.createRadialGradient(0, 0, hSize * 0.08, 0, 0, auraR);
      auraGrad.addColorStop(0, color + "44");
      auraGrad.addColorStop(0.65, color + "14");
      auraGrad.addColorStop(1, "transparent");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.fill();

      if (isReady(img)) {
        const aspect = img.naturalWidth / img.naturalHeight;
        const drawH = hSize;
        const drawW = drawH * aspect;

        ctx.save();
        ctx.rotate(tilt);
        ctx.scale(flipX * scaleX, scaleY);

        if (slicedSplit > 0) {
          // Dramatic finisher split for defeated boss!
          ctx.globalAlpha = Math.max(0.25, 1 - slicedSplit * 0.7);
          ctx.drawImage(img, -drawW * 0.5 - slicedSplit * 26, -drawH * 0.52 - slicedSplit * 16, drawW, drawH);
        } else {
          // Soft colored outer bloom + crisp hero sprite
          ctx.shadowColor = color;
          ctx.shadowBlur = hitFlash ? 34 : 18;
          ctx.drawImage(img, -drawW * 0.5, -drawH * 0.52, drawW, drawH);

          // Additive rim-flash on heavy clashes
          if (hitFlash) {
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = 0.55;
            ctx.drawImage(img, -drawW * 0.5, -drawH * 0.52, drawW, drawH);
          }
        }
        ctx.restore();
      } else {
        // Ultra-rare fallback while WebP finishes streaming
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, hSize * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stylized anime nameplate badge above head (clamped to screen bounds on mobile!)
      if (name) {
        const ny = -hSize * 0.54;
        ctx.save();
        ctx.font = "900 12.5px sans-serif";
        const tw = Math.max(ctx.measureText(name).width + 24, 144);
        const minShift = (tw * 0.5 + 14) - x;
        const maxShift = (W() - tw * 0.5 - 14) - x;
        const clampedDx = Math.max(minShift, Math.min(maxShift, 0));
        ctx.translate(clampedDx, 0);
        ctx.fillStyle = "rgba(6, 8, 14, 0.82)";
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-tw * 0.5 + 8, ny - 18);
        ctx.lineTo(tw * 0.5, ny - 18);
        ctx.lineTo(tw * 0.5 - 8, ny + 14);
        ctx.lineTo(-tw * 0.5, ny + 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = color;
        ctx.fillText(name, 0, ny - 4);
        ctx.font = "700 9.5px monospace";
        ctx.fillStyle = "rgba(244, 241, 234, 0.88)";
        ctx.fillText(title, 0, ny + 9);
        ctx.restore();
      }

      ctx.restore();
    }

    function drawGhosts() {
      for (let i = ghosts.length - 1; i >= 0; i--) {
        const g = ghosts[i];
        g.life -= 0.045;
        if (g.life <= 0) { ghosts.splice(i, 1); continue; }
        const aspect = g.img.naturalWidth / g.img.naturalHeight;
        const dw = g.hSize * aspect;
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.tilt);
        ctx.scale(g.flipX, 1);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = g.life * 0.42;
        ctx.shadowColor = g.tintColor;
        ctx.shadowBlur = 14;
        ctx.drawImage(g.img, -dw * 0.5, -g.hSize * 0.52, dw, g.hSize);
        ctx.restore();
      }
    }

    /* ======================================================================
       АКТ 1: ГУМАНИТАРНЫЕ УЧЕБНИКИ ПОД РАЗРУБ!
       ====================================================================== */
    const humanitiesNames = isCircuits
      ? ["ФИЛОСОФИЯ", "СОЦИОЛОГИЯ", "КУЛЬТУРОЛОГИЯ", "ПСИХОЛОГИЯ", "РИТОРИКА", "ЭТИКА"]
      : ["ЭКОНОМИКА", "ПРАВОВЕДЕНИЕ", "ИСТОРИЯ", "ЛОГИКА", "СОЦИОЛОГИЯ", "ЭТИКА"];

    const books = humanitiesNames.map((label, idx) => ({
      label,
      hitAt: 560 + idx * 545,
      xFrac: 0.25 + idx * 0.115,
      yFrac: 0.37 + (idx % 2 === 0 ? -0.08 : 0.10),
      sliced: false,
      sliceProgress: 0,
      topDx: 0, topDy: 0, topRot: 0,
      botDx: 0, botDy: 0, botRot: 0
    }));

    function drawBook(b, w, h, t) {
      const bx = w * b.xFrac;
      const by = h * b.yFrac;
      const bw = Math.min(126, Math.max(94, w * 0.095));
      const bh = 58;
      ctx.save();
      if (!b.sliced) {
        const bob = Math.sin(t * 0.008 + bx) * 9;
        ctx.translate(bx, by + bob);
        // Glowing ominous aura around humanities textbook
        ctx.shadowColor = "#d980ff";
        ctx.shadowBlur = 16;
        ctx.fillStyle = "#2c1733";
        ctx.strokeStyle = "#e0a4ff";
        ctx.lineWidth = 2.2;
        ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
        ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
        ctx.shadowBlur = 0;
        // Gold spine + page edge
        ctx.fillStyle = "#6c2e6b";
        ctx.fillRect(-bw / 2, -bh / 2, 13, bh);
        ctx.fillStyle = "#f2b544";
        ctx.fillRect(-bw / 2 + 13, -bh / 2 + 2, 2, bh - 4);
        ctx.fillStyle = "#f4efe4";
        ctx.fillRect(bw / 2 - 4, -bh / 2 + 3, 3, bh - 6);
        // Title
        ctx.fillStyle = "#fff1f8";
        ctx.font = "800 10.5px monospace";
        ctx.textAlign = "center";
        ctx.fillText(b.label, 5, 4);
      } else {
        const alpha = Math.max(0, 1 - b.sliceProgress * 1.15);
        if (alpha <= 0.01) { ctx.restore(); return; }
        ctx.globalAlpha = alpha;

        // Upper-left sliced half
        ctx.save();
        ctx.translate(bx + b.topDx, by + b.topDy);
        ctx.rotate(b.topRot);
        ctx.beginPath();
        ctx.moveTo(-bw / 2, -bh / 2); ctx.lineTo(bw / 2, -bh / 2); ctx.lineTo(-bw / 2, bh / 2);
        ctx.closePath();
        ctx.fillStyle = "#3a1e3e"; ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = "#fff1f8"; ctx.font = "800 9px monospace";
        ctx.fillText(b.label.slice(0, 5), -18, -7);
        ctx.restore();

        // Lower-right sliced half
        ctx.save();
        ctx.translate(bx + b.botDx, by + b.botDy);
        ctx.rotate(b.botRot);
        ctx.beginPath();
        ctx.moveTo(bw / 2, -bh / 2); ctx.lineTo(bw / 2, bh / 2); ctx.lineTo(-bw / 2, bh / 2);
        ctx.closePath();
        ctx.fillStyle = "#24122b"; ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = "#fff1f8"; ctx.font = "800 9px monospace";
        ctx.fillText(b.label.slice(5), 14, 15);
        ctx.restore();
      }
      ctx.restore();
    }

    /* ======================================================================
       АКТ 2-A: ДИАГОНАЛЬНЫЙ АНИМЕ CUT-IN (PERSONA 5 / DEMON SLAYER STYLE!)
       ====================================================================== */
    let cutInSoundFired = false;

    function drawAnimeCutIn(w, h, cutP, elapsed) {
      // Dark speed-line backdrop
      ctx.fillStyle = "rgba(4, 6, 12, 0.84)";
      ctx.fillRect(0, 0, w, h);

      // Horizontal anime speed lines
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 28; i++) {
        const ly = ((i * 39 + elapsed * 0.9) % h);
        const lx = ((i * 197 + elapsed * 2.4) % (w + 300)) - 200;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 180 + (i % 4) * 55, ly); ctx.stroke();
      }
      ctx.restore();

      // Slide-in easing (slam in fast in first 22%, hold, shatter out last 14%)
      const enterE = Math.min(1, cutP / 0.22);
      const slideIn = 1 - Math.pow(1 - enterE, 3);
      const exitE = cutP > 0.86 ? (cutP - 0.86) / 0.14 : 0;
      const offsetShift = (1 - slideIn) * w * 0.72 + exitE * w * 0.45;

      const leftImg = isCircuits ? ART.kirchhoff : ART.architect;
      const rightImg = isCircuits ? ART.architect : ART.boss;
      const leftCol = isCircuits ? "#00e5ff" : "#ff4438";
      const rightCol = isCircuits ? "#ff4438" : "#d980ff";
      const leftTitle = isCircuits ? "ГУСТАВ КИРХГОФ" : "СОЗДАТЕЛЬ 4G / 5G";
      const leftSub = isCircuits ? "ОТЕЦ ТЕОРИИ ЦЕПЕЙ · ΣI = 0" : "АРХИТЕКТОР OFDM / MIMO / 5GC";
      const rightTitle = isCircuits ? "СОЗДАТЕЛЬ 4G / 5G" : "БОСС: ФИЛОСОФИЯ";
      const rightSub = isCircuits ? "КИБЕР-САМУРАЙ СЕТЕЙ" : "ТОМ НА 500 СТР. · МЕЧ ВОДЫ";

      const bandH = Math.min(200, h * 0.30);
      const topY = h * 0.17;
      const botY = h * 0.54;

      function drawPortraitBar(y, fromLeft, img, col, title, sub, focusX, focusY, mirror) {
        ctx.save();
        const dir = fromLeft ? -1 : 1;
        ctx.translate(dir * offsetShift, 0);

        // Skewed anime ribbon bar
        ctx.beginPath();
        ctx.moveTo(-40, y + 18);
        ctx.lineTo(w + 40, y - 18);
        ctx.lineTo(w + 40, y + bandH - 18);
        ctx.lineTo(-40, y + bandH + 18);
        ctx.closePath();

        // Gradient fill
        const bg = ctx.createLinearGradient(0, y, w, y);
        bg.addColorStop(0, fromLeft ? "#0b111c" : col + "44");
        bg.addColorStop(0.5, "#0d1018");
        bg.addColorStop(1, fromLeft ? col + "44" : "#0b111c");
        ctx.fillStyle = bg;
        ctx.fill();

        // Clip inside ribbon to draw high-zoom dramatic portrait close-up!
        ctx.save();
        ctx.clip();

        if (isReady(img)) {
          const iw = img.naturalWidth;
          const ih = img.naturalHeight;
          const zoomH = bandH * 2.15;
          const zoomW = zoomH * (iw / ih);
          const px = fromLeft ? w * 0.28 : w * 0.72;
          const py = y + bandH * 0.52;
          ctx.save();
          ctx.translate(px, py);
          if (mirror) ctx.scale(-1, 1);
          ctx.shadowColor = col;
          ctx.shadowBlur = 24;
          ctx.drawImage(img, -zoomW * focusX, -zoomH * focusY, zoomW, zoomH);
          ctx.restore();
        }

        // Bold cut-in typography on opposite side of portrait
        const tx = fromLeft ? w * 0.67 : w * 0.33;
        ctx.textAlign = "center";
        ctx.font = `900 ${Math.round(Math.min(40, w * 0.038))}px sans-serif`;
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = col;
        ctx.shadowBlur = 18;
        ctx.fillText(title, tx, y + bandH * 0.48);
        ctx.shadowBlur = 0;
        ctx.font = `700 ${Math.round(Math.min(14, w * 0.014))}px monospace`;
        ctx.fillStyle = col;
        ctx.fillText(sub, tx, y + bandH * 0.69);

        ctx.restore();

        // Glowing neon top/bottom border trims
        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        ctx.shadowColor = col;
        ctx.shadowBlur = 16;
        ctx.stroke();
        ctx.restore();
      }

      // Top bar (Hero from left)
      drawPortraitBar(
        topY, true, leftImg, leftCol, leftTitle, leftSub,
        isCircuits ? 0.38 : 0.48, isCircuits ? 0.28 : 0.25, false
      );
      // Bottom bar (Rival/Boss from right)
      drawPortraitBar(
        botY, false, rightImg, rightCol, rightTitle, rightSub,
        isCircuits ? 0.48 : 0.56, isCircuits ? 0.25 : 0.24, isCircuits // mirror Architect when fighting Kirchhoff!
      );

      // Center explosive "VS" emblem!
      const vsScale = 0.8 + Math.sin(cutP * Math.PI) * 0.35;
      ctx.save();
      ctx.translate(w * 0.5, h * 0.50);
      ctx.scale(vsScale, vsScale);
      ctx.rotate(-0.12);
      ctx.font = "900 76px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#06080d";
      ctx.strokeText("VS", 0, 0);
      ctx.fillStyle = "#f2b544";
      ctx.shadowColor = "#ff4438";
      ctx.shadowBlur = 28;
      ctx.fillText("VS", 0, 0);
      ctx.restore();

      // Crackling lightning across the VS seam
      if (slideIn > 0.85) {
        drawLightning(w * 0.12, h * 0.51, w * 0.88, h * 0.49, leftCol, 16, 2.2);
      }
    }

    /* ======================================================================
       АКТ 2-B: ХОРЕОГРАФИЯ ЖЁСТКОЙ ЗАРУБЫ МЕЧАМИ (5.2 – 9.0 с)
       ====================================================================== */
    const clashMoments = isCircuits
      ? [
        { t: 5520, text: "КЛАНГ!!", col: "#ffffff", xR: 0.50, yR: 0.48, heavy: false },
        { t: 6080, text: "ΣI = 0!!", col: "#00e5ff", xR: 0.44, yR: 0.43, heavy: true },
        { t: 6650, text: "256-QAM!!", col: "#ff4438", xR: 0.56, yR: 0.45, heavy: false },
        { t: 7220, text: "БАМЦ!!", col: "#f2b544", xR: 0.50, yR: 0.37, heavy: true },
        { t: 7780, text: "РЕЗОНАНС!", col: "#00e5ff", xR: 0.46, yR: 0.52, heavy: false },
        { t: 8340, text: "OFDM BEAM!", col: "#ff4438", xR: 0.54, yR: 0.46, heavy: true },
        { t: 8820, text: "ДЗЫНЬ!!", col: "#ffffff", xR: 0.50, yR: 0.46, heavy: true }
      ]
      : [
        { t: 5520, text: "КЛАНГ!!", col: "#ffffff", xR: 0.50, yR: 0.48, heavy: false },
        { t: 6080, text: "ЦИТАТА КАНТА?!", col: "#e0a4ff", xR: 0.55, yR: 0.43, heavy: false },
        { t: 6650, text: "256-QAM В ЛИЦО!", col: "#ff4438", xR: 0.45, yR: 0.45, heavy: true },
        { t: 7220, text: "ВОДА 500 СТР.!", col: "#f2b544", xR: 0.52, yR: 0.37, heavy: false },
        { t: 7780, text: "MIMO COMBO!!", col: "#ff4438", xR: 0.46, yR: 0.52, heavy: true },
        { t: 8340, text: "OFDM СРЕЗ!", col: "#38d39f", xR: 0.54, yR: 0.46, heavy: true },
        { t: 8820, text: "БАМЦ!! ПУМ!!", col: "#ffffff", xR: 0.50, yR: 0.46, heavy: true }
      ];
    const clashFired = clashMoments.map(() => false);

    /* ======================================================================
       АКТ 3: ДАННЫЕ ДЛЯ ГИПЕР-АНИМАЦИИ КУРСА OVERDRIVE (9.5 – 18.0 с)
       ====================================================================== */
    const waves5G = [
      { color: "#ff4438", amp: 78, freq: 0.011, speed: 0.0085, phase: 0, width: 3.5, yOff: -65 },
      { color: "#f2b544", amp: 62, freq: 0.015, speed: -0.0115, phase: 1.3, width: 2.9, yOff: 60 },
      { color: "#38d39f", amp: 94, freq: 0.008, speed: 0.0135, phase: 2.6, width: 2.7, yOff: 0 },
      { color: "#58a6ff", amp: 56, freq: 0.020, speed: -0.015, phase: 3.9, width: 2.3, yOff: -24 },
      { color: "#ff6a5f", amp: 42, freq: 0.026, speed: 0.0185, phase: 5.1, width: 1.9, yOff: 28 },
      { color: "#00e5ff", amp: 50, freq: 0.018, speed: -0.0095, phase: 0.7, width: 2.1, yOff: -90 }
    ];

    const packets5G = Array.from({ length: 70 }, (_, i) => ({
      x: Math.random() * W(),
      y: Math.random() * H(),
      vx: (i % 2 === 0 ? 1 : -1) * (5 + Math.random() * 14),
      vy: (Math.random() - 0.5) * 3,
      size: 2 + Math.random() * 3.5,
      color: ["#ff4438", "#f2b544", "#38d39f", "#58a6ff", "#ffffff"][i % 5]
    }));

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
        width: idx % 3 === 0 ? 3.2 : 2.1,
        symbol: circuitSymbols[idx % circuitSymbols.length],
        phase: Math.random(),
        speed: 0.24 + Math.random() * 0.28
      };
    }
    const tracesC = Array.from({ length: 30 }, (_, i) => makeCircuitTrace(i));

    /* ======================================================================
       РЕНДЕР АКТА III (используется и как фон под разрезом экрана!)
       ====================================================================== */
    let lastPulseTime = -9999;
    let pulseCount = 0;

    function renderAct3(w, h, act3Elapsed, allowAudio) {
      const cx = w / 2, cy = h / 2;

      // Darkened animated anime arena still visible pulsing beneath the energy storm!
      drawArenaBackground(
        w, h, act3Elapsed + ACT3_START,
        0.58,
        isCircuits ? "rgba(0, 32, 48, 0.34)" : "rgba(42, 6, 12, 0.34)"
      );

      if (!isCircuits) {
        // ===== 4G × 5G HYPER-INTERTWINING NETWORK OVERDRIVE =====
        ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = 0; gx < w; gx += 46) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
        for (let gy = 0; gy < h; gy += 46) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
        ctx.stroke();

        if (allowAudio && act3Elapsed - lastPulseTime > 1250) {
          lastPulseTime = act3Elapsed;
          pulseCount++;
          addShake(11);
          sfx.act3Pulse(false, pulseCount);
          spawnSparks(cx, cy, "#ff4438", 20, 12);
          spawnSparks(cx, cy, "#38d39f", 16, 10);
        }

        // Expanding 4G / 5G shockwave rings
        for (let rIdx = 0; rIdx < 5; rIdx++) {
          const rp = ((act3Elapsed * 0.00058) + rIdx * 0.2) % 1;
          const rad = rp * Math.max(w, h) * 0.68;
          ctx.save();
          ctx.strokeStyle = rIdx % 2 === 0 ? "#ff4438" : "#38d39f";
          ctx.globalAlpha = (1 - rp) * 0.72;
          ctx.lineWidth = 3.2 * (1 - rp) + 1;
          ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }

        // 6 intertwining 4G/5G OFDM carrier ribbons
        const braidPulse = Math.sin(act3Elapsed * 0.0038);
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

        // 4G eNB <-> 5G gNB <-> 5GC beam links
        const tNodes = [
          { x: w * 0.14, y: h * 0.28, lbl: "4G eNB", col: "#58a6ff" },
          { x: w * 0.86, y: h * 0.28, lbl: "5G gNB (CU/DU)", col: "#ff4438" },
          { x: w * 0.14, y: h * 0.74, lbl: "srsRAN UE", col: "#f2b544" },
          { x: w * 0.86, y: h * 0.74, lbl: "Open5GS 5GC", col: "#38d39f" }
        ];
        tNodes.forEach((tn) => {
          ctx.save();
          ctx.strokeStyle = tn.col;
          ctx.lineWidth = 2;
          ctx.setLineDash([12, 8]);
          ctx.lineDashOffset = -act3Elapsed * 0.26;
          ctx.beginPath(); ctx.moveTo(tn.x, tn.y); ctx.lineTo(cx, cy); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = tn.col; ctx.shadowColor = tn.col; ctx.shadowBlur = 18;
          ctx.beginPath(); ctx.arc(tn.x, tn.y, 7.5 + Math.sin(act3Elapsed * 0.01) * 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.font = "700 11.5px monospace"; ctx.fillStyle = "#f4f1ea"; ctx.textAlign = "center";
          ctx.fillText(tn.lbl, tn.x, tn.y - 15);
          ctx.restore();
        });

        // High-speed 5G packets
        packets5G.forEach((pk) => {
          pk.x += pk.vx * 1.4;
          pk.y += pk.vy;
          if (pk.x < 0) pk.x = w;
          if (pk.x > w) pk.x = 0;
          if (pk.y < 0) pk.y = h;
          if (pk.y > h) pk.y = 0;
          ctx.fillStyle = pk.color;
          ctx.fillRect(pk.x, pk.y, pk.size * 4.6, pk.size * 0.9);
        });
      } else {
        // ===== CIRCUIT THEORY INTERSECTING TRACES & TESLA ARCS =====
        ctx.strokeStyle = "rgba(0, 229, 255, 0.065)"; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = 0; gx < w; gx += 40) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
        for (let gy = 0; gy < h; gy += 40) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
        ctx.stroke();

        if (allowAudio && act3Elapsed - lastPulseTime > 1150) {
          lastPulseTime = act3Elapsed;
          pulseCount++;
          const bx = w * (0.2 + Math.random() * 0.6);
          const by = h * (0.2 + Math.random() * 0.6);
          addShake(12);
          sfx.act3Pulse(true, pulseCount);
          if (pulseCount % 2 === 0) sfx.electricZap();
          spawnSparks(bx, by, "#00e5ff", 24, 13);
          spawnSparks(bx, by, "#f2b544", 14, 10);
          drawLightning(bx, by, cx, cy, "#00e5ff", 26, 2.8);
        }

        // Racing intersecting circuit traces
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
          ctx.shadowBlur = 14;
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

          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(hx, hy, 4.8, 0, Math.PI * 2); ctx.fill();

          if (tr.pts.length > 2) {
            ctx.font = "700 11px monospace";
            ctx.fillStyle = tr.color;
            ctx.fillText(tr.symbol, tr.pts[2].x + 8, tr.pts[2].y - 6);
          }
          ctx.restore();
        });

        if (Math.sin(act3Elapsed * 0.016) > 0.25) {
          drawLightning(cx - 250, cy - 85, cx + 250, cy + 85, "#00e5ff", 28, 2.4);
          drawLightning(cx - 250, cy + 85, cx + 250, cy - 85, "#f2b544", 28, 2.1);
        }

        for (let rIdx = 0; rIdx < 4; rIdx++) {
          const rp = ((act3Elapsed * 0.00052) + rIdx * 0.25) % 1;
          ctx.save();
          ctx.strokeStyle = rIdx % 2 === 0 ? "#00e5ff" : "#f2b544";
          ctx.globalAlpha = (1 - rp) * 0.68;
          ctx.lineWidth = 2.6 * (1 - rp) + 1;
          ctx.beginPath(); ctx.arc(cx, cy, rp * Math.max(w, h) * 0.58, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      }
    }

    /* ======================================================================
       ГЛАВНЫЙ ЦИКЛ 60 FPS (С КАМЕРОЙ, HIT-STOP, IMPACT-ФРЕЙМАМИ И РАЗРЕЗОМ!)
       ====================================================================== */
    const startTime = performance.now();
    let lastNow = startTime;
    let simElapsed = 0;
    let ghostTick = 0;

    function tick(now) {
      const rawDt = Math.min(40, now - lastNow);
      lastNow = now;
      const wallElapsed = now - startTime;
      const w = W(), h = H();
      const cx = w / 2, cy = h / 2;
      const floorY = h * 0.59;
      const fighterH = Math.max(195, Math.min(395, Math.min(h * 0.56, w * 0.36)));

      if (wallElapsed >= TOTAL_DUR) {
        finish();
        return;
      }

      // Hit-stop freezes character combat motion momentarily while keeping camera shake alive!
      let dt = rawDt;
      if (hitStopMs > 0) {
        hitStopMs = Math.max(0, hitStopMs - rawDt);
        dt = rawDt * 0.08;
      }
      simElapsed += dt;
      if (impactFrameMs > 0) impactFrameMs = Math.max(0, impactFrameMs - rawDt);

      const remainSec = Math.max(0, (TOTAL_DUR - wallElapsed) / 1000).toFixed(1);
      timerEl.textContent = `${remainSec}s`;

      // Smooth virtual camera interpolation
      camZoom += (camTargetZoom - camZoom) * 0.12;
      camPanX += (camTargetX - camPanX) * 0.12;
      camPanY += (camTargetY - camPanY) * 0.12;

      ctx.save();

      // Apply camera zoom + pan + shake (skip zoom during diagonal screen-split overlay)
      const isSlicePhase = wallElapsed >= SLICE_START && wallElapsed < SLICE_END;
      if (!isSlicePhase) {
        ctx.translate(cx + camPanX, cy + camPanY);
        ctx.scale(camZoom, camZoom);
        ctx.translate(-cx, -cy);
      }

      if (shakePower > 0.3) {
        ctx.translate((Math.random() - 0.5) * shakePower, (Math.random() - 0.5) * shakePower);
        shakePower *= 0.85;
      }

      /* --------------------------------------------------------------------
         АКТ 1 (0.0 – 4.0 с): ГЕРОЙ РУБИТ ГУМАНИТАРНЫЕ УЧЕБНИКИ НА КРЫШЕ!
         -------------------------------------------------------------------- */
      if (wallElapsed < ACT1_END) {
        const heroImg = isCircuits ? ART.kirchhoff : ART.architect;
        const heroName = isCircuits ? "ГУСТАВ КИРХГОФ" : "СОЗДАТЕЛЬ 4G / 5G";
        const heroTitle = isCircuits ? "ОТЕЦ ТЕОРИИ ЦЕПЕЙ" : "АРХИТЕКТОР 4G/5G СЕТЕЙ";
        const heroCol = isCircuits ? "#00e5ff" : "#ff4438";

        badgeEl.textContent = `АКТ I // ${isCircuits ? "КИРХГОФ" : "СОЗДАТЕЛЬ 4G/5G"} РУБИТ ГУМАНИТАРИЕВ!`;
        letterboxH += (26 - letterboxH) * 0.12;

        drawArenaBackground(
          w, h, wallElapsed,
          0.26,
          isCircuits ? "rgba(0, 60, 80, 0.12)" : "rgba(80, 12, 16, 0.12)"
        );

        let heroX = w * 0.13 + (wallElapsed / ACT1_END) * (w * 0.72);
        let heroY = floorY;
        let heroTilt = 0.08 + Math.sin(wallElapsed * 0.025) * 0.05;
        let heroScaleX = 1.02;
        let heroScaleY = 0.98;
        let slashingNow = false;

        // Track camera slightly toward hero
        camTargetZoom = 1.07;
        camTargetX = (cx - heroX) * 0.08;
        camTargetY = 0;

        books.forEach((b, idx) => {
          const bx = w * b.xFrac;
          const by = h * b.yFrac;

          if (!b.sliced && wallElapsed >= b.hitAt) {
            b.sliced = true;
            addShake(18);
            addFlash(heroCol, 0.28);
            hitStopMs = 38;
            sfx.bookSlice(idx);
            spawnSparks(bx, by, heroCol, 28, 14);
            spawnSparks(bx, by, "#f2b544", 12, 10);
            spawnPages(bx, by, 12);
            spawnSlash(bx - 105, by + 72, bx + 115, by - 78, heroCol, 11);
            spawnCrescent(bx - 20, by + 10, 96, -1.35, 0.85, heroCol, 1);
            const shouts = ["ВЖУХ!!", "ΣI = 0!", "НА ПОПОЛАМ!", "БАМЦ!!", "5G СРЕЗ!", "ДОМОЙ!"];
            spawnPopup(bx, by - 48, shouts[idx % shouts.length], "#f2b544", 1.2);
          }

          if (b.sliced) {
            b.sliceProgress += dt * 0.0014;
            b.topDx -= 3.5; b.topDy -= 2.5; b.topRot -= 0.065;
            b.botDx += 3.6; b.botDy += 2.7; b.botRot += 0.075;
          }

          // Hero dashes right beside the textbook during each slash!
          if (Math.abs(wallElapsed - b.hitAt) < 185) {
            heroX = bx - fighterH * 0.34;
            heroY = by + fighterH * 0.10;
            const swingP = (wallElapsed - (b.hitAt - 185)) / 370;
            heroTilt = -0.18 + swingP * 0.38;
            heroScaleX = 1.10;
            heroScaleY = 0.93;
            slashingNow = true;
            camTargetZoom = 1.15;
          }

          drawBook(b, w, h, wallElapsed);
        });

        // Motion afterimage ghosts during high-speed dash
        ghostTick += dt;
        if (ghostTick > (slashingNow ? 36 : 85)) {
          ghostTick = 0;
          pushGhost(heroImg, heroX, heroY, fighterH, 1, heroTilt, heroCol);
        }
        drawGhosts();

        drawAnimeFighter({
          img: heroImg, x: heroX, y: heroY, hSize: fighterH,
          facing: 1, nativeFacing: 1,
          color: heroCol, name: heroName, title: heroTitle,
          tilt: heroTilt, scaleX: heroScaleX, scaleY: heroScaleY,
          time: wallElapsed, hitFlash: slashingNow
        });
      }

      /* --------------------------------------------------------------------
         АКТ 2-A (4.0 – 5.2 с): ДИАГОНАЛЬНЫЙ АНИМЕ CUT-IN ПРОТИВОСТОЯНИЯ!!
         -------------------------------------------------------------------- */
      else if (wallElapsed < CUTIN_END) {
        const cutP = (wallElapsed - ACT1_END) / (CUTIN_END - ACT1_END);
        badgeEl.textContent = isCircuits
          ? "АКТ II // ВХОД БОССА: КИРХГОФ VS СОЗДАТЕЛЬ 4G/5G!"
          : "АКТ II // ВХОД БОССА: СОЗДАТЕЛЬ 4G/5G VS ФИЛОСОФИЯ (500 СТР.)!";
        camTargetZoom = 1.0;
        camTargetX = 0;
        camTargetY = 0;
        letterboxH += (52 - letterboxH) * 0.22;

        if (!cutInSoundFired) {
          cutInSoundFired = true;
          sfx.cutInImpact();
          addShake(22);
          addFlash("#ffffff", 0.45);
        }

        drawArenaBackground(w, h, wallElapsed, 0.45);
        drawAnimeCutIn(w, h, cutP, wallElapsed);
      }

      /* --------------------------------------------------------------------
         АКТ 2-B (5.2 – 9.0 с): ЖЁСТКАЯ ЗАРУБА МЕЧАМИ + HIT-STOP + IMPACT!
         -------------------------------------------------------------------- */
      else if (wallElapsed < SLICE_START) {
        const duelP = (wallElapsed - CUTIN_END) / (SLICE_START - CUTIN_END);
        badgeEl.textContent = isCircuits
          ? "АКТ II // ЖЁСТКАЯ ЗАРУБА: КИРХГОФ vs СОЗДАТЕЛЬ 4G/5G"
          : "АКТ II // ЖЁСТКАЯ ЗАРУБА: СОЗДАТЕЛЬ 4G/5G vs БОСС «ФИЛОСОФИЯ»";
        letterboxH += (34 - letterboxH) * 0.14;

        const leftCol = isCircuits ? "#00e5ff" : "#ff4438";
        const rightCol = isCircuits ? "#ff4438" : "#d980ff";

        drawArenaBackground(w, h, wallElapsed, 0.22);

        // Split duel arena atmospheric clash lighting
        const clashGrad = ctx.createLinearGradient(0, 0, w, 0);
        clashGrad.addColorStop(0, leftCol + "26");
        clashGrad.addColorStop(0.5, "rgba(255,255,255,0.03)");
        clashGrad.addColorStop(1, rightCol + "28");
        ctx.fillStyle = clashGrad;
        ctx.fillRect(0, 0, w, h);

        // Trigger choreographed sword clashes!
        let heavyHitNow = false;
        clashMoments.forEach((cm, i) => {
          if (!clashFired[i] && wallElapsed >= cm.t) {
            clashFired[i] = true;
            const px = w * cm.xR;
            const py = h * cm.yR;
            heavyHitNow = true;
            impactOrigin = { x: px, y: py };

            addShake(cm.heavy ? 28 : 17);
            addFlash(cm.heavy ? "#ffffff" : cm.col, cm.heavy ? 0.55 : 0.28);
            hitStopMs = cm.heavy ? 72 : 42;
            if (cm.heavy) impactFrameMs = 52;
            sfx.swordClash(cm.heavy);

            spawnSparks(px, py, leftCol, cm.heavy ? 36 : 22, cm.heavy ? 17 : 13);
            spawnSparks(px, py, rightCol, cm.heavy ? 36 : 22, cm.heavy ? 17 : 13);
            if (!isCircuits) spawnPages(px + 42, py, cm.heavy ? 16 : 7);

            spawnSlash(px - 135, py - 95, px + 135, py + 95, leftCol, cm.heavy ? 13 : 9);
            spawnSlash(px + 135, py - 95, px - 135, py + 95, rightCol, cm.heavy ? 13 : 9);
            spawnCrescent(px, py, cm.heavy ? 145 : 105, -1.9, 1.1, leftCol, 1);
            spawnCrescent(px, py, cm.heavy ? 145 : 105, Math.PI - 1.1, Math.PI + 1.9, rightCol, -1);
            spawnPopup(px, py - 68, cm.text, cm.col, cm.heavy ? 1.45 : 1.18);
          }
        });

        // Dynamic anime clash choreography (lunges, aerial leaps, close lockups!)
        const osc = Math.sin(simElapsed * 0.0095);
        const jumpArc = Math.abs(Math.sin(duelP * Math.PI * 4.5)) * (h * 0.13);
        const approach = Math.min(1, duelP * 5.0);
        const closeLock = duelP > 0.80 ? (duelP - 0.80) / 0.20 : 0;
        const baseSep = Math.max(105, fighterH * 0.42);
        const sep = baseSep + Math.abs(osc) * (w * 0.10) * (1 - closeLock * 0.85);

        const leftX = cx - sep * approach - (1 - approach) * (w * 0.36);
        const rightX = cx + sep * approach + (1 - approach) * (w * 0.36);
        const leftY = floorY - (osc > 0 ? jumpArc : jumpArc * 0.28);
        const rightY = floorY - (osc < 0 ? jumpArc : jumpArc * 0.28);

        const leftTilt = 0.10 + osc * 0.12;
        const rightTilt = -0.10 - osc * 0.12;

        // Dramatic zoom-in on heavy clashes and final lockup!
        camTargetZoom = 1.08 + (1 - Math.abs(osc)) * 0.14 + closeLock * 0.14;
        camTargetX = (osc * 22);
        camTargetY = -jumpArc * 0.15;

        const leftImg = isCircuits ? ART.kirchhoff : ART.architect;
        const rightImg = isCircuits ? ART.architect : ART.boss;
        const rightNative = isCircuits ? 1 : -1;

        // Ghost trails during leaps & lunges
        ghostTick += dt;
        if (ghostTick > 55) {
          ghostTick = 0;
          pushGhost(leftImg, leftX, leftY, fighterH, 1, leftTilt, leftCol);
          pushGhost(rightImg, rightX, rightY, isCircuits ? fighterH : fighterH * 1.08, -1 * rightNative, rightTilt, rightCol);
        }
        drawGhosts();

        // Blazing energy lock lightning between their blades!
        if (approach > 0.75) {
          drawLightning(leftX + fighterH * 0.26, leftY - fighterH * 0.08, rightX - fighterH * 0.26, rightY - fighterH * 0.08, leftCol, 28, 3.0);
          drawLightning(rightX - fighterH * 0.26, rightY - fighterH * 0.08, leftX + fighterH * 0.26, leftY - fighterH * 0.08, rightCol, 28, 2.8);
        }

        // Draw Left Hero
        drawAnimeFighter({
          img: leftImg, x: leftX, y: leftY, hSize: fighterH,
          facing: 1, nativeFacing: 1,
          color: leftCol,
          name: isCircuits ? "ГУСТАВ КИРХГОФ" : "СОЗДАТЕЛЬ 4G / 5G",
          title: isCircuits ? "ТЕОРИЯ ЦЕПЕЙ" : "OFDM · MIMO · 5GC",
          tilt: leftTilt,
          scaleX: 1 + (1 - Math.abs(osc)) * 0.08,
          scaleY: 1 - (1 - Math.abs(osc)) * 0.05,
          time: wallElapsed,
          hitFlash: heavyHitNow || impactFrameMs > 0
        });

        // Draw Right Rival / Giant Boss
        drawAnimeFighter({
          img: rightImg, x: rightX, y: rightY,
          hSize: isCircuits ? fighterH : fighterH * 1.12,
          facing: -1, nativeFacing: rightNative,
          color: rightCol,
          name: isCircuits ? "СОЗДАТЕЛЬ 4G / 5G" : "БОСС: ФИЛОСОФИЯ (500 СТР.)",
          title: isCircuits ? "OFDM · MIMO · 5GC" : "ГУМАНИТАРНЫЙ ГОЛЕМ",
          tilt: rightTilt,
          scaleX: 1 + (1 - Math.abs(osc)) * 0.08,
          scaleY: 1 - (1 - Math.abs(osc)) * 0.05,
          time: wallElapsed,
          hitFlash: heavyHitNow || impactFrameMs > 0
        });

        // Authentic anime IMPACT FRAME (radial high-contrast speedlines!)
        if (impactFrameMs > 0) {
          ctx.save();
          ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
          ctx.fillRect(0, 0, w, h);
          ctx.translate(impactOrigin.x, impactOrigin.y);
          for (let k = 0; k < 32; k++) {
            const ang = (k / 32) * Math.PI * 2 + (wallElapsed * 0.01);
            ctx.strokeStyle = k % 2 === 0 ? "#ffffff" : "#000000";
            ctx.lineWidth = k % 3 === 0 ? 5 : 2.5;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * 75, Math.sin(ang) * 75);
            ctx.lineTo(Math.cos(ang) * Math.max(w, h), Math.sin(ang) * Math.max(w, h));
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      /* --------------------------------------------------------------------
         АКТ 2-C (9.0 – 9.75 с): ФИНИШЕР — ДИАГОНАЛЬНЫЙ РАЗРЕЗ ЭКРАНА!!
         -------------------------------------------------------------------- */
      else if (wallElapsed < SLICE_END) {
        if (!sliceCaptured) {
          // Snapshot the final epic clash frame right before splitting reality!
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = canvas.height;
          sliceCtx.drawImage(canvas, 0, 0);
          sliceCaptured = true;
          sfx.screenSliceFinisher();
          addShake(34);
          spawnSparks(cx, cy, isCircuits ? "#00e5ff" : "#ff4438", 60, 20);
          spawnSparks(cx, cy, "#f2b544", 40, 16);
          if (!isCircuits) spawnPages(cx, cy, 28);
          spawnPopup(
            cx, cy - 42,
            isCircuits ? "УЛЬТА: МЕГА-ВЗРЫВ!!" : "5G BEAM FINISHER!!",
            "#f2b544", 1.7
          );
        }

        const sp = (wallElapsed - SLICE_START) / (SLICE_END - SLICE_START);
        badgeEl.textContent = isCircuits
          ? "FINISHER // РАЗРЕЗ РЕАЛЬНОСТИ → ЦЕПИ OVERDRIVE!"
          : "FINISHER // 5G BEAM CUT → СЕТИ OVERDRIVE!";
        letterboxH += (58 - letterboxH) * 0.25;

        // 1) Draw Act III already roaring underneath the crack!
        renderAct3(w, h, Math.max(0, wallElapsed - SLICE_START), false);

        // 2) Diagonal cut line geometry: (0, y1) -> (w, y2)
        const y1 = h * 0.78;
        const y2 = h * 0.22;
        const angle = Math.atan2(y2 - y1, w);
        const nx = -Math.sin(angle); // perpendicular normal
        const ny = Math.cos(angle);
        const tx = Math.cos(angle);  // slide tangent
        const ty = Math.sin(angle);

        // First 24% (180ms): DRAMATIC FREEZE with blinding katana laser cut!
        // Remaining 76%: Both halves literally slide & rip apart!
        const splitP = sp < 0.24 ? 0 : Math.pow((sp - 0.24) / 0.76, 2.1);
        const sepDist = splitP * Math.max(w, h) * 0.48;
        const slideDist = splitP * 95;
        const halfAlpha = Math.max(0, 1 - splitP * 1.15);

        if (halfAlpha > 0.01) {
          // TOP-LEFT HALF
          ctx.save();
          ctx.globalAlpha = halfAlpha;
          ctx.translate(-nx * sepDist - tx * slideDist, -ny * sepDist - ty * slideDist);
          ctx.beginPath();
          ctx.moveTo(-20, -20);
          ctx.lineTo(w + 20, -20);
          ctx.lineTo(w + 20, y2);
          ctx.lineTo(-20, y1);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(sliceCanvas, 0, 0, w, h);
          ctx.restore();

          // BOTTOM-RIGHT HALF
          ctx.save();
          ctx.globalAlpha = halfAlpha;
          ctx.translate(nx * sepDist + tx * slideDist, ny * sepDist + ty * slideDist);
          ctx.beginPath();
          ctx.moveTo(-20, y1);
          ctx.lineTo(w + 20, y2);
          ctx.lineTo(w + 20, h + 20);
          ctx.lineTo(-20, h + 20);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(sliceCanvas, 0, 0, w, h);
          ctx.restore();
        }

        // Blinding diagonal anime slash line streaking across the screen!
        const lineP = Math.min(1, sp / 0.16);
        const glowA = Math.max(0, 1 - splitP * 1.3);
        if (glowA > 0.02) {
          ctx.save();
          ctx.globalAlpha = glowA;
          ctx.strokeStyle = isCircuits ? "#00e5ff" : "#ff4438";
          ctx.shadowColor = isCircuits ? "#00e5ff" : "#ff4438";
          ctx.shadowBlur = 32;
          ctx.lineWidth = 18 * (1 - splitP * 0.7);
          ctx.beginPath();
          ctx.moveTo(0, y1);
          ctx.lineTo(w * lineP, y1 + (y2 - y1) * lineP);
          ctx.stroke();

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 6 * (1 - splitP * 0.7);
          ctx.shadowBlur = 0;
          ctx.stroke();
          ctx.restore();
        }
      }

      /* --------------------------------------------------------------------
         АКТ 3 (9.75 – 18.0 с): ГИПЕР-АНИМАЦИЯ КУРСА OVERDRIVE!
         -------------------------------------------------------------------- */
      else {
        const act3Elapsed = wallElapsed - ACT3_START;
        if (!hudEl.classList.contains("is-visible")) hudEl.classList.add("is-visible");
        badgeEl.textContent = isCircuits
          ? "АКТ III // ЦЕПИ ПЕРЕСЕКАЮТСЯ · РЕЗОНАНС OVERDRIVE"
          : "АКТ III // 4G × 5G СЕТИ ПЕРЕПЛЕТАЮТСЯ · BEAM OVERDRIVE";

        camTargetZoom = 1.02 + Math.sin(act3Elapsed * 0.0012) * 0.03;
        camTargetX = 0;
        camTargetY = 0;
        letterboxH += (0 - letterboxH) * 0.10;

        renderAct3(w, h, act3Elapsed, true);
      }

      /* --------------------------------------------------------------------
         ОБЩИЕ ЧАСТИЦЫ ПОВЕРХ ВСЕХ АКТОВ (КРЕСЦЕНТЫ, ПОЛОСЫ, ИСКРЫ, ЛИСТЫ, КРИКИ)
         -------------------------------------------------------------------- */
      for (let i = crescentSlashes.length - 1; i >= 0; i--) {
        const cr = crescentSlashes[i];
        cr.life -= 0.075;
        if (cr.life <= 0) { crescentSlashes.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(cr.x, cr.y);
        ctx.globalAlpha = cr.life;
        ctx.strokeStyle = cr.color;
        ctx.shadowColor = cr.color;
        ctx.shadowBlur = 24;
        ctx.lineWidth = cr.life * 20;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, cr.radius * (1.15 - cr.life * 0.15), cr.startAngle, cr.endAngle);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = cr.life * 7;
        ctx.shadowBlur = 0;
        ctx.stroke();
        ctx.restore();
      }

      for (let i = slashArcs.length - 1; i >= 0; i--) {
        const sl = slashArcs[i];
        sl.life -= 0.065;
        if (sl.life <= 0) { slashArcs.splice(i, 1); continue; }
        ctx.save();
        ctx.strokeStyle = "#ffffff";
        ctx.shadowColor = sl.color;
        ctx.shadowBlur = 24;
        ctx.globalAlpha = sl.life;
        ctx.lineWidth = sl.life * (sl.width || 9);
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
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.fillRect(-5, -2, 10, 1.5);
        ctx.fillRect(-5, 1, 8, 1.5);
        ctx.restore();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.19; sp.vx *= 0.96; sp.life -= sp.decay;
        if (sp.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.save();
        ctx.fillStyle = sp.color;
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = 8;
        ctx.globalAlpha = sp.life;
        ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
        ctx.restore();
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const pp = popups[i];
        pp.y += pp.vy; pp.life -= 0.022;
        if (pp.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, pp.life * 1.7);
        ctx.font = `900 ${Math.round(26 * pp.scale)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 6;
        ctx.strokeStyle = "#05060a";
        ctx.strokeText(pp.text, pp.x, pp.y);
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
        flashAlpha *= 0.80;
      }

      ctx.restore(); // end camera + shake transform

      // Theatrical anime letterbox bars (drawn in clean screen space, unshaken!)
      if (letterboxH > 1) {
        ctx.fillStyle = "#040508";
        ctx.fillRect(0, 0, w, letterboxH);
        ctx.fillRect(0, h - letterboxH, w, letterboxH);
      }

      if (!finished) rafId = requestAnimationFrame(tick);
    }

    ctx.fillStyle = "#06080d";
    ctx.fillRect(0, 0, W(), H());
    rafId = requestAnimationFrame(tick);
  }

  return { play, stopCurrent };
})();
