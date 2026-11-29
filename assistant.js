/* assistant.js — a small on-page assistant.
   It answers only from the content of this site (roles.js + profile.js), entirely in the
   browser: nothing is sent anywhere, and it cannot make things up. */
(() => {
  "use strict";

  const D = PORTFOLIO;
  const P = PROFILE;
  const A = Object.assign({ name: "Site assistant", shortName: P.name.split(" ")[0] }, P.assistant || {});
  const who = A.shortName;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ================= Language helpers ================= */
  const PHRASES = [
    [/young professionals?/g, "yp"],
    [/women in engineering/g, "wie"],
    [/power (and )?energy( society)?/g, "pes"],
    [/industry applications?( society)?/g, "ias"],
    [/industrial electronics( society)?/g, "ies"],
    [/data ?port/g, "dataport"],
    [/dielectrics?( and electrical insulation)?( society)?/g, "deis"],
    [/region 8/g, "r8"]
  ];
  const TOKEN_MAP = { chairperson: "chair", chairman: "chair", chairs: "chair", organiser: "organizer", speaker: "speak", speakers: "speak", participant: "participant", participants: "participant", participated: "participant", participate: "participant", participating: "participant" };
  const STOP = new Set("a an the of in on at for to and or is are was were be been do does did what which who whom how when where why tell me about his he him her she their they i you your can could would should please any with from as by it its this that these those there has have had s".split(" "));

  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const canon = (s) => PHRASES.reduce((t, [re, to]) => t.replace(re, to), norm(s));
  const stem = (w) => {
    w = TOKEN_MAP[w] || w;
    if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
    if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
    if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
    return w;
  };
  const tokens = (s) => canon(s).split(" ").filter((w) => w && !STOP.has(w)).map(stem).flatMap((t) => (/^[a-z]{4,}\d+$/.test(t) ? [t, t.replace(/\d+$/, "")] : [t]));

  const UNIT_CODES = Object.keys(P.unitNames || {}).filter((u) => u !== "Other");
  const unitIn = (q) => UNIT_CODES.filter((u) => new RegExp(`\\b${u.toLowerCase()}\\b`).test(q));

  const thisYear = new Date().getFullYear();
  const yearOf = (v) => (v ? Number(String(v).slice(0, 4)) : thisYear);
  const overlaps = (r, y) => Number(r.start.slice(0, 4)) <= y && y <= yearOf(r.end);
  const newest = (list) => list.map((r, i) => ({ r, i })).sort((a, b) => (a.r.start !== b.r.start ? (a.r.start < b.r.start ? 1 : -1) : b.i - a.i)).map((x) => x.r);
  const isCurrent = (r) => !r.end;
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

  /* ================= Knowledge base ================= */
  const docs = [];
  const add = (d) => { d.toks = d.toks.flatMap((t) => tokens(t)); docs.push(d); };

  D.roles.forEach((r) => add({
    type: "role", id: r.id, ref: r,
    toks: [r.title, r.title, r.title, r.org, r.org, r.org, r.units.join(" "), r.period, r.start.slice(0, 4), r.end ? r.end.slice(0, 4) : "present current now", r.kind,
      r.highlights.map((x) => `${x.label} ${x.text}`).join(" ")]
  }));
  D.events.forEach((e) => add({ type: "event", id: e.id, ref: e, toks: [e.name, e.name, e.name, e.role, "conference program event attended"] }));
  D.flagships.forEach((f) => add({ type: "flagship", id: f.id, ref: f, toks: [f.name, f.name, f.name, f.place, f.place, String(f.year), "flagship conference attended"] }));
  D.awards.forEach((a) => add({ type: "award", id: a.id, ref: a, toks: [a.title, a.title, a.title, a.when, a.detail, "award recognition"] }));
  D.development.forEach((d) => add({ type: "dev", id: d.id, ref: d, toks: [d.name, d.name, d.name, d.provider, d.status, d.topics.join(" "), "course program certificate training leadership"] }));
  P.education.forEach((e, i) => add({ type: "edu", id: `edu-${i}`, ref: e, toks: [e.school, e.school, e.degree, e.degree, e.when, "education degree study university school"] }));

  const N = docs.length;
  const df = new Map();
  docs.forEach((d) => new Set(d.toks).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
  const avgdl = docs.reduce((s, d) => s + d.toks.length, 0) / N;
  docs.forEach((d) => { d.tf = new Map(); d.toks.forEach((t) => d.tf.set(t, (d.tf.get(t) || 0) + 1)); });

  const search = (qTokens, filter) => {
    const out = [];
    for (const d of docs) {
      if (filter && !filter(d)) continue;
      let score = 0;
      for (const t of new Set(qTokens)) {
        const f = d.tf.get(t);
        if (!f) continue;
        const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5));
        score += idf * ((f * 2.2) / (f + 1.4 * (0.25 + 0.75 * (d.toks.length / avgdl))));
      }
      if (score > 0) out.push({ d, score });
    }
    return out.sort((a, b) => b.score - a.score);
  };

  /* ================= Answer builders ================= */
  const roleLine = (r) => `${r.title}, ${r.org} (${r.period})`;
  const roleItem = (r) => ({ text: roleLine(r), href: `#${r.id}` });
  const listRoles = (roles, max = 6) => {
    const shown = roles.slice(0, max).map(roleItem);
    return { list: shown, more: Math.max(0, roles.length - max) };
  };
  const withMore = (res, n, what = "more") => { if (n > 0) res.paras.push(`…and ${n} ${what}. Use the filters in the Volunteering section to see them all.`); return res; };

  const roleAnswer = (r) => ({
    paras: [`${who} served as ${r.title} for ${r.org} (${r.period}).`, r.highlights[0].text, ...(r.highlights[1] ? [r.highlights[1].text] : [])],
    links: [{ label: "Open this role", href: `#${r.id}` }, ...(r.links || []).map((l) => ({ label: l.label, href: l.url, external: true }))]
  });
  const docAnswer = (d) => {
    const x = d.ref;
    switch (d.type) {
      case "role": return roleAnswer(x);
      case "event": return { paras: [`${x.name}: ${x.role}.`], links: [{ label: "See all programs", href: "#events" }] };
      case "flagship": {
        const km = flagKm(x);
        return { paras: [`${x.name} took place in ${x.place} (${x.year}), and ${who} attended.${km ? ` That is about ${km.toLocaleString("en-US")} km from ${P.home.city}.` : ""}`], links: [{ label: "Show on the globe", run: () => showFlag(x.id) }] };
      }
      case "award": return { paras: [`${x.title} (${x.when})${x.detail ? `: ${x.detail}.` : "."}`], links: [{ label: "See recognition", href: "#recognition" }, ...(x.roleId ? [{ label: "Related role", href: `#${x.roleId}` }] : [])] };
      case "dev": return { paras: [`${x.name} (${x.provider}). ${x.status}. Topics: ${x.topics.join(", ").toLowerCase()}.`], links: [{ label: "See development", href: "#development" }, ...(x.links || []).map((l) => ({ label: l.label, href: l.url, external: true }))] };
      case "edu": return { paras: [`${x.degree} at ${x.school}${x.when ? ` (${x.when})` : ""}.`], links: [{ label: "See About", href: "#about" }] };
      default: return null;
    }
  };

  const flagKm = (f) => {
    if (typeof f.lat !== "number") return 0;
    const rad = Math.PI / 180, a = P.home, dLat = (f.lat - a.lat) * rad, dLng = (f.lng - a.lng) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(f.lat * rad) * Math.sin(dLng / 2) ** 2;
    const km = Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
    return km < 50 ? 0 : km;
  };
  const showFlag = (id) => {
    document.getElementById("flagships").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    window.dispatchEvent(new CustomEvent("globe:select", { detail: id }));
  };

  const SUGGEST = ["What is he doing now?", "Which awards has he won?", "Where were the flagship conferences?", "How can I contact him?", "Tell me about the TGM 6.0 role", "What does he do in WIE?"];
  const FOLLOW = [
    ["Current roles", "What is he doing now?"], ["Awards", "Which awards has he won?"], ["Flagship conferences", "Where were the flagship conferences?"],
    ["Contact", "How can I contact him?"], ["Education", "What is his education?"], ["Most recent roles", "What are his most recent roles?"]
  ];

  const fallback = () => ({
    paras: [`I can only answer from what is on this site, and I could not find that. I can tell you about ${who}'s IEEE roles, events, awards, conferences, courses and education.`],
    links: [{ label: "Contact", href: "#contact" }]
  });

  /* ================= Intent routing ================= */
  const answer = (raw) => {
    const q = canon(raw);
    const rawN = norm(raw);
    if (!q) return fallback();

    if (/^(hi|hello|hey|salam|bonjour|good (morning|afternoon|evening))\b/.test(rawN) && rawN.split(" ").length <= 4)
      return { paras: [`Hello! I can tell you about ${who}'s IEEE roles, events, awards and conferences. What would you like to know?`] };
    if (/\b(thanks|thank you|merci|great|perfect)\b/.test(rawN) && rawN.split(" ").length <= 5) return { paras: ["You're welcome! Ask me anything else about the site."] };

    if (/\b(phone|whatsapp|address|salary|age|birthday|born|married|religion|politic\w*|passport|home address)\b/.test(rawN))
      return { paras: ["That is not something this site shares. For anything personal or professional, the contact details are the best route."], links: [{ label: "Contact", href: "#contact" }] };

    if (/\b(contact|e mail|email|mail|reach|linkedin|get in touch|write to|message)\b/.test(rawN))
      return { paras: [`You can reach ${who} by email at ${P.email.user}@${P.email.domain}, or through LinkedIn.`], links: [{ label: "Send an email", href: `mailto:${P.email.user}@${P.email.domain}` }, { label: "LinkedIn", href: P.linkedin, external: true }] };

    if (/\b(current|currently|right now|these days|ongoing|at the moment|doing now|doing today)\b|\bnow\b/.test(rawN) && !/\bknow\b/.test(rawN)) {
      const cur = newest(D.roles.filter(isCurrent));
      const res = { paras: [`${who} currently holds ${plural(cur.length, "role")}:`], ...listRoles(cur, 8) };
      return res;
    }

    if (/\b(award|prize|medal|won|win|winner|recognition|recogni[sz]ed|honou?r|distinction)\b/.test(rawN))
      return { paras: [`${who} has ${plural(D.awards.length, "award")} and distinction${D.awards.length === 1 ? "" : "s"}:`], list: D.awards.map((a) => ({ text: `${a.title} (${a.when}${a.category ? ", " + ({ individual: "individual award", chapter: "chapter award", competitive: "competitive result" })[a.category] : ""})`, href: "#recognition" })), links: [{ label: "Open Recognition", href: "#recognition" }] };

    if (/\b(flagship|abroad|countries|country|travel\w*|globe|international trips?)\b/.test(rawN) || /\bwhere\b.*\b(conference|congress|attend)/.test(rawN)) {
      const fl = [...D.flagships].sort((a, b) => b.year - a.year);
      return { paras: [`${who} has attended ${plural(fl.length, "flagship conference")}:`], list: fl.map((f) => ({ text: `${f.name}, ${f.place} (${f.year})` })), links: [{ label: "Show on the globe", run: () => showFlag(fl[0].id) }] };
    }

    if (/\b(educat\w*|study|studied|degree|universit\w*|school|diploma|graduat\w*|academic|enit|mcmaster)\b/.test(rawN))
      return { paras: [`${who}'s education:`], list: P.education.map((e) => ({ text: `${e.degree}, ${e.school}${e.when ? ` (${e.when})` : ""}` })), links: [{ label: "See About", href: "#about" }] };

    if (/\b(languages?|fluent|bilingual|multilingual)\b/.test(rawN) || /\bspeaks?\b.*\b(arabic|french|english|spanish|german|japanese)\b/.test(rawN))
      return { paras: [`${who} speaks ${P.languages.map((l) => `${l.name} (${l.level})`).join(", ")}.`], links: [{ label: "See About", href: "#about" }] };

    if (/\b(course|courses|certificat\w*|training|lead 2|aspire|mckinsey|leadership development|leadership programs?)\b/.test(rawN))
      return { paras: [`Leadership programs and courses:`], list: D.development.map((d) => ({ text: `${d.name} (${d.provider}): ${d.status}` })), links: [{ label: "Open Development", href: "#development" }] };

    if (/\bhow many\b|\bnumber of\b/.test(rawN)) {
      const u = unitIn(q);
      if (u.length) {
        const n = D.roles.filter((r) => u.some((x) => r.units.includes(x))).length;
        return { paras: [`${who} has ${plural(n, "role")} linked to ${u.join(" / ")}.`], links: [{ label: `Filter by ${u[0]}`, run: () => filterUnit(u[0]) }] };
      }
      if (/\b(award|prize|medal)\b/.test(rawN)) return { paras: [`${plural(D.awards.length, "award")}.`] };
      if (/\b(flagship|conference)\b/.test(rawN)) return { paras: [`${plural(D.flagships.length, "flagship conference")}, and ${plural(D.events.length, "program or conference")} in total.`] };
      const lead = D.roles.filter((r) => r.kind === "leadership").length;
      return { paras: [`${plural(D.roles.length, "IEEE role")} in total: ${lead} leadership and ${D.roles.length - lead} ambassador. ${plural(D.roles.filter(isCurrent).length, "role")} ${D.roles.filter(isCurrent).length === 1 ? "is" : "are"} current.`] };
    }

    if (/\b(most recent|latest|newest|last role|recently)\b/.test(rawN)) {
      const res = { paras: [`The most recent roles:`], ...listRoles(newest(D.roles), 4) };
      return res;
    }
    if (/\b(first|earliest|oldest|started|begin|beginning|since when)\b/.test(rawN)) {
      const early = [...D.roles].sort((a, b) => (a.start < b.start ? -1 : 1)).slice(0, 3);
      return { paras: [`${who} has volunteered with IEEE since ${P.volunteeringSince}. The earliest roles listed here:`], list: early.map(roleItem) };
    }

    if (/\b(achievement|proud|highlight|impact|results?|best|biggest|accomplish\w*)\b/.test(rawN)) {
      const chair = D.roles.find((r) => r.id === "2024-ias-pes-jc-chair");
      const paras = chair ? [`A good summary is the 2024 chapter chair mandate: ${chair.highlights[0].text}`, `Recognition includes ${D.awards.slice(0, 2).map((a) => a.title).join(" and ")}.`] : [`Recognition includes ${D.awards.map((a) => a.title).join(", ")}.`];
      return { paras, links: [...(chair ? [{ label: "Open the Chair role", href: `#${chair.id}` }] : []), { label: "See Recognition", href: "#recognition" }] };
    }

    if (/\b(who is|who s|introduce|summary|summari[sz]e|overview|about (him|chehine|iyadh|mohamed|you|yourself))\b|^(tell me about|describe) (him|chehine|iyadh|mohamed)\b|\bwhat (does|do) (he|chehine|iyadh|you) do\b/.test(rawN))
      return { paras: [P.summary[0], `Roles: ${D.roles.length}. Flagship conferences: ${D.flagships.length}. Awards: ${D.awards.length}.`], links: [{ label: "Explore the roles", href: "#volunteering" }] };

    /* Kind of role */
    const kindWords = tokens(raw).filter((t) => !["role", "ieee", "list", "show", "all", "his", "volunteer"].includes(t));
    if (kindWords.length === 1 && (kindWords[0] === "ambassador" || kindWords[0] === "leadership")) {
      const kind = kindWords[0] === "ambassador" ? "ambassador" : "leadership";
      const list = newest(D.roles.filter((r) => r.kind === kind));
      const res = { paras: [`${who} has ${plural(list.length, `${kind} role`)}:`], ...listRoles(list, 7) };
      return withMore(res, res.more);
    }

    /* Units */
    const units = unitIn(q);
    const GENERIC = new Set(["member", "ieee", "role", "volunteer", "involv", "work", "activity", "list", "show", "give", "name", "unit", "society", "position", "responsibility"]);
    const restTokens = tokens(raw).filter((t) => !GENERIC.has(t) && !units.map((u) => u.toLowerCase()).includes(t));
    if (units.length === 1 && restTokens.length === 0) {
      const u = units[0];
      const list = newest(D.roles.filter((r) => r.units.includes(u)));
      if (/\b(what is|what does|stand for|mean)\b/.test(rawN) && !/\b(role|roles|did|do)\b/.test(rawN)) {
        const nm = P.unitNames[u], the = /Society$/.test(nm) ? "the " : "";
        return { paras: [`${u} is ${the}${nm}. ${who} has ${plural(list.length, "role")} linked to it.`], links: [{ label: `Filter by ${u}`, run: () => filterUnit(u) }] };
      }
      if (list.length) {
        const res = { paras: [`${who} has ${plural(list.length, "role")} linked to ${u} (${P.unitNames[u]}):`], ...listRoles(list, 6), links: [{ label: `Filter by ${u}`, run: () => filterUnit(u) }] };
        return withMore(res, res.more);
      }
    }

    /* Years */
    const ym = rawN.match(/\b(20[12]\d)\b/);
    if (ym) {
      const y = Number(ym[1]);
      const rest = tokens(raw).filter((t) => !/^(20[12]\d|role|roles|volunteer|did|do|have|in|during)$/.test(t));
      const inYear = D.roles.filter((r) => overlaps(r, y));
      if (rest.length === 0 && inYear.length) {
        const res = { paras: [`In ${y}, ${who} held ${plural(inYear.length, "role")}:`], ...listRoles(newest(inYear), 7) };
        return withMore(res, res.more);
      }
    }

    /* Retrieval */
    const qt = tokens(raw);
    let hits = search(qt);
    if (ym) hits = hits.filter((h) => h.d.type !== "role" || overlaps(h.d.ref, Number(ym[1])));
    const roleWords = /\b(role|roles|served|position|responsibilit\w+|job|title)\b/.test(rawN);
    hits.forEach((h) => { if (h.d.type === "role") h.score *= roleWords ? 1.6 : 1.25; });
    hits.sort((a, b) => b.score - a.score);
    const top = hits[0];
    if (top && top.score >= 2.1) {
      const res = docAnswer(top.d);
      const related = hits.slice(1, 4).filter((h) => h.d.type === "role" && top.d.type === "role" && h.score >= top.score * 0.7);
      if (related.length) { res.paras.push("Related roles:"); res.list = related.map((h) => roleItem(h.d.ref)); }
      return res;
    }
    return fallback();
  };

  const filterUnit = (u) => {
    if (typeof window.setUnitFilter === "function") window.setUnitFilter(u);
    document.getElementById("volunteering").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };
  window.SiteAssistant = { answer };

  /* ================= UI ================= */
  const h = (tag, attrs, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") n.className = v; else if (k === "text") n.textContent = v; else n.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach((c) => { if (c !== null && c !== undefined && c !== false) n.append(c.nodeType ? c : document.createTextNode(c)); });
    return n;
  };

  const icon = () => {
    const ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", "M21 12a8 8 0 0 1-11.7 7.1L3 21l1.9-5.3A8 8 0 1 1 21 12z");
    s.append(p);
    return s;
  };

  const avatarSrc = (typeof PROFILE !== "undefined" && PROFILE.avatar && (typeof asset === "function" ? asset(PROFILE.avatar) : PROFILE.avatar)) || "";
  const face = (cls) => { if (!avatarSrc) return null; const im = h("img", { class: cls, src: avatarSrc, alt: "", width: "56", height: "56", draggable: "false" }); im.addEventListener("error", () => { if (typeof INLINE_IMG !== "undefined" && im.src !== INLINE_IMG.avatar) im.src = INLINE_IMG.avatar; }, { once: true }); return im; };
  const fab = h("button", { class: "fab" + (avatarSrc ? " fab--avatar" : ""), type: "button", "aria-haspopup": "dialog", "aria-controls": "askPanel", "aria-expanded": "false", "aria-label": `Ask about ${who}` },
    avatarSrc ? h("span", { class: "fab__face" }, face("fab__img")) : icon(), h("span", { class: "fab__label", text: `Ask about ${who}` }));
  const nudge = h("div", { class: "nudge", role: "status", hidden: true },
    h("span", { text: `Hi, I can answer questions about ${who}'s IEEE work.` }),
    h("button", { type: "button", class: "nudge__x", "aria-label": "Dismiss", text: "×" }));
  const log = h("div", { class: "ask__log", "aria-live": "polite" });
  const chips = h("div", { class: "ask__chips" });
  const input = h("input", { type: "text", placeholder: "Ask about roles, events, awards…", "aria-label": "Your question", autocomplete: "off", maxlength: "200" });
  const form = h("form", { class: "ask__form" }, input, h("button", { type: "submit", text: "Send" }));
  const closeBtn = h("button", { class: "ask__close", type: "button", "aria-label": "Close assistant", text: "×" });
  const panel = h("section", { class: "ask", id: "askPanel", role: "dialog", "aria-label": A.name, hidden: true },
    h("div", { class: "ask__head" }, avatarSrc ? h("span", { class: "ask__face" }, face("ask__img")) : null, h("div", { class: "ask__who" }, h("div", { class: "ask__title", text: A.name }), h("div", { class: "ask__sub", text: "Answers come only from this site" })), closeBtn),
    log, chips, form, h("div", { class: "ask__note", text: "Runs in your browser. Nothing you type is sent or stored." }));
  document.body.append(fab, nudge, panel);
  const hideNudge = () => { nudge.hidden = true; };
  nudge.querySelector(".nudge__x").addEventListener("click", hideNudge);
  if (!reduced) {
    setTimeout(() => { if (panel.hidden && !nudge.dataset.seen) { nudge.hidden = false; nudge.dataset.seen = "1"; setTimeout(hideNudge, 9000); } }, 7000);
  }

  const scroll = () => { log.scrollTop = log.scrollHeight; };
  const say = (text, me) => { const m = h("div", { class: `msg ${me ? "msg--me" : "msg--bot"}` }, h("p", { text })); log.append(m); scroll(); };

  const render = (res) => {
    const m = h("div", { class: "msg msg--bot" });
    res.paras.forEach((t) => m.append(h("p", { text: t })));
    if (res.list && res.list.length) {
      m.append(h("ul", { class: "msg__list" }, res.list.map((i) => h("li", null, i.href ? h("a", { href: i.href, text: i.text }) : i.text))));
    }
    if (res.links && res.links.length) {
      m.append(h("div", { class: "msg__links" }, res.links.map((l) => {
        if (l.run) { const b = h("button", { type: "button", text: l.label }); b.addEventListener("click", () => { l.run(); closeIfMobile(); }); return b; }
        return h("a", { href: l.href, text: l.label, target: l.external ? "_blank" : null, rel: l.external ? "noopener noreferrer" : null });
      })));
    }
    m.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a && a.getAttribute("href") && a.getAttribute("href").startsWith("#")) closeIfMobile(); });
    log.append(m); scroll();
  };

  const closeIfMobile = () => { if (matchMedia("(max-width: 520px)").matches) setOpen(false); };

  let used = new Set();
  const setChips = (list) => {
    chips.replaceChildren(...list.map(([label, q]) => { const b = h("button", { type: "button", text: label }); b.addEventListener("click", () => ask(q)); return b; }));
  };
  const followUps = () => FOLLOW.filter(([, q]) => !used.has(q)).slice(0, 5);

  const ask = (text) => {
    const q = text.trim();
    if (!q) return;
    say(q, true); used.add(q); input.value = "";
    const res = answer(q);
    const typing = h("div", { class: "msg msg--bot" }, h("span", { class: "typing" }, h("i"), h("i"), h("i")));
    const delay = reduced ? 0 : Math.min(900, 380 + res.paras.join(" ").length * 2);
    log.append(typing); scroll();
    panel.classList.add("is-thinking");
    setTimeout(() => { typing.remove(); panel.classList.remove("is-thinking"); render(res); setChips(followUps()); }, delay);
  };

  let greeted = false;
  const setOpen = (open) => {
    panel.hidden = !open;
    if (open) hideNudge();
    fab.setAttribute("aria-expanded", String(open));
    if (open) {
      if (!greeted) {
        greeted = true;
        render({ paras: [`Hi! I'm a small assistant for this site. Ask me about ${who}'s IEEE roles, events, awards or conferences.`] });
        setChips(SUGGEST.map((s) => [s, s]));
      }
      input.focus();
    } else fab.focus();
  };

  fab.addEventListener("click", () => setOpen(true));
  nudge.addEventListener("click", (e) => { if (!e.target.closest(".nudge__x")) setOpen(true); });
  window.addEventListener("assistant:open", () => setOpen(true));
  closeBtn.addEventListener("click", () => setOpen(false));
  form.addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); });
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
})();
