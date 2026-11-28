// Guard for roles.js.
//
// Usage: node scripts/check-append-only.mjs <base-roles.js> <new-roles.js>
//
// Fails (exit 1) when, compared with the base version:
//   - an existing entry was removed        (unless ALLOW_REMOVALS=true)
//   - an existing entry was changed        (unless ALLOW_EDITS=true)
// Allowed without a label: adding NEW fields to an old entry, and closing a current role
// (adding "end" and updating "period").
// and always fails when the new file is malformed (missing fields, duplicate ids...).
// If the base file does not exist yet (first upload), only the validation runs.

import { existsSync, readFileSync } from "node:fs";

const [baseFile, headFile] = process.argv.slice(2);
const allowEdits = process.env.ALLOW_EDITS === "true";
const allowRemovals = process.env.ALLOW_REMOVALS === "true";

if (!headFile) {
  console.error("Usage: node scripts/check-append-only.mjs <base-roles.js> <new-roles.js>");
  process.exit(2);
}

const load = (file) => new Function(readFileSync(file, "utf8") + "\n;return PORTFOLIO;")();

/* Key-order-independent comparison. */
const canon = (v) =>
  JSON.stringify(v, (_k, val) =>
    val && typeof val === "object" && !Array.isArray(val)
      ? Object.fromEntries(Object.keys(val).sort().map((k) => [k, val[k]]))
      : val
  );

const errors = [];
const notes = [];

let head;
try {
  head = load(headFile);
} catch (e) {
  console.error(`FAIL: ${headFile} cannot be read as JavaScript: ${e.message}`);
  process.exit(1);
}

/* ---------- Validate the new file ---------- */
const collections = Object.keys(head).filter((k) => Array.isArray(head[k]));
const seen = new Map();
const MONTH = /^\d{4}(-(0[1-9]|1[0-2]))?$/;

for (const name of collections) {
  head[name].forEach((entry, i) => {
    const where = `${name}[${i}]`;
    if (!entry || typeof entry.id !== "string" || !entry.id.trim()) {
      errors.push(`${where}: missing "id".`);
      return;
    }
    if (seen.has(entry.id)) errors.push(`${where}: id "${entry.id}" is already used in ${seen.get(entry.id)}.`);
    seen.set(entry.id, where);

    if (name === "roles") {
      if (!["leadership", "ambassador"].includes(entry.kind)) errors.push(`${entry.id}: kind must be "leadership" or "ambassador".`);
      for (const f of ["title", "org", "period"]) if (typeof entry[f] !== "string" || !entry[f].trim()) errors.push(`${entry.id}: "${f}" is required.`);
      if (!Array.isArray(entry.units) || entry.units.length === 0) errors.push(`${entry.id}: "units" must be a non-empty list.`);
      if (!MONTH.test(entry.start || "")) errors.push(`${entry.id}: "start" must look like "2026-04" or "2026".`);
      if (entry.end !== undefined && !MONTH.test(entry.end)) errors.push(`${entry.id}: "end" must look like "2026-04" or "2026" (or be left out for a current role).`);
      if (!Array.isArray(entry.highlights) || entry.highlights.length === 0) errors.push(`${entry.id}: "highlights" must be a non-empty list.`);
    }
  });
}

/* ---------- Compare with the base version ---------- */
if (baseFile && existsSync(baseFile)) {
  let base;
  try {
    base = load(baseFile);
  } catch (e) {
    console.error(`FAIL: base file cannot be read: ${e.message}`);
    process.exit(1);
  }

  for (const name of Object.keys(base).filter((k) => Array.isArray(base[k]))) {
    const headById = new Map((head[name] || []).map((e) => [e.id, e]));
    for (const old of base[name]) {
      const now = headById.get(old.id);
      if (!now) {
        const msg = `${name}: entry "${old.id}" was REMOVED.`;
        if (allowRemovals) notes.push(`${msg} (allowed by the "removal" label)`);
        else errors.push(`${msg} Existing entries must stay. Add the "removal" label to the pull request only if this is intentional.`);
      } else if (canon(now) !== canon(old)) {
        /* Adding new fields to an old entry (for example coordinates) never alters
           what was there, so it is allowed: every existing field must be identical. */
        if (Object.keys(old).every((k) => canon(now[k]) === canon(old[k]))) {
          notes.push(`${name}: "${old.id}" gained new fields (${Object.keys(now).filter((k) => !(k in old)).join(", ")}).`);
          continue;
        }
        /* Closing a current role is the one change allowed without a label:
           only "end" is added and "period" is updated, everything else is identical. */
        const strip = ({ end, period, ...rest }) => rest;
        if (name === "roles" && old.end === undefined && typeof now.end === "string" && canon(strip(now)) === canon(strip(old))) {
          notes.push(`roles: "${old.id}" was closed (end date added).`);
          continue;
        }
        const msg = `${name}: entry "${old.id}" was CHANGED.`;
        if (allowEdits) notes.push(`${msg} (allowed by the "correction" label)`);
        else errors.push(`${msg} Existing entries must stay as they are. Add the "correction" label to the pull request only if this is a deliberate fix.`);
      }
    }
    const added = (head[name] || []).filter((e) => !base[name].some((o) => o.id === e.id));
    if (added.length) notes.push(`${name}: ${added.length} new entr${added.length === 1 ? "y" : "ies"} (${added.map((e) => e.id).join(", ")})`);
  }
} else {
  notes.push("No base version found: validation only.");
}

notes.forEach((n) => console.log(`• ${n}`));
if (errors.length) {
  console.error("\nCheck failed:");
  errors.forEach((e) => console.error(`✗ ${e}`));
  process.exit(1);
}
console.log("✓ roles.js is valid and no existing entry was removed or changed.");
