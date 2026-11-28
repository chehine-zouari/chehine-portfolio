/* app.js — renders the page from roles.js and profile.js. No dependencies. */
(() => {
  "use strict";

  const D = PORTFOLIO;
  const P = PROFILE;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Small DOM helper. Text always goes through textContent, never innerHTML. */
  const h = (tag, attrs, ...kids) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) {
      if (kid === null || kid === undefined || kid === false) continue;
      node.append(kid.nodeType ? kid : document.createTextNode(kid));
    }
    return node;
  };
  const $ = (id) => document.getElementById(id);

  const UNIT_ORDER = ["PES", "IAS", "IES", "WIE", "DEIS", "YP", "R8", "DataPort", "Other"];
  const UNIT_LABEL = { Other: "Other events" };
  let activeUnit = "All";
  let firstRender = true;

  /* ---------- Motion helpers ---------- */
  const revealObserver = "IntersectionObserver" in window && !reduced
    ? new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 })
    : null;
  const reveal = (node, delay = 0) => {
    if (!revealObserver || !node) return node;
    node.classList.add("reveal");
    if (delay) node.style.setProperty("--d", `${delay}s`);
    revealObserver.observe(node);
    return node;
  };
  /* Safety net: never leave content hidden. */
  setTimeout(() => document.querySelectorAll(".reveal:not(.in)").forEach((n) => n.classList.add("in")), 4000);

  const countUp = (node, to) => {
    if (reduced) { node.textContent = String(to); return; }
    node.textContent = "0";
    const obs = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now(), dur = 900;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        node.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    obs.observe(node);
  };

  /* Subtle 3D tilt that follows the pointer (mouse only). */
  const tilt = (node, max = 7) => {
    if (!finePointer || reduced) return;
    node.addEventListener("pointermove", (e) => {
      const r = node.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      node.style.setProperty("--ry", `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
      node.style.setProperty("--rx", `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
      node.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      node.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });
    node.addEventListener("pointerleave", () => { node.style.setProperty("--rx", "0deg"); node.style.setProperty("--ry", "0deg"); });
  };

  /* ---------- Ordering ---------- */
  const isCurrent = (r) => !r.end;
  const byNewest = (a, b) => {
    if (a.r.start !== b.r.start) return a.r.start < b.r.start ? 1 : -1;
    return b.i - a.i; /* later in the file = newer */
  };
  const sorted = (list) => list.map((r, i) => ({ r, i })).sort(byNewest).map((x) => x.r);

  /* ---------- Header + hero ---------- */
  document.title = `${P.name} · IEEE Volunteer Portfolio`;
  $("markName").textContent = P.name;
  $("tagline").textContent = P.tagline;
  $("nameFirst").textContent = P.firstLine;
  $("nameLast").textContent = P.lastLine;
  $("footName").textContent = P.name;
  P.summary.forEach((t) => $("summary").append(h("p", { text: t })));

  const current = sorted(D.roles.filter(isCurrent));
  current.forEach((r, i) => {
    const li = h("li", { class: "now__item" }, h("a", { href: `#${r.id}` }, h("span", { class: "now__role", text: r.title }), h("span", { class: "now__org", text: r.org })));
    tilt(li, 5);
    $("nowList").append(li);
    reveal(li, i * 0.06);
  });

  const stats = [
    [P.volunteeringSince, "Volunteering since", false],
    [D.roles.length, "IEEE roles held", true],
    [D.flagships.length, "Flagship conferences", true],
    [D.awards.length, "Awards & recognitions", true]
  ];
  stats.forEach(([value, label, animate], i) => {
    const dd = h("dd", { text: String(value) });
    $("stats").append(h("div", { class: "stat" }, h("dt", { text: label }), dd));
    if (animate) countUp(dd, value);
  });

  /* ---------- Role cards ---------- */
  const roleCard = (r) => {
    const cur = isCurrent(r);
    const meta = h("div", { class: "role__meta" }, h("span", { text: r.period }), cur && h("span", { class: "badge", text: "Current" }));
    const tags = h("div", { class: "tags" }, r.units.map((u) => h("span", { class: "tag", text: u })));
    const peek = r.highlights.map((x) => x.label).join(" · ");
    const summary = h("summary", null, meta, h("div", { class: "role__title", text: r.title }), h("div", { class: "role__org", text: r.org }), h("div", { class: "role__peek", text: peek }), tags);
    const list = h("ul", null, r.highlights.map((x) => h("li", null, h("strong", { text: x.label }), h("span", { text: x.text }))));
    const links = r.links && r.links.length
      ? h("div", { class: "role__links" }, r.links.map((l) => h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: `${l.label} ↗` })))
      : null;
    return h("details", { class: "role" + (cur ? " role--current" : ""), id: r.id }, summary, h("div", { class: "role__body" }, list, links));
  };

  const matches = (r) => activeUnit === "All" || r.units.includes(activeUnit);

  const renderRoles = () => {
    const lead = sorted(D.roles.filter((r) => r.kind === "leadership" && matches(r)));
    const amb = sorted(D.roles.filter((r) => r.kind === "ambassador" && matches(r)));

    const host = $("leadership");
    host.replaceChildren();
    const years = [...new Set(lead.map((r) => r.start.slice(0, 4)))];
    years.forEach((y, i) => {
      const items = lead.filter((r) => r.start.startsWith(y));
      const row = h("div", { class: "year" }, h("div", { class: "year__label", text: y }), h("div", { class: "year__items" }, items.map(roleCard)));
      host.append(firstRender ? reveal(row, Math.min(i, 2) * 0.05) : row);
    });

    const ambHost = $("ambassador");
    ambHost.replaceChildren(...amb.map(roleCard));
    if (firstRender) reveal(ambHost);

    const shown = lead.length + amb.length;
    $("count").textContent = `${shown} of ${D.roles.length} roles`;
    $("empty").hidden = shown !== 0;
    document.querySelectorAll("#volunteering .sub").forEach((el, i) => (el.hidden = (i === 0 ? lead : amb).length === 0));
    firstRender = false;
    syncToggle();
  };

  /* ---------- Filter chips ---------- */
  const allUnits = [...new Set(D.roles.flatMap((r) => r.units))];
  const units = [...UNIT_ORDER.filter((u) => allUnits.includes(u)), ...allUnits.filter((u) => !UNIT_ORDER.includes(u))];
  const setUnit = (u) => {
    activeUnit = units.includes(u) ? u : "All";
    $("chips").querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.unit === activeUnit)));
    renderRoles();
  };
  ["All", ...units].forEach((u) => {
    const b = h("button", { class: "chip", type: "button", "data-unit": u, "aria-pressed": String(u === "All"), text: UNIT_LABEL[u] || u });
    b.addEventListener("click", () => setUnit(u));
    $("chips").append(b);
  });
  window.setUnitFilter = setUnit; /* used by the hero constellation */

  /* ---------- Expand / collapse all ---------- */
  const allDetails = () => [...document.querySelectorAll("#volunteering details.role")];
  const syncToggle = () => {
    const ds = allDetails();
    $("toggleAll").textContent = ds.length && ds.every((d) => d.open) ? "Collapse all" : "Expand all";
  };
  $("toggleAll").addEventListener("click", () => {
    const ds = allDetails();
    const open = !ds.every((d) => d.open);
    ds.forEach((d) => (d.open = open));
    syncToggle();
  });
  $("volunteering").addEventListener("toggle", syncToggle, true);
  window.addEventListener("beforeprint", () => document.querySelectorAll("details").forEach((d) => (d.open = true)));

  /* ---------- Events ---------- */
  D.events.forEach((e) => $("eventList").append(h("li", null, h("b", { text: e.name }), h("span", { text: e.role }))));

  /* ---------- Recognition: medals ---------- */
  const star = () => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "medal__star");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8 6.6 19.7l1-6.1L3.2 9.3l6.1-.9z");
    svg.append(path);
    return svg;
  };

  D.awards.forEach((a, i) => {
    const flip = h("div", { class: "medal__flip" });
    const toggle = (on) => {
      flip.classList.toggle("is-flipped", on);
      front.toggleAttribute("inert", on);
      back.toggleAttribute("inert", !on);
      frontBtn.setAttribute("aria-expanded", String(on));
      (on ? backBtn : frontBtn).focus({ preventScroll: true });
    };
    const frontBtn = h("button", { class: "medal__btn", type: "button", "aria-expanded": "false" },
      h("span", { class: "medal__disc" }, star(), h("span", { class: "medal__year", text: a.when.replace(" mandate", "") })),
      h("span", { class: "medal__title", text: a.title }),
      h("span", { class: "medal__hint", text: "Turn over" }));
    const front = h("div", { class: "medal__face medal__front" }, frontBtn);

    const roleLink = a.roleId ? h("a", { class: "medal__link", href: `#${a.roleId}`, text: "See the role →" }) : null;
    const backBtn = h("button", { class: "medal__back-btn", type: "button", text: "← Back" });
    const back = h("div", { class: "medal__face medal__back", inert: true },
      h("div", { class: "medal__when", text: a.when }),
      h("div", { class: "medal__t", text: a.title }),
      a.detail && h("p", { class: "medal__d", text: a.detail }),
      h("div", { class: "medal__actions" }, roleLink, backBtn));
    frontBtn.addEventListener("click", () => toggle(true));
    backBtn.addEventListener("click", () => toggle(false));
    back.addEventListener("keydown", (e) => { if (e.key === "Escape") toggle(false); });

    flip.append(front, back);
    const wrap = h("div", { class: `medal medal--${a.tone || "blue"}` }, h("div", { class: "medal__tilt" }, flip));
    tilt(wrap.firstChild, 8);
    $("medals").append(reveal(wrap, i * 0.08));
  });

  /* ---------- Leadership development ---------- */
  D.development.forEach((d, i) =>
    $("devList").append(
      reveal(
        h("div", { class: "dev" },
          h("div", { class: "dev__status", text: d.status }),
          h("div", { class: "dev__name", text: d.name }),
          h("div", { class: "dev__provider", text: d.provider }),
          h("div", { class: "tags" }, d.topics.map((t) => h("span", { class: "tag", text: t }))),
          d.links.length ? h("div", { class: "role__links" }, d.links.map((l) => h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: `${l.label} ↗` }))) : null),
        (i % 2) * 0.07)
    )
  );

  /* ---------- About + contact ---------- */
  P.education.forEach((e) =>
    $("eduList").append(h("li", null, h("div", { class: "edu__school", text: e.school }), h("div", { class: "edu__degree", text: e.degree }), e.when && h("div", { class: "edu__when", text: e.when })))
  );
  P.languages.forEach((l) => $("langList").append(h("li", null, l.name, h("span", { text: l.level }))));

  const mail = `${P.email.user}@${P.email.domain}`;
  $("contactLinks").append(
    h("a", { class: "btn btn--solid", href: `mailto:${mail}`, text: mail }),
    h("a", { class: "btn", href: P.linkedin, target: "_blank", rel: "noopener noreferrer", text: "LinkedIn ↗" })
  );

  /* Fade-in for whole blocks */
  document.querySelectorAll(".section__head, .controls, .events, .globe-wrap, .about, .contact__links, .stats__grid, .sub").forEach((n) => reveal(n));

  renderRoles();

  /* Deep link: /#<role-id> opens that role (clearing a filter that hides it). */
  const openFromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    let node = document.getElementById(id);
    if (!node && D.roles.some((r) => r.id === id)) { setUnit("All"); node = document.getElementById(id); }
    if (node && node.tagName === "DETAILS") {
      node.open = true;
      node.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    }
  };
  openFromHash();
  window.addEventListener("hashchange", openFromHash);
})();
