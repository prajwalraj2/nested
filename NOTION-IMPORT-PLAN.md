# Notion → ATNO import

**Created:** 26 November 2026
**Status:** Graphic Designing (`gdesign`) COMPLETE. 34 domains to go.
**Scope:** A one-time migration of curated content from Notion into the ATNO database. Not an
ongoing sync.

---

## 1. What this is

The content lives in Notion, organised as a Domains page → one page per domain → section
headings → one Notion database per resource list. ATNO already holds real content, so this is
**not** a bulk load into an empty site. Per domain it is a mix of three things: pages Notion has
that ATNO lacks, tables that are empty and can be filled, and tables that already have live rows
and would be *replaced*. The pipeline keeps those three separate because they carry different
risk.

**Notion is the source of truth.** Where both sides have rows, Notion wins.

---

## 2. The non-negotiable rules

Learned, in several cases, the hard way. See §8.

1. ⚠️ **One domain at a time.** Pick a domain, finish it, move on.
2. ⚠️ **Within a domain: pages first, then page by page.** `Page.sections` references pages by
   **ID**, so a page must exist before it can be placed in a section. This is forced by the data
   model, not a preference.
3. ⚠️ **Show the ROWS before writing, not just a plan.** A summary of row counts and column names
   is not a preview. Build the workbook and have it read.
4. ⚠️ **If the preview workbook fails to write, STOP.** It fails when the file is open in Excel.
   Regenerate it; do not proceed on the strength of the JSON.
5. ⚠️ **Never replace a non-empty table without `--overwrite`** naming that batch.
6. ⚠️ **Verify parentage, not just resolution.** "58 refs, 0 broken" missed a page that resolved
   fine but was nested three levels deep. Check `parentId === __main__`.
7. ⚠️ **Re-run the preview after any mapper change.** The preview files on disk go stale, and a
   stale preview will silently undo a hand fix made in the meantime (§8.5).
8. ⚠️ **The scripts never ship.** They live in `scripts/notion/`, outside the Next.js app.

---

## 3. Why the Notion API, not CSV export

| | CSV export | API |
| --- | --- | --- |
| Column order | ⚠️ **Two files disagree.** `_all.csv` is the view's order, the plain file the database's. The YouTube export put the junk column first in one, last in the other | One unambiguous order |
| Property types | Lost — everything is a string | Native: `title`, `url`, `select`, `rich_text`… |
| Which page owns it | ⚠️ Lost. Filenames are `Untitled 318af25c….csv` | Full parent chain |
| Effort at ~750 tables | Hundreds of manual exports | One token, one walk |

The third row decided it.

---

## 4. The mapping

### 4.1 Hierarchy

```
Notion                               ATNO
───────────────────────────────────  ──────────────────────────────────────
Domain page                          Domain (slug = URL)
  └ column_list                      → section `order`
      └ column                       → section `column`
          └ paragraph before divider → section `title`
          └ child_page               → Page
              └ child_database       → Table (schema + data JSON)
```

### 4.2 Column types

Inferred from the Notion property type, with two overrides that matter:

| Notion property | → ATNO `ColumnType` |
| --- | --- |
| `title` | `text` |
| `url` | `link` |
| `select` / `multi_select` / `status` | `badge` |
| `rich_text` named Description/About/Summary/Notes | ⚠️ **always `description`** — see §8.2 |
| `rich_text`, mean ≥ 80 chars | `description` |
| `rich_text`, mean < 80 chars | `text` |
| `email` / `phone` / `number` / `date` / `checkbox` | direct match |
| named `Target Countries` | `targetCountries` **system column** |
| every value empty | ⚠️ **DROPPED** |

### 4.3 Column order — heuristic

⚠️ **None of the 54 databases declares a real Notion `title` property.** Name columns come back
as `rich_text`, so "promote the title" never fires and order falls out as whatever Notion lists —
`ytube` led with `Language`, `freelanceplatforms` with `Description`.

Rank: real title → name-ish text → link → badge → other text → scalar → description.

### 4.4 Typo aliases

Real misspellings in the Notion source, aliased in `4-preview-table.mjs`:

| In Notion | Treated as | Why it matters |
| --- | --- | --- |
| `Target Counties` | `Target Countries` | ⚠️ **Without the alias the row-geo column is not recognised, every row defaults to `ALL`, and country-restricted rows become visible worldwide.** Fired twice |
| `Desription` | `Description` | |
| `Noting` | `Nothing` | |
| `Text` | `Name` | ⚠️ A leftover Notion default holding the resource name. Shipping a column header that says "Text" is meaningless |

### 4.5 Row-level geo — already aligned

Notion's `Target Countries` and ATNO's row geo agree on name *and* values.
`ensureTargetCountriesColumn()` matches case-insensitively after stripping spaces.

⚠️ **Supported codes are `IN, US, GB, AU, CA` plus `ALL`.** `UK` is not one — it silently matches
nobody. Multi-value works (`US, GB`); `ALL, US` is redundant but harmless.

### 4.6 Deferred

| | |
| --- | --- |
| **Row images** | No `files` properties appeared in gdesign. Revisit if another domain has them |
| **Per-row sub-pages** | ATNO has no "rich text per table row" concept |
| **Roadmaps** | 0 in production |

---

## 5. The pipeline

All scripts live in `scripts/notion/` and are **dry-run by default**.

| Script | Does | Writes? |
| --- | --- | --- |
| `1-map.mjs <notionPageId>` | Walks a Notion domain page → sections + child pages | no |
| `2-build-sheet.mjs` | Matches Notion ↔ ATNO, builds the page review workbook | no |
| `3-create-pages.mjs [--write]` | Creates/updates pages, then rewrites `__main__.sections` | yes |
| `4-preview-table.mjs <slug…│--all>` | Pulls databases, maps them, writes previews + workbook | no |
| `5-import-table.mjs <slug…> [--write] [--overwrite]` | Writes `Table` rows from previews | yes |
| `6-plan-batch.mjs` | Splits previews into FILL and OVERWRITE | no |
| `7-dump-live.mjs fill│over│<slug…>` | Dumps what is in the DB now, as a workbook | no |
| `8-draft-descriptions.mjs [domain]` | Review sheet: template vs draft description | no |
| `9-write-descriptions.mjs [domain] [--write]` | Writes `description` + `metaDescription` | yes |

### Order of work for one domain

```
1.  1-map        → Notion structure
2.  2-build-sheet → review the page plan, fix slugs and content types
3.  3-create-pages --write
4.  4-preview-table --all
5.  6-plan-batch  → FILL vs OVERWRITE
6.  7-dump-live   → REVIEW THE ROWS   ⚠️ not optional
7.  5-import-table <fill slugs> --write
8.  5-import-table <over slugs> --write --overwrite
9.  8-draft-descriptions → review
10. 9-write-descriptions --write
```

⚠️ **Slugs are permanent.** Changing one breaks every link to it; there are no redirects. Shorten
them at step 2, never later.

---

## 6. Result — Graphic Designing, 26 Nov 2026

```
pages          75  →  108     33 created, 25 updated, 8 sections rebuilt
tables         26  →   62     36 filled, 17 overwritten, 6 corrected
rows         ~480  →  966
descriptions    0  →   60     22 with search snippets
```

Site-wide after this domain: **35 domains, 1,342 pages, 687 tables.**

Two table pages remain empty by design (`roadmap`, `upskill` — "Coming Soon" in Notion).

### Deliberately left

| | |
| --- | --- |
| **49 orphan pages** | Live but in no section, so reachable only by direct URL. Includes real content (Cold Emailing 1666w, Using LinkedIn 995w). ⚠️ No descriptions written for them. To be removed by hand |
| **Superseded duplicates** | `📕 Books`, `🪙 Recently Funded Startups`, `🧸 Instagram Pages`, `💻 Mockups` — replaced by new pages with new slugs, originals left for manual deletion |
| **`tests` domain, `sffeafestable`** | Pre-existing junk, unrelated to this work |

---

## 7. Descriptions

The chain in `buildPageDescription`:

```
metaDescription  →  description (if ≥ 40 chars)  →  scraped prose  →  template
```

⚠️ **A description of 40+ characters IS the meta tag** when `metaDescription` is empty — reaching
`description`, `og:description` and `twitter:description`. So `metaDescription` is only worth
writing where search should read *differently* from the page.

Policy used: a factual on-page description for every page in navigation (65–120 chars, naming real
examples from the rows), plus a search-optimised snippet for the 22 highest-value pages
(114–142 chars, leading with the search term).

⚠️ Before this, **1 page out of 1,342 site-wide had a description.** The other 33 domains are all
still on the generated template.

---

## 8. What went wrong, so it does not go wrong again

**8.1 — A page was matched to the wrong ATNO row.** Notion's "Facebook Groups" matched a
rich-text page nested under *Finding & Acquiring Clients* instead of the top-level 6-row table.
The section then pointed at a page that does not render at top level, and the content-type switch
hid 311 words of prose. ⚠️ **`3-create-pages.mjs` does not set `parentId` on UPDATE rows**, so a
mis-match stays invisible. Verify parentage.

**8.2 — Three tables shipped their Description column as `text`.** The rule was mean length ≥ 80;
those columns measured 74, 71 and 40. A short description is still a description. Now: a column
*named* Description is always type `description`.

**8.3 — 36 tables were written without the rows being reviewed.** The preview workbook failed to
write (file open in Excel) and the import proceeded on the JSON alone. Six needed correcting
afterwards. ⚠️ A failed preview is a stop condition.

**8.4 — 33 pages went live as "Coming soon" boxes.** Pages default to `PUBLISHED`; they were
created before their content existed. Acceptable here because the gap was hours. On a slower
domain, create them `DRAFT`.

**8.5 — A stale preview nearly reverted a hand fix.** The `jobboards` geo was corrected in Notion
*after* its preview was pulled. Re-importing would have written the old values back. The table was
reshaped **in place** from live rows instead. ⚠️ Previews are a snapshot, not a live read.

**8.6 — Row loss is usually a URL change, not a deletion.** Diffs showed `tools` losing Affinity
Designer and `equipments` losing iPad Pro — both present in Notion under a changed URL, so net
zero. Diff on the name as well as the link before believing a row is gone.

---

## 9. Secrets

⚠️ The first Notion token was pasted into a chat and **has been rotated**. The replacement lives in
`.env` as `NOTION_TOKEN`. `.env*` is gitignored and `.env` has never been committed — verified.

Still outstanding from `NEW-IMPROVEMENTS-4.md`, unchanged by this work: **R2 keys, the Neon
password and `BLOB_READ_WRITE_TOKEN` are all exposed and live.** ⚠️ The Neon password is shared
across every branch, so it authenticates against production too.

---

## 10. Next

1. ⚠️ **Commit `scripts/notion/`** — nine working scripts, none in git.
2. Pick the next domain. Its Notion page ID is the only new input needed.
3. Decide whether that domain's new pages should be created `DRAFT` rather than `PUBLISHED`.
