# ATNO Notion Migration — Status

Last verified: 2026-12-07, read directly from the production Neon branch.

**35 of 41 roots complete — 2,577 nav pages, 32,829 rows.**

Counts are *nav pages only*. Pages that were kept-but-unlisted (live content Notion
dropped) are excluded, so these numbers are lower than the raw page counts in the
database.

"Domain" and "root" are not the same thing. A `direct` domain has one `__main__` page
holding its sections. A `hierarchical` domain has several `section_based` root pages, each
acting as its own `__main__`. App Development, Web Development, Ecommerce and Gen AI are
each one domain with more than one root, so 35 roots span 32 distinct domains.

## Direct domains (29)

| # | Domain | Type | Pages | Rows |
|---|---|---|---|---|
| 1 | 2D/3D Animation | direct | 72 | 1,059 |
| 2 | Affiliate Marketing | direct | 77 | 999 |
| 3 | AI \| ML \| DL [Traditional] | direct | 49 | 539 |
| 4 | AR \| VR \| MR \| XR Developer | direct | 65 | 569 |
| 5 | Blockchain & Web3 Development | direct | 72 | 613 |
| 6 | Content Writing | direct | 60 | 772 |
| 7 | Copywriting | direct | 51 | 676 |
| 8 | Cybersecurity \| Hacking | direct | 70 | 612 |
| 9 | Data Science | direct | 133 | 1,458 |
| 10 | DevOps | direct | 65 | 726 |
| 11 | Digital Marketing | direct | 97 | 1,310 |
| 12 | Dropshipping | direct | 98 | 1,254 |
| 13 | Email Marketing | direct | 38 | 492 |
| 14 | Entrepreneurship \| Startup | direct | 90 | 1,910 |
| 15 | Game Development | direct | 80 | 799 |
| 16 | Gaming \| E-Sports | direct | 57 | 545 |
| 17 | Import & Export Business | direct | 54 | 897 |
| 18 | Logo \| Brand Designing | direct | 59 | 751 |
| 19 | Photography | direct | 47 | 534 |
| 20 | Podcasting (Video/Audio) | direct | 56 | 684 |
| 21 | Social Media Management | direct | 73 | 848 |
| 22 | Social Media Marketing | direct | 77 | 1,004 |
| 23 | Trading & Investing | direct | 35 | 834 |
| 24 | UI/UX Designing | direct | 64 | 991 |
| 25 | VFX Artist | direct | 90 | 963 |
| 26 | Video Editing | direct | 80 | 930 |
| 27 | Videography | direct | 80 | 993 |
| 28 | Virtual Assistant | direct | 142 | 2,016 |
| 29 | YouTuber | direct | 36 | 547 |

## Hierarchical roots (6)

| # | Domain / Root | Type | Pages | Rows |
|---|---|---|---|---|
| 30 | App Development / android | hierarchical | 96 | 834 |
| 31 | App Development / crossplatform | hierarchical | 81 | 1,277 |
| 32 | App Development / ios | hierarchical | 80 | 758 |
| 33 | Ecommerce / sellingonmarketplaces | hierarchical | 57 | 790 |
| 34 | Gen AI & Agentic AI / genaiwithcode | hierarchical | 93 | 1,257 |
| 35 | Web Development / withcode | hierarchical | 103 | 1,588 |

## Not complete (4)

| Domain / Root | Status | Rows | Note |
|---|---|---|---|
| Graphic Designing | 57 / 58 described | 837 | One page missing a description |
| Web Development / nocode | 0 / 32 described | 367 | Content imported, descriptions never written |
| Nothing (`nothing11`) | 0 / 28 described | 275 | Never processed |
| tests | 0 / 1 | 0 | Scratch domain |

## Empty shells (2)

| Domain / Root | Note |
|---|---|
| Ecommerce / sellingonyourplatform | D2C root, no Notion page supplied |
| Gen AI & Agentic AI / genainocode | "Coming Soon" root, no Notion page supplied |

## Open items

1. **`scripts/notion/` is untracked.** ~110 files: per-domain slug maps, the `NEVER_MATCH`
   guards that prevented content loss on six domains, the five `h*` hierarchical forks, and
   the `1-map.mjs` fix below. None of it is in git.

2. **`1-map.mjs` section bug, fixed but unaudited.** The mapper only walked `column_list`
   blocks, so a section sitting at a Notion page's top level was invisible. It silently
   dropped six pages from `appdev/crossplatform`, caught only because a screenshot showed
   ten sections where the tool reported nine. The script is fixed; earlier domains have not
   been re-checked for the same gap. The check is read-only.
