/* constellation.js — the hero graphic: IEEE units orbiting you, sized by how many roles
   you hold in each. Click a unit to filter the volunteering timeline. Pure SVG, no dependencies. */
(() => {
  "use strict";

  const host = document.getElementById("constellation");
  if (!host) return;

  const D = PORTFOLIO;
  const P = PROFILE;
  const NS = "http://www.w3.org/2000/svg";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svgEl = (tag, attrs = {}) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };

  /* Units and their role counts */
  const counts = {};
  D.roles.forEach((r) => r.units.forEach((u) => { counts[u] = (counts[u] || 0) + 1; }));
  const units = Object.keys(counts).filter((u) => u !== "Other").sort((a, b) => counts[b] - counts[a]);

  const TILT = -14 * (Math.PI / 180);
  const RATIO = 0.5;
  const orbits = [
    { rx: 90, speed: 0.1, from: 0, to: 3 },
    { rx: 148, speed: -0.07, from: 3, to: 6 },
    { rx: 200, speed: 0.05, from: 6, to: 99 }
  ];

  const svg = svgEl("svg", { viewBox: "-235 -150 470 300", role: "group", "aria-label": "IEEE units, sized by number of roles. Select a unit to filter the roles list." });
  host.prepend(svg);

  /* Rings */
  orbits.forEach((o) => {
    if (units.slice(o.from, o.to).length === 0) return;
    svg.append(svgEl("ellipse", { rx: o.rx, ry: o.rx * RATIO, transform: `rotate(${(TILT * 180) / Math.PI})`, class: "c-ring" }));
  });

  /* Spokes + nodes */
  const nodes = [];
  const spokes = svgEl("g", { class: "c-spokes" });
  svg.append(spokes);

  orbits.forEach((o, oi) => {
    const list = units.slice(o.from, o.to);
    list.forEach((u, i) => {
      const spoke = svgEl("line", { x1: 0, y1: 0, x2: 0, y2: 0, class: "c-spoke" });
      spokes.append(spoke);
      const g = svgEl("g", { class: "c-node", tabindex: "0", role: "button", "aria-label": `Show ${u} roles (${counts[u]})` });
      const r = 11 + 2.9 * Math.sqrt(counts[u]);
      const dot = svgEl("circle", { r, class: "c-dot" });
      const label = svgEl("text", { y: r + 15, class: "c-label", "text-anchor": "middle" });
      label.textContent = u;
      const num = svgEl("text", { y: 4.5, class: "c-num", "text-anchor": "middle" });
      num.textContent = String(counts[u]);
      g.append(dot, num, label);
      svg.append(g);
      const node = { u, g, spoke, rx: o.rx, speed: o.speed, base: (i / list.length) * Math.PI * 2 + oi * 0.9, idx: nodes.length };
      nodes.push(node);

      const show = () => { hovering = node; tip(node); };
      const hide = () => { hovering = null; tip(null); };
      g.addEventListener("pointerenter", show);
      g.addEventListener("pointerleave", hide);
      g.addEventListener("focus", show);
      g.addEventListener("blur", hide);
      const go = () => {
        if (typeof window.setUnitFilter === "function") window.setUnitFilter(u);
        document.getElementById("volunteering").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      };
      g.addEventListener("click", go);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  });

  /* Centre */
  const centre = svgEl("g", { class: "c-centre" });
  centre.append(svgEl("circle", { r: 54, class: "c-glow" }), svgEl("circle", { r: 34, class: "c-core" }));
  const cz = svgEl("text", { y: 9, "text-anchor": "middle", class: "c-cz" });
  cz.textContent = "CZ";
  centre.append(cz);
  svg.insertBefore(centre, spokes);

  /* Caption under the graphic */
  const caption = document.getElementById("constTip");
  const defaultTip = "Units sized by number of roles. Select one to filter the list below.";
  const tip = (n) => {
    if (!caption) return;
    if (!n) { caption.textContent = defaultTip; return; }
    const name = P.unitNames[n.u] ? ` · ${P.unitNames[n.u]}` : "";
    caption.textContent = `${n.u}${name} · ${counts[n.u]} role${counts[n.u] === 1 ? "" : "s"}`;
  };
  tip(null);

  /* Animation */
  let hovering = null, visible = false, running = false, t = 0, last = performance.now();
  const ease = (x) => 1 - Math.pow(1 - x, 3);

  const place = (now) => {
    nodes.forEach((n) => {
      const a = n.base + n.speed * t;
      const x0 = n.rx * Math.cos(a), y0 = n.rx * RATIO * Math.sin(a);
      const x = x0 * Math.cos(TILT) - y0 * Math.sin(TILT);
      const y = x0 * Math.sin(TILT) + y0 * Math.cos(TILT);
      const depth = Math.sin(a);
      const intro = reduced ? 1 : ease(Math.min(1, Math.max(0, (now - start - n.idx * 90) / 700)));
      const s = (0.92 + 0.14 * depth) * (hovering === n ? 1.14 : 1) * intro;
      n.g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      n.g.style.opacity = String((0.62 + 0.38 * (depth + 1) / 2) * intro);
      n.spoke.setAttribute("x2", x.toFixed(1));
      n.spoke.setAttribute("y2", y.toFixed(1));
      n.spoke.style.opacity = String(intro * 0.9);
    });
  };

  const start = performance.now();
  const frame = (now) => {
    if (!visible || document.hidden) { running = false; return; }
    const dt = Math.min(64, now - last) / 1000; last = now;
    if (!hovering) t += dt;
    place(now);
    requestAnimationFrame(frame);
  };
  const go = () => { if (!running && !reduced) { running = true; last = performance.now(); requestAnimationFrame(frame); } };

  place(reduced ? start + 5000 : start);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) go(); }).observe(host);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) go(); });
})();
