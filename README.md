# chehine-portfolio

Static IEEE volunteering portfolio. No framework, no build step.

| File | What it is | Edit it? |
|---|---|---|
| `roles.js` | All roles, events, flagships, awards, courses | Add entries only (protected) |
| `profile.js` | Name, summary, education, languages, contact | Freely |
| `index.html`, `style.css`, `app.js` | The page itself | Rarely |
| `globe.js`, `land.js` | The flagship-conference globe (`land.js` is generated map data) | No |
| `constellation.js` | The hero graphic (units sized by number of roles) | No |
| `assistant.js` | The on-page assistant; answers only from `roles.js` and `profile.js` | Rarely |
| `scripts/check-append-only.mjs`, `.github/workflows/check-append-only.yml` | The guard that blocks removing or changing old entries | Never |
| `vercel.json` | Hosting settings and security headers | Never |

## Adding a new role (every time)

1. On github.com open the repo, then `roles.js`, then click the pencil icon (Edit).
2. Scroll to the end of the `roles: [ ... ]` list, just before the `],` that closes it. Add a comma after the last entry's closing `}` and paste a new entry:

```js
    {
      id: "2026-short-unique-name",        // unique and permanent, never reuse
      kind: "leadership",                  // or "ambassador"
      title: "Your role title",
      org: "IEEE unit or event name",
      units: ["PES"],                      // PES, IAS, IES, WIE, DEIS, YP, R8, DataPort, Other
      start: "2026-12",                    // "YYYY-MM" (or "YYYY")
      period: "Dec 2026 – Present",        // text shown on the card
      highlights: [
        { label: "Short label", text: "What you did and what came out of it." },
        { label: "Another label", text: "Second point." }
      ],
      links: []                            // or [{ label: "Report", url: "https://..." }]
    }
```

3. Click **Commit changes**, choose **Create a new branch for this commit and start a pull request**, then **Propose changes**, then **Create pull request**.
4. Wait for two things on the pull request page: the green check **Roles are append-only** and the Vercel comment with a **Preview** link. Open the preview and look at your new role.
5. Click **Merge pull request**. The live site updates in about a minute.

The same steps work for `events`, `flagships`, `awards` and `development`: add an entry at the end of that list.

### New flagship conference (appears on the globe)
```js
    { id: "fl-pes-gm-2027", name: "IEEE PES General Meeting 2027", place: "Beijing, China", year: 2027, lat: 39.9042, lng: 116.4074 }
```
`lat` and `lng` are the city's coordinates in decimal degrees (search the city name plus "coordinates"). Without them the conference is listed but not shown on the globe.

### New award (appears as a medal)
```js
    { id: "aw-short-unique-name", title: "Award name", when: "2027", detail: "One line of context", tone: "gold", roleId: "id-of-a-related-role" }
```
`tone` is `"gold"` or `"blue"`. `roleId` is optional and adds a "See the role" link on the back of the medal.

### The assistant
It reads everything from `roles.js` and `profile.js`, so new entries are picked up automatically. To rename it or change how it refers to you, edit `assistant` in `profile.js`.

## When a role ends

A role with no `end` shows as current. When it finishes, add `end: "2027-06"` to that entry and update its `period` text (for example `"Jan 2026 – Jun 2027"`). Change nothing else in it. The check allows exactly this and nothing more, so no label is needed. Then open the pull request and merge as usual.

## Fixing a typo in an existing entry

Adding new fields to an old entry (for example coordinates) is allowed without a label, because nothing that existed changes. Changing a value that was already there needs the label. Edit it in a pull request and add the label **correction** (right sidebar, Labels). The check re-runs and passes. Without the label it fails.

## Removing an entry (rare)

Add the label **removal** to the pull request. Without it the check always fails. The `correction` label does not allow removals.

## If something goes wrong

- A failed check tells you exactly which entry was touched.
- Every version is kept by Git. On github.com open `roles.js`, click **History**, and pick an older version to restore.
- In Vercel, **Deployments** lets you promote any earlier deployment back to live.

## One-time setup checklist

1. Upload the files to the repo (see the chat instructions). The `.github/workflows` folder must keep its path.
2. Import the repo on vercel.com (framework preset: **Other**), Deploy.
3. Open one small test pull request so the check runs once (for example add a space in `profile.js`).
4. GitHub, **Settings, Branches, Add branch ruleset** (or classic rule) for `main`:
   - Require a pull request before merging
   - Require status checks to pass, and pick **Roles are append-only**
   - Block force pushes, restrict deletions
   - Do not allow bypassing the rules (so they apply to you too)
5. Turn on two-factor authentication on GitHub and Vercel.
6. In GitHub, **Issues, Labels**, create two labels: `correction` and `removal`.

## Volunteering filters, society badges, award categories

- The year chips are built automatically from each role's `start` / `end`. The newest year is selected on arrival; "All years" shows everything. A role appears in every year it was active. Each year shows the first 5 roles, with a "Show more" button for the rest.
- Society badges on role cards use simple monogram badges by default. To use official logos, save them in `img/logos/` and list them in `unitLogos` in `profile.js`.
- Each award has a `category`: `"individual"`, `"chapter"` or `"competitive"`.
- The HPSBCP award title was corrected. That is an edit to an old entry, so its pull request needs the `correction` label.
