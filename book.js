/* book.js — renders the story from roles.js, profile.js and story.js. No dependencies. */
(() => {
  "use strict";

  const D = PORTFOLIO, P = PROFILE, S = STORY;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  /* Placeholders only show when previewing: add ?placeholders to the address, or open the file locally. */
  const SHOW_PH = /placeholders/.test(location.search) || location.protocol === "file:";
  const NOW_YEAR = new Date().getFullYear();
  let tourOn = false;

  /* Text always goes through textContent, never innerHTML. */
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
  const yr = (v) => parseInt(String(v).slice(0, 4), 10);
  const isCurrent = (r) => !r.end;
  const activeIn = (r, y) => y >= yr(r.start) && y <= (r.end ? yr(r.end) : Math.max(NOW_YEAR, yr(r.start)));
  const scrollOpts = (block = "start") => ({ block, behavior: reduced ? "auto" : "smooth" });

  /* ---------- Reveal on scroll, count-up, tilt ---------- */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1, rootMargin: "0px 0px -6% 0px" })
    : null;
  const reveal = (node, delay = 0) => {
    node.classList.add("reveal");
    if (delay) node.style.setProperty("--d", `${delay}s`);
    io ? io.observe(node) : node.classList.add("in");
    return node;
  };
  setTimeout(() => document.querySelectorAll(".reveal:not(.in)").forEach((n) => n.classList.add("in")), 4000);
  const countUp = (node, to) => {
    if (reduced) return;
    node.textContent = "0";
    const go = () => {
      const t0 = performance.now(), dur = 900;
      const step = (now) => { const p = Math.min(1, (now - t0) / dur); node.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); go(); } }).observe(node);
  };
  const tilt = (node, max = 8) => {
    if (reduced || !finePointer) return;
    node.addEventListener("pointermove", (e) => {
      const r = node.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      node.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`); node.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
    });
    node.addEventListener("pointerleave", () => { node.style.setProperty("--ry", "0deg"); node.style.setProperty("--rx", "0deg"); });
  };

  /* ---------- Header, cover, footer ---------- */
  $("markName").textContent = P.name;
  $("nameFirst").textContent = P.firstLine; $("nameLast").textContent = P.lastLine;
  $("coverSub").textContent = S.cover;
  $("footLine").textContent = `© ${NOW_YEAR} ${P.name}`;
  if (S.footerQuote && S.footerQuote.text) { const q = $("footQuote"); q.hidden = false; q.textContent = `“${S.footerQuote.text}”` + (S.footerQuote.by ? ` — ${S.footerQuote.by}` : ""); }
  /* If an image file cannot be loaded (for example the img/ folder was not uploaded), fall back to the embedded copy. */
  const withFallback = (img, key) => { img.addEventListener("error", () => { if ((typeof INLINE_IMG !== "undefined") && INLINE_IMG[key] && img.src !== INLINE_IMG[key]) img.src = INLINE_IMG[key]; }, { once: true }); };
  [$("tourImg"), $("tourFace")].forEach((i) => { withFallback(i, "avatar"); if (P.avatar) i.src = asset(P.avatar); });
  [
    [P.volunteeringSince, "Since", false],
    [D.roles.length, "IEEE roles", true],
    [D.flagships.length, "Flagship conferences", true],
    [D.awards.length, "Awards", true]
  ].forEach(([v, label, anim]) => {
    const dd = h("dd", { text: String(v) });
    $("stats").append(h("div", null, h("dt", { text: label }), dd));
    if (anim) countUp(dd, v);
  });

  /* ---------- Society badges ---------- */
  const badge = (u) => {
    const src = P.unitLogos && P.unitLogos[u] && asset(P.unitLogos[u]);
    return h("span", { class: "ubadge", "data-unit": u, title: (P.unitNames && P.unitNames[u]) || u },
      src ? h("img", { src, alt: "", loading: "lazy" }) : h("span", { class: "ubadge__txt", text: u === "DataPort" ? "DP" : u === "Other" ? "·" : u }));
  };
  const badges = (units) => h("span", { class: "ubadges", "aria-hidden": "true" }, units.slice(0, 2).map(badge));

  /* ---------- Role cards (used in the chapters and in the index) ---------- */
  const roleCard = (r, opts = {}) => {
    const cur = isCurrent(r);
    const peek = r.highlights.map((x) => x.label).join(" · ");
    const summary = h("summary", null, badges(r.units),
      h("div", null,
        h("div", { class: "rc__meta" }, h("span", { text: r.period }), cur && h("span", { class: "badge", text: "Current" })),
        h("div", { class: "rc__title", text: r.title }), h("div", { class: "rc__org", text: r.org }), h("div", { class: "rc__peek", text: peek })));
    const list = h("ul", null, r.highlights.map((x) => h("li", null, h("strong", { text: x.label }), h("span", { text: x.text }))));
    const links = r.links && r.links.length ? h("div", { class: "rc__links" }, r.links.map((l) => h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: `${l.label} ↗` }))) : null;
    return h("details", { class: "rc" + (cur ? " rc--current" : "") + (r.kind === "ambassador" ? " rc--amb" : ""), id: opts.idPrefix ? opts.idPrefix + r.id : r.id }, summary, h("div", { class: "rc__body" }, list, links));
  };

  /* ---------- Years that get a chapter ---------- */
  const awardYear = (a) => yr(a.when);
  const yearSet = new Set();
  D.roles.forEach((r) => yearSet.add(yr(r.start)));
  D.events.forEach((e) => e.year && yearSet.add(e.year));
  D.flagships.forEach((f) => yearSet.add(f.year));
  D.awards.forEach((a) => yearSet.add(awardYear(a)));
  Object.keys(S.chapters).forEach((y) => yearSet.add(Number(y)));
  const years = [...yearSet].filter(Boolean).sort((a, b) => a - b);
  /* The home page shows only the newest chapter; /2024/ shows that year's chapter on its own page. */
  const pageYearRaw = document.documentElement.dataset.chapter || (location.pathname.match(/^\/(20\d\d)\/?$/) || [])[1];
  const pageYear = pageYearRaw && years.includes(Number(pageYearRaw)) ? Number(pageYearRaw) : null;
  const isYearPage = pageYear !== null;
  const shownYear = isYearPage ? pageYear : years[years.length - 1];
  const yearIdx = years.indexOf(shownYear);
  if (isYearPage) {
    document.body.classList.add("is-year");
    ["cover", "events", "recognition", "development", "endorsements", "about", "next"].forEach((id) => { const n = document.getElementById(id); if (n) n.hidden = true; });
    const c0 = S.chapters[shownYear] || {};
    document.title = `${shownYear}${c0.title ? `: ${c0.title}` : ""} · ${P.name}`;
  }

  /* ---------- Contents drawer + chapter pager ---------- */
  const drawer = $("drawer"), scrim = $("scrim"), tocBtn = $("tocBtn");
  const decadeOf = (y) => Math.floor(y / 5) * 5;
  const closeDrawer = (refocus = true) => {
    drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); drawer.inert = true; scrim.hidden = true;
    tocBtn.setAttribute("aria-expanded", "false"); document.body.classList.remove("drawer-open"); if (refocus) tocBtn.focus();
  };
  const openDrawer = () => {
    drawer.inert = false; drawer.setAttribute("aria-hidden", "false"); drawer.classList.add("open"); scrim.hidden = false;
    tocBtn.setAttribute("aria-expanded", "true"); document.body.classList.add("drawer-open");
    const cur = drawer.querySelector('[aria-current="true"]') || drawer.querySelector("a"); if (cur) cur.focus({ preventScroll: true });
  };
  const goTo = (href) => {
    closeDrawer(false);
    if (!href.startsWith("#")) { location.href = href; return; }
    if ($("indexView").hidden === false) setMode("story");
    const id = href.slice(1), node = $(id);
    if (node && !node.hidden) { node.scrollIntoView(scrollOpts()); history.replaceState(null, "", href); }
  };
  (() => {
    const body = $("drawerBody");
    const link = (href, label, extra) => { const a = h("a", { href, "data-go": href }, label, extra || null); a.addEventListener("click", (e) => { e.preventDefault(); goTo(href); }); return a; };
    const latest = years[years.length - 1];
    body.append(h("p", { class: "drawer__lat" }, link(`/${latest}/`, h("span", null, "Latest chapter"), h("b", { text: String(latest) }))));
    body.append(h("p", { class: "drawer__h", text: "Chapters" }));
    const groups = new Map();
    years.forEach((y) => { const g = decadeOf(y); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(y); });
    const many = years.length > 8;
    groups.forEach((ys, g) => {
      const row = h("ol", { class: "drawer__years" }, ys.map((y) => h("li", null, link(`/${y}/`, h("b", { text: String(y) }), h("span", { text: (S.chapters[y] || {}).title || "" })))));
      body.append(many ? h("div", { class: "drawer__grp" }, h("p", { class: "drawer__g", text: `${g}–${g + 4}` }), row) : row);
    });
    body.append(h("p", { class: "drawer__h", text: "Sections" }));
    const secs = [["cover", "Cover"], ["events", "Programs & conferences"], ["recognition", "Recognition"], ["development", "Leadership development"], ["endorsements", "In their words"], ["about", "About me"], ["next", "Next chapter & contact"]];
    body.append(h("ul", { class: "drawer__secs" }, secs.filter(([id]) => { const n = $(id); return n && (isYearPage || !n.hidden); }).map(([id, t]) => h("li", null, link(isYearPage ? `/#${id}` : `#${id}`, t)))));
    body.append(h("p", { class: "drawer__h", text: "Looking for one role?" }));
    const ixl = h("button", { type: "button", class: "drawer__ix", text: "Open the searchable Index →" });
    ixl.addEventListener("click", () => { closeDrawer(false); if (isYearPage) { location.href = "/#volunteering"; return; } setMode("index"); scrollTo({ top: 0, behavior: "auto" }); });
    body.append(ixl);
  })();
  tocBtn.addEventListener("click", () => (drawer.classList.contains("open") ? closeDrawer() : openDrawer()));
  $("drawerX").addEventListener("click", () => closeDrawer());
  scrim.addEventListener("click", () => closeDrawer());
  addEventListener("keydown", (e) => { if (e.key === "Escape" && drawer.classList.contains("open")) closeDrawer(); });
  const paintDrawer = (cur) => drawer.querySelectorAll("[data-go]").forEach((a) => a.setAttribute("aria-current", String(a.dataset.go === cur)));

  /* ---------- Chapters ---------- */
  const CAT = { individual: "Award", chapter: "Special recognition · Chapter", competitive: "Special recognition · Contest" };
  const chapterEls = [];
  const flagsOf = (y) => D.flagships.filter((f) => f.year === y);
  const countryOf = (f) => f.place.split(",").pop().trim();
  const flagSvg = (country) => {
    const src = typeof FLAGS !== "undefined" && FLAGS[country]; const box = h("span", { class: "gift__flag", role: "img", "aria-label": `Flag of ${country}` });
    if (src) { const t = document.createElement("template"); t.innerHTML = src; box.append(t.content); } else box.append(h("span", { class: "gift__noflag", text: country.slice(0, 2).toUpperCase() }));
    return box;
  };
  /* A "chocolate box": closed, it shows only the city; when the cursor swipes over it (or on tap, or with the keyboard) the lids open. */
  function giftBox(f) {
    const country = countryOf(f), city = f.place.split(",")[0];
    const go = h("button", { class: "gift__go", type: "button", text: "Show on globe" });
    go.addEventListener("click", (e) => { e.stopPropagation(); window.dispatchEvent(new CustomEvent("globe:select", { detail: f.id })); });
    const box = h("div", { class: "gift", "data-flag": f.id, tabindex: "0", role: "group", "aria-label": `${f.name}, ${f.place}, ${f.year}` },
      h("div", { class: "gift__in" }, flagSvg(country), h("b", { class: "gift__name", text: f.name.replace(/^IEEE /, "") }), h("span", { class: "gift__place", text: f.place }), h("span", { class: "gift__meta", text: `${f.year} · Attended` }), go),
      h("div", { class: "gift__lid gift__lid--l", "aria-hidden": "true" }), h("div", { class: "gift__lid gift__lid--r", "aria-hidden": "true" }),
      h("div", { class: "gift__tag", "aria-hidden": "true" }, h("small", { text: `Flagship · ${f.year}` }), h("b", { text: city })));
    /* Touch screens have no hover: a tap toggles the box. */
    box.addEventListener("click", () => { if (!finePointer) box.classList.toggle("is-open"); });
    box.addEventListener("keydown", (e) => { if (e.target === box && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); box.classList.toggle("is-open"); } });
    return box;
  }

  years.forEach((y) => {
    const c = S.chapters[y] || {};
    const lead = D.roles.filter((r) => r.kind === "leadership" && yr(r.start) === y).sort((a, b) => (a.start < b.start ? -1 : 1));
    const amb = D.roles.filter((r) => r.kind === "ambassador" && yr(r.start) === y).sort((a, b) => (a.start < b.start ? -1 : 1));
    const flags = flagsOf(y);
    const awards = D.awards.filter((a) => awardYear(a) === y);
    const evs = D.events.filter((e) => e.year === y);
    const spots = S.initiatives.filter((i) => i.year === y && (!i.placeholder || SHOW_PH));
    const photos = S.photos.filter((p) => p.year === y && (!p.placeholder || SHOW_PH));

    const share = h("button", { class: "chap__share", type: "button", text: "Copy link" });
    share.addEventListener("click", async () => {
      const url = `${location.origin === "null" ? "" : location.origin}/${y}/`;
      let ok = false;
      try { await navigator.clipboard.writeText(url); ok = true; } catch (_) {}
      share.textContent = ok ? "Copied ✓" : url;
      setTimeout(() => { share.textContent = "Copy link"; }, 2000);
    });

    const el = h("article", { class: "chap", id: `y${y}`, "data-year": String(y), "aria-label": `Chapter ${y}` },
      h("div", { class: "chap__num", "aria-hidden": "true", text: String(y) }),
      h("p", { class: "chap__label" }, c.label || "Chapter", share),
      h("h3", { text: c.title ? `${y}: ${c.title}` : String(y) }),
      c.lede ? h("p", { class: "chap__lede", text: c.lede }) : null);

    const nums = [[lead.length + amb.length, "roles"], [evs.length, "events"], [flags.length, "flagship conferences"], [awards.length, "awards"]].filter(([n]) => n > 0);
    el.append(h("dl", { class: "yn", "aria-label": `${y} in numbers` }, nums.map(([n, l]) => h("div", null, h("dd", { text: String(n) }), h("dt", { text: l })))));
    if (lead.length) { el.append(h("h4", { class: "chap__h", text: "Roles" }), h("div", { class: "rcs" }, lead.map((r) => reveal(roleCard(r))))); }
    if (amb.length) { el.append(h("h4", { class: "chap__h", text: "Ambassador roles" }), h("div", { class: "rcs" }, amb.map((r) => reveal(roleCard(r))))); }

    if (flags.length) {
      const stamps = h("div", { class: "gifts" }, flags.map((f) => giftBox(f)));
      el.append(h("h4", { class: "chap__h", text: "Flagship conferences" }), stamps);
    }
    if (awards.length) {
      el.append(h("h4", { class: "chap__h", text: awards.every((a) => a.category !== "individual") ? "Special recognitions" : "Recognition" }));
      awards.forEach((a) => el.append(h("div", { class: "ab" + (a.tone === "blue" ? " ab--blue" : "") },
        h("span", { class: "ab__medal", text: String(awardYear(a)) }),
        h("div", null, h("small", { text: CAT[a.category] || "Recognition" }), h("b", { text: a.title })),
        h("a", { href: "#recognition", text: "Details" }))));
    }
    if (evs.length) {
      el.append(h("h4", { class: "chap__h", text: "Programs & conferences" }),
        h("ul", { class: "chips-ev" }, evs.map((e) => h("li", null, h("b", { text: e.name }), " ", h("span", { text: `· ${e.role}` })))));
    }
    if (spots.length) {
      el.append(h("h4", { class: "chap__h", text: "Initiatives & community impact" }));
      spots.forEach((i) => el.append(h("div", { class: "spot" + (i.placeholder ? " spot--ph" : "") },
        h("small", { text: i.placeholder ? "Spotlight · details to come" : "Spotlight" }), h("h5", { text: i.title }),
        i.role ? h("p", { text: i.role }) : null, i.summary ? h("p", { text: i.summary }) : null,
        i.results && i.results.length ? h("ul", null, i.results.map((x) => h("li", { text: x }))) : null,
        i.links && i.links.length ? h("div", { class: "rc__links" }, i.links.map((l) => h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: `${l.label} ↗` }))) : null)));
    }
    if (photos.length) {
      el.append(h("h4", { class: "chap__h", text: "Photos" }),
        h("div", { class: "photos" }, photos.map((p) => {
          if (p.placeholder || !p.src) return h("div", { class: "photo photo--ph", text: "photo" });
          const b = h("button", { class: "photo", type: "button", "aria-label": `Open photo: ${p.caption || ""}` }, h("img", { src: asset(p.src), alt: p.caption || "", loading: "lazy" }));
          b.addEventListener("click", () => openLightbox(p));
          return b;
        })));
    }
    if (y === shownYear) chapterEls.push(el);
  });
  $("chapterList").append(...chapterEls);
  const yTitle = (y) => (S.chapters[y] || {}).title || "";
  if (isYearPage) {
    const prev = years[yearIdx - 1], next = years[yearIdx + 1];
    const nav = h("nav", { class: "chapnav", "aria-label": "Other chapters" },
      prev ? h("a", { class: "chapnav__a", href: `/${prev}/` }, h("small", { text: "← Previous chapter" }), h("b", { text: String(prev) }), h("span", { text: yTitle(prev) })) : h("span"),
      h("button", { class: "chapnav__all", type: "button", text: "All chapters" }),
      next ? h("a", { class: "chapnav__a chapnav__a--r", href: `/${next}/` }, h("small", { text: "Next chapter →" }), h("b", { text: String(next) }), h("span", { text: yTitle(next) })) : h("a", { class: "chapnav__a chapnav__a--r", href: "/" }, h("small", { text: "Back to the book" }), h("b", { text: "Home" }), h("span", { text: "Programs, recognition and about" })));
    nav.querySelector(".chapnav__all").addEventListener("click", () => openDrawer());
    $("chapters").after(nav);
  } else if (years.length > 1) {
    const j = h("aside", { class: "journey" },
      h("p", { class: "journey__k", text: "The full journey" }),
      h("h3", { text: `${years.length} chapters, ${years[0]} to ${years[years.length - 1]}` }),
      h("p", { text: "This page shows only the latest chapter. Every earlier year has a chapter of its own." }),
      h("button", { class: "btn btn--gold", type: "button", text: "Access the full volunteering journey" }));
    j.querySelector("button").addEventListener("click", () => openDrawer());
    $("chapters").after(j);
  }

  /* ---------- Chapter-driven globe ---------- */
  const chapCanvas = $("chapGlobe"), cover = $("coverGlobe");
  let chapGlobe = null, coverGlobe = null;
  if (window.IeeeGlobe) {
    coverGlobe = new IeeeGlobe(cover, { spin: true, scale: 0.34, lat: 22, lng: 5 });
    chapGlobe = new IeeeGlobe(chapCanvas, { scale: 0.43, label: true, lat: PROFILE.home.lat - 5, lng: PROFILE.home.lng });
  }
  let activeYear = null, cycle = 0, cycleTimer = 0, pinnedUntil = 0;
  const cap = $("chapCap");
  const showFlag = (f) => {
    if (chapGlobe) chapGlobe.focus(f.lat - 4, f.lng);
    cap.replaceChildren(h("b", { text: String(f.year) }), ` · ${f.place} · ${f.name}`);
    document.querySelectorAll(".gift").forEach((s) => s.classList.toggle("on", s.dataset.flag === f.id));
  };
  const setActive = (y) => {
    if (y === activeYear) return;
    activeYear = y; clearInterval(cycleTimer); cycle = 0;
    const flags = flagsOf(y);
    if (chapGlobe) chapGlobe.setState({ upTo: y, hl: flags.map((f) => f.id) });
    document.querySelectorAll(".gift").forEach((s) => s.classList.remove("on"));
    if (!flags.length) {
      if (chapGlobe) chapGlobe.focus(PROFILE.home.lat - 5, PROFILE.home.lng);
      cap.replaceChildren(h("b", { text: String(y) }), ` · Home base: ${PROFILE.home.city}`);
      return;
    }
    showFlag(flags[0]);
    if (flags.length > 1 && !reduced) cycleTimer = setInterval(() => { if (performance.now() < pinnedUntil) return; cycle = (cycle + 1) % flags.length; showFlag(flags[cycle]); }, 4600);
  };
  window.addEventListener("globe:select", (e) => {
    const f = D.flagships.find((x) => x.id === e.detail); if (!f) return;
    const chap = $(`y${f.year}`);
    if (!chap) { location.href = `/${f.year}/`; return; }
    if (chap && !(activeYear === f.year)) chap.scrollIntoView(scrollOpts());
    setActive(f.year); pinnedUntil = performance.now() + 9000; showFlag(f);
  });

  /* Which chapter is in the middle of the screen? Also drives the pager and the drawer. */
  const pgNow = $("pgNow");
  const stopsList = () => [$("cover"), ...chapterEls, $("next")].filter((t) => !t.hidden);
  let ticking = false, tourYear = null;
  const onScroll = () => {
    ticking = false;
    const mid = innerHeight * (innerWidth <= 960 ? 0.6 : 0.42);
    let cur = isYearPage ? chapterEls[0].id : "cover";
    const targets = stopsList();
    for (const t of targets) { if (t.getBoundingClientRect().top <= mid) cur = t.id; }
    const curChap = chapterEls.find((e) => e.id === cur);
    pgNow.textContent = isYearPage ? String(shownYear) : curChap ? curChap.dataset.year : cur === "next" ? "Next" : "Cover";
    $("pager").classList.toggle("is-cover", cur === "cover");
    paintDrawer(curChap ? `/${curChap.dataset.year}/` : `#${cur}`);
    const c = chapterEls.find((e) => e.id === cur);
    if (tourOn && tourYear) return;
    if (c) setActive(Number(c.dataset.year));
    else if (cur === "cover" && chapGlobe) setActive(shownYear);
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  pgNow.addEventListener("click", openDrawer);
  const pgHop = (d) => { const st = stopsList(); let c = 0; st.forEach((t, i) => { if (t.getBoundingClientRect().top <= innerHeight * 0.42 + 4) c = i; }); st[Math.max(0, Math.min(st.length - 1, c + d))].scrollIntoView(scrollOpts()); };
  $("pgPrev").addEventListener("click", () => (isYearPage ? (yearIdx > 0 ? (location.href = `/${years[yearIdx - 1]}/`) : (location.href = "/")) : pgHop(-1)));
  $("pgNext").addEventListener("click", () => (isYearPage ? (yearIdx < years.length - 1 ? (location.href = `/${years[yearIdx + 1]}/`) : (location.href = "/")) : pgHop(1)));
  onScroll();
  if (!activeYear) setActive(shownYear);

  /* ---------- Events carousel ---------- */
  const evType = (r) => /chair|organi[sz]er|secretar|coordinator|representative/i.test(r) ? "Leadership" : /speaker/i.test(r) ? "Speaker" : /competitor/i.test(r) ? "Competitor" : /ambassador/i.test(r) ? "Ambassador" : "Participant";
  const EV_RANK = { Leadership: 0, Speaker: 1, Competitor: 2, Ambassador: 3, Participant: 4 };
  (() => {
    const track = $("eventTrack"), car = $("eventCar");
    const evs = D.events.map((e, i) => ({ e, i, t: evType(e.role) })).sort((a, b) => (a.e.year || 9999) - (b.e.year || 9999) || a.i - b.i);
    const n = evs.length;
    const cards = evs.map(({ e, t }, k) => h("article", { class: `evc evc--${t.toLowerCase()}`, "aria-label": `${k + 1} of ${n}` },
      h("div", { class: "evc__top" }, h("span", { class: "evc__type", text: t }), h("span", { class: "evc__no", text: e.year ? String(e.year) : String(k + 1).padStart(2, "0") })),
      h("h3", { class: "evc__name", text: e.name }), h("p", { class: "evc__role", text: e.role })));
    /* Three copies of the cards make the loop endless: we always sit in the middle copy and jump back invisibly. */
    const all = [...cards, ...cards.map((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); return k; }), ...cards.map((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); return k; })];
    track.append(...all);
    let idx = n, playing = true, hovering = false, inView = false, holdUntil = 0, raf = 0, settleT = 0;
    const count = $("carCount"), fill = $("carFill"), play = $("carPlay");
    const centre = (i, behavior) => { const c = all[i]; track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior }); };
    const paint = () => {
      raf = 0;
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = 1e9;
      all.forEach((c, i) => {
        const d = c.offsetLeft + c.offsetWidth / 2 - mid, a = Math.abs(d);
        if (a < bd) { bd = a; best = i; }
        const k = Math.min(1, a / (track.clientWidth * 0.5));
        c.style.setProperty("--s", (1 - 0.1 * k).toFixed(3)); c.style.setProperty("--o", (1 - 0.5 * k).toFixed(3)); c.style.setProperty("--r", `${(Math.sign(d) * -12 * k).toFixed(1)}deg`);
      });
      idx = best;
      count.textContent = `${String((idx % n) + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
      fill.style.width = `${(((idx % n) + 1) / n) * 100}%`;
    };
    const recentre = () => { if (idx < n || idx >= 2 * n) { idx = (idx % n) + n; centre(idx, "auto"); paint(); } };
    track.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(paint); clearTimeout(settleT); settleT = setTimeout(recentre, 160); }, { passive: true });
    const hold = (ms = 5000) => { holdUntil = performance.now() + ms; };
    const go = (i) => { hold(); centre(i, "smooth"); };
    $("carPrev").addEventListener("click", () => go(idx - 1));
    $("carNext").addEventListener("click", () => go(idx + 1));
    track.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); } });
    ["pointerdown", "wheel", "touchstart"].forEach((ev) => track.addEventListener(ev, () => hold(), { passive: true }));
    /* The carousel pauses only while the cursor is on it. */
    track.addEventListener("pointerenter", () => { hovering = true; }); track.addEventListener("pointerleave", () => { hovering = false; hold(900); });
    play.textContent = "Pause";
    play.addEventListener("click", () => { playing = !playing; play.textContent = playing ? "Pause" : "Play"; play.setAttribute("aria-pressed", String(!playing)); play.setAttribute("aria-label", playing ? "Pause autoplay" : "Start autoplay"); });
    new IntersectionObserver((es) => { inView = es[0].isIntersecting; }).observe(car);
    window.__carStep = () => idx; /* used by the automated tests */
    setInterval(() => {
      if (!playing || hovering || !inView || document.hidden || performance.now() < holdUntil || track.matches(":focus-visible")) return;
      centre(idx + 1, "smooth");
    }, 2800);
    const settle = () => { centre(idx, "auto"); paint(); };
    addEventListener("resize", settle); requestAnimationFrame(settle); addEventListener("load", settle);
  })();

  /* ---------- Recognition shelf ---------- */
  (() => {
    const star = () => {
      const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), path = document.createElementNS(ns, "path");
      svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "trophy__star");
      path.setAttribute("d", "M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8 6.6 19.7l1-6.1L3.2 9.3l6.1-.9z"); svg.append(path); return svg;
    };
    const ORDER = ["individual", "chapter", "competitive"];
    const box = $("awardDetail"), trophies = [];
    const show = (a) => {
      trophies.forEach((t) => t.btn.setAttribute("aria-pressed", String(t.a === a)));
      box.replaceChildren(
        h("div", { class: "award__when" }, a.when, h("span", { class: "award__cat", text: CAT[a.category] || "Recognition" })),
        h("h3", { class: "award__t", text: a.title }), a.detail ? h("p", { class: "award__d", text: a.detail }) : null,
        a.roleId ? h("a", { class: "award__link", href: `#${a.roleId}`, text: "See the role →" }) : null);
      box.classList.remove("is-in"); void box.offsetWidth; box.classList.add("is-in");
    };
    const list = D.awards.map((a, i) => ({ a, i })).sort((x, y) => awardYear(x.a) - awardYear(y.a) || ((ORDER.indexOf(x.a.category) + 1) || 9) - ((ORDER.indexOf(y.a.category) + 1) || 9) || x.i - y.i).map((x) => x.a);
    list.forEach((a, i) => {
      const btn = h("button", { class: `trophy trophy--${a.tone || "blue"}`, type: "button", "aria-pressed": "false" },
        h("span", { class: "trophy__ribbon", "aria-hidden": "true" }),
        h("span", { class: "trophy__disc" }, star(), h("span", { class: "trophy__year", text: a.when.replace(" mandate", "") }), h("span", { class: "trophy__shine", "aria-hidden": "true" })),
        h("span", { class: "trophy__plaque", text: a.title }));
      btn.addEventListener("click", () => show(a)); tilt(btn, 9); trophies.push({ a, btn });
      $("medals").append(reveal(h("div", { class: "trophy__cell" }, btn, h("span", { class: "trophy__cat", text: CAT[a.category] || "Recognition" })), i * 0.08));
    });
    if (list.length) show(list[0]);
  })();

  /* ---------- Development ---------- */
  (() => {
    const root = $("devList"), items = D.development;
    if (!items.length) return;
    const isOn = (d) => /ongoing|current/i.test(d.status);
    const strip = h("div", { class: "road__strip", role: "tablist", "aria-label": "Leadership development milestones" });
    const panel = h("div", { class: "road__panel", role: "tabpanel", "aria-live": "polite" });
    const stops = items.map((d, i) => {
      const t = h("button", { class: "road__stop" + (isOn(d) ? " is-on" : ""), type: "button", role: "tab", id: `road-${i}`, "aria-selected": "false", tabindex: "-1" },
        h("span", { class: "road__dot", "aria-hidden": "true" }), h("span", { class: "road__n", text: String(i + 1).padStart(2, "0") }), h("span", { class: "road__t", text: d.short || d.name }));
      t.addEventListener("click", () => select(i, false));
      return t;
    });
    const select = (i, focus) => {
      const d = items[i];
      stops.forEach((s, k) => { s.setAttribute("aria-selected", String(k === i)); s.tabIndex = k === i ? 0 : -1; s.classList.toggle("is-sel", k === i); });
      panel.setAttribute("aria-labelledby", `road-${i}`);
      panel.replaceChildren(h("p", { class: "road__status" + (isOn(d) ? " road__status--on" : ""), text: d.status }), h("h3", { class: "road__name", text: d.name }), h("p", { class: "road__prov", text: d.provider }),
        h("ul", { class: "road__topics" }, d.topics.map((x) => h("li", { text: x }))),
        d.links.length ? h("div", { class: "rc__links" }, d.links.map((l) => h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: `${l.label} ↗` }))) : null);
      panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
      if (focus) stops[i].focus();
      const s = stops[i]; if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: s.offsetLeft - (strip.clientWidth - s.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
    };
    strip.addEventListener("keydown", (e) => {
      const cur = stops.findIndex((s) => s.getAttribute("aria-selected") === "true");
      const k = e.key === "ArrowRight" || e.key === "ArrowDown" ? cur + 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? cur - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null;
      if (k === null) return; e.preventDefault(); e.stopPropagation(); select(Math.max(0, Math.min(items.length - 1, k)), true);
    });
    strip.append(h("span", { class: "road__line", "aria-hidden": "true" }), ...stops);
    root.append(strip, panel);
    const start = items.findIndex(isOn); select(start >= 0 ? start : items.length - 1, false);
  })();

  /* ---------- Endorsements (hidden until there is something real, or ?placeholders) ---------- */
  const quotes = S.endorsements.filter((q) => !q.placeholder || SHOW_PH);
  if (quotes.length) {
    $("endorsements").hidden = false;
    quotes.forEach((q, i) => $("endList").append(reveal(h("blockquote", { class: "quote" + (q.placeholder ? " quote--ph" : "") },
      h("p", { text: q.quote }), h("footer", null, h("b", { text: q.name }), q.title)), i * 0.08)));
  }

  /* ---------- About ---------- */
  if (P.photo) {
    const im = $("aboutImg"); im.alt = P.photo.alt; withFallback(im, "photo");
    im.addEventListener("error", () => { if (!(typeof INLINE_IMG !== "undefined") || im.src === INLINE_IMG.photo) $("about").querySelector(".about__frame").classList.add("is-mono"); });
    im.src = asset(P.photo.src);
  }
  $("photoCap").textContent = `${P.location} · IEEE volunteer since ${P.volunteeringSince}`;
  $("bio").textContent = P.bio || "";
  const UNIT_ORDER = ["PES", "IAS", "IES", "WIE", "DEIS", "YP", "R8", "DataPort", "Other"];
  const units = UNIT_ORDER.filter((u) => D.roles.some((r) => r.units.includes(u)));
  units.filter((u) => u !== "Other").forEach((u) => {
    const b = h("button", { type: "button", class: "focus__chip", title: (P.unitNames && P.unitNames[u]) || u }, h("b", { text: u }), h("span", { text: String(D.roles.filter((r) => r.units.includes(u)).length) }));
    b.addEventListener("click", () => window.setUnitFilter(u));
    $("focus").append(b);
  });
  P.education.forEach((e, i) => $("eduList").append(reveal(h("li", null, h("div", { class: "edu__school", text: e.school }), h("div", { class: "edu__degree", text: e.degree }), e.when && h("div", { class: "edu__when", text: e.when })), i * 0.07)));
  if (P.research && P.research.length) {
    $("researchBlock").hidden = false; $("researchTitle").textContent = P.researchTitle || "Research experience";
    P.research.forEach((e, i) => $("researchList").append(reveal(h("li", null, h("div", { class: "edu__school", text: e.school }), h("div", { class: "edu__degree", text: e.degree }), e.when && h("div", { class: "edu__when", text: e.when })), i * 0.07)));
  }
  const LEVEL = { native: 1, c2: 0.95, c1: 0.85, b2: 0.7, b1: 0.5, a2: 0.35, a1: 0.2, n1: 0.8, n2: 0.6, n3: 0.4, n4: 0.25, n5: 0.15 };
  const ringSvg = (frac) => {
    const ns = "http://www.w3.org/2000/svg", C = 2 * Math.PI * 34, svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 80 80"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "ring__svg");
    const mk = (cls) => { const c = document.createElementNS(ns, "circle"); c.setAttribute("cx", "40"); c.setAttribute("cy", "40"); c.setAttribute("r", "34"); c.setAttribute("class", cls); return c; };
    const fg = mk("ring__fg"); fg.style.setProperty("--c", C.toFixed(1)); fg.style.setProperty("--off", (C * (1 - frac)).toFixed(1));
    svg.append(mk("ring__bg"), fg); return svg;
  };
  P.languages.forEach((l, i) => $("langList").append(reveal(h("li", { class: "ring" },
    h("div", { class: "ring__dial" }, ringSvg(LEVEL[l.level.toLowerCase()] ?? 0.5), h("span", { class: "ring__lvl", text: l.level })), h("span", { class: "ring__name", text: l.name })), i * 0.06)));

  /* ---------- Next chapter + contact ---------- */
  D.roles.filter((r) => isCurrent(r) && r.now !== false).sort((a, b) => (a.start < b.start ? 1 : -1)).forEach((r, i) =>
    $("nowList").append(reveal(h("li", null, h("a", { href: `#${r.id}` }, h("span", { class: "now__tag", text: `Since ${r.start.slice(0, 4)}` }), h("span", { class: "now__role", text: r.title }), h("span", { class: "now__org", text: r.org }))), i * 0.05)));
  const mail = `${P.email.user}@${P.email.domain}`;
  const copyBtn = h("button", { class: "btn btn--gold", type: "button", text: "Copy email" });
  copyBtn.addEventListener("click", async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(mail); ok = true; } catch (_) {
      const t = h("textarea", { "aria-hidden": "true" }); t.value = mail; document.body.append(t); t.select();
      try { ok = document.execCommand("copy"); } catch (_) {} t.remove();
    }
    copyBtn.textContent = ok ? "Copied ✓" : mail; setTimeout(() => { copyBtn.textContent = "Copy email"; }, 2000);
  });
  const askBtn = h("button", { class: "btn btn--ask", type: "button" }, P.avatar ? h("img", { src: asset(P.avatar), alt: "", width: "26", height: "26" }) : null, "Ask the assistant");
  askBtn.addEventListener("click", () => window.dispatchEvent(new CustomEvent("assistant:open")));
  $("contactLinks").append(copyBtn, h("a", { class: "btn", href: P.linkedin, target: "_blank", rel: "noopener noreferrer", text: "LinkedIn ↗" }), askBtn);
  $("contactLoc").textContent = P.location;
  document.querySelectorAll(".sec__head, .about, .shelf, .car, .cta-panel, .toc__sub").forEach((n) => reveal(n));

  /* ---------- Index mode: every role, searchable ---------- */
  const ix = { unit: "All", year: "All", q: "" };
  const ixYears = [...new Set(D.roles.flatMap((r) => { const a = yr(r.start), b = r.end ? yr(r.end) : Math.max(NOW_YEAR, a); return Array.from({ length: b - a + 1 }, (_, k) => a + k); }))].sort((a, b) => b - a);
  const mkChip = (host, label, key, val) => { const b = h("button", { class: "chip", type: "button", "data-v": String(val), "aria-pressed": String(ix[key] === val), text: label }); b.addEventListener("click", () => { ix[key] = val; host.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.v === String(val)))); renderIndex(); }); host.append(b); };
  ["All", ...ixYears].forEach((y) => mkChip($("yearChips"), y === "All" ? "All years" : String(y), "year", y));
  ["All", ...units].forEach((u) => mkChip($("chips"), u === "All" ? "All units" : (u === "Other" ? "Other events" : u), "unit", u));
  const hay = (r) => [r.title, r.org, r.units.join(" "), r.period, r.highlights.map((x) => `${x.label} ${x.text}`).join(" ")].join(" ").toLowerCase();
  const HAY = new Map(D.roles.map((r) => [r.id, hay(r)]));
  const renderIndex = () => {
    const q = ix.q.trim().toLowerCase();
    const rows = D.roles.filter((r) => (ix.unit === "All" || r.units.includes(ix.unit)) && (ix.year === "All" || activeIn(r, ix.year)) && (!q || q.split(/\s+/).every((w) => HAY.get(r.id).includes(w))))
      .sort((a, b) => (a.start < b.start ? 1 : a.start > b.start ? -1 : 0));
    const host = $("ixList"); host.replaceChildren();
    let last = "";
    rows.forEach((r) => { const y = r.start.slice(0, 4); if (y !== last) { host.append(h("h3", { class: "ixg", text: y })); last = y; } host.append(roleCard(r, { idPrefix: "ix-" })); });
    $("count").textContent = `${rows.length} of ${D.roles.length} roles`;
    $("empty").hidden = rows.length > 0;
    syncToggle();
  };
  const syncToggle = () => { const all = [...$("ixList").querySelectorAll("details")]; $("toggleAll").textContent = all.length && all.every((d) => d.open) ? "Collapse all" : "Expand all"; };
  $("ixList").addEventListener("toggle", syncToggle, true);
  $("toggleAll").addEventListener("click", () => { const all = [...$("ixList").querySelectorAll("details")], open = !all.every((d) => d.open); all.forEach((d) => (d.open = open)); syncToggle(); });
  $("ixSearch").addEventListener("input", (e) => { ix.q = e.target.value; renderIndex(); });

  /* ---------- Story / Index switch ---------- */
  const setMode = (m) => {
    const idx = m === "index";
    $("storyView").hidden = idx; $("indexView").hidden = !idx;
    document.body.classList.toggle("is-index", idx);
    $("modeStory").setAttribute("aria-pressed", String(!idx)); $("modeIndex").setAttribute("aria-pressed", String(idx));
    if (idx) renderIndex();
    if (idx && tourOn) stopTour();
  };
  $("modeStory").addEventListener("click", () => { setMode("story"); scrollTo({ top: 0, behavior: "auto" }); if (location.hash) history.replaceState(null, "", location.pathname); });
  $("modeIndex").addEventListener("click", () => { setMode("index"); scrollTo({ top: 0, behavior: "auto" }); });
  window.setUnitFilter = (u) => {
    ix.unit = u; ix.year = "All"; ix.q = ""; $("ixSearch").value = "";
    $("chips").querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.v === u)));
    $("yearChips").querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.v === "All")));
    setMode("index"); scrollTo({ top: 0, behavior: "auto" });
  };

  /* ---------- Links into the story ---------- */
  const openFromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    if (id === "volunteering") { setMode("index"); scrollTo({ top: 0, behavior: "auto" }); return; }
    if ($("indexView").hidden === false) setMode("story");
    requestAnimationFrame(() => {
      if (/^\d{4}$/.test(id) && years.includes(Number(id))) { if (Number(id) !== shownYear) location.replace(`/${id}/`); else { const c = $(`y${id}`); if (c) c.scrollIntoView(scrollOpts()); } return; }
      const node = $(id); if (!node) return;
      if (node.tagName === "DETAILS") {
        node.open = true; node.scrollIntoView(scrollOpts("center"));
        node.classList.add("is-hit"); setTimeout(() => node.classList.remove("is-hit"), 2600);
      } else node.scrollIntoView(scrollOpts());
    });
  };
  addEventListener("hashchange", openFromHash);
  openFromHash();

  /* Arrow keys move between chapters (left and right), except inside inputs, the carousel and the chat. */
  const stops = () => [$("cover"), ...chapterEls, $("next")].filter((t) => !t.hidden);
  const hopChapter = (dir) => {
    const st = stops(), mid = innerHeight * 0.42;
    let cur = 0; st.forEach((t, i) => { if (t.getBoundingClientRect().top <= mid + 4) cur = i; });
    const nxt = Math.max(0, Math.min(st.length - 1, cur + dir));
    st[nxt].scrollIntoView(scrollOpts());
  };
  addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && !$("indexView").offsetParent) {
      const t = e.target;
      if (t.closest && t.closest("input, textarea, select, .car, .ask, .lightbox, .tour")) return;
      e.preventDefault(); hopChapter(e.key === "ArrowRight" ? 1 : -1);
    }
  });

  /* ---------- Lightbox ---------- */
  let lbFrom = null;
  const lb = $("lightbox");
  function openLightbox(p) { lbFrom = document.activeElement; $("lbImg").src = p.src; $("lbImg").alt = p.caption || ""; $("lbCap").textContent = p.caption || ""; lb.hidden = false; lb.querySelector("button").focus(); }
  const closeLightbox = () => { lb.hidden = true; if (lbFrom) lbFrom.focus(); };
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest(".lightbox__x")) closeLightbox(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeLightbox(); });

  /* ---------- 60-second guided tour ---------- */
  let tourI = 0, tourTimer = 0;
  const tour = $("tour"), DUR = 6500;
  const steps = () => [
    { el: $("cover"), text: S.tour.start },
    ...years.map((y) => ({ el: $("chapters"), year: y, text: S.tour[y] || `${y}` })),
    { el: $("events"), text: S.tour.events }, { el: $("recognition"), text: S.tour.recognition }, { el: $("development"), text: S.tour.development },
    { el: $("about"), text: S.tour.about }, { el: $("next"), text: S.tour.end }
  ].filter((s) => s.el && s.text);
  let TS = [];
  const goStep = (i) => {
    clearTimeout(tourTimer);
    tourI = Math.max(0, Math.min(TS.length - 1, i));
    const s = TS[tourI];
    $("tourText").textContent = s.text;
    tourYear = s.year || null;
    if (s.year) setActive(s.year);
    s.el.scrollIntoView(scrollOpts());
    const fill = $("tourFill");
    fill.style.transition = "none"; fill.style.width = "0";
    if (reduced) { fill.style.width = `${((tourI + 1) / TS.length) * 100}%`; return; }
    void fill.offsetWidth; fill.style.transition = `width ${DUR}ms linear`; fill.style.width = "100%";
    tourTimer = setTimeout(() => { if (tourI >= TS.length - 1) stopTour(); else goStep(tourI + 1); }, DUR);
  };
  const startTour = () => { if (isYearPage) { location.href = "/"; return; } setMode("story"); TS = steps(); tourOn = true; tour.hidden = false; goStep(0); };
  function stopTour() { tourOn = false; tourYear = null; clearTimeout(tourTimer); tour.hidden = true; }
  $("tourBtn").addEventListener("click", startTour);
  $("tourNext").addEventListener("click", () => goStep(tourI + 1));
  $("tourPrev").addEventListener("click", () => goStep(tourI - 1));
  $("tourStop").addEventListener("click", stopTour);
  /* Taking over the scroll yourself ends the tour. */
  ["wheel", "touchmove"].forEach((ev) => addEventListener(ev, () => { if (tourOn) stopTour(); }, { passive: true }));
  addEventListener("keydown", (e) => { if (tourOn && ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Escape"].includes(e.key)) stopTour(); });
})();
