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
  let syncDiagram = () => {}, highlightPubs = () => {};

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

  // Hero High-Level Thesis: Tangled Pretrained Prior -> Untangled, Aligned & Calibrated Manifold
  (function () {
    const host = $("profile-thesis"), cv = $("thesis-flow");
    if (!host || !cv) return;
    const ctx = cv.getContext("2d"), S = 44, TAU = M.PI * 2;
    let W = 340, H = 204, vis = true, t = 0, prev = performance.now();
    let tx = 250, ty = 98, px = 250, py = 98, targetH = 0, hov = 0;

    function draw() {
      if (W < 80 || H < 60) return;
      const p = pal(), y0 = 14, ph = H - 34;
      const X = (u) => u * W, Y = (v) => y0 + v * ph;
      const pu = cl(px / W, 0.04, 0.96), pv = cl((py - y0) / ph, 0.08, 0.92);
      ctx.clearRect(0, 0, W, H);

      const spine = (u) => 0.47 + 0.022 * M.sin(u * 3.4 - t * 0.55);
      const envHalf = (u) => {
        const sh = ss(0.32, 0.72, u);
        const probeBoost = hov * sh * 0.095 * M.exp(-M.pow((u - pu) / 0.14, 2)) * ss(0.36, 0.58, pu);
        return (0.145 + 0.014 * M.sin(u * 4.5 - t * 0.4) + probeBoost) * sh;
      };

      // Subtle vertical inflection hairline at u = 0.47 (faded at ends)
      const gInf = ctx.createLinearGradient(0, y0, 0, y0 + ph);
      gInf.addColorStop(0, rgba(p.l, 0));
      gInf.addColorStop(0.25, rgba(p.l, 0.75));
      gInf.addColorStop(0.75, rgba(p.l, 0.75));
      gInf.addColorStop(1, rgba(p.l, 0));
      ctx.save();
      ctx.setLineDash([2, 3.5]);
      ctx.strokeStyle = gInf; ctx.lineWidth = 0.85;
      ctx.beginPath(); ctx.moveTo(X(0.47), y0 + 2); ctx.lineTo(X(0.47), y0 + ph - 2); ctx.stroke();
      ctx.restore();

      // Calibrated confidence envelope on the aligned right half (faded seamlessly at both edges)
      const gEnv = ctx.createLinearGradient(X(0.36), 0, X(1), 0);
      gEnv.addColorStop(0, rgba(p.a, 0));
      gEnv.addColorStop(0.28, rgba(p.a, 0.075));
      gEnv.addColorStop(0.82, rgba(p.a, 0.08));
      gEnv.addColorStop(1, rgba(p.a, 0));
      const gBound = ctx.createLinearGradient(X(0.36), 0, X(1), 0);
      gBound.addColorStop(0, rgba(p.a, 0));
      gBound.addColorStop(0.3, rgba(p.a, 0.36 + 0.14 * hov));
      gBound.addColorStop(0.84, rgba(p.a, 0.38 + 0.14 * hov));
      gBound.addColorStop(1, rgba(p.a, 0));

      ctx.beginPath();
      for (let s = 0; s <= S; s++) {
        const u = 0.36 + 0.64 * (s / S), vc = spine(u), hw = envHalf(u);
        s === 0 ? ctx.moveTo(X(u), Y(vc - hw)) : ctx.lineTo(X(u), Y(vc - hw));
      }
      for (let s = S; s >= 0; s--) {
        const u = 0.36 + 0.64 * (s / S), vc = spine(u), hw = envHalf(u);
        ctx.lineTo(X(u), Y(vc + hw));
      }
      ctx.closePath();
      ctx.fillStyle = gEnv; ctx.fill();

      // Envelope upper & lower calibrated boundary hairlines
      [-1, 1].forEach((sgn) => {
        ctx.beginPath();
        for (let s = 0; s <= S; s++) {
          const u = 0.36 + 0.64 * (s / S), vc = spine(u), hw = envHalf(u);
          s === 0 ? ctx.moveTo(X(u), Y(vc + sgn * hw)) : ctx.lineTo(X(u), Y(vc + sgn * hw));
        }
        ctx.strokeStyle = gBound; ctx.lineWidth = 0.85; ctx.stroke();
      });

      // Evaluate any trajectory i (0..7 aligned core strands, 8..9 noisy pruned strands)
      const evalV = (i, u) => {
        const sh = ss(0.24, 0.72, u);
        const vRaw = 0.5 + 0.33 * M.sin(u * (5.6 + i * 0.42) - t * 0.4 + i * 1.37)
          * (0.64 + 0.36 * M.cos(i * 2.15 + u * 2.3));
        const vAlign = i < 8
          ? spine(u) + (i - 3.5) * 0.031
          : (i === 8 ? 0.12 - 0.04 * u : 0.88 + 0.04 * u);
        let v = lr(vRaw, vAlign, sh);

        // Smooth C-infinity perturbation: raw side disperses fluidly, aligned side parts gently inside calibrated envelope
        if (hov > 0.005) {
          const du = u - pu, dv = v - pv;
          const g = M.exp(-(du * du) / (2 * 0.13 * 0.13) - (dv * dv) / (2 * 0.24 * 0.24));
          const smoothDir = M.tanh(dv / 0.065);
          const rawScatter = (1 - sh) * 0.145 * smoothDir * g * hov;
          const shapedFlex = sh * (i < 8 ? 0.042 : 0.09) * smoothDir * g * hov;
          v += rawScatter + shapedFlex;
        }
        return cl(v, 0.05, 0.95);
      };

      // Horizontal gradient fading smoothly into paper on both sides (zero hard edges)
      const mkGrad = (aLeft, aRight, isOutlier) => {
        const g = ctx.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, rgba(p.m, 0));
        g.addColorStop(0.12, rgba(p.m, aLeft));
        g.addColorStop(0.42, rgba(p.m, aLeft * 0.95));
        if (isOutlier) {
          g.addColorStop(0.68, rgba(p.m, 0));
          g.addColorStop(1, rgba(p.m, 0));
        } else {
          g.addColorStop(0.64, rgba(p.a, aRight));
          g.addColorStop(0.88, rgba(p.a, aRight));
          g.addColorStop(1, rgba(p.a, 0));
        }
        return g;
      };

      const gOut = mkGrad(0.24, 0, true);
      const gCore = mkGrad(0.28, 0.56, false);
      const gLead = mkGrad(0.36, 0.86, false);

      // Draw 2 errant noisy strands (pruned/damped out in shaping zone)
      ctx.save();
      ctx.setLineDash([2.5, 3.5]);
      for (let i = 8; i < 10; i++) {
        ctx.beginPath();
        for (let s = 0; s <= S; s++) {
          const u = s / S, v = evalV(i, u);
          s === 0 ? ctx.moveTo(X(u), Y(v)) : ctx.lineTo(X(u), Y(v));
        }
        ctx.strokeStyle = gOut; ctx.lineWidth = 0.8; ctx.stroke();
      }
      ctx.restore();

      // Draw 8 core strands smoothly unbraiding & aligning
      for (let i = 0; i < 8; i++) {
        const lead = i === 3 || i === 4;
        ctx.beginPath();
        for (let s = 0; s <= S; s++) {
          const u = s / S, v = evalV(i, u);
          s === 0 ? ctx.moveTo(X(u), Y(v)) : ctx.lineTo(X(u), Y(v));
        }
        ctx.strokeStyle = lead ? gLead : gCore;
        ctx.lineWidth = lead ? 1.25 : 0.88;
        ctx.stroke();
      }

      // Gliding sample nodes morphing from hollow gray (raw) -> solid indigo (aligned)
      for (let i = 0; i < 8; i++) {
        const u = red ? (0.18 + (i % 4) * 0.21) : ((t * 0.1 + i * 0.183) % 1);
        const edgeFade = M.sin(M.PI * u);
        if (edgeFade < 0.05) continue;
        const v = evalV(i, u), sh = ss(0.32, 0.62, u);
        ctx.beginPath();
        ctx.arc(X(u), Y(v), 1.85, 0, TAU);
        if (sh < 0.5) {
          ctx.strokeStyle = rgba(p.m, 0.58 * edgeFade);
          ctx.lineWidth = 1.1;
          ctx.stroke();
        } else {
          ctx.fillStyle = mix(p.m, p.a, sh, (0.45 + 0.45 * sh) * edgeFade);
          ctx.fill();
        }
      }

      // Subtle perturbation probe marker when hovering
      if (hov > 0.03) {
        ctx.save();
        ctx.setLineDash([2, 3]);
        ctx.strokeStyle = rgba(p.a, hov * 0.34); ctx.lineWidth = 0.85;
        ctx.beginPath(); ctx.arc(px, py, 13, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = rgba(p.a, hov * 0.72);
        ctx.beginPath(); ctx.arc(px, py, 1.9, 0, TAU); ctx.fill();
        ctx.restore();
      }

      // Minimal phase marginalia (zero equations, zero box)
      ctx.font = MONO;
      ctx.fillStyle = rgba(p.m, 0.72);
      ctx.fillText("pretrained", 4, H - 5);
      ctx.fillStyle = rgba(p.a, 0.86);
      ctx.fillText("aligned · calibrated", W - 110, H - 5);
    }

    function resize() {
      const r = host.getBoundingClientRect(), dpr = M.min(devicePixelRatio || 1, 2);
      W = M.round(r.width); H = M.round(r.height);
      if (W < 80 || H < 60) return;
      cv.width = M.round(W * dpr); cv.height = M.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    const onMove = (e) => {
      const r = host.getBoundingClientRect();
      tx = cl(e.clientX - r.left, 8, W - 8); ty = cl(e.clientY - r.top, 8, H - 16);
      if (hov < 0.01) { px = tx; py = ty; }
      targetH = 1;
      if (red) { px = tx; py = ty; hov = 1; draw(); }
    };
    const onLeave = () => { targetH = 0; if (red) { hov = 0; draw(); } };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("mousemove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("mouseleave", onLeave);
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(host);
    "ResizeObserver" in window ? new ResizeObserver(resize).observe(host) : addEventListener("resize", resize);
    redraws.push(draw);
    resize();

    if (!red) (function loop(now) {
      const dt = M.min(0.05, (now - prev) / 1000); prev = now;
      if (vis && !D.hidden && W >= 80) {
        t += dt;
        px += (tx - px) * 0.16;
        py += (ty - py) * 0.16;
        hov += (targetH - hov) * 0.1;
        draw();
      }
      requestAnimationFrame(loop);
    })(prev);
  })();

  // Research Four-State Morphing Diagram (FCRM · RLVR · COCA · Reliability)
  (function () {
    const cv = $("research-diagram");
    if (!cv) return;
    const ctx = cv.getContext("2d"), tag = $("diagram-tag"), cap = $("diagram-caption");
    const anchors = D.querySelectorAll(".topic-anchor"), tabs = D.querySelectorAll(".diagram-tab");
    const META = {
      fcrm: ["01 · off-policy matching", "Forward double-sampling (ε₁,ε₂) on clean x₀ for one-step GFlowNet matching (FCRM)."],
      rlvr: ["02 · entropy dynamics", "Two-stage token entropy (H↑→H↓) resists noisy labels and consolidates reasoning (RLVR)."],
      align: ["03 · concept geometry", "Reasoning refactoring linearizes concepts for faithful −v_c intervention (COCA)."],
      reliability: ["04 · test-time reliability", "Uncertainty ±σ(x) & dynamic step η(x) calibrate under shift (FGRM & DLTTA)."]
    };

    const NC = 12, NS = 32, CS = NS * 2 + 4, NP = 32, PO = NC * CS, WO = PO + NP * 6, LEN = WO + 4;
    const cur = new Float32Array(LEN), from = new Float32Array(LEN), dst = new Float32Array(LEN);
    let mode = "fcrm", mStart = -9999, sStart = performance.now(), W = 280, H = 180, vis = true;
    let auxM = 0, auxC = 0, auxUT = 0.72, auxST = 0.14;
    const uFcrmR = (v) => 0.65 + 0.27 * M.exp(-M.pow((v - 0.34) / 0.16, 2)) + 0.12 * M.exp(-M.pow((v - 0.72) / 0.13, 2));
    const uFcrm0 = (v) => 0.65 + 0.17 * M.exp(-M.pow((v - 0.58) / 0.25, 2));
    const vPred = (u) => 0.52 - 0.11 * M.sin(4.6 * u - 0.35) - 0.05 * M.cos(2.8 * u);
    const sigOut = (u, uT) => {
      const ts = ss(0.32, 0.9, uT);
      return 0.048 + (0.18 + 0.075 * ts) * ss(0.32, 0.94, u) + 0.03 * ts * M.exp(-M.pow((u - uT) / 0.22, 2));
    };

    function evalMode(m, t, lt, out) {
      out[WO] = m === "fcrm" ? 1 : 0;
      out[WO + 1] = m === "rlvr" ? 1 : 0;
      out[WO + 2] = m === "align" ? 1 : 0;
      out[WO + 3] = m === "reliability" ? 1 : 0;

      if (m === "fcrm") {
        // One-step forward-consistent GFlowNet matching on off-policy clean samples x0
        let mc = 0.82;
        if (!red) {
          const q = lt % 5.8;
          mc = q < 0.5 ? 0 : q < 2.0 ? ease((q - 0.5) / 1.5) : q < 4.4 ? 1 : q < 5.3 ? 1 - ease((q - 4.4) / 0.9) : 0;
        }
        auxM = mc;
        const vStar = red ? 0.38 : 0.48 + 0.22 * M.sin(lt * 0.95);
        const probeF = red ? 0.52 : ((lt * 0.62) % 1);
        const resV = [0.26, 0.42, 0.58, 0.74];

        for (let i = 0; i < NC; i++) {
          const o = i * CS;
          if (i < 2) {
            // Twin independent forward noise probes (eps1 upper, eps2 lower) from clean x0 -> flow match
            const dir = i === 0 ? -1 : 1;
            for (let s = 0; s < NS; s++) {
              const f = s / (NS - 1);
              out[o + s * 2] = lr(0.2, 0.65, f);
              out[o + s * 2 + 1] = cl(vStar + dir * 0.145 * M.sin(M.PI * f), 0.08, 0.92);
            }
            out[o + 64] = 0.85; out[o + 65] = 0.95; out[o + 66] = 1.15; out[o + 67] = 0;
          } else if (i < 6) {
            // Subtle background forward probes from other off-policy clean samples
            const bv = resV[i - 2], dir = i % 2 ? 1 : -1;
            for (let s = 0; s < NS; s++) {
              const f = s / (NS - 1);
              out[o + s * 2] = lr(0.2, 0.65, f);
              out[o + s * 2 + 1] = cl(bv + dir * 0.07 * M.sin(M.PI * f), 0.08, 0.92);
            }
            out[o + 64] = 0.17; out[o + 65] = 0.3; out[o + 66] = 0.75; out[o + 67] = 0;
          } else if (i === 6 || i === 7) {
            // Curve 6: dashed target reward flow R(x0); Curve 7: solid forward loss-induced flow F_theta(x0)
            for (let s = 0; s < NS; s++) {
              const v = 0.08 + 0.84 * (s / (NS - 1));
              const uR = uFcrmR(v), uF = lr(uFcrm0(v), uR, mc);
              out[o + s * 2] = i === 6 ? uR : uF;
              out[o + s * 2 + 1] = v;
            }
            out[o + 64] = i === 6 ? 0.68 : 0.92; out[o + 65] = i === 6 ? 0.2 : 1;
            out[o + 66] = i === 6 ? 1.05 : 1.55; out[o + 67] = i === 6 ? 1 : 0;
          } else {
            // Curves 8..11: pointwise matching residual bars Delta(x0) shrinking to 0 as F_theta -> R
            const rv = resV[i - 8], uR = uFcrmR(rv), uF = lr(uFcrm0(rv), uR, mc);
            for (let s = 0; s < NS; s++) {
              const f = s / (NS - 1);
              out[o + s * 2] = lr(uF, uR, f);
              out[o + s * 2 + 1] = rv;
            }
            out[o + 64] = (1 - mc) * 0.75; out[o + 65] = 0.9; out[o + 66] = 1.1; out[o + 67] = 0;
          }
        }

        for (let k = 0; k < NP; k++) {
          const p = PO + k * 6;
          if (k < 14) {
            // Off-policy clean sample pool x0 (organic online / replay / offline scatter)
            const v = 0.13 + (k / 13) * 0.74;
            const u = 0.055 + 0.12 * (0.5 + 0.48 * M.sin(k * 2.75 + 0.6));
            out[p] = u; out[p + 1] = v; out[p + 2] = 1.85;
            out[p + 3] = 0.62; out[p + 4] = k % 3 === 0 ? 0.9 : 0.15; out[p + 5] = k % 3 === 1 ? 1 : 0;
          } else if (k === 14) {
            // Active clean sample x0 being evaluated
            out[p] = 0.2; out[p + 1] = vStar; out[p + 2] = 2.9; out[p + 3] = 1; out[p + 4] = 1; out[p + 5] = 0;
          } else if (k === 15 || k === 16) {
            // Paired double-sampling probes eps1, eps2 gliding along curves 0 and 1
            const ci = k - 15, pos = probeF * (NS - 1), i0 = M.floor(pos), i1 = M.min(NS - 1, i0 + 1), fr = pos - i0, co = ci * CS;
            out[p] = lr(out[co + i0 * 2], out[co + i1 * 2], fr);
            out[p + 1] = lr(out[co + i0 * 2 + 1], out[co + i1 * 2 + 1], fr);
            out[p + 2] = 2.25; out[p + 3] = 0.95 * M.sin(M.PI * probeF); out[p + 4] = 1; out[p + 5] = 0;
          } else if (k < 21) {
            // 4 target markers on R(x0)
            const rv = resV[k - 17];
            out[p] = uFcrmR(rv); out[p + 1] = rv; out[p + 2] = 1.9; out[p + 3] = 0.62; out[p + 4] = 0.35; out[p + 5] = 1;
          } else if (k < 25) {
            // 4 matching points on F_theta(x0) converging onto target markers
            const rv = resV[k - 21], uR = uFcrmR(rv);
            out[p] = lr(uFcrm0(rv), uR, mc); out[p + 1] = rv; out[p + 2] = 2.15; out[p + 3] = 0.9; out[p + 4] = 1; out[p + 5] = 0;
          } else {
            // Clean samples settling into the matched density profile
            const j = k - 25, v = 0.2 + (j / 6) * 0.56, uR = uFcrmR(v), uF = lr(uFcrm0(v), uR, mc);
            out[p] = lr(0.67, uF - 0.015, 0.35 + ((j * 29) % 7) / 11);
            out[p + 1] = v; out[p + 2] = 1.5; out[p + 3] = 0.42; out[p + 4] = 0.85; out[p + 5] = 0;
          }
        }
      } else if (m === "rlvr") {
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

      const wF = cur[WO], w0 = cur[WO + 1], w1 = cur[WO + 2], w2 = cur[WO + 3];
      if (wF > 0.02) {
        ctx.save();
        // Clean sample boundary (u=0.20) & one-step matching boundary (u=0.65)
        ctx.strokeStyle = rgba(p.l, 0.9 * wF); ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(X(0.2), y0 + 4); ctx.lineTo(X(0.2), y0 + ph);
        ctx.moveTo(X(0.65), y0 + 4); ctx.lineTo(X(0.65), y0 + ph);
        ctx.stroke();

        // Translucent fill under learned forward loss-induced flow F_theta (curve 7)
        const c7 = 7 * CS;
        ctx.beginPath();
        ctx.moveTo(X(0.65), Y(cur[c7 + 1]));
        for (let s = 0; s < NS; s++) ctx.lineTo(X(cur[c7 + s * 2]), Y(cur[c7 + s * 2 + 1]));
        ctx.lineTo(X(0.65), Y(cur[c7 + (NS - 1) * 2 + 1]));
        ctx.closePath();
        ctx.fillStyle = rgba(p.a, 0.11 * wF); ctx.fill();

        ctx.fillStyle = rgba(p.m, 0.85 * wF);
        ctx.fillText("clean x₀", x0 + 2, 13);
        ctx.fillText("off-policy", x0 + 2, H - 7);
        ctx.fillStyle = rgba(p.a, 0.92 * wF);
        ctx.fillText("ε₁,ε₂ probe", X(0.3), 13);
        ctx.fillText(auxM > 0.78 ? "F_θ = R" : "F_θ ⇄ R", X(0.73), 13);
        ctx.fillStyle = rgba(p.m, 0.85 * wF);
        ctx.fillText("1-step match", x0 + pw - 64, H - 7);
        ctx.restore();
      }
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
      el.onclick = () => {
        setMode(m);
        highlightPubs(m, true);
      };
      el.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        setMode(m);
        highlightPubs(m, false);
      });
      el.addEventListener("pointerleave", (e) => {
        if (e.pointerType !== "mouse") return;
        highlightPubs(null, false);
      });
      el.addEventListener("focus", () => {
        setMode(m);
        highlightPubs(m, false);
      });
      el.addEventListener("blur", () => highlightPubs(null, false));
    }));

    function resize() {
      const r = cv.parentElement.getBoundingClientRect(), dpr = M.min(devicePixelRatio || 1, 2);
      W = M.max(220, M.round(r.width)); H = M.max(150, M.round(r.height));
      cv.width = M.round(W * dpr); cv.height = M.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(performance.now());
    }

    evalMode("fcrm", 0, 0, from); cur.set(from);
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(cv);
    "ResizeObserver" in window ? new ResizeObserver(resize).observe(cv.parentElement) : addEventListener("resize", resize);
    redraws.push(() => draw(performance.now())); resize();
    if (!red) (function loop(now) { if (vis && !D.hidden) draw(now); requestAnimationFrame(loop); })(performance.now());
  })();

  // Publication Summaries, Pillar Filter & Bidirectional Research Sync
  const pubWrap = $("selected-pubs");
  const filterBtns = D.querySelectorAll(".filter-btn");
  if (pubWrap && filterBtns.length) {
    // lockedKey can be "all", a pillar ("rl" | "align" | "reliability"), or a specific diagram mode ("fcrm" | "rlvr")
    let lockedKey = "all";
    const keyToPill = (k) => (k === "fcrm" || k === "rlvr" ? "rl" : k);
    const renderPubHighlight = (key) => {
      const pill = keyToPill(key);
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === pill)));
      if (key === "all") {
        delete pubWrap.dataset.filter;
        pubWrap.querySelectorAll(".pub").forEach((p) => { p.classList.remove("is-matched", "is-dimmed"); });
        return;
      }
      pubWrap.dataset.filter = key;
      const byDiagram = key === "fcrm" || key === "rlvr";
      pubWrap.querySelectorAll(".pub").forEach((p) => {
        const hit = byDiagram ? p.dataset.diagram === key : p.dataset.pillar === key;
        p.classList.toggle("is-matched", hit);
        p.classList.toggle("is-dimmed", !hit);
      });
    };

    highlightPubs = (key, lock) => {
      if (lock) {
        lockedKey = key === lockedKey ? "all" : key;
        renderPubHighlight(lockedKey);
      } else {
        renderPubHighlight(key || lockedKey);
      }
    };

    filterBtns.forEach((b) => {
      b.onclick = () => {
        const f = b.dataset.filter;
        lockedKey = f === lockedKey && f !== "all" ? "all" : f;
        renderPubHighlight(lockedKey);
        if (lockedKey !== "all") syncDiagram(lockedKey === "rl" ? "fcrm" : lockedKey);
      };
    });
  }

  D.querySelectorAll(".pub").forEach((pub) => {
    const btn = pub.querySelector(".insight-btn"), diag = pub.dataset.diagram || pub.dataset.pillar;
    if (diag) pub.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") syncDiagram(diag); });
    if (!btn) return;
    let pin = false, tm = 0;
    const set = (o) => { pub.classList.toggle("is-open", o); btn.setAttribute("aria-expanded", String(o)); };
    btn.onclick = () => { clearTimeout(tm); pin = !pin; set(pin); };
    btn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !pin) { clearTimeout(tm); tm = setTimeout(() => set(true), 55); } });
    pub.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !pin) { clearTimeout(tm); set(false); } });
  });
})();
