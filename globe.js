/* globe.js — dependency-free canvas globe used by the cover and the chapters.
   Dot-matrix land (land.js), glowing arcs from Tunis to each flagship conference. */
(() => {
  "use strict";
  if (typeof LAND_DOTS === "undefined" || typeof PORTFOLIO === "undefined") return;
  const rad = Math.PI / 180;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HOME = PROFILE.home;
  const FLAGS = PORTFOLIO.flagships.filter((f) => !(Math.abs(f.lat - HOME.lat) < 0.5 && Math.abs(f.lng - HOME.lng) < 0.5));
  const unit = (lat, lng) => [Math.cos(lat * rad) * Math.sin(lng * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lng * rad)];
  const N = LAND_DOTS.length / 2;
  const LAND = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const v = unit(LAND_DOTS[2 * i] / 10, LAND_DOTS[2 * i + 1] / 10); LAND.set(v, i * 3); }
  const HV = unit(HOME.lat, HOME.lng);
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const wrap = (d) => ((d + 540) % 360) - 180;

  /* Great-circle point at t, lifted above the surface in the middle. */
  const arcPoint = (A, B, t, lift) => {
    const d = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))) || 1e-6;
    const s = Math.sin(d), k1 = Math.sin((1 - t) * d) / s, k2 = Math.sin(t * d) / s, r = 1 + lift * Math.sin(Math.PI * t);
    return [(A[0] * k1 + B[0] * k2) * r, (A[1] * k1 + B[1] * k2) * r, (A[2] * k1 + B[2] * k2) * r];
  };

  class Globe {
    constructor(canvas, opts = {}) {
      this.cv = canvas; this.ctx = canvas.getContext("2d");
      this.spin = !!opts.spin && !reduced;
      this.scale = opts.scale || 0.42;
      this.view = { lat: opts.lat ?? 22, lng: opts.lng ?? 10 };
      this.target = { ...this.view };
      this.state = { upTo: opts.upTo ?? 9999, hl: [], label: !!opts.label };
      this.prog = new Map();
      this.vel = 0; this.drag = null; this.idleAt = 0; this.visible = false; this.raf = 0; this.t0 = performance.now();
      this.resize = this.resize.bind(this);
      this.frame = this.frame.bind(this);
      new ResizeObserver(this.resize).observe(canvas);
      new IntersectionObserver((e) => { this.visible = e[0].isIntersecting; if (this.visible) this.kick(); }).observe(canvas);
      document.addEventListener("visibilitychange", () => this.kick());
      if (opts.drag !== false) this.bindDrag();
      this.resize();
    }
    resize() {
      const dpr = Math.min(2, devicePixelRatio || 1), r = this.cv.getBoundingClientRect();
      this.w = r.width; this.h = r.height;
      this.cv.width = Math.max(1, Math.round(r.width * dpr)); this.cv.height = Math.max(1, Math.round(r.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.kick();
    }
    kick() { if (!this.raf && this.visible && !document.hidden) this.raf = requestAnimationFrame(this.frame); }
    /* state: { upTo, hl: [flagship ids], label } */
    setState(s) {
      const before = new Set(this.state.hl);
      Object.assign(this.state, s);
      (this.state.hl || []).forEach((id) => { if (!before.has(id)) this.prog.set(id, reduced ? 1 : 0); });
      this.kick();
    }
    focus(lat, lng, instant) {
      this.target = { lat, lng };
      if (instant || reduced) this.view = { lat, lng };
      this.idleAt = 0; this.vel = 0;
      this.kick();
    }
    bindDrag() {
      const cv = this.cv;
      cv.style.touchAction = "pan-y"; cv.style.cursor = "grab";
      cv.addEventListener("pointerdown", (e) => { this.drag = { x: e.clientX, y: e.clientY, lat: this.view.lat, lng: this.view.lng, moved: false, id: e.pointerId }; });
      addEventListener("pointermove", (e) => {
        const d = this.drag; if (!d || e.pointerId !== d.id) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (!d.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        if (!d.moved) { d.moved = true; try { cv.setPointerCapture(d.id); } catch (_) {} cv.style.cursor = "grabbing"; }
        const k = 0.28;
        this.view.lng = wrap(d.lng - dx * k); this.view.lat = Math.max(-70, Math.min(70, d.lat + dy * k));
        this.target = { ...this.view }; this.idleAt = performance.now(); this.kick();
      });
      const up = () => { if (this.drag) { this.drag = null; cv.style.cursor = "grab"; this.idleAt = performance.now(); } };
      addEventListener("pointerup", up); addEventListener("pointercancel", up);
    }
    frame(now) {
      this.raf = 0;
      if (!this.visible || document.hidden) return;
      const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now;
      const idle = !this.drag && (!this.idleAt || now - this.idleAt > 2500);
      let moving = false;
      if (this.spin && idle) { this.view.lng = wrap(this.view.lng + dt * 7); this.target = { ...this.view }; moving = true; }
      else if (!this.drag) {
        const dl = wrap(this.target.lng - this.view.lng), da = this.target.lat - this.view.lat;
        if (Math.abs(dl) > 0.05 || Math.abs(da) > 0.05) {
          const k = 1 - Math.pow(0.0009, dt);
          this.view.lng = wrap(this.view.lng + dl * k); this.view.lat += da * k; moving = true;
        }
      }
      let animating = false;
      for (const id of this.state.hl) { const p = this.prog.get(id) ?? 1; if (p < 1) { this.prog.set(id, Math.min(1, p + dt / 1.6)); animating = true; } }
      this.draw(now);
      /* keep drawing while anything moves, or while highlighted pulses run */
      if (moving || animating || this.drag || (this.state.hl.length && !reduced)) this.kick();
    }
    rot(v) {
      const a = -this.view.lng * rad, b = this.view.lat * rad, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const x1 = v[0] * ca + v[2] * sa, z1 = -v[0] * sa + v[2] * ca;
      return [x1, v[1] * cb - z1 * sb, v[1] * sb + z1 * cb];
    }
    draw(now) {
      const { ctx, w, h } = this, S = Math.min(w, h) * this.scale, cx = w / 2, cy = h / 2;
      ctx.clearRect(0, 0, w, h);
      /* halo + sphere */
      const halo = ctx.createRadialGradient(cx, cy, S * 0.9, cx, cy, S * 1.35);
      halo.addColorStop(0, "rgba(0,163,224,.30)"); halo.addColorStop(1, "rgba(0,163,224,0)");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, S * 1.35, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(cx - S * 0.3, cy - S * 0.35, S * 0.1, cx, cy, S * 1.02);
      g.addColorStop(0, "#14407f"); g.addColorStop(0.6, "#0a2048"); g.addColorStop(1, "#050d22");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, S, 0, 7); ctx.fill();
      /* graticule */
      ctx.strokeStyle = "rgba(120,190,255,.08)"; ctx.lineWidth = 1;
      for (let l = -60; l <= 60; l += 30) {
        ctx.beginPath(); let s = false;
        for (let o = -180; o <= 180; o += 5) { const p = this.rot(unit(l, o)); if (p[2] <= 0) { s = false; continue; } const X = cx + p[0] * S, Y = cy - p[1] * S; s ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); s = true; }
        ctx.stroke();
      }
      /* land */
      const a = -this.view.lng * rad, b = this.view.lat * rad, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      for (let i = 0; i < N; i++) {
        const x = LAND[i * 3], y = LAND[i * 3 + 1], z = LAND[i * 3 + 2];
        const x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y2 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;
        if (z2 <= 0.03) continue;
        ctx.fillStyle = `rgba(150,215,255,${(0.2 + 0.65 * z2).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(cx + x1 * S, cy - y2 * S, 1 + 0.55 * z2, 0, 7); ctx.fill();
      }
      /* arcs */
      const { upTo, hl, label } = this.state;
      const drawArc = (f, on) => {
        const B = unit(f.lat, f.lng), prog = on ? (this.prog.get(f.id) ?? 1) : 1;
        ctx.lineWidth = on ? 2.4 : 1.2; ctx.strokeStyle = on ? "#f5b84a" : "rgba(0,190,255,.5)";
        ctx.shadowColor = on ? "#f5b84a" : "#00a3e0"; ctx.shadowBlur = on ? 16 : 7;
        ctx.beginPath(); let s = false;
        for (let t = 0; t <= prog + 1e-6; t += 0.02) {
          const q = this.rot(arcPoint(HV, B, Math.min(t, prog), 0.28));
          if (q[2] < -0.05) { s = false; continue; }
          const X = cx + q[0] * S, Y = cy - q[1] * S; s ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); s = true;
        }
        ctx.stroke(); ctx.shadowBlur = 0;
        if (on && !reduced && prog >= 1) { /* a spark travelling along the highlighted arc */
          const t = ((now - this.t0) / 2600) % 1, q = this.rot(arcPoint(HV, B, t, 0.28));
          if (q[2] > 0) { ctx.fillStyle = "#fff"; ctx.shadowColor = "#f5b84a"; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(cx + q[0] * S, cy - q[1] * S, 2.6, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
        }
      };
      FLAGS.filter((f) => f.year <= upTo && !hl.includes(f.id)).forEach((f) => drawArc(f, false));
      FLAGS.filter((f) => hl.includes(f.id)).forEach((f) => drawArc(f, true));
      /* pins */
      const pin = (v, on, text) => {
        const q = this.rot(v); if (q[2] < 0.02) return;
        const X = cx + q[0] * S, Y = cy - q[1] * S;
        ctx.fillStyle = on ? "#f5b84a" : "#7fe0ff"; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(X, Y, on ? 5 : 3.4, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        if (text) {
          ctx.font = "500 12px 'IBM Plex Mono', ui-monospace, monospace"; ctx.textBaseline = "middle";
          const wTxt = ctx.measureText(text).width, right = X + 14 + wTxt < w - 6, tx = right ? X + 12 : X - 12 - wTxt;
          ctx.fillStyle = "rgba(5,12,28,.65)"; ctx.fillRect(tx - 5, Y - 18, wTxt + 10, 18);
          ctx.fillStyle = "#fff"; ctx.fillText(text, tx, Y - 9);
        }
      };
      pin(HV, true, label ? HOME.city : "");
      FLAGS.filter((f) => f.year <= upTo).forEach((f) => pin(unit(f.lat, f.lng), hl.includes(f.id), label && hl.includes(f.id) ? f.place.split(",")[0] : ""));
    }
  }
  window.IeeeGlobe = Globe;
  window.IeeeGlobe.FLAGS = FLAGS;
})();
