/* globe.js — dependency-free interactive globe for the flagship conferences.
   Reads D.flagships (entries with lat/lng) and PROFILE.home. Land comes from land.js. */
(() => {
  "use strict";

  const canvas = document.getElementById("globeCanvas");
  if (!canvas || typeof LAND_DOTS === "undefined") return;

  const D = PORTFOLIO;
  const P = PROFILE;
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RAD = Math.PI / 180;
  const el = (id) => document.getElementById(id);

  /* ---------- Data ---------- */
  const home = { id: "__home", city: P.home.city, lat: P.home.lat, lng: P.home.lng, home: true };
  const spots = D.flagships
    .filter((f) => typeof f.lat === "number" && typeof f.lng === "number")
    .map((f) => ({ ...f, city: f.place.split(",")[0] }));
  const vec = (lat, lng) => {
    const a = lat * RAD, b = lng * RAD;
    return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)];
  };
  const km = (a, b) => {
    const [x1, y1, z1] = vec(a.lat, a.lng), [x2, y2, z2] = vec(b.lat, b.lng);
    const dot = Math.min(1, Math.max(-1, x1 * x2 + y1 * y2 + z1 * z2));
    return Math.round(Math.acos(dot) * 6371);
  };
  [home, ...spots].forEach((s) => { s.v = vec(s.lat, s.lng); });
  spots.forEach((s) => {
    s.km = km(home, s);
    s.angle = Math.acos(Math.min(1, Math.max(-1, home.v[0] * s.v[0] + home.v[1] * s.v[1] + home.v[2] * s.v[2])));
  });
  /* A conference held in the home city is shown on the home pin, with no arc. */
  const remote = spots.filter((s) => s.angle >= 0.02);
  const homeSpots = spots.filter((s) => s.angle < 0.02).map((s) => s.id);

  /* Land as unit vectors */
  const N = LAND_DOTS.length / 2;
  const LX = new Float32Array(N), LY = new Float32Array(N), LZ = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const v = vec(LAND_DOTS[2 * i] / 10, LAND_DOTS[2 * i + 1] / 10);
    LX[i] = v[0]; LY[i] = v[1]; LZ[i] = v[2];
  }

  /* ---------- View state ---------- */
  let view = { lng: home.lng, lat: 22 };
  let w = 0, h = 0, R = 0, cx = 0, cy = 0, dpr = 1;
  let selected = null, hovered = null;
  let dragging = false, userPaused = false, visible = false, dirty = true;
  let lastInteraction = -1e9, velocity = 0, anim = null, last = performance.now();
  let selectedAt = 0, pausedUntil = 0, hoverWrap = false, tourIdx = -1, tourTimer = 0;
  let screenPins = [];

  const rotate = (x, y, z) => {
    const c = Math.cos(view.lng * RAD), s = Math.sin(view.lng * RAD);
    const x1 = x * c + y * s, y1 = -x * s + y * c;
    const cp = Math.cos(view.lat * RAD), sp = Math.sin(view.lat * RAD);
    return [x1 * cp + z * sp, y1, -x1 * sp + z * cp];
  };

  /* ---------- Sizing ---------- */
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(240, r.width); h = w;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = w * 0.365; cx = w / 2; cy = h / 2; dirty = true;
  };
  new ResizeObserver(resize).observe(canvas.parentElement);

  /* ---------- Drawing ---------- */
  const arcPoint = (s, t) => {
    /* Great-circle slerp from home to s, lifted above the surface. */
    const a = home.v, b = s.v, om = s.angle || 1e-6, so = Math.sin(om);
    const k1 = Math.sin((1 - t) * om) / so, k2 = Math.sin(t * om) / so;
    const lift = 1 + (0.1 + 0.22 * (om / Math.PI)) * Math.sin(Math.PI * t);
    return [(a[0] * k1 + b[0] * k2) * lift, (a[1] * k1 + b[1] * k2) * lift, (a[2] * k1 + b[2] * k2) * lift];
  };
  const toScreen = (v) => {
    const [d, sx, sy] = rotate(v[0], v[1], v[2]);
    return { x: cx + R * sx, y: cy - R * sy, d, out: sx * sx + sy * sy > 1 };
  };

  const labelRect = (text, x, y) => {
    ctx.font = `600 12px "IBM Plex Sans", system-ui, sans-serif`;
    const pw = ctx.measureText(text).width + 14, ph = 22;
    let px = x + 12;
    if (px + pw > w - 4) px = x - 12 - pw;
    return { px, py: y - ph / 2, pw, ph };
  };
  const drawPill = (rc, text, y, strong) => {
    ctx.font = `600 12px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillStyle = strong ? "rgba(245,165,36,.96)" : "rgba(7,18,32,.88)";
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(rc.px, rc.py, rc.pw, rc.ph, 11) : ctx.rect(rc.px, rc.py, rc.pw, rc.ph);
    ctx.fill();
    ctx.fillStyle = strong ? "#1a1203" : "#fff";
    ctx.textBaseline = "middle";
    ctx.fillText(text, rc.px + 7, y + 0.5);
  };
  const hit = (a, b) => a.px < b.px + b.pw + 4 && b.px < a.px + a.pw + 4 && a.py < b.py + b.ph + 3 && b.py < a.py + a.ph + 3;

  const draw = (now) => {
    ctx.clearRect(0, 0, w, h);

    /* Halo + sphere */
    const halo = ctx.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.28);
    halo.addColorStop(0, "rgba(70,150,215,.38)"); halo.addColorStop(1, "rgba(70,150,215,0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, R * 1.28, 0, 7); ctx.fill();
    const sph = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    sph.addColorStop(0, "#1d4e7a"); sph.addColorStop(1, "#0a2238");
    ctx.fillStyle = sph; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(140,200,240,.35)"; ctx.lineWidth = 1; ctx.stroke();

    /* Land dots, bucketed by depth for fewer state changes */
    const buckets = [[], [], [], []];
    for (let i = 0; i < N; i++) {
      const [d, sx, sy] = rotate(LX[i], LY[i], LZ[i]);
      if (d <= 0.02) continue;
      const b = d > 0.6 ? 3 : d > 0.35 ? 2 : d > 0.15 ? 1 : 0;
      buckets[b].push(cx + R * sx, cy - R * sy);
    }
    const alphas = [0.22, 0.4, 0.62, 0.9], r = Math.max(1, R * 0.0072);
    buckets.forEach((pts, bi) => {
      ctx.fillStyle = `rgba(150,208,243,${alphas[bi]})`;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 2) { ctx.moveTo(pts[i] + r, pts[i + 1]); ctx.arc(pts[i], pts[i + 1], r, 0, 7); }
      ctx.fill();
    });

    /* Arcs */
    const SEG = 44;
    remote.forEach((s, idx) => {
      const isSel = selected === s.id;
      ctx.lineWidth = isSel ? 2.2 : 1.1;
      ctx.strokeStyle = isSel ? "rgba(245,165,36,.95)" : "rgba(120,195,245,.5)";
      ctx.beginPath();
      let pen = false;
      const prog = isSel && !reduced ? Math.min(1, Math.max(0.02, (now - selectedAt - 250) / 1200)) : 1;
      const last_i = Math.round(SEG * prog);
      for (let i = 0; i <= last_i; i++) {
        const p = toScreen(arcPoint(s, i / SEG));
        const ok = p.d > 0 || p.out;
        if (ok) { pen ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); pen = true; } else pen = false;
      }
      ctx.stroke();
      if (!reduced) {
        const t = (((now / 2600) + idx * 0.19) % 1) * prog, p = toScreen(arcPoint(s, t));
        if (p.d > 0 || p.out) {
          ctx.fillStyle = isSel ? "#ffd27a" : "#cfeaff";
          ctx.beginPath(); ctx.arc(p.x, p.y, isSel ? 2.8 : 2, 0, 7); ctx.fill();
        }
      }
    });

    /* Pins */
    screenPins = [];
    const labels = [];
    const all = [home, ...remote];
    all.forEach((s, idx) => {
      const [d, sx, sy] = rotate(s.v[0], s.v[1], s.v[2]);
      if (d < 0.04) return;
      const x = cx + R * sx, y = cy - R * sy;
      screenPins.push({ id: s.id, x, y, s });
      const isSel = selected === s.id || (s.home && homeSpots.includes(selected)), isHov = hovered === s.id;
      const col = s.home ? "#f5a524" : "#ffffff";
      if (!reduced) {
        const ph = ((now / 1700) + idx * 0.14) % 1;
        ctx.strokeStyle = s.home ? `rgba(245,165,36,${0.55 * (1 - ph)})` : `rgba(255,255,255,${0.5 * (1 - ph)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 5 + 15 * ph, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = "rgba(7,18,32,.7)";
      ctx.beginPath(); ctx.arc(x, y, (isSel ? 8 : 6.5), 0, 7); ctx.fill();
      ctx.fillStyle = isSel ? "#f5a524" : col;
      ctx.beginPath(); ctx.arc(x, y, isSel ? 5.5 : s.home ? 4.8 : 4, 0, 7); ctx.fill();
      if (d > 0.3 || isSel || isHov) labels.push({ text: s.home ? `${s.city} · home` : s.city, x, y, strong: isSel, prio: isSel || isHov ? 3 : s.home ? 2 : 1 });
    });
    /* Greedy placement: important labels first, skip any that would overlap. */
    const placed = [];
    labels.sort((a, b) => b.prio - a.prio).forEach((l) => {
      const rc = labelRect(l.text, l.x, l.y);
      if (l.prio < 3 && placed.some((o) => hit(rc, o))) return;
      placed.push(rc);
      drawPill(rc, l.text, l.y, l.strong);
    });
  };

  /* ---------- Frame loop ---------- */
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const shortest = (a, b) => ((b - a + 540) % 360) - 180;

  const frame = (now) => {
    if (!visible || document.hidden) { running = false; return; }
    const dt = Math.min(64, now - last) / 1000; last = now;
    let animating = false;

    if (anim) {
      const p = Math.min(1, (now - anim.t0) / anim.dur), e = ease(p);
      view.lng = anim.from.lng + shortest(anim.from.lng, anim.to.lng) * e;
      view.lat = anim.from.lat + (anim.to.lat - anim.from.lat) * e;
      animating = true; if (p >= 1) anim = null;
    } else if (!dragging && Math.abs(velocity) > 0.02) {
      view.lng -= velocity * dt; velocity *= Math.pow(0.04, dt); animating = true;
    } else if (!reduced && !userPaused && !selected && !dragging && now - lastInteraction > 2500) {
      view.lng += 7 * dt; animating = true;
    }
    view.lng = ((view.lng + 540) % 360) - 180;

    if (selected && !reduced && now - selectedAt < 1700) animating = true;
    if (!reduced || dirty || animating || dragging) { draw(now); dirty = false; }
    requestAnimationFrame(frame);
  };
  let running = false;
  const start = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) start(); }).observe(canvas);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) start(); });

  /* ---------- Selection + list ---------- */
  const list = el("flagshipList"), detail = el("flagDetail");
  const sorted = [...D.flagships].sort((a, b) => b.year - a.year);

  const setDetail = (f) => {
    detail.replaceChildren();
    if (!f) {
      const p = document.createElement("p");
      p.textContent = "Select a conference to fly to it, or let the globe tour them.";
      detail.append(p);
      return;
    }
    const s = spots.find((x) => x.id === f.id);
    const t = document.createElement("div"); t.className = "flagdetail__t"; t.textContent = f.name;
    const m = document.createElement("div"); m.className = "flagdetail__m";
    m.textContent = `${f.place} · ${f.year}` + (s ? (s.km < 50 ? ` · held in ${home.city}` : ` · ${s.km.toLocaleString("en-US")} km from ${home.city}`) : "");
    detail.append(t, m);
  };

  const flyTo = (s) => {
    lastInteraction = performance.now();
    if (reduced) { view.lng = s.lng; view.lat = Math.max(-25, Math.min(50, s.lat)); dirty = true; return; }
    anim = { from: { ...view }, to: { lng: s.lng, lat: Math.max(-25, Math.min(50, s.lat * 0.8)) }, t0: performance.now(), dur: 1100 };
  };

  const show = (id) => {
    selected = id; selectedAt = performance.now();
    if (typeof tourOrder !== "undefined") tourIdx = tourOrder.indexOf(id);
    list.querySelectorAll(".flagbtn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === selected)));
    const f = D.flagships.find((x) => x.id === selected);
    setDetail(f || null);
    const s = spots.find((x) => x.id === selected);
    if (s) flyTo(s);
    dirty = true; start();
  };
  /* Manual choice: show it and leave the visitor in charge for a while. */
  const select = (id) => { pausedUntil = performance.now() + 9000; if (id !== selected) show(id); };

  /* Automatic tour: visits each conference in turn, pausing whenever the visitor engages. */
  const tourOrder = sorted.map((f) => f.id);
  const tourTick = () => {
    const now = performance.now();
    if (!visible || document.hidden || userPaused || hoverWrap || dragging || now < pausedUntil || now - lastInteraction < 3000) return;
    tourIdx = (tourIdx + 1) % tourOrder.length;
    show(tourOrder[tourIdx]);
  };
  if (!reduced && tourOrder.length) {
    tourTimer = setInterval(tourTick, 4600);
    new IntersectionObserver((e) => { if (e[0].isIntersecting && selected === null) setTimeout(tourTick, 500); }).observe(canvas);
    const wrap = canvas.closest(".globe-wrap");
    wrap.addEventListener("pointerenter", () => { hoverWrap = true; });
    wrap.addEventListener("pointerleave", () => { hoverWrap = false; lastInteraction = performance.now(); });
  }

  sorted.forEach((f) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "flagbtn"; b.dataset.id = f.id; b.setAttribute("aria-pressed", "false");
    const a = document.createElement("span"); a.className = "flagbtn__place"; a.textContent = f.place;
    const n = document.createElement("span"); n.className = "flagbtn__name"; n.textContent = `${f.name}`;
    const y = document.createElement("span"); y.className = "flagbtn__year"; y.textContent = String(f.year);
    b.append(a, n, y);
    b.addEventListener("click", () => select(f.id));
    const li = document.createElement("li"); li.append(b); list.append(li);
  });
  setDetail(null);

  /* Assistant (or anything else) can ask the globe to focus a conference. */
  window.addEventListener("globe:select", (e) => { if (e.detail && selected !== e.detail) select(e.detail); });

  /* ---------- Pointer interaction ---------- */
  let down = null;
  const local = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const pinAt = (x, y) => {
    let best = null, bd = 18;
    for (const p of screenPins) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
    return best;
  };

  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    const p = local(e);
    down = { x: p.x, y: p.y, sx: p.x, sy: p.y, moved: 0, touch: e.pointerType === "touch", t: performance.now() };
    dragging = true; anim = null; velocity = 0; lastInteraction = performance.now();
  });
  canvas.addEventListener("pointermove", (e) => {
    const p = local(e);
    if (dragging && down) {
      const dx = p.x - down.x, dy = p.y - down.y;
      down.moved += Math.abs(dx) + Math.abs(dy);
      const k = 57.3 / R;
      view.lng -= dx * k;
      if (!down.touch) view.lat = Math.max(-60, Math.min(70, view.lat + dy * k));
      const now = performance.now();
      velocity = (dx * k) / Math.max(0.016, (now - down.t) / 1000); down.t = now;
      down.x = p.x; down.y = p.y; lastInteraction = now; dirty = true;
    } else {
      const hit = pinAt(p.x, p.y);
      const id = hit ? hit.id : null;
      if (id !== hovered) { hovered = id; canvas.style.cursor = id ? "pointer" : "grab"; dirty = true; }
    }
  });
  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    if (down && down.moved < 6) {
      const hit = pinAt(down.sx, down.sy);
      velocity = 0;
      if (hit && !hit.s.home) select(hit.id);
      else if (hit && hit.s.home && homeSpots[0]) select(homeSpots[0]);
    } else velocity = Math.max(-120, Math.min(120, velocity));
    down = null; lastInteraction = performance.now(); dirty = true;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", () => { if (!dragging && hovered) { hovered = null; dirty = true; } });
  canvas.style.cursor = "grab";

  canvas.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key];
    if (!step) return;
    e.preventDefault();
    anim = null; lastInteraction = performance.now();
    view.lng += step[0]; view.lat = Math.max(-60, Math.min(70, view.lat + step[1])); dirty = true; start();
  });

  /* Pause / resume rotation */
  const spin = el("globeSpin");
  if (spin) {
    if (reduced) spin.hidden = true;
    spin.addEventListener("click", () => {
      userPaused = !userPaused;
      spin.setAttribute("aria-pressed", String(userPaused));
      spin.textContent = userPaused ? "Resume tour" : "Pause tour";
    });
  }

  resize();
})();
