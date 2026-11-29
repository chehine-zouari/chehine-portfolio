/* build-pages.mjs — runs on Vercel before deploy (see vercel.json). It never changes your data.
   It generates, from roles.js / profile.js / story.js:
     - one page per chapter (/2025/ …) with its own title, description and link preview text
     - sitemap.xml and robots.txt
     - a plain-HTML summary inside <noscript> (for search engines and readers without JavaScript)
   If anything goes wrong it logs a warning and exits 0, so the normal site still deploys. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

try {
  const ctx = vm.createContext({ document: { currentScript: null }, location: { href: "http://localhost/" } }); /* profile.js touches these two browser objects */
  const { PORTFOLIO: D, PROFILE: P, STORY: S } = vm.runInContext(`${read("roles.js")}\n${read("profile.js")}\n${read("story.js")}\n({ PORTFOLIO, PROFILE, STORY })`, ctx);
  const site = (P.siteUrl || "https://chehine-portfolio.vercel.app").replace(/\/$/, "");
  const yr = (v) => parseInt(String(v).slice(0, 4), 10);

  const yearSet = new Set();
  D.roles.forEach((r) => yearSet.add(yr(r.start)));
  D.events.forEach((e) => e.year && yearSet.add(e.year));
  D.flagships.forEach((f) => yearSet.add(f.year));
  D.awards.forEach((a) => yearSet.add(yr(a.when)));
  Object.keys(S.chapters).forEach((y) => yearSet.add(Number(y)));
  const years = [...yearSet].filter(Boolean).sort((a, b) => a - b);

  const stats = (y) => ({
    roles: D.roles.filter((r) => yr(r.start) === y),
    events: D.events.filter((e) => e.year === y),
    flags: D.flagships.filter((f) => f.year === y),
    awards: D.awards.filter((a) => yr(a.when) === y)
  });
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const summaryLine = (y) => { const s = stats(y); return [plural(s.roles.length, "role"), plural(s.events.length, "event"), plural(s.flags.length, "flagship conference"), plural(s.awards.length, "award or recognition")].join(", "); };

  const ld = (extra) => `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@type": "Person", name: P.name, url: site, jobTitle: P.tagline || "IEEE volunteer",
    description: "IEEE Tunisia Section volunteer: leadership roles across PES, IAS, DEIS, WIE, Young Professionals and DataPort.",
    sameAs: [P.linkedin].filter(Boolean), image: `${site}/img/og.jpg`, ...extra
  }).replace(/</g, "\\u003c")}</script>`;

  const noscriptBlock = (only) => {
    const ys = only ? [only] : years;
    const parts = ys.map((y) => {
      const c = S.chapters[y] || {}, s = stats(y);
      return `<section><h2>${esc(y)}${c.title ? `: ${esc(c.title)}` : ""}</h2>${c.lede ? `<p>${esc(c.lede)}</p>` : ""}` +
        (s.roles.length ? `<h3>Roles</h3><ul>${s.roles.map((r) => `<li>${esc(r.title)}, ${esc(r.org)} (${esc(r.period)})</li>`).join("")}</ul>` : "") +
        (s.flags.length ? `<h3>Flagship conferences</h3><ul>${s.flags.map((f) => `<li>${esc(f.name)}, ${esc(f.place)}</li>`).join("")}</ul>` : "") +
        (s.events.length ? `<h3>Programs and conferences</h3><ul>${s.events.map((e) => `<li>${esc(e.name)} (${esc(e.role)})</li>`).join("")}</ul>` : "") +
        (s.awards.length ? `<h3>Awards and recognitions</h3><ul>${s.awards.map((a) => `<li>${esc(a.title)}${a.detail ? `: ${esc(a.detail)}` : ""}</li>`).join("")}</ul>` : "") + `</section>`;
    });
    return `<!--ssr:start--><noscript><div class="wrap">${parts.join("")}<p><a href="${esc(P.linkedin)}">LinkedIn</a></p></div></noscript><!--ssr:end-->`;
  };

  const base = read("index.html");
  const inject = (html, block) => html.includes("<!--ssr:start-->") ? html.replace(/<!--ssr:start-->[\s\S]*?<!--ssr:end-->/, block) : html.replace("</body>", `${block}\n</body>`);
  const setTag = (html, re, val) => (re.test(html) ? html.replace(re, val) : html);

  /* main page: noscript summary + JSON-LD + canonical */
  let main = inject(base, noscriptBlock());
  main = main.replace(/<link rel="canonical"[^>]*>\s*/g, "").replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, "");
  main = main.replace("</head>", `  <link rel="canonical" href="${site}/">\n  ${ld({})}\n</head>`);
  fs.writeFileSync(path.join(root, "index.html"), main);

  const urls = [`${site}/`];
  for (const y of years) {
    const c = S.chapters[y] || {};
    const title = `${y}${c.title ? `: ${c.title}` : ""} · ${P.name} · The Book of My IEEE Journey`;
    const desc = `${c.lede ? c.lede + " " : ""}In ${y}: ${summaryLine(y)}.`.slice(0, 300);
    const url = `${site}/${y}/`;
    let html = inject(base, noscriptBlock(y));
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
    html = html.replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(desc)}$2`);
    html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`);
    html = html.replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(desc)}$2`);
    html = html.replace('<meta property="og:type" content="website">', `<meta property="og:type" content="website">\n  <meta property="og:url" content="${url}">`);
    html = html.replace(/<link rel="canonical"[^>]*>\s*/g, "").replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, "");
    html = html.replace("</head>", `  <link rel="canonical" href="${url}">\n  ${ld({ description: desc })}\n</head>`);
    html = html.replace("<html lang=\"en\">", `<html lang="en" data-chapter="${y}">`);
    /* relative files become absolute so they load from /2025/ too */
    html = html.replace(/(href|src)="(?!https?:|data:|#|\/|mailto:)([^"]+)"/g, '$1="/$2"');
    fs.mkdirSync(path.join(root, String(y)), { recursive: true });
    fs.writeFileSync(path.join(root, String(y), "index.html"), html);
    urls.push(url);
  }
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
  fs.writeFileSync(path.join(root, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
  console.log(`build-pages: ${years.length} chapter pages, sitemap.xml, robots.txt`);
} catch (err) {
  console.warn("build-pages: skipped because of an error, the normal site is unaffected:", err && err.message);
}
process.exit(0);
