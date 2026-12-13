/* ==========================================================================
   CoachCHAT · Epic Canvas Transition Animations (transitions.js)
   Полноэкранные 60-FPS Canvas-анимации при выборе предмета:
   1. '5g'       — переплетённые радиоволны 4G/5G, лучи базовых станций,
                   ударные кольца сигнала и вспышка созвездия QAM.
   2. 'circuits' — пересекающиеся трассы печатных схем, разряды тока,
                   вспышки узлов, символы R/L/C и электрические дуги.
   ========================================================================== */

window.PortalTransitions = (() => {
  let activeOverlay = null;
  let rafId = null;

  function stopCurrent() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (activeOverlay) { activeOverlay.remove(); activeOverlay = null; }
  }

  function play(kind, onDone) {
    stopCurrent();

    // Respect reduced motion
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (onDone) onDone();
      return;
    }

    const overlay = document.createElement("div");
    overlay.className = `fx-transition fx-${kind}`;
    overlay.innerHTML = `
      <canvas class="fx-canvas"></canvas>
      <div class="fx-hud">
        <span class="fx-kicker">${kind === "5g" ? "4G LTE × 5G NR // BEAM SYNC" : "ТЕОРИЯ ЭЛЕКТРИЧЕСКИХ ЦЕПЕЙ // OVERDRIVE"}</span>
        <strong class="fx-headline">${kind === "5g" ? "МОБИЛЬНЫЕ СЕТИ 2G–5G" : "ТЕОРИЯ ЦЕПЕЙ · 7 ДНЕЙ"}</strong>
        <span class="fx-sub">${kind === "5g" ? "RAN ↔ CORE · OFDM · MIMO · 5GC" : "КИРХГОФ · МКА · РЕЗОНАНС · 50 БИЛЕТОВ"}</span>
      </div>
      <button type="button" class="fx-skip" aria-label="Пропустить анимацию">Пропустить ↵</button>
    `;
    document.body.appendChild(overlay);
    activeOverlay = overlay;

    const canvas = overlay.querySelector(".fx-canvas");
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;
    const DURATION = 1380; // snappy, impactful 1.38s
    const startTime = performance.now();
    let finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      if (onDone) onDone();
      overlay.classList.add("is-fading");
      setTimeout(stopCurrent, 280);
    }

    overlay.querySelector(".fx-skip").addEventListener("click", finish);
    overlay.addEventListener("click", (e) => {
      if (e.target === canvas) finish();
    });

    /* ----------------------------------------------------------------------
       ANIMATION A: 4G / 5G INTERTWINING SIGNAL WAVES & SHOCKWAVE
       ---------------------------------------------------------------------- */
    if (kind === "5g") {
      const waves = [
        { color: "#ff4438", amp: 68, freq: 0.011, speed: 0.016, phase: 0, width: 3.2, yOff: -42 },
        { color: "#f2b544", amp: 52, freq: 0.016, speed: -0.021, phase: 1.4, width: 2.6, yOff: 38 },
        { color: "#38d39f", amp: 85, freq: 0.0085, speed: 0.025, phase: 2.8, width: 2.4, yOff: 0 },
        { color: "#58a6ff", amp: 44, freq: 0.022, speed: -0.029, phase: 4.1, width: 2.0, yOff: -14 },
        { color: "#ff6a5f", amp: 32, freq: 0.028, speed: 0.034, phase: 5.0, width: 1.6, yOff: 22 }
      ];

      // Flying data packets & constellation sparks
      const packets = Array.from({ length: 48 }, (_, i) => ({
        x: Math.random() * W(),
        y: Math.random() * H(),
        vx: (Math.random() > 0.5 ? 1 : -1) * (6 + Math.random() * 14),
        vy: (Math.random() - 0.5) * 4,
        size: 2 + Math.random() * 3.5,
        color: ["#ff4438", "#f2b544", "#38d39f", "#58a6ff", "#ffffff"][i % 5]
      }));

      const towers = [
        { rx: 0.14, ry: 0.62, label: "4G eNB", color: "#58a6ff" },
        { rx: 0.86, ry: 0.38, label: "5G gNB", color: "#ff4438" },
        { rx: 0.5, ry: 0.5, label: "5GC CORE", color: "#38d39f" }
      ];

      function frame5G(now) {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / DURATION);
        const w = W(), h = H();
        const cx = w / 2, cy = h / 2;

        // Deep trail fade
        ctx.fillStyle = "rgba(8, 8, 11, 0.32)";
        ctx.fillRect(0, 0, w, h);

        // Subtle radar grid
        ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
        ctx.lineWidth = 1;
        const step = 48;
        ctx.beginPath();
        for (let x = 0; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
        for (let y = 0; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
        ctx.stroke();

        // Intertwining 4G/5G carrier waves colliding in center
        const converge = Math.sin(p * Math.PI); // peaks at p=0.5 ("БАМЦ!")
        waves.forEach((wv, idx) => {
          ctx.save();
          ctx.strokeStyle = wv.color;
          ctx.lineWidth = wv.width + converge * 1.4;
          ctx.shadowColor = wv.color;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          const sweepX = w * Math.min(1, p * 1.45);
          for (let x = 0; x <= sweepX; x += 6) {
            const distCenter = Math.abs(x - cx) / (w * 0.5);
            const env = Math.sin((x / w) * Math.PI);
            const braid = Math.sin(x * wv.freq + elapsed * wv.speed + wv.phase) * wv.amp * (0.4 + env * 1.1);
            const y = cy + wv.yOff * (1 - converge * 0.85) + braid * (1 - distCenter * 0.25);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.restore();
        });

        // Expanding shockwave rings from towers & center collision!
        const shockTimes = [0.12, 0.36, 0.58, 0.78];
        shockTimes.forEach((st, idx) => {
          if (p < st) return;
          const lp = (p - st) / (1 - st);
          const tObj = towers[idx % towers.length];
          const tx = idx === 2 ? cx : tObj.rx * w;
          const ty = idx === 2 ? cy : tObj.ry * h;
          const radius = lp * Math.max(w, h) * 0.72;
          ctx.save();
          ctx.strokeStyle = idx % 2 === 0 ? "#ff4438" : "#38d39f";
          ctx.globalAlpha = Math.max(0, 1 - lp) * 0.85;
          ctx.lineWidth = 3 * (1 - lp) + 1;
          ctx.beginPath();
          ctx.arc(tx, ty, radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });

        // High-speed beams connecting 4G eNB <-> 5GC <-> 5G gNB
        if (p > 0.22) {
          const bp = Math.min(1, (p - 0.22) / 0.35);
          ctx.save();
          ctx.strokeStyle = "#f2b544";
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 8]);
          ctx.lineDashOffset = -elapsed * 0.35;
          ctx.beginPath();
          ctx.moveTo(towers[0].rx * w, towers[0].ry * h);
          ctx.lineTo(cx, cy);
          ctx.lineTo(towers[1].rx * w, towers[1].ry * h);
          ctx.globalAlpha = bp * 0.9;
          ctx.stroke();
          ctx.restore();
        }

        // Tower nodes
        towers.forEach(t => {
          const tx = t.rx * w, ty = t.ry * h;
          ctx.save();
          ctx.fillStyle = t.color;
          ctx.shadowColor = t.color;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(tx, ty, 6 + converge * 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "700 11px monospace";
          ctx.fillStyle = "#f4f1ea";
          ctx.fillText(t.label, tx - 24, ty - 14);
          ctx.restore();
        });

        // Flying signal packets
        packets.forEach(pk => {
          pk.x += pk.vx * (1 + p * 1.5);
          pk.y += pk.vy;
          if (pk.x < 0) pk.x = w;
          if (pk.x > w) pk.x = 0;
          ctx.fillStyle = pk.color;
          ctx.fillRect(pk.x, pk.y, pk.size * 3.5, pk.size * 0.9);
        });

        // Impact flash at peak ("БАМЦ!")
        if (p > 0.44 && p < 0.62) {
          const flash = 1 - Math.abs(p - 0.52) / 0.1;
          ctx.fillStyle = `rgba(255, 68, 56, ${Math.max(0, flash) * 0.22})`;
          ctx.fillRect(0, 0, w, h);
        }

        if (p < 1 && !finished) {
          rafId = requestAnimationFrame(frame5G);
        } else {
          finish();
        }
      }

      ctx.fillStyle = "#08080b";
      ctx.fillRect(0, 0, W(), H());
      rafId = requestAnimationFrame(frame5G);
      return;
    }

    /* ----------------------------------------------------------------------
       ANIMATION B: CIRCUIT THEORY — INTERSECTING TRACES, NODES & ELECTRIC ARCS
       ---------------------------------------------------------------------- */
    const w0 = W(), h0 = H();
    const palette = ["#00e5ff", "#f2b544", "#ff4438", "#38d39f", "#7cdbff"];

    // Generate 24 high-speed orthogonal/45-degree PCB circuit traces shooting across the screen
    const traces = Array.from({ length: 24 }, (_, i) => {
      const fromLeft = i % 4 === 0;
      const fromRight = i % 4 === 1;
      const fromTop = i % 4 === 2;
      let x = fromLeft ? 0 : fromRight ? w0 : Math.random() * w0;
      let y = fromTop ? 0 : (!fromLeft && !fromRight) ? h0 : Math.random() * h0;

      const pts = [{ x, y }];
      const segs = 5 + (i % 4);
      let dirX = fromLeft ? 1 : fromRight ? -1 : (Math.random() > 0.5 ? 1 : -1);
      let dirY = fromTop ? 1 : (!fromLeft && !fromRight) ? -1 : (Math.random() > 0.5 ? 1 : -1);

      for (let s = 0; s < segs; s++) {
        const len = 90 + Math.random() * (Math.max(w0, h0) * 0.24);
        if (s % 2 === 0) {
          // Move primarily toward center / across screen
          if (fromLeft || fromRight) x += dirX * len;
          else y += dirY * len;
        } else {
          // 45-degree jog or orthogonal snap
          const diag = Math.random() > 0.45;
          if (diag) {
            const d = len * 0.55;
            x += dirX * d;
            y += dirY * d;
          } else if (fromLeft || fromRight) {
            y += dirY * len * 0.6;
            dirY *= -1;
          } else {
            x += dirX * len * 0.6;
            dirX *= -1;
          }
        }
        pts.push({ x, y });
      }
      return {
        pts,
        color: palette[i % palette.length],
        delay: (i % 6) * 0.055,
        width: i % 3 === 0 ? 3 : 2,
        symbol: ["R", "L", "C", "jωL", "1/jωC", "Z", "I", "U"][i % 8]
      };
    });

    // Sparks at intersections
    const sparks = [];
    function spawnSparks(x, y, color, count = 10) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 8.5;
        sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, color });
      }
    }

    // Lightning arc drawer between two points
    function drawArc(x1, y1, x2, y2, color, jitter = 18) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      const steps = 10;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const mx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter;
        const my = y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter;
        ctx.lineTo(mx, my);
      }
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    let boom1 = false, boom2 = false;

    function frameCircuits(now) {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / DURATION);
      const w = W(), h = H();
      const cx = w / 2, cy = h / 2;

      ctx.fillStyle = "rgba(7, 9, 13, 0.28)";
      ctx.fillRect(0, 0, w, h);

      // Blueprint grid
      ctx.strokeStyle = "rgba(0, 229, 255, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = 0; y < h; y += 40) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();

      // Animate circuit traces racing & intersecting
      traces.forEach((tr) => {
        const tp = Math.max(0, Math.min(1, (p - tr.delay) / 0.62));
        if (tp <= 0) return;

        const totalSegs = tr.pts.length - 1;
        const fSeg = tp * totalSegs;
        const curSeg = Math.min(totalSegs - 1, Math.floor(fSeg));
        const segFrac = fSeg - curSeg;

        ctx.save();
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = tr.width;
        ctx.shadowColor = tr.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(tr.pts[0].x, tr.pts[0].y);
        let headX = tr.pts[0].x, headY = tr.pts[0].y;
        for (let s = 0; s <= curSeg; s++) {
          const pA = tr.pts[s];
          const pB = tr.pts[s + 1];
          if (s < curSeg) {
            ctx.lineTo(pB.x, pB.y);
            // Draw solder node pad at bends
            ctx.fillStyle = tr.color;
            ctx.fillRect(pB.x - 3, pB.y - 3, 6, 6);
          } else {
            headX = pA.x + (pB.x - pA.x) * segFrac;
            headY = pA.y + (pB.y - pA.y) * segFrac;
            ctx.lineTo(headX, headY);
          }
        }
        ctx.stroke();

        // Glowing current pulse tip
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(headX, headY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Schematic symbol tag at midpoint
        if (tp > 0.45 && tr.pts.length > 2) {
          const mp = tr.pts[2];
          ctx.font = "700 11px monospace";
          ctx.fillStyle = tr.color;
          ctx.fillText(tr.symbol, mp.x + 7, mp.y - 6);
        }
        ctx.restore();
      });

      // Explosive node collisions ("БАМЦ, БАМЦ!") with lightning arcs
      if (p > 0.28 && !boom1) {
        boom1 = true;
        spawnSparks(cx - 140, cy - 50, "#00e5ff", 18);
        spawnSparks(cx + 140, cy + 50, "#f2b544", 18);
      }
      if (p > 0.54 && !boom2) {
        boom2 = true;
        spawnSparks(cx, cy, "#ff4438", 28);
      }

      if (p > 0.26 && p < 0.85) {
        drawArc(cx - 210, cy - 60, cx, cy, "#00e5ff", 22);
        drawArc(cx + 210, cy + 60, cx, cy, "#f2b544", 22);
        if (p > 0.48) {
          drawArc(cx - 180, cy + 110, cx + 180, cy - 110, "#ff4438", 28);
        }
      }

      // Draw expanding resonance ring in center
      if (p > 0.46) {
        const rp = (p - 0.46) / 0.54;
        ctx.save();
        ctx.strokeStyle = "#00e5ff";
        ctx.lineWidth = 3 * (1 - rp) + 1;
        ctx.globalAlpha = Math.max(0, 1 - rp);
        ctx.beginPath();
        ctx.arc(cx, cy, rp * Math.max(w, h) * 0.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        sp.life -= 0.035;
        if (sp.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.save();
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = sp.life;
        ctx.fillRect(sp.x, sp.y, 4, 4);
        ctx.restore();
      }

      if (p < 1 && !finished) {
        rafId = requestAnimationFrame(frameCircuits);
      } else {
        finish();
      }
    }

    ctx.fillStyle = "#07090d";
    ctx.fillRect(0, 0, w0, h0);
    rafId = requestAnimationFrame(frameCircuits);
  }

  return { play, stopCurrent };
})();
