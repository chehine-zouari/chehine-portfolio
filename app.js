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
  let activeYear = "All";
  const PAGE = 5; /* roles shown per year before "Show more" */
  const NOW_YEAR = new Date().getFullYear();
  const yr = (v) => parseInt(String(v).slice(0, 4), 10);
  /* A role is "active" in every year from its start to its end (or this year if it is current). */
  const activeIn = (r, y) => y >= yr(r.start) && y <= (r.end ? yr(r.end) : Math.max(NOW_YEAR, yr(r.start)));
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

  /* ---------- Society badges ----------
     Official logos can be added in profile.js (unitLogos). Until then a neutral monogram badge is shown. */
  const badge = (u, size = "") => {
    const src = P.unitLogos && P.unitLogos[u];
    const label = (P.unitNames && P.unitNames[u]) || u;
    return h("span", { class: "ubadge" + (size ? " ubadge--" + size : ""), "data-unit": u, title: label },
      src ? h("img", { src, alt: "", loading: "lazy" }) : h("span", { class: "ubadge__txt", text: u === "DataPort" ? "DP" : u === "Other" ? "·" : u }));
  };
  const badges = (units) => h("span", { class: "ubadges", "aria-hidden": "true" }, units.slice(0, 2).map((u) => badge(u)));

  /* ---------- Role cards ---------- */
  const roleCard = (r) => {
    const cur = isCurrent(r);
    const meta = h("div", { class: "role__meta" }, h("span", { text: r.period }), cur && h("span", { class: "badge", text: "Current" }));
    const tags = h("div", { class: "tags" }, r.units.map((u) => h("span", { class: "tag", text: u })));
    const peek = r.highlights.map((x) => x.label).join(" · ");
    const summary = h("summary", null, badges(r.units), h("div", { class: "role__main" }, meta, h("div", { class: "role__title", text: r.title }), h("div", { class: "role__org", text: r.org }), h("div", { class: "role__peek", text: peek }), tags));
    const list = h("ul", null, r.highlights.map((x) => h("li", null, h("strong", { text: x.label }), h("span", { text: x.text }))));
    const links = r.links && r.links.length
      ? h("div", { class: "role__links" }, r.links.map((l) => h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: `${l.label} ↗` })))
      : null;
    return h("details", { class: "role" + (cur ? " role--current" : ""), id: r.id }, summary, h("div", { class: "role__body" }, list, links));
  };

  /* ---------- Ambassador roles: auto-advancing card deck ---------- */
  let deckTimer = 0;
  const buildDeck = (host, roles) => {
    clearInterval(deckTimer);
    host.replaceChildren();
    delete host._go;
    if (!roles.length) return;
    const n = roles.length;
    const cards = roles.map((r) =>
      h("article", { class: "dcard", id: r.id },
        h("div", { class: "dcard__top" }, h("span", { class: "dcard__period" }, badges(r.units), r.period), h("div", { class: "tags" }, r.units.map((u) => h("span", { class: "tag", text: u })))),
        h("h3", { class: "dcard__title", text: r.title }),
        h("p", { class: "dcard__org", text: r.org }),
        h("ul", { class: "dcard__list" }, r.highlights.map((x) => h("li", null, h("strong", { text: x.label }), h("span", { text: x.text })))),
        r.links && r.links.length ? h("div", { class: "role__links" }, r.links.map((l) => h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: `${l.label} ↗` }))) : null));
    const stage = h("div", { class: "deck__stage" }, cards);
    const dots = roles.map((r, i) => h("button", { type: "button", class: "deck__dot", "aria-label": `Show ${r.org}` }));
    const prev = h("button", { type: "button", class: "car__btn", "aria-label": "Previous role", text: "←" });
    const next = h("button", { type: "button", class: "car__btn", "aria-label": "Next role", text: "→" });
    const count = h("span", { class: "car__count" });
    const playBtn = h("button", { type: "button", class: "car__btn", "aria-pressed": "false", text: "Pause" });
    playBtn.hidden = reduced || n < 2;
    const bar = h("div", { class: "deck__bar" }, prev, h("div", { class: "deck__dots" }, dots), count, playBtn, next);
    if (n < 2) bar.hidden = true;
    host.append(stage, bar);

    let active = 0, playing = !reduced, hovering = false, inView = false, holdUntil = 0;
    const paint = () => {
      cards.forEach((c, i) => {
        const off = (i - active + n) % n;
        const pos = off <= 2 ? String(off) : off === n - 1 ? "out" : "hide";
        c.dataset.pos = pos;
        c.toggleAttribute("inert", pos !== "0");
      });
      dots.forEach((d, i) => d.setAttribute("aria-current", String(i === active)));
      count.textContent = `${String(active + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
    };
    const go = (i, manual) => { active = (i + n) % n; if (manual) holdUntil = performance.now() + 9000; paint(); };
    prev.addEventListener("click", () => go(active - 1, true));
    next.addEventListener("click", () => go(active + 1, true));
    dots.forEach((d, i) => d.addEventListener("click", () => go(i, true)));
    playBtn.addEventListener("click", () => {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      playBtn.setAttribute("aria-pressed", String(!playing));
    });
    host.addEventListener("pointerenter", () => { hovering = true; });
    host.addEventListener("pointerleave", () => { hovering = false; });
    let sx = null;
    stage.addEventListener("pointerdown", (e) => { sx = e.clientX; });
    stage.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 40) go(active + (e.clientX < sx ? 1 : -1), true); sx = null; });
    host.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") go(active + 1, true);
      if (e.key === "ArrowLeft") go(active - 1, true);
    });
    new IntersectionObserver((es) => { inView = es[0].isIntersecting; }).observe(host);
    deckTimer = setInterval(() => {
      if (n < 2 || !playing || hovering || !inView || document.hidden || performance.now() < holdUntil || host.contains(document.activeElement)) return;
      go(active + 1, false);
    }, 5200);
    host._go = (id) => { const i = roles.findIndex((r) => r.id === id); if (i >= 0) go(i, true); };
    paint();
  };

  const matches = (r) => (activeUnit === "All" || r.units.includes(activeUnit)) && (activeYear === "All" || activeIn(r, activeYear));

  const renderRoles = () => {
    const lead = sorted(D.roles.filter((r) => r.kind === "leadership" && matches(r)));
    const amb = sorted(D.roles.filter((r) => r.kind === "ambassador" && matches(r)));

    const host = $("leadership");
    host.replaceChildren();
    /* One group per start year; when a year is chosen, one group holding everything active that year. */
    const groups = activeYear === "All"
      ? [...new Set(lead.map((r) => r.start.slice(0, 4)))].map((y) => [y, lead.filter((r) => r.start.startsWith(y))])
      : lead.length ? [[String(activeYear), lead]] : [];
    groups.forEach(([y, items], i) => {
      const box = h("div", { class: "year__items" });
      const first = items.slice(0, PAGE), rest = items.slice(PAGE);
      box.append(...first.map(roleCard));
      if (rest.length) {
        const more = h("div", { class: "year__more", hidden: true }, rest.map(roleCard));
        const btn = h("button", { class: "more", type: "button", "aria-expanded": "false", text: `Show ${rest.length} more ${rest.length === 1 ? "role" : "roles"} from ${y}` });
        btn.addEventListener("click", () => {
          const open = more.hidden;
          more.hidden = !open;
          btn.setAttribute("aria-expanded", String(open));
          btn.textContent = open ? "Show fewer" : `Show ${rest.length} more ${rest.length === 1 ? "role" : "roles"} from ${y}`;
          syncToggle();
        });
        box.append(more, btn);
      }
      const row = h("div", { class: "year" }, h("div", { class: "year__label", text: y }), box);
      host.append(firstRender ? reveal(row, Math.min(i, 2) * 0.05) : row);
    });

    const ambHost = $("ambassador");
    buildDeck(ambHost, amb);
    if (firstRender) reveal(ambHost);

    const shown = lead.length + amb.length;
    $("count").textContent = `${shown} of ${D.roles.length} roles` + (activeYear !== "All" ? ` · ${activeYear}` : "");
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

  /* Year chips: newest year first. The latest year is selected on arrival. */
  const roleYears = [...new Set(D.roles.flatMap((r) => { const a = yr(r.start), b = r.end ? yr(r.end) : Math.max(NOW_YEAR, a); return Array.from({ length: b - a + 1 }, (_, k) => a + k); }))].sort((a, b) => b - a);
  const setYear = (y) => {
    activeYear = roleYears.includes(Number(y)) ? Number(y) : "All";
    $("yearChips").querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.year === String(activeYear))));
    renderRoles();
  };
  const defaultYear = roleYears.find((y) => D.roles.some((r) => activeIn(r, y))) || "All";
  activeYear = defaultYear;
  ["All", ...roleYears].forEach((y) => {
    const b = h("button", { class: "chip", type: "button", "data-year": String(y), "aria-pressed": String(String(y) === String(activeYear)), text: y === "All" ? "All years" : String(y) });
    b.addEventListener("click", () => setYear(y));
    $("yearChips").append(b);
  });
  window.setYearFilter = setYear;
  /* External callers (constellation, focus chips) want every year of that unit. */
  window.setUnitFilter = (u) => {
    activeYear = "All";
    $("yearChips").querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.year === "All")));
    setUnit(u);
  };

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
  window.addEventListener("beforeprint", () => { document.querySelectorAll(".year__more").forEach((m) => (m.hidden = false)); document.querySelectorAll("details").forEach((d) => (d.open = true)); });

  /* ---------- Events: self-moving carousel ---------- */
  const evType = (r) =>
    /chair|organi[sz]er|secretar|coordinator|representative/i.test(r) ? "Leadership"
    : /speaker/i.test(r) ? "Speaker"
    : /competitor/i.test(r) ? "Competitor"
    : /ambassador/i.test(r) ? "Ambassador" : "Participant";
  const EV_RANK = { Leadership: 0, Speaker: 1, Competitor: 2, Ambassador: 3, Participant: 4 };

  const buildEventCarousel = () => {
    const track = $("eventTrack"), car = $("eventCar");
    const evs = D.events.map((e, i) => ({ e, i, t: evType(e.role) })).sort((a, b) => EV_RANK[a.t] - EV_RANK[b.t] || a.i - b.i);
    const n = evs.length;
    const cards = evs.map(({ e, t }, k) =>
      h("article", { class: `evc evc--${t.toLowerCase()}`, "aria-label": `${k + 1} of ${n}` },
        h("div", { class: "evc__top" }, h("span", { class: "evc__type", text: t }), h("span", { class: "evc__no", text: String(k + 1).padStart(2, "0") })),
        h("h3", { class: "evc__name", text: e.name }),
        h("p", { class: "evc__role", text: e.role })));
    track.append(...cards);

    let idx = 0, playing = !reduced, hovering = false, inView = false, holdUntil = 0;
    const count = $("carCount"), fill = $("carFill"), play = $("carPlay");
    const centre = (i, behavior) => {
      const c = cards[i];
      track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: reduced ? "auto" : behavior });
    };
    let raf = 0;
    const paint = () => {
      raf = 0;
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = 1e9;
      cards.forEach((c, i) => {
        const d = c.offsetLeft + c.offsetWidth / 2 - mid, a = Math.abs(d);
        if (a < bd) { bd = a; best = i; }
        const k = Math.min(1, a / (track.clientWidth * 0.5));
        c.style.setProperty("--s", (1 - 0.1 * k).toFixed(3));
        c.style.setProperty("--o", (1 - 0.5 * k).toFixed(3));
        c.style.setProperty("--r", `${(Math.sign(d) * -12 * k).toFixed(1)}deg`);
      });
      idx = best;
      count.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
      fill.style.width = `${((idx + 1) / n) * 100}%`;
    };
    track.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
    const hold = (ms = 6000) => { holdUntil = performance.now() + ms; };
    const go = (i) => { hold(); centre((i + n) % n, "smooth"); };
    $("carPrev").addEventListener("click", () => go(idx - 1));
    $("carNext").addEventListener("click", () => go(idx + 1));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
    });
    ["pointerdown", "wheel", "touchstart"].forEach((ev) => track.addEventListener(ev, () => hold(), { passive: true }));
    car.addEventListener("pointerenter", () => { hovering = true; });
    car.addEventListener("pointerleave", () => { hovering = false; });
    play.hidden = reduced;
    play.textContent = playing ? "Pause" : "Play";
    play.addEventListener("click", () => {
      playing = !playing;
      play.textContent = playing ? "Pause" : "Play";
      play.setAttribute("aria-pressed", String(!playing));
      play.setAttribute("aria-label", playing ? "Pause autoplay" : "Start autoplay");
    });
    new IntersectionObserver((es) => { inView = es[0].isIntersecting; }).observe(car);
    setInterval(() => {
      if (!playing || hovering || !inView || document.hidden || performance.now() < holdUntil || car.contains(document.activeElement)) return;
      const next = idx + 1;
      if (next >= n) centre(0, "auto"); else centre(next, "smooth");
    }, 3200);
    const settle = () => { centre(idx, "auto"); paint(); };
    window.addEventListener("resize", settle);
    requestAnimationFrame(settle);
    window.addEventListener("load", settle);
  };
  buildEventCarousel();

  /* ---------- Recognition: trophy shelf ---------- */
  const star = () => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "trophy__star");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8 6.6 19.7l1-6.1L3.2 9.3l6.1-.9z");
    svg.append(path);
    return svg;
  };
  const CAT = { individual: "Individual award", chapter: "Chapter award", competitive: "Competitive result" };
  const CAT_ORDER = ["individual", "chapter", "competitive"];
  const awardBox = $("awardDetail");
  const trophies = [];
  const showAward = (a) => {
    trophies.forEach((t) => t.btn.setAttribute("aria-pressed", String(t.a === a)));
    awardBox.replaceChildren(
      h("div", { class: "award__when" }, a.when, a.category && CAT[a.category] ? h("span", { class: "award__cat", text: CAT[a.category] }) : null),
      h("h3", { class: "award__t", text: a.title }),
      a.detail ? h("p", { class: "award__d", text: a.detail }) : null,
      a.roleId ? h("a", { class: "award__link", href: `#${a.roleId}`, text: "See the role →" }) : null);
    awardBox.classList.remove("is-in"); void awardBox.offsetWidth; awardBox.classList.add("is-in");
  };
  const awardList = D.awards.map((a, i) => ({ a, i })).sort((x, y) => (CAT_ORDER.indexOf(x.a.category) + 1 || 9) - (CAT_ORDER.indexOf(y.a.category) + 1 || 9) || x.i - y.i).map((x) => x.a);
  awardList.forEach((a, i) => {
    const btn = h("button", { class: `trophy trophy--${a.tone || "blue"}`, type: "button", "aria-pressed": "false" },
      h("span", { class: "trophy__ribbon", "aria-hidden": "true" }),
      h("span", { class: "trophy__disc" }, star(), h("span", { class: "trophy__year", text: a.when.replace(" mandate", "") }), h("span", { class: "trophy__shine", "aria-hidden": "true" })),
      h("span", { class: "trophy__plaque", text: a.title }));
    btn.addEventListener("click", () => showAward(a));
    tilt(btn, 9);
    trophies.push({ a, btn });
    $("medals").append(reveal(h("div", { class: "trophy__cell" }, btn, a.category && CAT[a.category] ? h("span", { class: "trophy__cat", text: CAT[a.category] }) : null), i * 0.09));
  });
  if (awardList.length) showAward(awardList[0]);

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
  if (P.photo) { $("aboutImg").src = P.photo.src; $("aboutImg").alt = P.photo.alt; }
  $("photoCap").textContent = `${P.location} · IEEE volunteer since ${P.volunteeringSince}`;
  $("bio").textContent = P.bio || "";

  units.filter((u) => u !== "Other").forEach((u) => {
    const nRoles = D.roles.filter((r) => r.units.includes(u)).length;
    const b = h("button", { type: "button", class: "focus__chip", title: (P.unitNames && P.unitNames[u]) || u },
      h("b", { text: u }), h("span", { text: String(nRoles) }));
    b.addEventListener("click", () => { window.setUnitFilter(u); $("volunteering").scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); });
    $("focus").append(b);
  });

  P.education.forEach((e, i) =>
    $("eduList").append(reveal(h("li", null, h("div", { class: "edu__school", text: e.school }), h("div", { class: "edu__degree", text: e.degree }), e.when && h("div", { class: "edu__when", text: e.when })), i * 0.07))
  );

  const LEVEL = { native: 1, c2: 0.95, c1: 0.85, b2: 0.7, b1: 0.5, a2: 0.35, a1: 0.2, n1: 0.8, n2: 0.6, n3: 0.4, n4: 0.25, n5: 0.15 };
  const ringSvg = (frac) => {
    const ns = "http://www.w3.org/2000/svg", C = 2 * Math.PI * 34;
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 80 80"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "ring__svg");
    const mk = (cls) => { const c = document.createElementNS(ns, "circle"); c.setAttribute("cx", "40"); c.setAttribute("cy", "40"); c.setAttribute("r", "34"); c.setAttribute("class", cls); return c; };
    const fg = mk("ring__fg");
    fg.style.setProperty("--c", C.toFixed(1)); fg.style.setProperty("--off", (C * (1 - frac)).toFixed(1));
    svg.append(mk("ring__bg"), fg);
    return svg;
  };
  P.languages.forEach((l, i) => {
    const frac = LEVEL[l.level.toLowerCase()] ?? 0.5;
    $("langList").append(reveal(h("li", { class: "ring" },
      h("div", { class: "ring__dial" }, ringSvg(frac), h("span", { class: "ring__lvl", text: l.level })),
      h("span", { class: "ring__name", text: l.name })), i * 0.06));
  });

  const mail = `${P.email.user}@${P.email.domain}`;
  const copyBtn = h("button", { class: "btn btn--solid", type: "button", text: "Copy email" });
  copyBtn.addEventListener("click", async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(mail); ok = true; } catch (_) {
      const t = h("textarea", { "aria-hidden": "true" }); t.value = mail; document.body.append(t); t.select();
      try { ok = document.execCommand("copy"); } catch (_) {} t.remove();
    }
    copyBtn.textContent = ok ? "Copied ✓" : mail;
    setTimeout(() => { copyBtn.textContent = "Copy email"; }, 2000);
  });
  const askBtn = h("button", { class: "btn btn--ghost-on-dark btn--ask", type: "button" },
    P.avatar ? h("img", { src: P.avatar, alt: "", width: "24", height: "24" }) : null, "Ask the assistant");
  askBtn.addEventListener("click", () => window.dispatchEvent(new CustomEvent("assistant:open")));
  $("contactLinks").append(
    copyBtn,
    h("a", { class: "btn btn--ghost-on-dark", href: `mailto:${mail}`, text: "Send an email" }),
    h("a", { class: "btn btn--ghost-on-dark", href: P.linkedin, target: "_blank", rel: "noopener noreferrer", text: "LinkedIn ↗" }),
    askBtn
  );
  $("contactLoc").textContent = P.location;

  /* Fade-in for whole blocks */
  document.querySelectorAll(".section__head, .controls, .globe-wrap, .about, .cta-panel, .stats__grid, .sub, .car").forEach((n) => reveal(n));

  renderRoles();

  /* Deep link: /#<role-id> opens that role (clearing a filter that hides it). */
  const openFromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    let node = document.getElementById(id);
    if (!node && D.roles.some((r) => r.id === id)) { activeUnit = "All"; $("chips").querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.unit === "All"))); setYear("All"); node = document.getElementById(id); }
    const hiddenBox = node && node.closest(".year__more");
    if (hiddenBox && hiddenBox.hidden) hiddenBox.parentElement.querySelector(".more").click();
    if (node && node.classList.contains("dcard")) {
      const host = $("ambassador");
      if (host._go) host._go(id);
      host.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
      return;
    }
    if (node && node.tagName === "DETAILS") {
      node.open = true;
      node.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    }
  };
  openFromHash();
  window.addEventListener("hashchange", openFromHash);
})();
