// Native Canvas 2D visualizations & restrained academic micro-interactions.
(function () {
  "use strict";
  const M = Math, D = document, R = D.documentElement, $ = (id) => D.getElementById(id);
  const red = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lr = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const MONO = '9px ui-monospace,"SFMono-Regular",Menlo,monospace';
  const redraws = [];
  let syncDiagram = () => {};

  // Exact cubic-bezier(0.22, 1, 0.36, 1) matching CSS --ease.
  function ease(x) {
    if (x <= 0 || x >= 1) return cl(x, 0, 1);
    let t = x;
    for (let i = 0; i < 4; i++) {
      const m = 1 - t;
      const dx = 3 * m * m * 0.22 + 6 * m * t * 0.14 + 3 * t * t * 0.64;
      if (M.abs(dx) < 1e-5) break;
      t = cl(t - (3 * m * m * t * 0.22 + 3 * m * t * t * 0.36 + t * t * t - x) / dx, 0, 1);
    }
    const m = 1 - t;
    return 3 * m * m * t + 3 * m * t * t + t * t * t;
  }

  const pal = () => R.dataset.theme === "dark"
    ? { i: [232, 230, 225], m: [138, 144, 156], l: [53, 59, 70], a: [125, 164, 204] }
    : { i: [23, 25, 30], m: [110, 115, 124], l: [216, 213, 205], a: [36, 75, 110] };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
  const mix = (a, b, t, al) => `rgba(${M.round(lr(a[0], b[0], t))},${M.round(lr(a[1], b[1], t))},${M.round(lr(a[2], b[2], t))},${al.toFixed(3)})`;

  // Theme toggle
  const tBtn = $("theme-toggle");
  if (tBtn) {
    const sync = () => tBtn.setAttribute("aria-label", R.dataset.theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    sync();
    tBtn.onclick = () => {
      const dk = R.dataset.theme !== "dark";
      dk ? (R.dataset.theme = "dark") : delete R.dataset.theme;
      try { localStorage.setItem("theme", dk ? "dark" : "light"); } catch (_) {}
      sync();
      redraws.forEach((f) => f());
    };
  }

  // Subtle card reveal
  const cards = D.querySelectorAll("main .card");
  if (!red && "IntersectionObserver" in window) {
    const show = (c) => {
      c.classList.add("shown");
      c.addEventListener("animationend", (e) => { if (e.target === c) c.classList.remove("will-reveal", "shown"); }, { once: true });
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.06 });
    cards.forEach((c, i) => {
      c.classList.add("will-reveal");
      c.style.setProperty("--d", M.min(i, 3) * 65 + "ms");
      const r = c.getBoundingClientRect();
      r.top < innerHeight && r.bottom > 0 ? show(c) : io.observe(c);
    });
  }

  // Full-Page Background: Architectural Dot Matrix with Subtle Elastic Potential Gathering
  (function () {
    const cv = D.createElement("canvas");
    cv.id = "bg-field";
    cv.setAttribute("aria-hidden", "true");
    D.body.prepend(cv);
    const ctx = cv.getContext("2d"), TAU = M.PI * 2, STEP = 26;
    let W = innerWidth, H = innerHeight, t = 0, prev = performance.now();
    let tx = -999, ty = -999, px = -999, py = -999, targetOn = 0, act = 0;

    function draw() {
      const p = pal(), sig = 115, inv2s2 = 1 / (2 * sig * sig), reach = 260;
      ctx.clearRect(0, 0, W, H);

      // Whisper-faint concentric level-set rings around active pointer in margins
      if (act > 0.02) {
        ctx.save();
        [44, 88, 138].forEach((rad, i) => {
          ctx.beginPath();
          if (i === 2) ctx.setLineDash([3, 5]);
          ctx.arc(px, py, rad * (1.06 - 0.08 * act), 0, TAU);
          ctx.strokeStyle = rgba(p.a, act * (0.14 - i * 0.035));
          ctx.lineWidth = 0.8;
          ctx.stroke();
        });
        ctx.restore();
      }

      const ox = ((W * 0.5) % STEP + STEP) % STEP;
      const cols = M.ceil(W / STEP) + 1, rows = M.ceil(H / STEP) + 1;
      const baseAlpha = R.dataset.theme === "dark" ? 0.13 : 0.14;

      // Batch unaffected lattice dots in a single fast path; render gathered dots individually
      ctx.beginPath();
      const gathered = [];
      for (let r = 0; r <= rows; r++) {
        const y0 = r * STEP + 12;
        for (let c = -1; c <= cols; c++) {
          const x0 = ox + c * STEP;
          const dx = px - x0, dy = py - y0;
          if (act > 0.01 && M.abs(dx) < reach && M.abs(dy) < reach) {
            const d2 = dx * dx + dy * dy;
            if (d2 < reach * reach) {
              const g = M.exp(-d2 * inv2s2);
              if (g > 0.025) {
                const pull = 0.32 * g * act;
                gathered.push(x0 + dx * pull, y0 + dy * pull, g * act);
                continue;
              }
            }
          }
          const bx = red ? x0 : x0 + M.sin(t * 0.45 + y0 * 0.012) * 0.7;
          const by = red ? y0 : y0 + M.cos(t * 0.38 + x0 * 0.012) * 0.7;
          ctx.moveTo(bx + 0.95, by);
          ctx.arc(bx, by, 0.95, 0, TAU);
        }
      }
      ctx.fillStyle = rgba(p.m, baseAlpha);
      ctx.fill();

      for (let i = 0; i < gathered.length; i += 3) {
        const gx = gathered[i], gy = gathered[i + 1], w = gathered[i + 2];
        ctx.beginPath();
        ctx.arc(gx, gy, 0.95 + w * 0.95, 0, TAU);
        ctx.fillStyle = mix(p.m, p.a, cl(w * 1.25, 0, 1), baseAlpha + w * 0.44);
        ctx.fill();
      }
    }

    function resize() {
      const dpr = M.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = M.round(W * dpr); cv.height = M.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    const onMove = (e) => {
      tx = e.clientX; ty = e.clientY;
      if (act < 0.01) { px = tx; py = ty; }
      targetOn = 1;
      if (red) { px = tx; py = ty; act = 1; draw(); }
    };
    const onLeave = () => {
      targetOn = 0;
      if (red) { act = 0; draw(); }
    };

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("mousemove", onMove, { passive: true });
    D.addEventListener("pointerleave", onLeave);
    D.addEventListener("mouseleave", onLeave);
    addEventListener("blur", onLeave);
    addEventListener("resize", resize);
    redraws.push(draw);
    resize();

    if (!red) (function loop(now) {
      const dt = M.min(0.05, (now - prev) / 1000); prev = now;
      if (!D.hidden) {
        t += dt;
        px += (tx - px) * 0.16;
        py += (ty - py) * 0.16;
        act += (targetOn - act) * 0.1;
        draw();
      }
      requestAnimationFrame(loop);
    })(prev);
  })();

  // Research Three-State Morphing Diagram
  (function () {
    const cv = $("research-diagram");
    if (!cv) return;
    const ctx = cv.getContext("2d"), tag = $("diagram-tag"), cap = $("diagram-caption");
    const anchors = D.querySelectorAll(".topic-anchor"), tabs = D.querySelectorAll(".diagram-tab");
    const META = {
      rl: ["01 · reward dynamics", "Entropy exploration escaping label noise toward a high-reward mode (RLVR & FCRM)."],
      align: ["02 · representation geometry", "Reasoning refactoring linearizes concepts for faithful −v_c intervention (COCA)."],
      reliability: ["03 · test-time behavior", "Uncertainty ±σ(x) & dynamic step η(x) calibrate under shift (FGRM & DLTTA)."]
    };

    const NC = 12, NS = 32, CS = NS * 2 + 4, NP = 32, PO = NC * CS, WO = PO + NP * 6, LEN = WO + 3;
    const cur = new Float32Array(LEN), from = new Float32Array(LEN), dst = new Float32Array(LEN);
    let mode = "rl", mStart = -9999, sStart = performance.now(), W = 280, H = 180, vis = true;
    let auxC = 0, auxUT = 0.72, auxST = 0.14;
    const vPred = (u) => 0.52 - 0.11 * M.sin(4.6 * u - 0.35) - 0.05 * M.cos(2.8 * u);
    const sigOut = (u, uT) => {
      const ts = ss(0.32, 0.9, uT);
      return 0.048 + (0.18 + 0.075 * ts) * ss(0.32, 0.94, u) + 0.03 * ts * M.exp(-M.pow((u - uT) / 0.22, 2));
    };

    function evalMode(m, t, lt, out) {
      out[WO] = m === "rl" ? 1 : 0; out[WO + 1] = m === "align" ? 1 : 0; out[WO + 2] = m === "reliability" ? 1 : 0;
      if (m === "rl") {
        const qs = [-0.98, -0.74, -0.5, -0.26, 0, 0.22, 0.44, 0.64, -0.12, 0.56, 0.8, 1];
        for (let i = 0; i < NC; i++) {
          const o = i * CS, good = i < 9, vE = good ? 0.24 + (i - 4) * 0.011 : 0.72 + (i - 9) * 0.095;
          for (let s = 0; s < NS; s++) {
            const f = s / (NS - 1), conv = 1 / (1 + M.exp(-(f - 0.49) * 9.2));
            const vX = 0.54 + qs[i] * 0.37 * M.sin(M.min(1, f * 1.42) * M.PI * 0.68);
            const wv = red ? 0 : M.sin(f * 6.4 - t * 1.45 + i * 1.2) * 0.016 * M.sin(M.PI * f);
            out[o + s * 2] = 0.04 + 0.81 * f; out[o + s * 2 + 1] = lr(vX, vE, conv) + wv;
          }
          out[o + 64] = good ? (i === 4 ? 0.78 : 0.44) : 0.24; out[o + 65] = good ? 0.88 : 0; out[o + 66] = i === 4 ? 1.35 : 0.9; out[o + 67] = good ? 0 : 1;
        }
        for (let k = 0; k < NP; k++) {
          const p = PO + k * 6;
          if (k < NC) {
            const f = red ? (0.25 + (k % 3) * 0.26) : ((t * 0.17 + k * 0.19) % 1), pos = f * (NS - 1);
            const i0 = M.floor(pos), i1 = M.min(NS - 1, i0 + 1), fr = pos - i0, co = k * CS;
            out[p] = lr(out[co + i0 * 2], out[co + i1 * 2], fr); out[p + 1] = lr(out[co + i0 * 2 + 1], out[co + i1 * 2 + 1], fr);
            out[p + 2] = 2; out[p + 3] = (k < 9 ? 0.88 : 0.35) * M.sin(M.PI * f); out[p + 4] = k < 9 ? 0.95 : 0; out[p + 5] = 0;
          } else {
            const j = k - NC;
            out[p] = 0.865 + M.sin(j * 3.1) * 0.024; out[p + 1] = 0.24 + M.cos(j * 2.7) * 0.048 + (red ? 0 : M.sin(t + j) * 0.005);
            out[p + 2] = 1.75; out[p + 3] = 0.62; out[p + 4] = 0.95; out[p + 5] = 0;
          }
        }
      } else if (m === "align") {
        let c = 1;
        if (!red) { const q = lt % 5.8; c = q < 0.45 ? 0 : q < 1.75 ? ease((q - 0.45) / 1.3) : q < 4.35 ? 1 : q < 5.25 ? 1 - ease((q - 4.35) / 0.9) : 0; }
        auxC = c;
        for (let i = 0; i < NC; i++) {
          const o = i * CS;
          if (i < 2) {
            for (let s = 0; s < NS; s++) {
              const f = s / (NS - 1), ang = (i ? 1.12 : 0.12) * M.PI + f * 1.05 * M.PI;
              out[o + s * 2] = lr((i ? 0.58 : 0.42) + 0.27 * M.cos(ang), lr(0.16, 0.84, i ? f : 1 - f), c);
              out[o + s * 2 + 1] = lr((i ? 0.42 : 0.58) - 0.3 * M.sin(ang), lr(0.76, 0.24, i ? f : 1 - f), c);
            }
            out[o + 64] = 0.34 + 0.12 * c; out[o + 65] = i ? 0.15 : 0.85; out[o + 66] = 1.05; out[o + 67] = 0;
          } else if (i === 2) {
            const hp = cl((c - 0.3) / 0.7, 0, 1);
            for (let s = 0; s < NS; s++) { const f = (s / (NS - 1) - 0.5) * 2 * hp; out[o + s * 2] = 0.5 + 0.095 * f; out[o + s * 2 + 1] = 0.5 + 0.39 * f; }
            out[o + 64] = hp * 0.92; out[o + 65] = 0.95; out[o + 66] = 1.45; out[o + 67] = 1;
          } else {
            for (let s = 0; s < NS; s++) { const f = s / (NS - 1); out[o + s * 2] = lr(0.22, 0.78, f); out[o + s * 2 + 1] = lr(0.71, 0.29, f); }
            out[o + 64] = 0; out[o + 65] = 0; out[o + 66] = 0.8; out[o + 67] = 0;
          }
        }
        for (let k = 0; k < NP; k++) {
          const p = PO + k * 6, cls = k < 16 ? 0 : 1, idx = k % 16, fr = (idx + 0.5) / 16;
          const ang = (cls ? 1.12 : 0.12) * M.PI + fr * 1.05 * M.PI;
          const eu = (cls ? 0.58 : 0.42) + 0.27 * M.cos(ang) + M.sin(k * 12.7) * 0.024;
          const ev = (cls ? 0.42 : 0.58) - 0.3 * M.sin(ang) + M.cos(k * 9.3) * 0.022;
          const ga = idx * 2.39996 + cls * 1.1, rr = M.sqrt(fr);
          const rad = rr * rr * 0.75 + rr * 0.25, al = M.cos(ga) * rad * 0.095, or = M.sin(ga) * rad * 0.028;
          out[p] = lr(eu, (cls ? 0.32 : 0.68) + al * 0.8 + or * 0.24, c);
          out[p + 1] = lr(ev, (cls ? 0.64 : 0.36) - al * 0.6 + or * 0.95, c);
          out[p + 2] = 2.5; out[p + 3] = 0.88; out[p + 4] = cls ? 0.1 : 1; out[p + 5] = cls;
        }
      } else {
        const uT = red ? 0.72 : 0.52 + 0.35 * M.sin(lt * 0.82 - 0.55);
        auxUT = uT; auxST = sigOut(uT, uT);
        for (let i = 0; i < NC; i++) {
          const o = i * CS;
          for (let s = 0; s < NS; s++) {
            const u = 0.04 + 0.92 * (s / (NS - 1)), vp = vPred(u), so = sigOut(u, uT);
            const si = so * (0.56 - 0.16 * M.exp(-M.pow((u - uT) / 0.15, 2)));
            const v = i === 0 ? vp - so : i === 1 ? vp + so : i === 3 ? vp - si : i === 4 ? vp + si : vp;
            out[o + s * 2] = u; out[o + s * 2 + 1] = cl(v, 0.04, 0.96);
          }
          out[o + 64] = i < 2 ? 0.66 : i === 2 ? 0.9 : i < 5 ? 0.36 : 0;
          out[o + 65] = i === 2 ? 0.25 : 0.88; out[o + 66] = i === 2 ? 1.55 : i < 2 ? 1.05 : 0.85; out[o + 67] = i === 3 || i === 4 ? 1 : 0;
        }
        for (let k = 0; k < NP; k++) {
          const p = PO + k * 6;
          if (k === NP - 1) { out[p] = uT; out[p + 1] = vPred(uT); out[p + 2] = 3.3; out[p + 3] = 1; out[p + 4] = 1; out[p + 5] = 0; }
          else if (k < 17) {
            const u = 0.06 + (k / 16) * 0.34;
            out[p] = u; out[p + 1] = vPred(u) + M.sin(k * 5.7) * 0.032; out[p + 2] = 1.95; out[p + 3] = 0.62; out[p + 4] = 0.1; out[p + 5] = 0;
          } else {
            const j = k - 17, u = 0.45 + (j / 13) * 0.47, so = sigOut(u, uT);
            out[p] = u; out[p + 1] = vPred(u) + M.sin(j * 4.3) * so * 0.72; out[p + 2] = 2.05;
            out[p + 3] = 0.45 + 0.45 * M.exp(-M.pow((u - uT) / 0.15, 2)); out[p + 4] = 0.72; out[p + 5] = 1;
          }
        }
      }
    }

    function blend(now) {
      const m = red ? 1 : ease(cl((now - mStart) / 680, 0, 1));
      evalMode(mode, now / 1000, (now - sStart) / 1000, dst);
      for (let i = 0; i < LEN; i++) cur[i] = lr(from[i], dst[i], m);
    }

    function draw(now) {
      blend(now || performance.now());
      const p = pal(), x0 = 16, y0 = 20, pw = W - 32, ph = H - 40, X = (u) => x0 + u * pw, Y = (v) => y0 + v * ph;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = rgba(p.l, 0.85); ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(x0, y0 + ph); ctx.lineTo(x0 + pw, y0 + ph); ctx.stroke();
      ctx.font = MONO;

      const w0 = cur[WO], w1 = cur[WO + 1], w2 = cur[WO + 2];
      if (w0 > 0.02) {
        ctx.save(); ctx.setLineDash([2.5, 3.5]); ctx.strokeStyle = rgba(p.l, 0.9 * w0);
        ctx.beginPath(); ctx.moveTo(X(0.47), y0 + 2); ctx.lineTo(X(0.47), y0 + ph); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(X(0.86), Y(0.02));
        for (let i = 0; i <= 26; i++) { const v = 0.02 + (i / 26) * 0.92; ctx.lineTo(X(0.86 + M.exp(-M.pow((v - 0.24) / 0.095, 2)) * 0.115), Y(v)); }
        ctx.lineTo(X(0.86), Y(0.94)); ctx.closePath();
        ctx.fillStyle = rgba(p.a, 0.13 * w0); ctx.fill(); ctx.strokeStyle = rgba(p.a, 0.5 * w0); ctx.lineWidth = 0.9; ctx.stroke();
        ctx.fillStyle = rgba(p.m, 0.85 * w0); ctx.fillText("explore · H↑", x0 + 2, 13);
        ctx.fillStyle = rgba(p.m, 0.65 * w0); ctx.fillText("× noise", X(0.68), Y(0.94));
        ctx.fillStyle = rgba(p.a, 0.92 * w0); ctx.fillText("exploit · H↓", X(0.51), 13); ctx.fillText("r*", X(0.92), Y(0.11));
        ctx.restore();
      }
      if (w1 > 0.02) {
        ctx.save();
        if (auxC > 0.05) {
          ctx.beginPath(); ctx.moveTo(X(0.18), Y(0.745)); ctx.lineTo(X(0.82), Y(0.255));
          ctx.strokeStyle = rgba(p.a, 0.08 * auxC * w1); ctx.lineWidth = 20; ctx.lineCap = "round"; ctx.stroke();
        }
        ctx.fillStyle = auxC < 0.5 ? rgba(p.m, 0.88 * w1) : rgba(p.a, 0.92 * w1);
        ctx.fillText(auxC < 0.5 ? "entangled" : "concentrated · linear", x0 + 2, 13);
        if (auxC > 0.55) {
          const al = cl((auxC - 0.55) / 0.45, 0, 1) * w1;
          ctx.fillStyle = rgba(p.a, 0.88 * al); ctx.fillText("h(z)=0", X(0.62), Y(0.88));
          // Linear concept intervention steering vector -v_c across hyperplane
          const ax1 = X(0.60), ay1 = Y(0.24), ax2 = X(0.41), ay2 = Y(0.38);
          ctx.strokeStyle = rgba(p.a, 0.78 * al); ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(ax1, ay1); ctx.lineTo(ax2, ay2);
          ctx.moveTo(ax2 + 6, ay2 - 1); ctx.lineTo(ax2, ay2); ctx.lineTo(ax2 + 3.5, ay2 - 5.5); ctx.stroke();
          ctx.fillText("−v_c", X(0.46), Y(0.22));
        }
        ctx.restore();
      }
      if (w2 > 0.02) {
        ctx.save(); ctx.beginPath(); ctx.moveTo(X(cur[0]), Y(cur[1]));
        for (let s = 1; s < NS; s++) ctx.lineTo(X(cur[s * 2]), Y(cur[s * 2 + 1]));
        for (let s = NS - 1; s >= 0; s--) ctx.lineTo(X(cur[CS + s * 2]), Y(cur[CS + s * 2 + 1]));
        ctx.closePath(); ctx.fillStyle = rgba(p.a, 0.11 * w2); ctx.fill();
        const vp = vPred(auxUT), tx = X(auxUT), y1 = Y(cl(vp - auxST, 0.04, 0.96)), y2 = Y(cl(vp + auxST, 0.04, 0.96));
        ctx.strokeStyle = rgba(p.a, 0.72 * w2); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(tx, y1); ctx.lineTo(tx, y2); ctx.moveTo(tx - 3, y1); ctx.lineTo(tx + 3, y1); ctx.moveTo(tx - 3, y2); ctx.lineTo(tx + 3, y2); ctx.stroke();
        // Live DLTTA dynamic learning rate bar eta(x) scaled by shift
        const sh = ss(0.3, 0.9, auxUT);
        ctx.fillStyle = rgba(p.m, 0.85 * w2); ctx.fillText("η(x)", x0 + 2, 13);
        ctx.fillStyle = rgba(p.l, 0.9 * w2); ctx.fillRect(x0 + 27, 7.5, 28, 3.5);
        ctx.fillStyle = rgba(p.a, 0.88 * w2); ctx.fillRect(x0 + 27, 7.5, 5 + 23 * sh, 3.5);
        ctx.fillStyle = rgba(p.m, 0.85 * w2); ctx.fillText("ID", x0 + 2, H - 7);
        ctx.fillStyle = rgba(p.a, 0.9 * w2); ctx.fillText("shift →", x0 + pw - 38, H - 7);
        ctx.fillText("±σ(x)", cl(tx - 14, x0 + 62, x0 + pw - 28), 13);
        ctx.restore();
      }

      for (let i = 0; i < NC; i++) {
        const o = i * CS, al = cur[o + 64]; if (al < 0.015) continue;
        ctx.save(); ctx.beginPath(); ctx.moveTo(X(cur[o]), Y(cur[o + 1]));
        for (let s = 1; s < NS; s++) ctx.lineTo(X(cur[o + s * 2]), Y(cur[o + s * 2 + 1]));
        if (cur[o + 67] > 0.5) ctx.setLineDash([3, 3]);
        ctx.strokeStyle = mix(p.i, p.a, cur[o + 65], al); ctx.lineWidth = cur[o + 66]; ctx.stroke(); ctx.restore();
      }
      for (let k = 0; k < NP; k++) {
        const o = PO + k * 6, al = cur[o + 3]; if (al < 0.02) continue;
        ctx.beginPath(); ctx.arc(X(cur[o]), Y(cur[o + 1]), cur[o + 2], 0, M.PI * 2);
        if (cur[o + 5] > 0.5) { ctx.strokeStyle = mix(p.i, p.a, cur[o + 4], al); ctx.lineWidth = 1.2; ctx.stroke(); }
        else { ctx.fillStyle = mix(p.i, p.a, cur[o + 4], al); ctx.fill(); }
      }
    }

    function setMode(next) {
      if (!META[next] || next === mode) return;
      const now = performance.now();
      blend(now); from.set(cur); mode = next; mStart = sStart = now;
      anchors.forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.mode === next)));
      tabs.forEach((e) => e.setAttribute("aria-selected", String(e.dataset.mode === next)));
      if (tag) tag.textContent = META[next][0]; if (cap) cap.textContent = META[next][1];
      if (red) draw(now);
    }
    syncDiagram = setMode;
    [anchors, tabs].forEach((list) => list.forEach((el) => {
      const m = el.dataset.mode;
      el.onclick = () => setMode(m);
      el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") setMode(m); });
      el.addEventListener("focus", () => setMode(m));
    }));

    function resize() {
      const r = cv.parentElement.getBoundingClientRect(), dpr = M.min(devicePixelRatio || 1, 2);
      W = M.max(220, M.round(r.width)); H = M.max(150, M.round(r.height));
      cv.width = M.round(W * dpr); cv.height = M.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(performance.now());
    }

    evalMode("rl", 0, 0, from); cur.set(from);
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(cv);
    "ResizeObserver" in window ? new ResizeObserver(resize).observe(cv.parentElement) : addEventListener("resize", resize);
    redraws.push(() => draw(performance.now())); resize();
    if (!red) (function loop(now) { if (vis && !D.hidden) draw(now); requestAnimationFrame(loop); })(performance.now());
  })();

  // Layer 3: Publication Insights, Pillar Filter & Research Geometry Sync
  const pubWrap = $("selected-pubs");
  const filterBtns = D.querySelectorAll(".filter-btn");
  if (pubWrap && filterBtns.length) {
    let activeFilter = "all";
    const applyFilter = (f) => {
      activeFilter = f === activeFilter && f !== "all" ? "all" : f;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === activeFilter)));
      if (activeFilter === "all") delete pubWrap.dataset.filter;
      else pubWrap.dataset.filter = activeFilter;
      pubWrap.querySelectorAll(".pub").forEach((p) => {
        const hit = activeFilter !== "all" && p.dataset.pillar === activeFilter;
        p.classList.toggle("is-matched", hit);
        p.classList.toggle("is-dimmed", activeFilter !== "all" && !hit);
      });
      if (activeFilter !== "all") syncDiagram(activeFilter);
    };
    filterBtns.forEach((b) => { b.onclick = () => applyFilter(b.dataset.filter); });
  }

  D.querySelectorAll(".pub").forEach((pub) => {
    const btn = pub.querySelector(".insight-btn"), pillar = pub.dataset.pillar;
    if (pillar) pub.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") syncDiagram(pillar); });
    if (!btn) return;
    let pin = false, tm = 0;
    const set = (o) => { pub.classList.toggle("is-open", o); btn.setAttribute("aria-expanded", String(o)); };
    btn.onclick = () => { clearTimeout(tm); pin = !pin; set(pin); };
    btn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !pin) { clearTimeout(tm); tm = setTimeout(() => set(true), 55); } });
    pub.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !pin) { clearTimeout(tm); set(false); } });
  });
})();
