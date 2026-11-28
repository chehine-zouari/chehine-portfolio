/* app.js — renders the page from roles.js and profile.js. No dependencies. */
(() => {
  "use strict";

  const D = PORTFOLIO;
  const P = PROFILE;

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
  current.forEach((r) =>
    $("nowList").append(h("li", null, h("div", { class: "now__role", text: r.title }), h("div", { class: "now__org", text: r.org })))
  );

  const stats = [
    [String(P.volunteeringSince), "Volunteering since"],
    [String(D.roles.length), "IEEE roles held"],
    [String(D.flagships.length), "Flagship conferences"],
    [String(D.awards.length), "Awards & recognitions"]
  ];
  stats.forEach(([value, label]) => $("stats").append(h("div", { class: "stat" }, h("dt", { text: label }), h("dd", { text: value }))));

  /* ---------- Role cards ---------- */
  const roleCard = (r) => {
    const cur = isCurrent(r);
    const meta = h("div", { class: "role__meta" }, h("span", { text: r.period }), cur && h("span", { class: "badge", text: "Current" }));
    const tags = h("div", { class: "tags" }, r.units.map((u) => h("span", { class: "tag", text: u })));
    const peek = r.highlights.map((x) => x.label).join(" · ");
    const summary = h(
      "summary",
      null,
      meta,
      h("div", { class: "role__title", text: r.title }),
      h("div", { class: "role__org", text: r.org }),
      h("div", { class: "role__peek", text: peek }),
      tags
    );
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

    /* Leadership grouped by year */
    const host = $("leadership");
    host.replaceChildren();
    const years = [...new Set(lead.map((r) => r.start.slice(0, 4)))];
    years.forEach((y) => {
      const items = lead.filter((r) => r.start.startsWith(y));
      host.append(h("div", { class: "year" }, h("div", { class: "year__label", text: y }), h("div", { class: "year__items" }, items.map(roleCard))));
    });

    /* Ambassadors in a grid */
    const ambHost = $("ambassador");
    ambHost.replaceChildren(...amb.map(roleCard));

    const shown = lead.length + amb.length;
    $("count").textContent = `${shown} of ${D.roles.length} roles`;
    $("empty").hidden = shown !== 0;
    document.querySelectorAll("#volunteering .sub").forEach((el, i) => (el.hidden = (i === 0 ? lead : amb).length === 0));
    syncToggle();
  };

  /* ---------- Filter chips ---------- */
  const allUnits = [...new Set(D.roles.flatMap((r) => r.units))];
  const units = [...UNIT_ORDER.filter((u) => allUnits.includes(u)), ...allUnits.filter((u) => !UNIT_ORDER.includes(u))];
  ["All", ...units].forEach((u) => {
    const b = h("button", { class: "chip", type: "button", "aria-pressed": String(u === "All"), text: UNIT_LABEL[u] || u });
    b.addEventListener("click", () => {
      activeUnit = u;
      $("chips").querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      renderRoles();
    });
    $("chips").append(b);
  });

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

  /* ---------- Events, flagships, awards, development ---------- */
  D.events.forEach((e) => $("eventList").append(h("li", null, h("b", { text: e.name }), h("span", { text: e.role }))));

  [...D.flagships].sort((a, b) => b.year - a.year).forEach((f) =>
    $("flagships").append(h("div", { class: "flag" }, h("div", { class: "flag__place", text: f.place }), h("div", { class: "flag__name", text: f.name }), h("div", { class: "flag__year", text: String(f.year) })))
  );

  D.awards.forEach((a) =>
    $("awardList").append(
      h("li", null, h("div", { class: "award__when", text: a.when }), h("div", null, h("div", { class: "award__title", text: a.title }), a.detail && h("div", { class: "award__detail", text: a.detail })))
    )
  );

  D.development.forEach((d) =>
    $("devList").append(
      h(
        "div",
        { class: "dev" },
        h("div", { class: "dev__status", text: d.status }),
        h("div", { class: "dev__name", text: d.name }),
        h("div", { class: "dev__provider", text: d.provider }),
        h("div", { class: "tags" }, d.topics.map((t) => h("span", { class: "tag", text: t }))),
        d.links.length ? h("div", { class: "role__links" }, d.links.map((l) => h("a", { href: l.url, target: "_blank", rel: "noopener noreferrer", text: `${l.label} ↗` }))) : null
      )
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

  renderRoles();

  /* Deep link: /#2025-pes-tgm-6-congress-chairperson opens that role. */
  const openFromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (el && el.tagName === "DETAILS") {
      el.open = true;
      el.scrollIntoView({ block: "center" });
    }
  };
  openFromHash();
  window.addEventListener("hashchange", openFromHash);
})();
