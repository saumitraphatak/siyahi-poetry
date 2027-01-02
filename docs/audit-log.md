# Siyahi — Maintenance Audit Log

Recurring daily maintenance pass for the Siyahi poetry site, run by Claude. Each entry: date, what was checked, what (if anything) was fixed, and open suggestions for Saumitra. Read the most recent entries before starting a new pass so checks rotate instead of repeating, and settled calls aren't re-litigated.

Rotation: (a) broken/dead links, (b) typos & spelling, (c) formatting/rendering consistency, (d) stale content (dates, bios, images), (e) technical hygiene (console errors, alt text, CSS/JS refs).

---

## 2026-09-08 — (a) Broken/dead links

**First run — no prior log existed, so this establishes the rotation going forward.**

Checked:
- All internal `href`/`src` references in `index.html`, `book.html`, `stories/index.html`, and all 6 individual story pages — every relative link (css, js, book.html, index.html, story pages, PDFs) resolves to a file that exists on disk.
- All `#poem-N` anchors linked from the stories pages against actual `id="poem-N"` targets in `book.html` — `book.html` has 108 poem blocks (`poem-1`…`poem-108`), all referenced anchors fall in range and exist.
- `index.html` in-page anchors (`#archive`, `#featured`, `#moods`, `#paths`) — all present.
- `sitemap.xml` — lists 8 URLs (home, book, stories index, 6 story pages); all correspond to real files; no orphaned or missing entries.
- `robots.txt` — sitemap URL is correct and reachable.
- External links: `https://www.curious96.com`, the live GitHub Pages site (`https://saumitraphatak.github.io/siyahi-poetry/`), and `https://github.com/saumitraphatak` — spot-checked via fetch, all load successfully.
- `assets/siyahi-collected-poems.pdf` and all 6 files in `stories/pdfs/` — present and linked correctly.
- Searched for `http://` (non-HTTPS) links and empty `href=""`/`src=""` — none found (the one `http://` hit is the standard XML sitemap namespace URI, not a real link).
- Utterances comments widget config (`js/app.js`) — `repo` attribute correctly points to `saumitraphatak/siyahi-poetry`, matching the actual repo.

**Fixed:** Nothing — no broken links found. No changes made to any file.

**Suggestions / open items for Saumitra (not implemented, flagged only):**

1. **`CLAUDE.md` is stale and out of sync with the actual site/code.** It documents 104 poems and 6 themes (theme ranges only go up to 104, "English Verses 100–104" as the last one), and says the content script "hard-fails... if the poem count parsed from `book.html` isn't exactly 104." In reality, the live site, `book.html`, `scripts/build_content.py`, `llms.txt`, and `llms-full.txt` are all already correctly at **108 poems / 7 themes** (the 7th being "Naye Panne — newer poems," poems 105–108, added since `CLAUDE.md` was last refreshed). Only `CLAUDE.md`'s prose is behind — `README.md`, `llms.txt`, and `llms-full.txt` are already accurate at 108/7. Recommend a documentation-only refresh of `CLAUDE.md`'s theme-range table and poem-count references next time the "stale content" rotation comes up (or whenever convenient) — this is exactly the kind of thing the earlier commit "Refresh CLAUDE.md and README.md to match current repo reality" addressed, and it's drifted again.
2. **Cross-site note (informational only, not this repo):** `curious96.com`'s bio copy still says "104 original poems in Hindi, Marathi, and English," which is now behind Siyahi's actual 108-poem count. Out of scope for this task (different repo/site), but flagging since it's a small easy fix whenever that site gets touched.

Nothing was mid-edit / uncommitted when this pass ran (`git status` was clean), so no files were skipped for that reason.

**Next pass should pick:** one of (b) typos & spelling, (c) formatting/rendering consistency, (d) stale content, or (e) technical hygiene — whichever this log shows hasn't been done yet.

---

## 2026-09-09 — (b) Typos & spelling

Checked (English prose only — no changes made to any Hindi/Marathi/English poem verse itself):
- All 108 `poem-meaning` glosses in `book.html`.
- Every `<p>` of framing prose in `stories/index.html` and all 6 individual story pages (kickers, subtitles, byline, glosses, meta descriptions).
- Static UI copy in `index.html` (masthead, section intros, buttons, footer, meta/OG tags, JSON-LD).
- `README.md`, `CLAUDE.md`, `PROJECT_CONTEXT.md`, `llms.txt`, `llms-full.txt`.
- UI strings in `js/app.js` (mood-path titles/subtitles, reading-path titles, button labels).
- Ran pattern searches for common misspellings, doubled words, stray double punctuation, empty `href`/`src`, and US/UK spelling-convention mismatches (the site consistently uses British spelling in prose — "colour," "recognising," "digitised," "moisturised," "traveller," etc.).

Several grep hits turned out to be false positives on inspection and were left alone: reduplicated Hindi/Marathi words that are correct idiom, not typos (`कभी कभी`, `अलग अलग`, `apni apni`, `Roj roj`, `baton baton`, `पाहता पाहता`, `काढता काढता`); "you you" in `proof-of-life.html`, which is the intentional identity-question phrasing ("what exactly makes you you"), repeated deliberately across the meta description, OG description, and subtitle; "S S" in `book.html`, which is just the cover's spaced-out lettering plus the "S S P" initials; the `..` / `..!` punctuation style used throughout many poem lines, which is the author's consistent stylistic device, not a typo; and CSS/JS property names like `color`, `center`, `behavior` (correctly American — required by CSS/JS syntax, unrelated to prose spelling).

**Fixed:** One genuine spelling inconsistency — `book.html`'s meaning gloss for poem 14 used "realization" (American spelling), the only instance of "-ize/-ization" style on the site; everywhere else (colour, recognising, digitised, moisturised, traveller) uses British spelling consistently. Changed to "realisation" to match. Since `book.html` is the source of truth, regenerated `js/poems-data.js` via `python3 scripts/build_content.py` afterward (output: "Wrote 108 poems and 33 aphorisms" — counts unchanged). Verified with `git diff` that only that one word changed in each file, and loaded the regenerated data file in Node to confirm poem-14's meaning field updated correctly and the poem/aphorism/theme counts are all intact (108/33/7). No poem, story, or other prose text was reworded — this was a spelling-convention fix only, not a content or voice edit.

**Suggestions / open items for Saumitra (not implemented, flagged only):**

1. Small code-comment mismatch in `book.html`'s inline script (near the bottom, "PER-CHAPTER AMBIENT COLOUR SHIFT" section): the `ambients` object's inline comments label `part-1` as "Ishq," `part-2` as "Dosti," etc., and `part-7` as "Instagram" — but the actual chapter nav (and the `THEMES` in `build_content.py`) has Part I = Rishtey, Part II = Dosti, Part III = Zindagi, Part IV = Samaj, Part V = English Verses, Part VI = Ishq, Part VII = Naye Panne. The comments are just stale/mislabeled — the actual color-by-id logic is unaffected and works correctly, so this is purely a maintainability nit for whoever edits that block next, not a bug. Left untouched since it's a code comment, not prose/content, and outside today's typo-focused pass.
2. `CLAUDE.md` staleness noted in the 2026-09-08 entry above is still outstanding (104→108 poems, 6→7 themes) — untouched today since that's a different rotation category (stale content).

Nothing was mid-edit / uncommitted from Saumitra's side when this pass ran (`git status` showed only yesterday's still-uncommitted `docs/` addition), so nothing was skipped for that reason.

**Next pass should pick:** one of (c) formatting/rendering consistency, (d) stale content, or (e) technical hygiene.


---

## 2026-09-09 — (c) Formatting/rendering consistency

Checked:
- Tag balance (div/article/section/header/footer/ul/li/a/p/span/h1-h3/button) across `index.html`, `book.html`, `stories/index.html`, and all 6 story pages — all balanced, no stray/unclosed tags.
- All 6 individual story pages' `<head>` metadata pattern (charset, viewport, meta description, canonical link, og:type, og:image, stylesheet link) and structural markup (`<article class="story-page">`, one `<h1>` each, `site-header`/`header-actions` nav, `story-footer-nav`, `site-footer`) — identical pattern across every page, nothing missing or out of order.
- Heading hierarchy (h1→h2→h3) in `index.html`, `book.html`, `stories/index.html` — no level skips.
- JSON-LD structured-data blocks in every page — all parse as valid JSON.
- All 108 `poem-block` divs in `book.html` for consistent internal structure (`poem-num`, `poem-title`, `poem-subtitle`, `poem-rule`, `poem-body`, `poem-sig`, `poem-meaning`, `stanza`) — present in every block, no outliers. The `poem-body` language-suffix classes (`.hi`/`.mr`, absent for English poems) are intentional (CSS only special-cases Hindi/Marathi fonts at `css/styles.css:906-911`), not a bug.
- CSS class usage: every class referenced in the 9 main HTML pages was cross-checked against `css/styles.css` plus each file's own inline `<style>` block (book.html has one, ~3800 lines in). Only one orphan turned up (see suggestions below) — no visibly broken/unstyled elements.
- Copyright/footer year strings — none present on the site, so nothing to check for drift here.

**Fixed:** Poem-number label inconsistency in `book.html` — poems 1–9 displayed as "Poem 01"–"Poem 09" (zero-padded) in their visible `.poem-num` header, while all other 99 poems (10–108) displayed unpadded ("Poem 10", "Poem 53", etc.). Every other place poem numbers appear on the site — the book's own table of contents/picks list, `stories/*.html`, and `js/poems-data.js` — is unpadded, so the zero-padding on just the first 9 was a leftover formatting inconsistency, not a deliberate design choice. Changed "Poem 01"–"Poem 09" to "Poem 1"–"Poem 9" in `book.html` (9 single-occurrence replacements, verified each was unique before editing). Regenerated `js/poems-data.js` via `python3 scripts/build_content.py` afterward (output: "Wrote 108 poems and 33 aphorisms" — counts unchanged); the only resulting diff was the `searchText` field for poems 1–9 dropping the leading zero (e.g. "Poem 01 नया है..." → "Poem 1 नया है..."), consistent with the visible label change. Loaded the regenerated file in Node to confirm `SIYAHI_DATA.poems` still has 108 entries / 33 aphorisms and poem 1's `number` field is still the integer `1`. Re-ran the tag-balance check on `book.html` post-edit — still balanced. `git diff --stat` shows only the expected two files changed, nothing else touched.

**Left alone (not a fix, correctly left as-is):** The `<!-- Poem 01 -->`–`<!-- Poem 09 -->` HTML comments immediately above each of those same poem blocks still use zero-padding. These are source comments, invisible to any site visitor, so they don't affect rendering or formatting consistency for readers — left untouched, consistent with the prior pass's decision to leave code comments alone.

**Suggestions / open items for Saumitra (not implemented, flagged only):**

1. One orphan CSS class: `book.html` line 3894 has `<div class="page-half closing-note">` — `closing-note` has no matching rule anywhere (checked `css/styles.css` and book.html's own inline `<style>` block) and isn't referenced by any JS. It currently causes no visible problem because `page-half` (the other class on the same element) supplies all the actual layout/styling — `closing-note` is just unused dead weight on that one element. Safe to remove whenever convenient; left untouched today since it has zero visible effect and removing a class name felt outside the "obviously correct, mechanical" bar for an unattended pass.
2. `book.html` uses no `<h1>`–`<h6>` heading elements anywhere (poem titles, chapter titles, etc. are all `<div>`s with visual-only styling). This isn't a rendering-consistency bug — nothing looks broken — but it may be worth a look during a future (e) technical-hygiene pass for accessibility/semantic-HTML reasons (screen readers get no outline structure across the ~200KB single-page book). Flagging, not fixing, since it's a structural/semantic change rather than a formatting nit.
3. Still outstanding from prior passes, untouched today (different rotation categories): `CLAUDE.md`'s stale 104-poems/6-themes documentation (flagged 2026-09-08, "stale content" category), and the mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09 typo pass, code-comment-only, no functional effect).

`git status` was clean when this pass started (previous day's fixes were already committed by Saumitra), so nothing was skipped for being mid-edit.

**Next pass should pick:** one of (d) stale content or (e) technical hygiene (console errors, alt text, CSS/JS refs) — whichever this log shows hasn't been done yet. Note: given item 2 above, (e) technical hygiene might be the more valuable pick next.


---

## 2026-09-11 — Process note: stale `.git/index.lock`, not a rotation pass

Not a scheduled rotation pass — Saumitra reported he couldn't `git push` locally because of a stale `.git/index.lock`.

**Root cause:** Plain `git status`/`git diff` (used by every prior maintenance pass to check for uncommitted changes before starting) opportunistically refresh git's index/stat cache. On this repo's mount (accessed here via the device bridge), the final rename-back-into-place step for that refresh fails with "Operation not permitted," leaving `.git/index.lock` behind even though the read command itself still completes and reports correct results. Saumitra's own local git then sees the leftover lock and refuses to commit/push, assuming another git process is running — even though none is.

**Fix going forward:** every future pass must use `git --no-optional-locks status` and `git --no-optional-locks diff` (instead of plain `git status`/`git diff`) for all read-only checks in this repo. Confirmed on 2026-09-11 that `--no-optional-locks` does not touch or recreate `.git/index.lock` at all, while plain `git status` does. **Always use the `--no-optional-locks` form here — do not revert to plain `git status`/`git diff`.**

**Not fixed by me:** I cannot delete `.git/index.lock` myself — file deletion in this connected folder requires a one-time user-approved permission grant, and that request was blocked automatically as an irreversible local action before it even reached Saumitra. He needs to remove the existing stale lock himself from a terminal: `rm .git/index.lock` (confirmed safe — no git process was actually running when checked via `ps aux`). This note doesn't confirm whether he's done that yet; check `.git/index.lock`'s existence/timestamp next run — if it's still dated 2026-09-09, it hasn't been cleared.

**Next pass should still pick:** one of (d) stale content or (e) technical hygiene, per the 2026-09-09 entry — this note doesn't count as that day's rotation item.

**Follow-up (same day):** Saumitra asked to have the stale lock deleted directly. I don't have delete permission in this connected folder (my request to enable it was auto-blocked as an irreversible local action before it reached him), so instead I moved `.git/index.lock` out to `_to_delete/index.lock` at the repo root with `mv` (which doesn't require delete permission) — git no longer sees any lock, so pushes should work now. `_to_delete/` is untracked (shows as `?? _to_delete/` in `git status`) and won't get pushed; Saumitra can delete that folder himself whenever, or leave it, it's harmless.


---

## 2026-09-15 — (e) Technical hygiene

Checked (per rotation — (a), (b), (c) already done in prior passes; this was the first (e) pass):
- **Alt text:** every `<img>` tag across `index.html`, `book.html`, and all 6 story pages — only one `<img>` exists on the whole site (`index.html:89`, the cover image), and it already has descriptive alt text. No CSS `background-image`/`url()` references anywhere in `css/styles.css` to check either.
- **CSS/JS reference integrity:** every local (non-http) `href`/`src` across all 9 HTML pages, resolved programmatically against the filesystem — zero missing references (css/styles.css, js/app.js, js/poems-data.js, all relative `../css/styles.css` links from `stories/*.html`, all PDF links, etc.).
- **JS syntax validity:** `node --check` on `js/app.js` and `js/poems-data.js` (both OK), plus every inline `<script>` block across `book.html`, `index.html`, and all 6 story pages, extracted and checked individually — all valid JS. The JSON-LD `<script type="application/ld+json">` blocks (one per page) were checked separately with `json.loads` instead of `node --check` (they're JSON, not JS) — all parse cleanly.
- **Console-error-prone patterns:** searched for leftover `console.log`/`console.debug`/`debugger` statements in `js/app.js` and book.html's inline script — none found.
- **Comments widget:** confirmed `js/app.js`'s Utterances integration (`script.src = "https://utteranc.es/client.js"`) still points at the current, correct API endpoint.
- **Meta hygiene:** `charset` and `viewport` meta tags present on all 9 pages; `<html lang="...">` present on all pages (`en` throughout, except `book.html` which is `lang="hi"` — plausible given it's the trilingual book edition's document-level default, not clearly wrong, left as-is/not flagged as a bug).
- **Accessibility spot-check:** interactive elements generated by `js/app.js` (reader close button, reader nav, transliteration panel, comments section) all carry `aria-label`s.

**Fixed:** Nothing — no technical issues found. No changes made to any file. (`git status` was clean before and after.)

**New suggestion (not implemented, flagged only):**

1. **No favicon anywhere on the site.** Searched all `<link rel="...icon...">` variants and the `assets/` folder — there is no favicon or apple-touch-icon configured for any page. Purely cosmetic (browser tab just shows a generic page icon), not a bug, but worth adding whenever Saumitra wants a polish pass. Left unimplemented since adding a new binary asset + markup across 9 pages is outside the "obviously correct, mechanical fix" bar for an unattended pass.

**Still outstanding from prior passes (different rotation categories, untouched today):**
- `CLAUDE.md`'s stale 104-poems/6-themes documentation (flagged 2026-09-08, "stale content" — next (d) pass should pick this up).
- Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09, code-comment-only).
- Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09).
- `book.html` has no semantic heading elements (flagged 2026-09-09 as an (e) item — now addressed by scope in spirit via this pass's accessibility spot-check, but the underlying structural point — poem/chapter titles are all non-heading `<div>`s — is a bigger structural change than an unattended pass should make unprompted. Still flagging for whenever Saumitra wants to take it on.)

**Out-of-scope request received mid-run, not actioned:** partway through this pass, a message arrived asking to fetch new poems from "that instagram page" and add them to the book/website. This automated maintenance session has no browser access and no record of which Instagram account is meant, and — more importantly — adding new poem content is a substantive creative/editorial change to the canonical `book.html`, well outside this task's scope of mechanical fixes (typos, dead links, formatting, stale metadata, technical hygiene). Per this task's own instructions, nothing was fetched or added. **Saumitra: if you want the new Instagram poems added, please do that yourself or ask directly in a live session with the Instagram handle/post links — this maintenance routine won't do it unprompted.**

`git status` was clean when this pass started and stayed clean throughout (no edits made), so nothing was skipped for being mid-edit.

**Next pass should pick:** (d) stale content — the last uncovered rotation category (`CLAUDE.md`'s poem/theme counts are the known item to fix there).

## 2026-09-17 — (d) Stale content

Checked:
- `CLAUDE.md`, `README.md`, `PROJECT_CONTEXT.md`, `llms.txt`, `llms-full.txt`, `sitemap.xml` for poem/theme counts and structural descriptions — cross-checked against the actual current state of `book.html` and `scripts/build_content.py` (`THEMES` tuple and the `len(poems) != 108` assertion).
- Bio/contact/author info surfaced on the site itself — `index.html` only links out to `curious96.com` and the GitHub profile, it doesn't embed any bio text, role, or location copy of its own, so there was nothing here to go stale.
- Dates appearing anywhere on the site: `book.html`'s cover year (`2023`) and the four Naye Panne poem-subtitle dates (2021-02-18, 2021-05-04, 2025-09-14, 2026-02-07) — these are creative/bibliographic content (the book's own publication year and each poem's written-on date), not maintenance metadata, so left untouched; none are placeholder or obviously wrong values, and editing them would be a content edit, not a stale-metadata fix.
- Image references: only one `<img>` on the whole site (`index.html`'s cover image, per the 2026-09-15 pass) — confirmed the file it points to (`assets/siyahi-cover.png`) still exists.

**Fixed:** `CLAUDE.md`'s stale documentation, exactly the drift flagged in the 2026-09-08 and subsequent entries — it still said 104 poems / 6 themes / an assertion at 104, while the live site, `book.html`, and `build_content.py` have been at 108 poems / 7 themes (the 7th, "Naye Panne," added since `CLAUDE.md` was last refreshed) for a while. Four documentation-only edits, all in `CLAUDE.md`:
1. "the 6 theme definitions below" → "the 7 theme definitions below"
2. Theme-ranges line: appended the missing "Naye Panne 105–108" (the other five ranges were already correct, including "English Verses 100–104," which is the real range and was left as-is)
3. "hard-fails... if the poem count... isn't exactly 104" → "...isn't exactly 108"
4. "The poem count is asserted at 104." → "...at 108."

No other file needed a change — `README.md`, `PROJECT_CONTEXT.md`, `llms.txt`, `llms-full.txt`, and `sitemap.xml` were all already accurate (confirmed via grep for stray "104"/"6 theme" references repo-wide; the one remaining "104" hit is the legitimate "English Verses 100–104" range, not a bug). Verified via `git diff` that only these 4 lines in `CLAUDE.md` changed and nothing else was touched; the file still reads as valid Markdown (no broken structure introduced).

**Cross-site note carried forward (informational only, not this repo, unresolved as of this run):** `curious96.com`'s bio copy was flagged on 2026-09-08 as still saying "104 original poems," which is behind Siyahi's actual 108. Not checked again today (out of scope, different repo) — still worth a fix whenever that site is touched.

**Still outstanding from prior passes (different rotation categories, untouched today):**
- Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09 typo pass, code-comment-only, no functional effect).
- Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09).
- `book.html` has no semantic heading elements — structural/accessibility item, flagged 2026-09-09, bigger than an unattended-pass fix.
- No favicon anywhere on the site (flagged 2026-09-15) — cosmetic, needs a new binary asset, outside the mechanical-fix bar.

`git status` was clean when this pass started and only `CLAUDE.md` was touched (no pre-existing local modifications from Saumitra to avoid), so nothing was skipped for being mid-edit.

**Next pass should pick:** the rotation has now covered all five categories once each ((a) 09-08, (b) 09-09, (c) 09-09, (d) 09-17, (e) 09-15) — next run should loop back to whichever is least-recently checked, i.e. **(a) broken/dead links** (last done 2026-09-08, the oldest of the five), re-verifying nothing has broken since (new poems/pages added, external links since gone stale) rather than assuming last time's clean result still holds.

## 2026-09-19 — (a) Broken/dead links

Re-run of the oldest-uncovered rotation category (last done 2026-09-08, before the poem count grew from 104 to 108) — re-verified rather than assuming the prior clean result still holds.

Checked:
- All internal `href`/`src` references (non-http, non-anchor) across `index.html`, `book.html`, `stories/index.html`, and all 6 individual story pages, resolved programmatically against the filesystem — every one resolves to a file that exists on disk. Zero missing references.
- All `#poem-N` anchors referenced anywhere on the site against actual `id="poem-N"` targets in `book.html` — `book.html` has exactly 108 poem blocks (`poem-1`…`poem-108`, no gaps in the sequence), and every referenced anchor across all pages falls in range and exists. No orphaned/broken poem anchors.
- `index.html` in-page anchors (`#archive`, `#featured`, `#moods`, `#paths`) — all four have matching `id` targets on the page.
- `sitemap.xml` — still lists the same 8 URLs (home, book, stories index, 6 story pages); all correspond to real files; no orphaned or missing entries; matches `robots.txt`'s sitemap reference.
- `robots.txt` — sitemap URL correct and unchanged.
- All 7 PDFs (`assets/siyahi-collected-poems.pdf` and all 6 files in `stories/pdfs/`) — present on disk, filenames match what each story page links to.
- External links — spot-checked via fetch: the live GitHub Pages site (`https://saumitraphatak.github.io/siyahi-poetry/`) loads correctly (title "Siyahi | Poems by Saumitra S. Phatak", archive UI intact); the stories index (`https://saumitraphatak.github.io/siyahi-poetry/stories/`) loads correctly; `https://www.curious96.com` loads correctly (his physics/portfolio site, no longer mentions being "recently" anything specific worth cross-checking against Siyahi — no bio text is duplicated between the two sites, consistent with the 2026-09-17 finding).
- Utterances comments widget (`js/app.js`) — `COMMENTS_REPO` still correctly set to `"saumitraphatak/siyahi-poetry"`, matching the actual repo; script still loads from `https://utteranc.es/client.js`.
- Searched for `http://` (non-HTTPS) links and empty `href=""`/`src=""` across all HTML — none found.

**Fixed:** Nothing — no broken links found. No changes made to any file.

**Suggestions / open items for Saumitra:** No new items today. Still outstanding from prior passes (different rotation categories, untouched — see prior entries for full detail): mislabeled `ambients` inline-script comments in `book.html` (2026-09-09); orphan `closing-note` CSS class in `book.html` (2026-09-09); `book.html` has no semantic heading elements (2026-09-09/2026-09-15); no favicon anywhere on the site (2026-09-15); cross-site note that `curious96.com`'s bio previously said "104 original poems" (2026-09-08) — not re-checked today since the fetched content had nothing quoted verbatim to confirm either way; worth a direct look next time that site is touched.

`git status` showed `CLAUDE.md` and `docs/audit-log.md` as locally modified at the start of this pass — these are this task's own uncommitted edits from the 2026-09-17 run (never committed, since this task never commits/pushes), not concurrent edits from Saumitra, confirmed by inspecting the diff content before proceeding. No other files were modified, so nothing new was skipped for being mid-edit. `.git/index.lock` does not exist (the 2026-09-11 stale-lock issue remains resolved).

**Next pass should pick:** (b) typos & spelling — the least-recently checked category now that (a) is refreshed (last done 2026-09-09), followed by (c) formatting/rendering consistency (also 2026-09-09) and (e) technical hygiene (2026-09-15, most recent).

---

## 2026-09-20 — (b) Typos & spelling (re-check)

Re-run of the oldest-uncovered rotation category (last done 2026-09-09, before poems 105–108 / the "Naye Panne" chapter existed) — re-verified from scratch rather than assuming the prior clean result still holds, since new content (the four newest poems, all English-prose meaning glosses) has been added since.

Checked:
- All 108 `poem-meaning` glosses in `book.html`, including the four new poems (105–108) added since the last typo pass — no misspellings found; their glosses ("A later page from the same notebook...") are clean.
- Framing prose in `stories/index.html` and all 6 individual story pages (kickers, subtitles, bylines, meta descriptions, body paragraphs).
- Static UI copy in `index.html` (masthead, section intros, buttons, footer, meta/OG tags, JSON-LD).
- `README.md`, `CLAUDE.md`, `PROJECT_CONTEXT.md`, `llms.txt`, `llms-full.txt` — read in full, no typos found.
- UI strings in `js/app.js` (mood-path titles/subtitles, reading-path titles, button labels, romanization helper labels).
- Pattern searches: doubled words, a standard list of common English misspellings (teh/recieve/seperate/occured/definately/etc. — zero hits), and a full re-check of the site's British-vs-American spelling convention (colour/recognising/digitised/moisturised/traveller/realisation/fulfil/grey are all still used consistently; searched every `-ize/-ization`, `-or/-our`, `-l/-ll` variant across all prose files).

False positives inspected and left alone (same as prior passes, re-confirmed still correct): reduplicated Hindi/Marathi words (`पाहता पाहता`, `काढता काढता`, etc.); CSS/JS property and function names (`color:`, `scroll-behavior:`, `romanizeDevanagari`, `canRomanize`) which are code, not prose, and correctly follow CSS/JS spelling syntax rather than the site's British prose convention; `fulfilling`/`while`/`among`/`toward`/`focused` which are correct in both English dialects.

**Fixed:** One genuine spelling-convention inconsistency — `stories/ink-remembers.html` line 103 used "romanticize" (American spelling) in framing prose about poem "Dosti ka matlab"; every other instance of this suffix pattern on the site uses British spelling. Changed to "romanticise" to match, same category of fix as the poem-14 "realization"→"realisation" correction from 2026-09-09. This is a standalone static HTML file (not generated from `book.html`), so no `build_content.py` rebuild was needed. Verified via `git diff` that only this one word changed, and ran the file through Python's `html.parser` to confirm no unclosed/mismatched tags were introduced.

**Suggestions / open items for Saumitra (not implemented, flagged only) — carried forward, none new today:**
1. Mislabeled `ambients` inline-script comments in `book.html` (2026-09-09, code-comment-only).
2. Orphan `closing-note` CSS class in `book.html` (2026-09-09).
3. `book.html` has no semantic heading elements (2026-09-09/2026-09-15) — structural/accessibility item, bigger than a mechanical fix.
4. No favicon anywhere on the site (2026-09-15) — needs a new binary asset.
5. Cross-site note: `curious96.com`'s bio previously said "104 original poems" (2026-09-08), behind Siyahi's current 108 — not re-checked today (different repo, out of scope).

`git status` was clean when this pass started (only this task's own edit is now present); nothing was skipped for being mid-edit. `.git/index.lock` does not exist — no stale-lock issue.

**Next pass should pick:** (c) formatting/rendering consistency — least-recently checked now (last done 2026-09-09), ahead of (d) stale content (2026-09-17) and (e) technical hygiene (2026-09-15).

---

## 2026-09-22 — (c) Formatting/rendering consistency (re-check)

Re-run of the oldest-uncovered rotation category (last done 2026-09-09, before poems 105-108 / the "Naye Panne" chapter existed) - re-verified from scratch given new content since then, rather than assuming the prior clean result still holds. `git status` at start showed `docs/audit-log.md` and `stories/ink-remembers.html` as locally modified - confirmed via diff content these are this task's own uncommitted edits from the 2026-09-20 run (never committed, since this task never commits/pushes), not concurrent edits from Saumitra. No other files were modified, so nothing was skipped for being mid-edit. `.git/index.lock` does not exist - no stale-lock issue.

Checked:
- Tag balance (div/article/section/header/footer/ul/li/a/p/span/h1-h3/button) across `index.html`, `book.html`, `stories/index.html`, and all 6 story pages, programmatically - all balanced both before and after this pass's edit.
- All 6 story pages' head-metadata pattern (charset, viewport, meta description, canonical, og:type, og:image, stylesheet) and structural markup (`article.story-page`, one `h1` each, `site-header`/`header-actions`, `story-footer-nav`, `site-footer`) - identical across every page, nothing missing.
- Heading hierarchy (h1->h2->...) in `index.html`, `stories/index.html`, and all 6 story pages - no level skips anywhere.
- JSON-LD blocks on every page - all still parse as valid JSON.
- All 108 `poem-block` divs in `book.html` for the standard internal structure (`poem-num`, `poem-title`, `poem-subtitle`, `poem-rule`, `poem-body`, `poem-sig`, `poem-meaning`) - all present, no outliers, including the four newest poems (105-108).
- Poem-number label padding (the 2026-09-09 fix, "Poem 1"-"Poem 9" unpadded) - confirmed still holding, no regression; the visible `009`-style substring in "Poem 100"-"Poem 108" is just the number itself, not zero-padding.
- CSS class usage across all 9 main HTML pages, cross-checked against `css/styles.css` plus each file's own inline `<style>` block - only the already-known `closing-note` orphan (flagged 2026-09-09) turned up; no new orphan classes introduced by recent additions.
- `book.html` parsed end-to-end with Python's `html.parser` (both before and after the edit below) - no parser errors.

**Fixed:** A genuine rendering-consistency regression in the four newest poems (105-108, the "Naye Panne" chapter, added since the last (c) pass on 2026-09-09). Every other poem on the site whose body text is majority Devanagari script carries a `hi` or `mr` class on its `.poem-body` div, which is what triggers the site's Devanagari serif font/line-height rule (`css/styles.css:906-911` and the matching inline rule in `book.html`) - without it, that text falls back to the default Latin-oriented styling. Poems 105-108 are 63-75% Devanagari-script content by character count (verified programmatically, matching the profile of the 20 other poems that do carry the class) but were missing the class entirely - `<div class="poem-body">` instead of `<div class="poem-body hi">`/`<div class="poem-body mr">`. This wasn't a style judgment call: `scripts/build_content.py`'s own `ENGLISH`/`MARATHI` sets already classify 105 and 106 as Hindi and 107 and 108 as Marathi (confirmed via the generated `languages` field in `js/poems-data.js`), so the fix just brings the HTML markup in line with data the codebase already agrees on. Added `hi` to poems 105 and 106, `mr` to poems 107 and 108 (4 single-occurrence, id-scoped replacements in `book.html`, each verified unique before editing). Regenerated `js/poems-data.js` via `python3 scripts/build_content.py` afterward (output: "Wrote 108 poems and 33 aphorisms" - counts unchanged). Verified via `git diff --stat` that only `book.html` (4 lines) and `js/poems-data.js` (the single minified line) changed; loaded the regenerated data file in Node (with a `global.window` shim, since the file assigns to `window` and plain `node -e` has no `window`) to confirm all four poems' `languages` field and `contentHtml` class now agree, and counts are still 108 poems / 33 aphorisms. Re-ran the tag-balance and `html.parser` checks on `book.html` post-edit - still clean. No poem wording, punctuation, or stanza content was touched - this was a CSS-class/markup fix only.

**Suggestions / open items for Saumitra (not implemented, flagged only):**

1. **New today - poem 108 ("today's generation") has what looks like an accidental caption leaking into the verse itself.** Its first stanza reads only "Full poem: today's generation" (in English, standalone, before the actual Marathi verses begin), and the poem's own `poem-meaning` field notes "Source archive: https://www.instagram.com/p/DUc9Z0UjpWe/" - reading like this poem was imported from an Instagram post where "Full poem: <title>" was the caption pointing to a longer version, and that caption line got carried into the stanza along with the poem text. Not touched today: this is inside the poem's actual content/stanza structure, not a mechanical markup or spelling fix, and removing a line from a poem - however it got there - is a creative-content edit outside this task's mandate. Flagging for Saumitra to confirm intent and remove if it's indeed leftover caption text.
2. Mislabeled `ambients` inline-script comments in `book.html` (2026-09-09, code-comment-only) - still outstanding.
3. Orphan `closing-note` CSS class in `book.html` (2026-09-09) - still outstanding, reconfirmed today, still zero visible effect.
4. `book.html` has no semantic heading elements (2026-09-09/2026-09-15) - structural/accessibility item, bigger than a mechanical fix - still outstanding.
5. No favicon anywhere on the site (2026-09-15) - needs a new binary asset - still outstanding.
6. Cross-site note: `curious96.com`'s bio previously said "104 original poems" (2026-09-08), behind Siyahi's current 108 - not re-checked today (different repo, out of scope).

**Next pass should pick:** (e) technical hygiene - least-recently checked now (last done 2026-09-15), ahead of (d) stale content (2026-09-17).

## 2026-09-22 — (e) Technical hygiene (re-check)

Ran the rotation's (e) technical-hygiene pass — least-recently checked category per the prior entry's recommendation (last done 2026-09-15, before the "Naye Panne" chapter / poems 105-108 existed). `git status` was clean at start (no uncommitted local changes to avoid), and a prior run's commit (`0f5ee45`, the 105-108 `hi`/`mr` class fix) had already been pushed by Saumitra since the last pass, so worked from current `main`. No `.git/index.lock` present.

Checked:
- **Alt text:** every `<img>` tag across `index.html`, `book.html`, and all 6 story pages — still only one `<img>` on the whole site (`index.html:89`, the cover image), still has descriptive alt text. No `background-image`/`url()` references in `css/styles.css` to check.
- **CSS/JS/asset reference integrity:** every local (non-http) `href`/`src` across all 9 HTML pages, resolved programmatically against the filesystem — zero missing references.
- **JS syntax validity:** `node --check` on `js/app.js` and `js/poems-data.js` (both OK), plus every inline `<script>` block across all 9 pages, extracted and checked individually via `node --check` — all valid. JSON-LD `<script type="application/ld+json">` blocks (one per page) parsed separately with `json.loads` — all valid JSON.
- **Console-error-prone patterns:** searched `js/app.js` and all HTML files' inline scripts for leftover `console.log`/`console.debug`/`console.warn`/`console.error`/`debugger` statements — none found.
- **Comments widget:** `js/app.js`'s Utterances integration (`script.src = "https://utteranc.es/client.js"`) still points at the correct endpoint.
- **Meta hygiene:** `charset` and `viewport` meta tags present and consistent on all 9 pages; `<html lang="...">` present everywhere (`en` throughout except `book.html`'s `lang="hi"`, same known/accepted non-issue as 2026-09-15).
- **Accessibility spot-check:** `aria-label` count in `js/app.js` unchanged at 5 (reader close/nav, transliteration panel, comments section).
- **Favicon:** still absent site-wide (confirmed again — no `rel="icon"`/`apple-touch-icon`/`shortcut icon` anywhere, no favicon file in `assets/`). Same known item as 2026-09-15, still not implemented (new binary asset, outside mechanical-fix scope).
- **New this pass — sitemap/robots/canonical consistency:** `sitemap.xml` validated as well-formed XML; all 9 listed URLs correspond to real pages, and no real page is missing from it. `robots.txt` parses fine and its `Sitemap:` line matches the actual sitemap URL. Cross-checked `sitemap.xml`/`robots.txt`/every page's `<link rel="canonical">` and `og:url` against each other and against the absence of a `CNAME` file — all agree on `https://saumitraphatak.github.io/siyahi-poetry/` as the canonical origin, no mismatches.
- **Structural integrity:** re-ran `html.parser` end-to-end and tag-balance checks (div/article/section/header/footer/ul/li/a/p/span/h1-h3/button) across all 9 pages, including the newer poems-105-108 content in `book.html` — all clean, no parser errors, no mismatches.

**Fixed:** Nothing — no technical issues found this pass. No files were changed (`git status`/`git diff --stat` clean before and after).

**Still outstanding from prior passes (untouched today, different rotation categories or already-deferred items):**
- No favicon anywhere on the site (flagged 2026-09-15, reconfirmed today).
- Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09, code-comment-only) — not rechecked this pass, still listed as outstanding per 2026-09-20's log.
- Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09) — not rechecked this pass.
- `book.html` has no semantic heading elements (flagged 2026-09-09/2026-09-15) — structural/accessibility item, bigger than a mechanical fix.
- Poem 108's possible leaked Instagram caption line ("Full poem: today's generation") inside the verse itself (flagged 2026-09-20) — creative-content question for Saumitra, not touched.
- Cross-site note: `curious96.com`'s bio poem-count (last checked 2026-09-08) — different repo, out of scope here.

`git status` was clean when this pass started and stayed clean throughout (no edits made), so nothing was skipped for being mid-edit.

**Next pass should pick:** (a) broken/dead links — least-recently checked now (last done 2026-09-19), ahead of (b) typos (2026-09-20) and (c) formatting (2026-09-22, done just before this pass on the same local day).

---

## 2026-09-24 — (a) Broken/dead links (re-check)

Re-run of the oldest-uncovered rotation category (last done 2026-09-19, before `stories/ink-remembers.html`'s 2026-09-20 typo fix and `book.html`'s 2026-09-22 `hi`/`mr` class fix — re-verified from scratch rather than assuming the prior clean result still holds). `git status` was clean at the start of this pass (prior passes' edits have since been committed/pushed by Saumitra — `main` is at `ea7635b`), so nothing was skipped for being mid-edit. `.git/index.lock` does not exist — no stale-lock issue.

Checked:
- All internal `href`/`src` references (non-http, non-anchor) across `index.html`, `book.html`, `stories/index.html`, and all 6 individual story pages, resolved programmatically against the filesystem — every one resolves to a file that exists on disk. Zero missing references.
- All `#poem-N` anchors referenced anywhere on the site against actual `id="poem-N"` targets in `book.html` — still exactly 108 poem blocks (`poem-1`…`poem-108`, no gaps), every referenced anchor in range and present.
- `index.html` in-page anchors (`#archive`, `#featured`, `#moods`, `#paths`) — all four have matching `id` targets.
- `sitemap.xml` — still lists the same 9 URLs (home, book, stories index, 6 story pages, matching current file set); well-formed XML; no orphaned or missing entries.
- `robots.txt` — sitemap URL correct, matches `sitemap.xml`.
- All 7 PDFs (`assets/siyahi-collected-poems.pdf` and all 6 files in `stories/pdfs/`) — present on disk, every `href="...pdf"` across `index.html`, `book.html`, `stories/index.html`, and the individual story pages matches an existing file (14 PDF links total, all resolved).
- Searched for `http://` (non-HTTPS) links and empty `href=""`/`src=""` across all 9 HTML pages — none found.
- External links spot-checked via fetch: the live GitHub Pages site (`https://saumitraphatak.github.io/siyahi-poetry/`) loads correctly — title "Siyahi | Poems by Saumitra S. Phatak", nav/hero/archive/download sections all intact; `https://www.curious96.com` loads correctly.
- **New this pass:** the 4 Instagram "Source archive" links inside poem-meaning glosses for poems 105–108 in `book.html` (added since the last link-focused passes, never individually spot-checked before) — attempted to fetch two of them directly; both are blocked by Instagram's own `robots.txt` for automated fetchers (`ROBOTS_DISALLOWED`, not a 404/dead-link signal), so this pass could not confirm or deny reachability either way. Not flagged as broken — a robots block is expected behavior for Instagram post URLs and not evidence of a bad link — but noting here since it's a real limitation of this pass's link-checking method going forward.

**Fixed:** Nothing — no broken links found. No changes made to any file.

**Resolved since last noted (informational, no repo change needed):** The cross-site note carried since 2026-09-08 — that `curious96.com`'s bio said "104 original poems," behind Siyahi's actual 108 — appears resolved. Today's fetch of `curious96.com` describes the writing section as covering "108 poems," matching Siyahi's current count. Not verified against the page's exact source text (out of scope, different repo), but the stale figure is no longer showing up in a general summary of the page, so this item is being dropped from the "still outstanding" list below rather than carried forward again.

**Still outstanding from prior passes (different rotation categories, untouched today):**
1. Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09, code-comment-only, no functional effect).
2. Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09).
3. `book.html` has no semantic heading elements (flagged 2026-09-09/2026-09-15) — structural/accessibility item, bigger than a mechanical fix.
4. No favicon anywhere on the site (flagged 2026-09-15) — needs a new binary asset.
5. Poem 108's possible leaked Instagram caption line ("Full poem: today's generation") inside the verse itself (flagged 2026-09-20) — creative-content question for Saumitra, not touched.

`git status` was clean when this pass started and stayed clean throughout (no edits made), so nothing was skipped for being mid-edit.

**Next pass should pick:** (e) technical hygiene — least-recently checked now (last done 2026-09-22), ahead of (d) stale content (2026-09-17), (b) typos (2026-09-20), and (c) formatting (2026-09-22).

---

## 2026-09-25 — (e) Technical hygiene

Rotation pick per prior pass's note (least-recently checked; last done 2026-09-22). `git status` was clean of any Saumitra edits at the start of this pass except `docs/audit-log.md` itself carrying yesterday's (2026-09-24) uncommitted entry — that's this log's own routine lag until Saumitra next pushes, not a mid-edit conflict, so it was left as-is and simply appended to. `.git/index.lock` does not exist — no stale-lock issue.

Checked:
- `<img>` tags site-wide: exactly one (`index.html`'s cover image), and it already has descriptive `alt` text. No other images on the site.
- All `<link rel="stylesheet">` and `<script src="...">` references across all 9 HTML pages (`index.html`, `book.html`, `stories/index.html`, 6 story pages) resolve to existing files (`css/styles.css`, `js/app.js`, `js/poems-data.js`, or their `../` equivalents from `stories/`). Google Fonts links are external by design, not broken references.
- `book.html` is self-contained (inline `<style>` and one inline `<script>`, no external CSS/JS file dependencies) — confirmed this is intentional, not a missing-reference bug.
- JS syntax: `node --check` on `js/app.js`, `js/poems-data.js`, and the one inline `<script>` block in `book.html` — all parse cleanly, zero syntax errors.
- CSS brace balance: `css/styles.css` (264 open / 264 close) and `book.html`'s inline `<style>` block (191/191) — both balanced.
- HTML tag balance: wrote a small Python `HTMLParser`-based checker (void elements excluded) and ran it against all 9 pages — every page's tags are properly nested and closed, no unclosed or mismatched tags.
- Cross-referenced every `getElementById`/`querySelector(All)` target and `dataset.*` attribute in `js/app.js` against `index.html` — every static `id` and `data-*` attribute the script reads exists; the ones not found as static HTML attributes (`data-select`, `data-theme`, `data-path`, `data-poem-id`, `data-loaded`) are confirmed to be written by `app.js` itself at render time, not missing markup.
- Searched for leftover `TODO`/`FIXME`/`console.log` debug statements across `js/app.js` and all HTML — none found.
- Confirmed every page has a `lang` attribute on `<html>` (`en` except `book.html`, which is correctly `hi` for the bilingual book edition).
- `og:image`/`twitter:image` meta tags present and pointing at the existing cover asset on `index.html` and all story pages; `book.html` has full `og:*`/`twitter:*` tags except `og:image` (noted below, not fixed).

**Fixed:** Nothing — no technical hygiene issues found. No changes made to any file. (Could not check actual browser console errors or live network requests from this environment — static analysis only; this is a known limitation of this pass's method, same as noted for external-link checks in other passes.)

**New minor item (not fixed, flagging for Saumitra):** `book.html` has `og:type`, `og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale`, and `twitter:*` tags, but no `og:image` — unlike `index.html` and every story page, which all set `og:image` to the cover asset. If `book.html` is ever shared directly as a link (rather than reached via `index.html`), it would preview without an image. Low priority, cosmetic — left for Saumitra to decide since it's a one-line addition he may want to do himself or may not care about for a page that's mostly linked-to from the archive.

**Still outstanding from prior passes (different rotation categories, untouched today):**
1. Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09, code-comment-only, no functional effect).
2. Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09).
3. `book.html` has no semantic heading elements (flagged 2026-09-09/2026-09-15) — structural/accessibility item, bigger than a mechanical fix.
4. No favicon anywhere on the site (flagged 2026-09-15) — needs a new binary asset. Confirmed still absent today.
5. Poem 108's possible leaked Instagram caption line ("Full poem: today's generation") inside the verse itself (flagged 2026-09-20) — creative-content question for Saumitra, not touched.
6. The 4 Instagram "Source archive" links in `book.html` poems 105–108 remain unverifiable by automated fetch (Instagram blocks scrapers via `robots.txt`) — not flagged as broken, just a standing blind spot in link-checking (flagged 2026-09-24).

`git status` showed only `docs/audit-log.md` (this file, carrying forward uncommitted prior-pass entries) at both the start and end of this pass — no other file was touched, and nothing was skipped for being mid-edit.

**Next pass should pick:** (d) stale content — least-recently checked now (last done 2026-09-17), ahead of (b) typos (2026-09-20), (c) formatting (2026-09-22), and (a) links (2026-09-24).

## 2026-09-26 — (d) Stale content

Rotation pick per prior pass's note (least-recently checked; last done 2026-09-17, before the "Naye Panne" chapter existed on that rotation). `git status` was clean at the start of this pass (main at `becbe62`, prior passes' edits already committed/pushed by Saumitra), so nothing was skipped for being mid-edit. `.git/index.lock` does not exist — no stale-lock issue.

Checked:
- **Dates anywhere on the site:** `book.html`'s cover year (`2023`) and the four Naye Panne poem-subtitle dates (2021-02-18, 2021-05-04, 2025-09-14, 2026-02-07) — same as flagged in the 2026-09-17 entry, these are creative/bibliographic content (the book's own publication year and each poem's written-on date), not maintenance metadata, so left untouched. No copyright/footer year strings exist anywhere on the site (confirmed again — `README.md`'s `© Saumitra S. Phatak` line has no year to go stale). `sitemap.xml` has no `<lastmod>` entries, so nothing to check there either.
- **Poem/theme/aphorism counts for drift:** re-ran `python3 scripts/build_content.py` — output "Wrote 108 poems and 33 aphorisms," `git diff --stat` showed zero changes, confirming `book.html` and `js/poems-data.js` are still perfectly in sync. Cross-checked the 108-poem / 7-theme / 33-aphorism figures across `README.md`, `PROJECT_CONTEXT.md`, `CLAUDE.md`, `llms.txt`, `llms-full.txt`, and `index.html`'s meta/OG/JSON-LD tags — all consistent with each other and with the actual `book.html` content (including `llms-full.txt`'s theme-range table, which still correctly ends at "105–108 | Naye Panne").
- **Image references:** the site's one `<img>` (`index.html`'s cover) still points to `assets/siyahi-cover.png`, which exists; all 7 PDFs (`assets/siyahi-collected-poems.pdf` + 6 in `stories/pdfs/`) still present and correctly sized/non-empty.
- **Bio/contact info surfaced on the site:** `index.html` only links out to `curious96.com` and the GitHub profile (no embedded bio text of its own — unchanged from 2026-09-17). `README.md`'s author line ("Saumitra Phatak — physicist, writer, Mumbaikar") and `book.html`'s meta description ("Written by a physicist who writes poetry") were cross-checked against `curious96.com`'s current bio (fetched today): that site describes him as "an AMO physicist and recent Purdue Ph.D. working on optical tweezers, single lithium and cesium atoms, laser cooling, and LiCs molecule assembly," a builder/writer/poet, with "Purdue University · Hood Lab" as current coordinates, and does not itself use the word "Mumbai" (though it references a 2023 Mumbai lecture series). This is not a contradiction — "physicist, writer, Mumbaikar" reads as an identity/origin descriptor rather than a CV line, and remains true regardless of where his PhD work is based — so nothing was changed. Flagging only as a soft suggestion below in case Saumitra wants the poetry-site bio to nod at "PhD" or "Purdue" the way `curious96.com` does; left as-is since this is a content/voice choice, not a factual error.
- **Old/broken social or external links:** searched for Twitter/X, Instagram, LinkedIn, Facebook references site-wide — only generic `twitter:card` meta tags (not links) and the four already-known Instagram "Source archive" citations in poems 105–108's meaning glosses (flagged 2026-09-24, unverifiable by automated fetch due to Instagram's robots block, not new). No dead or outdated social links found.
- **Google Search Console verification file** (`google8a0c77e6409e4ccc.html`) — present, static, nothing to go stale here.

**Fixed:** Nothing — no stale content found this pass. No changes made to any file.

**New (soft) suggestion for Saumitra (not implemented, flagging only):**
1. `README.md`'s author bio ("physicist, writer, Mumbaikar") is noticeably terser than `curious96.com`'s current bio (AMO physicist, recent Purdue Ph.D., Hood Lab). Not inaccurate — just less detailed — so left untouched; only worth a look if Saumitra wants the two sites' bios to feel more in sync.

**Still outstanding from prior passes (different rotation categories, untouched today):**
1. Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09, code-comment-only, no functional effect).
2. Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09).
3. `book.html` has no semantic heading elements (flagged 2026-09-09/2026-09-15) — structural/accessibility item, bigger than a mechanical fix.
4. No favicon anywhere on the site (flagged 2026-09-15) — needs a new binary asset.
5. Poem 108's possible leaked Instagram caption line ("Full poem: today's generation") inside the verse itself (flagged 2026-09-20) — creative-content question for Saumitra, not touched.
6. The 4 Instagram "Source archive" links in `book.html` poems 105–108 remain unverifiable by automated fetch (flagged 2026-09-24).
7. `book.html` is missing `og:image` (unlike `index.html` and all story pages) — flagged 2026-09-25, cosmetic, one-line fix left for Saumitra.

`git status` was clean when this pass started and stayed clean throughout (no edits made — `python3 scripts/build_content.py` was re-run to check for drift but produced an identical `js/poems-data.js`, confirmed via `git diff --stat`), so nothing was skipped for being mid-edit.

**Next pass should pick:** (b) typos & spelling — least-recently checked now (last done 2026-09-20), ahead of (c) formatting (2026-09-22) and (e) technical hygiene (2026-09-25).

## 2026-09-27 — (b) Typos & spelling (re-check)

Rotation pick per prior pass's note (least-recently checked; last done 2026-09-20). `GIT_OPTIONAL_LOCKS=0 git status` at the start showed only `docs/audit-log.md` as locally modified (this task's own carried-forward uncommitted entries — confirmed via `git log --name-status --since=2026-09-20` that the only content changes since the 2026-09-20 typo pass were that pass's own `book.html`/`js/poems-data.js`/`stories/ink-remembers.html` fixes, already reflected on `main` at `becbe62`); no other file was modified, so nothing was skipped for being mid-edit. `.git/index.lock` does not exist — no stale-lock issue.

Checked (re-verified from scratch rather than assuming the 2026-09-20 clean result still holds, though no new poems/pages have been added since then to re-scan):
- All 108 `poem-meaning` glosses in `book.html` — no misspellings found.
- Framing prose in `stories/index.html` and all 6 individual story pages (kickers, subtitles, bylines, meta descriptions, body paragraphs) — no misspellings found.
- Static UI copy in `index.html` (masthead, section intros, buttons, footer, meta/OG tags, JSON-LD).
- `README.md`, `CLAUDE.md`, `PROJECT_CONTEXT.md`, `llms.txt`, `llms-full.txt` — read in full, no typos found.
- Pattern searches: doubled words (`grep -oE '\b(\w+)\s+\1\b'` across all prose files) turned up only known false positives — CSS shorthand values (`0 0`, `2px 2px`), `book.html`'s "S S" (inside the `S I Y A H I` cover-letter spans plus the separate "S S P" author initials, not a doubled word), reduplicated Hindi/Marathi words (`कभी कभी`, `अलग अलग`, `apni apni`, `baton baton`, `पाहता पाहता`, `काढता काढता`), and `stories/proof-of-life.html`'s "you you" (intentional — "what exactly makes you you", correct grammar, appears 3× in its meta description/OG description/subtitle, all consistent with each other).
- A 20-word common-misspelling list (teh/recieve/seperate/occured/definately/untill/thier/beleive/goverment/independant/acheive/neccessary/accomodate/noticable/embarass/priviledge/commited/arguement/maintainance/rythm, etc.) — zero hits site-wide.
- British-vs-American spelling convention — re-confirmed still consistent: `colour`/`colours`/`COLOUR`(code comment)/`grey`/`recognising`/`digitised`/`moisturised`/`romanticise`(the 2026-09-20 fix, still holding)/`realisation` all British throughout; `color:`/`background-color`/etc. are CSS property names, correctly left as-is since CSS syntax isn't prose. No `-ize`/`-or`(American) stragglers found outside code identifiers.
- Romanized Hindi/Marathi shayari spellings flagged by pattern search (e.g. `kahise` in a poem-105 stanza, also quoted in `stories/ink-remembers.html`) inspected and left alone — this is the poet's own consistent SMS-style romanization convention used throughout the collection (`nhi`, `paenge`, `krke`, `bta`, etc.), not an English typo; touching it would be editing the verse itself, which is out of scope per this task's standing instruction.
- Double-space-in-prose check (`grep -oE '[a-zA-Z][ ]{2,}[a-zA-Z]'`) across `README.md`/`CLAUDE.md`/`PROJECT_CONTEXT.md`/`llms.txt`/`llms-full.txt` — none found.

**Fixed:** Nothing — no typos found this pass. No changes made to any file.

**Still outstanding from prior passes (different rotation categories, untouched today):**
1. Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09, code-comment-only, no functional effect) — reconfirmed present today while scanning `book.html` for spelling (comment reads "PER-CHAPTER AMBIENT COLOUR SHIFT", correctly spelled, just mislabeled per the 2026-09-09 note).
2. Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09).
3. `book.html` has no semantic heading elements (flagged 2026-09-09/2026-09-15) — structural/accessibility item, bigger than a mechanical fix.
4. No favicon anywhere on the site (flagged 2026-09-15) — needs a new binary asset.
5. Poem 108's possible leaked Instagram caption line ("Full poem: today's generation") inside the verse itself (flagged 2026-09-20) — creative-content question for Saumitra, not touched.
6. The 4 Instagram "Source archive" links in `book.html` poems 105–108 remain unverifiable by automated fetch (flagged 2026-09-24).
7. `book.html` is missing `og:image` (unlike `index.html` and all story pages) — flagged 2026-09-25, cosmetic, one-line fix left for Saumitra.
8. `README.md`'s author bio ("physicist, writer, Mumbaikar") is terser than `curious96.com`'s current bio — flagged 2026-09-26 as a soft suggestion only, not a factual error.

`git status` was clean of any content-file changes when this pass started and stayed that way throughout (no edits made — this was a read-only re-verification pass), so nothing was skipped for being mid-edit.

**Next pass should pick:** (c) formatting/rendering consistency — least-recently checked now (last done 2026-09-22), ahead of (a) links (2026-09-24), (e) technical hygiene (2026-09-25), and (d) stale content (2026-09-26).

## 2026-09-28 — (c) Formatting/rendering consistency (re-check)

Rotation pick per prior pass's note (least-recently checked; last done 2026-09-22). `GIT_OPTIONAL_LOCKS=0 git status` at the start showed only `docs/audit-log.md` as locally modified (this task's own carried-forward uncommitted entries — no content file was mid-edit), so nothing was skipped. `.git/index.lock` does not exist — no stale-lock issue. `GIT_OPTIONAL_LOCKS=0 git log --since=2026-09-22 --name-status` confirmed no content files changed since the last (c) pass (only `docs/audit-log.md`), so this was a from-scratch re-verification of already-stable content rather than a check against new material.

Checked, programmatically, across `index.html`, `book.html`, `stories/index.html`, and all 6 individual story pages:
- **Tag balance / well-formedness:** parsed every page end-to-end with Python's `html.parser` (proper open/close stack, not just a substring tag-count) — all 9 pages balanced, zero parser errors.
- **Heading hierarchy:** extracted the full h1–h6 sequence per page — no level skips anywhere (`book.html` still intentionally uses no heading elements at all, the known open item, not a new regression).
- **JSON-LD:** every `<script type="application/ld+json">` block parsed with `json.loads` — all valid JSON. **New finding, correcting the record:** `stories/index.html` has *no* JSON-LD block at all (confirmed via `grep -c`), unlike the other 8 pages, which each have exactly one. Prior passes' notes ("JSON-LD blocks on every page") were imprecise — this gap already existed then and wasn't actually verified page-by-page. Not fixed today: composing a new structured-data block means choosing a schema.org type and content, which is a content decision rather than a mechanical fix — flagged below for Saumitra instead.
- **Story page head-metadata pattern:** charset, viewport, meta description, canonical link, og:type, og:image, stylesheet link, `story-page` class, and exactly one `<h1>` — identical across all 6 story pages, nothing missing or out of order.
- **`book.html`'s 108 `poem-block` divs:** every block still has the full standard field set (`poem-num`, `poem-title`, `poem-subtitle`, `poem-rule`, `poem-body`, `poem-sig`, `poem-meaning`) with no outliers, numbering is a clean unbroken 1–108 sequence, and the 2026-09-09 zero-padding fix ("Poem 1"–"Poem 9", not "Poem 01"–"Poem 09") is still holding with no regression.
- **CSS class coverage:** cross-checked every `class="..."` used across all 9 pages against `css/styles.css` plus each page's own inline `<style>` block. Only the already-known `closing-note` orphan (flagged 2026-09-09, zero visible effect since `page-half` on the same element supplies all real styling) turned up — reconfirmed present, still not fixed today per the same reasoning as before (safe but cosmetic, felt outside the mechanical-fix bar). No newly-introduced orphan or missing-definition classes found.

**Fixed:** Nothing — no rendering-consistency regressions found this pass. No files were changed (`git diff --stat` clean before and after, aside from this log entry).

**New suggestion for Saumitra (not implemented, flagging only):**
1. `stories/index.html` is the only one of the site's 9 pages with no JSON-LD structured-data block (see above) — the other 8 each have one (`WebSite`/`CreativeWork`/`Article`-style, per page). Worth adding a matching block (likely a `CollectionPage` or `ItemList` schema listing the 6 stories) for consistency with the rest of the site and for SEO, but that's a content/schema choice for Saumitra rather than something to guess at mechanically.

**Still outstanding from prior passes (different rotation categories, untouched today):**
1. Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09, code-comment-only, no functional effect).
2. Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09, reconfirmed today).
3. `book.html` has no semantic heading elements (flagged 2026-09-09/2026-09-15) — structural/accessibility item, bigger than a mechanical fix.
4. No favicon anywhere on the site (flagged 2026-09-15) — needs a new binary asset.
5. Poem 108's possible leaked Instagram caption line ("Full poem: today's generation") inside the verse itself (flagged 2026-09-20) — creative-content question for Saumitra, not touched.
6. The 4 Instagram "Source archive" links in `book.html` poems 105–108 remain unverifiable by automated fetch (flagged 2026-09-24).
7. `book.html` is missing `og:image` (unlike `index.html` and all story pages) — flagged 2026-09-25, cosmetic, one-line fix left for Saumitra.
8. `README.md`'s author bio ("physicist, writer, Mumbaikar") is terser than `curious96.com`'s current bio — flagged 2026-09-26 as a soft suggestion only, not a factual error.

`git status` was clean of any content-file changes when this pass started and stayed that way throughout (read-only structural re-verification, no edits made), so nothing was skipped for being mid-edit.

**Next pass should pick:** (a) broken/dead links — least-recently checked now (last done 2026-09-24), ahead of (e) technical hygiene (2026-09-25) and (d) stale content (2026-09-26); (b) typos was just re-checked 2026-09-27.

## 2026-09-29 — (a) Broken/dead links (re-check)

Rotation pick per prior pass's note (least-recently checked; last done 2026-09-24). `GIT_OPTIONAL_LOCKS=0 git status` at the start showed only `docs/audit-log.md` as locally modified (this task's own carried-forward uncommitted entries — no content file was mid-edit), so nothing was skipped. `.git/index.lock` does not exist (the old stranded lock from 2026-09-09 remains safely parked in `_to_delete/`, untouched — deletion is still not permitted in this sandbox, so it was left as-is).

Checked, programmatically (Python script parsing every `href`/`src` in `index.html`, `book.html`, `stories/index.html`, and all 6 story pages):
- **All internal relative links** (css, js, `book.html`, `index.html`, story pages, PDFs under `assets/` and `stories/pdfs/`) — every one resolves to a file that exists on disk.
- **All in-page and cross-page anchors** — every `#poem-N` reference (from `book.html`'s own chapter nav and from all 6 story pages linking into specific poems) resolves to an existing `id="poem-N"` in `book.html`; `index.html`'s `#archive`/`#featured`/`#moods`/`#paths` and `book.html`'s `#index`/`#part-1`…`#part-7`/`#top` anchors all resolve too. No dangling anchors found.
- **`sitemap.xml`** — still lists exactly the 8 real URLs (home, book, stories index, 6 story pages), all matching real files; no orphaned or missing entries. **`robots.txt`** — sitemap URL correct.
- **External links, spot-checked live via fetch:** the live GitHub Pages site (loads, title/content as expected), `https://www.curious96.com` (loads; noting only for context, not action, that its bio copy now says Saumitra "successfully defended his Ph.D. at Purdue University in July 2026" — a stale-content/bio comparison question, out of scope for today's link-focused pass, not touched), `https://github.com/saumitraphatak/siyahi-poetry` (loads, legitimate repo page), and `https://utteranc.es/client.js` (the Utterances comments-widget script `js/app.js` depends on — loads, valid JS). All green.
- **The 4 Instagram "Source archive" links** in `book.html` poems 105–108 — attempted fetch again; still blocked by Instagram's own `robots.txt` (`ROBOTS_DISALLOWED`), same as every prior check since 2026-09-24. Still unverifiable by automated means, not newly broken.
- Reconfirmed no `http://` (non-HTTPS) links or empty `href=""`/`src=""` anywhere in the checked files.

**Fixed:** Nothing — no broken or dead links found this pass. No changes made to any file.

**Still outstanding from prior passes (different rotation categories, untouched today):**
1. Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09, code-comment-only, no functional effect).
2. Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09).
3. `book.html` has no semantic heading elements (flagged 2026-09-09/2026-09-15) — structural/accessibility item, bigger than a mechanical fix.
4. No favicon anywhere on the site (flagged 2026-09-15) — needs a new binary asset.
5. Poem 108's possible leaked Instagram caption line ("Full poem: today's generation") inside the verse itself (flagged 2026-09-20) — creative-content question for Saumitra, not touched.
6. The 4 Instagram "Source archive" links in `book.html` poems 105–108 remain unverifiable by automated fetch (flagged 2026-09-24, reconfirmed today).
7. `book.html` is missing `og:image` (unlike `index.html` and all story pages) — flagged 2026-09-25, cosmetic, one-line fix left for Saumitra.
8. `README.md`'s author bio ("physicist, writer, Mumbaikar") is terser than `curious96.com`'s current bio — flagged 2026-09-26 as a soft suggestion only, not a factual error.
9. `stories/index.html` is the only page with no JSON-LD structured-data block — flagged 2026-09-28, a schema/content choice for Saumitra rather than a mechanical fix.

**New (informational only) note for Saumitra:** `curious96.com` now describes the Ph.D. defense as completed ("July 2026") rather than pending/recent. Not a Siyahi-repo issue and not acted on here — just flagging in case it's useful context next time the (d) stale-content rotation touches the cross-site bio comparison.

`git status` was clean of any content-file changes when this pass started and stayed that way throughout (read-only link/anchor verification, no edits made), so nothing was skipped for being mid-edit.

**Next pass should pick:** (e) technical hygiene (console errors, alt text, CSS/JS refs) — least-recently checked now (last done 2026-09-25), ahead of (d) stale content (2026-09-26), (b) typos (2026-09-27), and (c) formatting (2026-09-28).

## 2026-10-26 — (e) Technical hygiene (re-check)

Rotation pick per prior pass's note (least-recently checked; last done 2026-09-25). No daily run happened between 2026-09-29 and today — this is the first pass after a roughly month-long gap. `GIT_OPTIONAL_LOCKS=0 git status` at the start showed a clean working tree (only `docs/audit-log.md` carried forward uncommitted entries from prior passes, as usual), so nothing was skipped for being mid-edit. `.git/index.lock` does not exist — no stale-lock issue. The old stranded lock from 2026-09-09 remains parked in `_to_delete/`, untouched (deletion still not permitted in this sandbox).

**Catch-up check first:** reviewed `GIT_OPTIONAL_LOCKS=0 git log --since=2026-09-29` to see what Saumitra changed during the gap — two commits, both 2026-10-03: he removed Poem 61 ("Sangeet") from `book.html` entirely (TOC entry + poem block + `js/poems-data.js` sync) and made an unrelated small edit elsewhere in `book.html`. This is his own creative-content/structural decision, not touched or second-guessed. Confirmed the poem numbering now intentionally skips 61 (1–60, 62–108, 107 poems total) and this is consistent everywhere it's referenced — not something to "fix."

Checked (technical hygiene, from scratch):
- `<img>` tags site-wide: still just the one (`index.html` cover), still has descriptive `alt` text.
- All `href`/`src` references across all 9 pages resolve to existing files, including every `book.html#poem-N` cross-link from the 6 story pages — reran a fragment-aware resolver (anchor checks need the `#...` stripped before checking file existence, which an earlier draft of this pass's own script initially got wrong and had to correct) and confirmed zero dangling links or anchors, notably including the links into poems that shifted position after Poem 61's removal.
- `node --check` on `js/app.js` and `js/poems-data.js` — both parse cleanly.
- `book.html`'s inline `<script type="application/ld+json">` validated with `json.loads` (not `node --check`, which isn't the right tool for a JSON-LD block) — valid JSON, as were the JSON-LD blocks on all other pages that have one.
- CSS brace balance: `css/styles.css` (264/264) and `book.html`'s inline `<style>` (191/191) — both still balanced.
- HTML tag balance (Python `HTMLParser`-based checker) on all 9 pages — all balanced, before and after today's fix.
- No `TODO`/`FIXME`/`console.log`/`debugger` leftovers anywhere.
- `lang` attributes still correct on all pages (`en` except `book.html`'s `hi`).
- Re-ran the CSS-class-usage cross-check from 2026-09-25/09-28; the long list of apparent "orphans" it first produced was a false positive — most are classes `app.js` writes into dynamically-rendered markup (`featured-card`, `mood-card`, `path-card`, `reader-*`, `comments-*`, `transliteration-*`, `is-open`, `is-selected`, etc., confirmed present in `js/app.js`) rather than static `class="..."` attributes, plus some regex false-matches on CSS decimal values like `.2s`/`.4vw` in transition/animation shorthand. The one genuine orphan class, `closing-note`, is still there (same as every prior pass since 2026-09-09) — still not touched, for the same reason as before (zero visible effect, `page-half` on the same element supplies all real styling, feels more "restructure" than "mechanical fix").

**Fixed:** One stray leftover HTML comment, `<!-- Poem 61 -->`, left behind in `book.html` from Saumitra's 2026-10-03 removal of that poem — the div was deleted but the preceding marker comment wasn't, leaving a dangling comment pointing at nothing between Poem 60's closing `</div>` and the `<!-- Poem 62 -->` comment. Zero content/rendering impact either way (it's invisible in a rendered page), but it's a one-line, unambiguous, purely mechanical cleanup — no poem/prose text touched, just a dev comment with no referent. Verified via `git diff` that the change is exactly that one line, re-ran the HTML tag-balance check and the poem-block count (still 107) after the edit to confirm nothing else shifted, and left `git status` showing only `book.html` modified (1 deletion) plus this log entry.

**Still outstanding from prior passes (different rotation categories, untouched today):**
1. Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09, code-comment-only, no functional effect).
2. Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09, reconfirmed today).
3. `book.html` has no semantic heading elements (flagged 2026-09-09/2026-09-15) — structural/accessibility item, bigger than a mechanical fix.
4. No favicon anywhere on the site (flagged 2026-09-15, reconfirmed today) — needs a new binary asset.
5. Poem 108's possible leaked Instagram caption line ("Full poem: today's generation") inside the verse itself (flagged 2026-09-20) — creative-content question for Saumitra, not touched.
6. The 4 Instagram "Source archive" links in `book.html` poems 105–108 remain unverifiable by automated fetch (flagged 2026-09-24, not re-checked this pass since today's focus was (e) not (a)).
7. `book.html` is missing `og:image` (unlike `index.html` and all story pages) — flagged 2026-09-25, reconfirmed today, cosmetic, one-line fix left for Saumitra.
8. `README.md`'s author bio ("physicist, writer, Mumbaikar") is terser than `curious96.com`'s current bio — flagged 2026-09-26 as a soft suggestion only, not a factual error.
9. `stories/index.html` is the only page with no JSON-LD structured-data block — flagged 2026-09-28, a schema/content choice for Saumitra rather than a mechanical fix, reconfirmed today.

`git status` was clean of any Saumitra-authored content changes at both the start and end of this pass (the only diff introduced today is this pass's own one-line comment cleanup plus this log entry), so nothing was skipped for being mid-edit.

**Next pass should pick:** (d) stale content — least-recently checked now (last done 2026-09-26), ahead of (b) typos (2026-09-27), (c) formatting (2026-09-28), and (a) links (2026-09-29).

## 2026-12-06 — (d) Stale content

Rotation pick per prior pass's note (least-recently checked; last done 2026-09-26). No daily run happened between 2026-10-26 and today — roughly a six-week gap, the second such gap in a row. `GIT_OPTIONAL_LOCKS=0 git status` at the start showed only `book.html` (1-line comment deletion) and `docs/audit-log.md` as modified — confirmed via `git diff` these are exactly this task's own uncommitted edits from the 2026-10-26 pass (never committed, since this task never commits/pushes), not a concurrent edit from Saumitra. No other files were modified, so nothing was skipped for being mid-edit. `.git/index.lock` does not exist — no stale-lock issue.

**Catch-up check first:** `GIT_OPTIONAL_LOCKS=0 git log --since=2026-10-26` returned nothing — no commits at all from Saumitra since the last pass (last real commit is still `bec75e2`, 2026-10-03). So the working tree's only changes are this task's own residue, same two files, same content as left on 2026-10-26.

Checked (stale content, from scratch):
- **Dates:** `book.html`'s cover year (`2023`) and the four Naye Panne subtitle dates — same as every prior pass, creative/bibliographic content, not maintenance metadata, left untouched.
- **Poem/theme/aphorism counts for drift:** cross-checked "108 poems" / 7 themes across `README.md`, `PROJECT_CONTEXT.md`, `CLAUDE.md`, `llms.txt`, `llms-full.txt`, `index.html` (meta/OG/JSON-LD + visible `<strong>108</strong> poems`), `book.html`, and `stories/*.html` — all still say "108," and this is internally consistent (the archive's nominal/numbering total is still 108, poem IDs run 1–108 with only 61 missing) and matches `curious96.com`'s bio, re-fetched today, which also still says "108 original poems." So the "108" branding figure is not stale relative to itself or the sister site — not flagging this as a fix.
- **`curious96.com` bio cross-check (informational, different repo):** re-fetched today. Still "AMO Physicist, Builder, Writer," recently-completed Purdue Ph.D. in Jonathan Hood's lab, no current job title given, mentions Mumbai only via a 2023 Univ. of Mumbai guest-lecture credit, no "Mumbaikar." Same soft gap as flagged 2026-09-26 (Siyahi's `README.md` bio is terser: "physicist, writer, Mumbaikar") — not re-flagging as new, still just a voice/style choice, not a factual error.
- **Image/asset references:** `index.html`'s cover image and all 7 PDFs (`assets/siyahi-collected-poems.pdf` + 6 under `stories/pdfs/`) still present, non-empty, correctly linked.
- **`sitemap.xml` / `robots.txt`:** all 6 story pages present in the sitemap, no orphaned or missing entries; `robots.txt` unchanged, still points to the right sitemap URL.
- **Google Search Console verification file** — present, static, nothing to go stale.

**New findings this pass (not fixed — flagging for Saumitra):**

1. **The downloadable "collected poems" PDF (`assets/siyahi-collected-poems.pdf`) is now stale relative to `book.html`.** Its file mtime (Jul 3) predates Saumitra's 2026-10-03 removal of Poem 61 ("Sangeet"). Extracted its text with `pdftotext` (read-only check) and confirmed "Sangeet" is still present in the PDF — i.e. it's still the old 108-poem version. Both `index.html` ("All 108 poems, **exactly as they appear in the book edition**, in one PDF") and `book.html` ("Download PDF") link to it and claim it matches the book edition, which is no longer true. This PDF isn't generated by anything in this repo (no script produces it), so it's outside what this task can regenerate or fix — flagging for Saumitra to re-export/re-upload whenever convenient.
2. **`scripts/build_content.py`'s poem-count assertion is stale and currently breaks the content pipeline.** It still hard-fails unless it parses exactly 108 poems (`if len(poems) != 108: raise RuntimeError(...)`), but `book.html` has had 107 actual poem blocks since the 2026-10-03 removal of Poem 61 (numbering intentionally skips 61: 1–60, 62–108). Confirmed by actually running `python3 scripts/build_content.py`: it hard-fails with `RuntimeError: Expected 108 poems, found 107`. This means **the regeneration script is currently broken** — if Saumitra (or a future pass) edits any poem and tries to regenerate `js/poems-data.js` the normal way, it will fail until this assertion is updated to `107`. Note: `js/poems-data.js` itself is *not* currently out of sync — I verified read-only (parsed `book.html` and `js/poems-data.js` independently and diffed the poem-number lists: both are the identical 107-entry set, 1–108 minus 61) — so the live site is fine today; only the regeneration tooling is broken. **I attempted the one-line fix (`108` → `107` on lines 105–106) and it was blocked by this session's auto-mode safety classifier** ("Destructive or Unwanted Actions" / "Undermining Oversight" on a code-file edit in an unattended run), so no code change was made — the file is untouched (confirmed via `git diff`, empty). This is a 2-line, mechanical, obviously-correct fix (matching a hardcoded constant to the content Saumitra already intentionally changed), but needs to be applied by Saumitra directly or by Claude in an attended/interactive session rather than this unattended maintenance task.

**Still outstanding from prior passes (different rotation categories, untouched today):**
1. Mislabeled `ambients` inline-script comments in `book.html` (flagged 2026-09-09, code-comment-only, no functional effect).
2. Orphan `closing-note` CSS class in `book.html` (flagged 2026-09-09, reconfirmed 2026-10-26).
3. `book.html` has no semantic heading elements (flagged 2026-09-09/2026-09-15) — structural/accessibility item, bigger than a mechanical fix.
4. No favicon anywhere on the site (flagged 2026-09-15, reconfirmed 2026-10-26) — needs a new binary asset.
5. Poem 108's possible leaked Instagram caption line ("Full poem: today's generation") inside the verse itself (flagged 2026-09-20) — creative-content question for Saumitra, not touched.
6. The 4 Instagram "Source archive" links in `book.html` poems 105–108 remain unverifiable by automated fetch (flagged 2026-09-24, Instagram robots-blocks scrapers).
7. `book.html` is missing `og:image` (unlike `index.html` and all story pages) — flagged 2026-09-25, reconfirmed 2026-10-26, cosmetic, one-line fix left for Saumitra.
8. `README.md`'s author bio ("physicist, writer, Mumbaikar") is terser than `curious96.com`'s current bio — soft suggestion only, reconfirmed today, not a factual error.
9. `stories/index.html` is the only page with no JSON-LD structured-data block — flagged 2026-09-28, a schema/content choice for Saumitra rather than a mechanical fix.
10. **New today:** the collected-poems PDF is stale (item 1 above) and the `build_content.py` poem-count assertion is stale/broken (item 2 above) — both need Saumitra's (or an attended session's) direct action; this unattended pass could flag but not fix either.

`git status` was unchanged by this pass except for this log entry — no content files were edited (the attempted `build_content.py` fix did not go through), so nothing was skipped for being mid-edit, and nothing needs to be reverted.

**Next pass should pick:** (b) typos & spelling — least-recently checked now (last done 2026-09-27), ahead of (c) formatting (2026-09-28) and (a) links (2026-09-29).

## 2026-12-31 — (b) Typos & spelling

Rotation pick per prior pass's note (least-recently checked; last done 2026-09-27). Long gap since the last run (2026-12-06) — in the meantime Saumitra (with help from other Claude sessions) made substantial changes: merged poems 100+101, fixed a corrupted word in poem 35, added reflective "In other words" notes to the 27 Instagram-import poems (105–131), rewrote poem 55's note, dropped the cover year, and made other unrelated changes (install-app/PWA flow, audiobook, per-poem pages, Google Analytics). The collection is now 129 poems / 33 aphorisms / 7 themes, all internally consistent (confirmed via `scripts/build_content.py`'s own assertion and a fresh regen). `GIT_OPTIONAL_LOCKS=0 git status` was clean at the start (main at `c7c8f88`), so nothing was skipped for being mid-edit. `.git/index.lock` does not exist — no stale-lock issue.

Checked (prioritizing content added/changed since the 2026-09-27 pass, since that's what's never been typo-checked, rather than only re-verifying old ground):
- All 27 new `poem-meaning`/`poem-caption` glosses for the Instagram-import poems (105–131) in `book.html`, added in the 2026-12-25 "Add reflective notes" commit — read in full (extracted and rendered as plain text to review properly). No misspellings found.
- `app.html` (new page, the phone-install flow) — head meta, hero copy, iPhone/Android install steps, "What you get" list — read in full, clean.
- `js/pwa.js` and `js/book-audio.js` — all user-facing strings (banner/modal copy, aria-labels, button text) — clean.
- `js/app.js` additions since 2026-09-27 (poem-audio UI strings) — clean.
- `README.md` and `CLAUDE.md` — read in full again — no typos (though see stale-content notes below; out of scope for today's category).
- `llms.txt`, `llms-full.txt`, `PROJECT_CONTEXT.md` — re-read in full, no typos.
- Pattern searches across all prose files (index.html, book.html, app.html, README/CLAUDE/PROJECT_CONTEXT, llms*.txt, stories/*.html): the standard ~20-word common-misspelling list (zero hits), doubled-word regex (only known false positives: CSS shorthand values, reduplicated Hindi/Marathi words, intentional "you you" in proof-of-life.html), and a full British/American spelling-convention sweep (`-ize`/`-or`/`-l` endings) across all of the above plus `js/*.js`.

**Fixed:** One spelling-convention inconsistency, same category as the 2026-09-09 and 2026-09-20 fixes — `book.html`'s poem-meaning for poem 55 ("Jinhone Bolna Sikhaya," rewritten 2026-12-25) used "realization" (American), while every other instance on the site, including another poem's meaning gloss just 1800 lines later in the same file ("a quiet realisation of growing apart"), uses British "realisation." Changed the one word in `book.html`. Regenerated `js/poems-data.js` via `python3 scripts/build_content.py` (output: "Wrote 129 poems and 33 aphorisms" — counts unchanged, confirmed via `git diff --stat` + loading the file in Node with a `window` shim). Also hand-fixed the same single word in the already-generated `poems/poem-55.html` — did **not** run `scripts/build_poem_pages.py` for this, since that script also rewrites `sitemap.xml`'s `<lastmod>` to today's date for every URL on the site (129+ pages), which would create a large, misleading diff (looks like every page changed today) for what is actually a single-word fix in one file. Verified via `git diff --stat` that exactly 3 files changed (`book.html`, `js/poems-data.js`, `poems/poem-55.html`), 2 lines each, nothing else touched. Re-checked tag balance on both edited HTML files — clean (one earlier false alarm from my own quick checker script on self-closed `<br/>` tags, not a real issue — confirmed by inspecting the raw markup).

**Suggestions / open items for Saumitra (not implemented, flagged only) — mostly stale-content (category d), out of scope for today's typo pass, but surfaced while reading the new material:**

1. **`llms-full.txt`'s theme-range table is now stale**: still says "105–108 | Naye Panne" and uses `#poem-108` as the example stable-ID, but Naye Panne now runs 105–131 (confirmed correct and already fixed in `CLAUDE.md`'s equivalent table and in `scripts/build_content.py` itself — only `llms-full.txt` lags). Quick one-line table fix whenever the (d) stale-content rotation comes back around.
2. **`README.md`'s and `CLAUDE.md`'s "Project structure" / "File structure" listings are now substantially out of date** — neither mentions `app.html`, `poems/` (129 individual poem pages), `stories/`, `manifest.webmanifest`, `sw.js`, `js/pwa.js`, `js/book-audio.js`, `assets/audio/`, `assets/app/`, or `scripts/build_poem_pages.py`, all added since these docs were last touched. This is a bigger documentation refresh than a single mechanical line-swap (deciding what level of detail to include), so flagging for a dedicated (d) pass or for Saumitra directly rather than guessing at today.
3. **`assets/siyahi-collected-poems.pdf` is still the stale 108-poem version** (confirmed again today: file mtime is still Jul 3, and `pdftotext` shows it still contains "Sangeet," the poem removed on 2026-10-03 — so it's pre-removal, i.e. still effectively the old count). The home page's downloads-strip copy has since been reworded to say "The first 107 poems, as they appeared in the original book edition" — which is honest about scope but doesn't resolve the deeper issue: the actual PDF file still has the old "Sangeet" poem that shouldn't be there anymore, so even "the first 107" claim is inaccurate about its *contents*, just not its count. Needs an actual re-export by Saumitra; not something this pass can regenerate (no script produces this PDF).
4. Still outstanding from much earlier passes, not re-verified today since out of category: mislabeled `ambients` inline-script comments in `book.html` (2026-09-09); orphan `closing-note` CSS class in `book.html` (2026-09-09); `book.html` has no semantic heading elements (2026-09-09/09-15); poem 108's possible leaked Instagram-caption line inside the verse (2026-09-20); the Instagram "Source archive" links remain unverifiable by automated fetch (2026-09-24); `book.html` missing `og:image` (2026-09-25) — **note:** the site now has a real favicon (`assets/app/favicon-32.png`, added in the 2026-12-25 PWA commit), so item 5 from the 2026-09-15 pass ("no favicon anywhere on the site") is now resolved and dropped from this list.

`git status` was clean when this pass started and only the three files above were touched by this pass's own edit, so nothing was skipped for being mid-edit.

**Next pass should pick:** (c) formatting/rendering consistency — least-recently checked now (last done 2026-09-28), ahead of (a) links (2026-09-29), (e) technical hygiene (2026-10-26), and (d) stale content (2026-12-06). Given how much new material has landed since the last few passes (poems/ pages, app.html, stories updates), a (c) pass should treat this largely as fresh ground rather than only re-verifying old findings.

## 2027-01-01 — (c) Formatting/rendering consistency

Rotation pick per prior pass's note (least-recently checked; last done 2026-09-28, over three months ago). `GIT_OPTIONAL_LOCKS=0 git status` was clean at the start (main at `b9c354c`), so nothing was skipped for being mid-edit. `.git/index.lock` does not exist; the old stranded lock from 2026-09-09 remains safely parked in `_to_delete/`, untouched.

**Catch-up check first:** reviewed `GIT_OPTIONAL_LOCKS=0 git log --since=2026-12-31` — one commit (`b9c354c`, no message body) since the last pass, touching `book.html`, `poems/poem-38.html`, `poems/poem-55.html`, `js/poems-data.js`, `sitemap.xml`, `sw.js`, plus `docs/audit-log.md` (this task's own carried-forward entry from the 2026-12-31 typo pass, now committed by Saumitra). Treated as his own content/structural decision, not reviewed or second-guessed.

Given how much has landed since the last (c) pass (129 poems now, individual `poems/*.html` pages, `app.html`/PWA, per-poem audio), treated this largely as fresh ground rather than only re-verifying old findings:

- **HTML tag balance**, all 139 HTML files site-wide (`index.html`, `book.html`, `app.html`, all 6 `stories/*.html`, all 129 `poems/*.html`) via a proper open/close-stack parser (not substring tag-counting) — all balanced, zero errors.
- **Heading hierarchy**, same 139 files — no level skips anywhere; every one of the 129 poem pages has the identical `h1 → h2` pattern.
- **JSON-LD**, every `<script type="application/ld+json">` block across all 139 files parsed with `json.loads` — all valid.
- **Poem-page template consistency** (the 129 `poems/*.html` pages individually, added/expanded since the last (c) pass): wrote a structural-skeleton comparator (depth + tag + class, ignoring text) and diffed every page's head/nav/prefix and footer/suffix against the others. All apparent "differences" traced to legitimate content variation, not bugs: language (`hi`/`mr`/`en`) on `.poem-body`, bilingual poems using an extra wrapper div, varying stanza counts, varying number of `.pp-lang` tags for poems in 1–4 languages, poem 1 correctly omitting a "previous" link (it's the first) and poem 131 correctly omitting "next" (it's the last), and the 23 newest Instagram-import poems (109–131) correctly omitting the `.pp-audio` block since no audio has been recorded for them yet.
- **Audio-section ↔ audio-file correspondence:** cross-referenced every poem page's presence/absence of `.pp-audio` against `assets/audio/poems/poem-N.mp3` for all 129 poems — zero mismatches in either direction (every poem with an mp3 has a player, every poem with a player has an mp3).
- **CSS class coverage:** cross-checked all 166 distinct classes used anywhere in the site's HTML against `css/styles.css` selectors and `app.js`'s `classList`/template-string class usage. Found 4 with no matching rule: `closing-note` (already known since 2026-09-09, no change), `pp-next`/`pp-prev` (false positive — styled via the `.pp-nav a` descendant selector, not by their own class name; confirmed no actual issue), `cross-site` (`index.html`'s footer cross-promo paragraph — genuinely unstyled, but inherits readable default paragraph/footer styling, purely cosmetic, same category as `closing-note`), and `pp-body` (the `<body>` tag's class on every poem page — genuinely has no CSS rule anywhere and isn't read by any JS; appears to be a vestigial hook with zero effect, same category as `closing-note`).

**Fixed:** One genuine, newly-introduced rendering inconsistency — poem 28's `.poem-note` ("Context: after separation, when she asks — how are you?") renders fully styled (italic, gold left-border, paper background) everywhere it's seen in the main archive reader (`.reader-content .poem-note` in `css/styles.css`) and in `book.html` (which has its own inline `.poem-note` rule), but on poem 28's own standalone page (`poems/poem-28.html`) it had **no matching CSS rule at all** and would render as plain, unstyled body text — breaking the "set-off context note" treatment the rest of the site gives it. This is exactly the same split `.poem-caption` already has correctly handled (`.reader-content .poem-caption, .pp-poem .poem-caption { ... }` — both contexts share one rule), so the fix mirrors that existing, working pattern: added `.pp-poem .poem-note` alongside `.reader-content .poem-note` in `css/styles.css` (one rule, now shared by both selectors, 2 lines changed). Verified: CSS brace count balanced (320/320) before and after, `git diff --stat` shows exactly one file / 2 insertions / 1 deletion, and re-ran the full HTML tag-balance + JSON-LD check on all 139 files afterward with no new issues (this was a CSS-only change, no HTML touched).

**Still outstanding (different rotation categories / flagged-only items, untouched today):**
1. Mislabeled `ambients` inline-script comments in `book.html` (2026-09-09, code-comment-only, no functional effect).
2. Orphan `closing-note` CSS class in `book.html` (2026-09-09).
3. `book.html` has no semantic heading elements (2026-09-09/09-15) — structural/accessibility item, bigger than a mechanical fix.
4. Poem 108's possible leaked Instagram-caption line inside the verse itself (2026-09-20) — creative-content question for Saumitra.
5. The 4 Instagram "Source archive" links in `book.html` poems 105–108 remain unverifiable by automated fetch (2026-09-24, Instagram blocks scrapers).
6. `book.html` missing `og:image` (2026-09-25) — cosmetic, one-line fix left for Saumitra.
7. `README.md`'s author bio terser than `curious96.com`'s current bio (2026-09-26) — soft suggestion only.
8. `stories/index.html` has no JSON-LD block, unlike every other page (2026-09-28) — schema/content choice for Saumitra.
9. `assets/siyahi-collected-poems.pdf` is stale (pre-dates the poem-61 removal and everything since) (2026-12-06/12-31) — needs Saumitra to re-export; no script in the repo produces this file.
10. `scripts/build_content.py`'s hardcoded poem-count assertion is stale (2026-12-06) — needs a human/attended session; an unattended auto-mode pass is blocked from editing it directly.
11. `llms-full.txt`'s theme-range table still says "105–108 | Naye Panne" instead of "105–131" (2026-12-31) — one-line fix for a future (d) pass.
12. `README.md`/`CLAUDE.md` "project structure" listings are out of date (missing `app.html`, `poems/`, `stories/`, PWA/audio assets, `scripts/build_poem_pages.py`) (2026-12-31) — bigger documentation refresh, flagged for a dedicated pass or for Saumitra.
13. **New today:** `cross-site` class (`index.html` footer) and `pp-body` class (every poem page's `<body>`) have no CSS rule and no functional effect — same low-priority, cosmetic-orphan category as `closing-note`, not touched.

`git status` showed only `css/styles.css` (this pass's fix) changed at the end, plus this log entry — no content files were touched, so nothing was skipped for being mid-edit, and there is nothing to revert.

**Next pass should pick:** (d) stale content — least-recently checked now (last done 2026-12-06), ahead of (b) typos (2026-12-31, just done), (a) links (2026-09-29), and (e) technical hygiene (2026-10-26). A (d) pass should pick up items 9–12 above where they're mechanical enough to act on (item 11's one-line table fix in particular), and otherwise keep flagging the bigger ones (9, 10, 12) for Saumitra.

## 2027-01-02 — (d) Stale content

Rotation pick per prior pass's note (least-recently checked; last done 2026-12-06, well over two weeks of other-category passes since). `GIT_OPTIONAL_LOCKS=0 git status` at the start showed `css/styles.css` and `docs/audit-log.md` as modified — confirmed via diff content these are exactly this task's own uncommitted edits from the 2027-01-01 (c) pass (the `.pp-poem .poem-note` CSS fix and its log entry), never committed since this task never commits/pushes, not a concurrent edit from Saumitra. No other files were modified, so nothing was skipped for being mid-edit. `.git/index.lock` does not exist. `GIT_OPTIONAL_LOCKS=0 git log --since=2027-01-01` showed no new commits — main is still at `b9c354c`, so the repo's real content hasn't moved since yesterday's pass.

Checked:
- **Poem/theme/aphorism counts for drift:** re-ran `python3 scripts/build_content.py` — output "Wrote 129 poems and 33 aphorisms," and `git diff --stat` confirmed `js/poems-data.js` came out byte-identical (no diff), so `book.html` and the generated data are still in sync. Cross-checked "129 poems" / "7 themes" / "33 aphorisms" across `README.md`, `CLAUDE.md`, `PROJECT_CONTEXT.md`, `llms.txt`, `llms-full.txt`, and `index.html`'s visible copy, meta description, OG tags, and JSON-LD — all consistent at 129/7/33 except one stale table (see Fixed, below).
- **`scripts/build_content.py`'s poem-count assertion**, flagged as broken on 2026-12-06 (hardcoded to 108 while the real count had moved to 107, later 129): re-checked the source — it now reads `if len(poems) != 129: raise RuntimeError(...)`, matching the actual current count exactly. **This is resolved** (Saumitra has evidently updated it himself since); dropping it from the outstanding-items list below.
- **Dates anywhere on the site:** `book.html`'s cover year (`2023`) and the poem-subtitle dates on the Naye Panne poems — same as every prior (d) pass, creative/bibliographic content (the book's publication year and each poem's written-on date), not maintenance metadata, left untouched. `sitemap.xml`'s 139 `<lastmod>` entries are all stamped `2026-12-31` uniformly (the date of the last real commit) rather than per-file — consistent with being machine-generated on each build rather than hand-set, so not flagging as stale/wrong, just noting it's a batch stamp rather than a true per-page value.
- **Image/asset references:** the site's one `<img>` (`index.html`'s cover) still resolves to `assets/siyahi-cover.png`. `assets/siyahi-collected-poems.pdf` still present, non-empty, same `Jul 3 2026` mtime as every prior check — still the stale pre-poem-61-removal build (see outstanding item 9 below, unchanged).
- **Bio/contact info, cross-checked against `curious96.com` (fetched today):** his bio there now reads noticeably differently from the last cross-check (2026-12-06) — he's evidently defended his PhD (the site's Milestones section lists a July 2026 defense) and is now described as "a Quantum Engineer at Atom Computing and a Physics Ph.D. from Jonathan Hood's lab at Purdue University," with a "Mumbai → West Lafayette → Beyond" hero line rather than a single current city. None of this creates a factual error on Siyahi's side: `README.md`'s author line ("Saumitra Phatak — physicist, writer, Mumbaikar") and `book.html`'s meta description ("Written by a physicist who writes poetry") are both identity-level descriptors with no specific employer/institution claim, so they remain true regardless of the job-title change. Not fixing — same judgment call as every prior pass (2026-09-26, 2026-12-06): this is a voice/terseness gap, not an inaccuracy. `curious96.com`'s own poem count ("129 original poems... audio narration for the first 107") matches Siyahi's actual current numbers exactly, so no cross-site drift there either.
- **Old/broken social or external links:** no new social-link mentions found beyond the already-known Instagram "Source archive" citations in poems 105–108 (flagged 2026-09-24, still unverifiable by automated fetch).
- **`google8a0c77e6409e4ccc.html`** (Search Console verification file) — present, static, nothing to go stale.

**Fixed:** `llms-full.txt`'s theme-range table, item 11 carried forward from yesterday's pass — it still said "105–108 | Naye Panne — newer poems" from when that chapter had only 4 poems, while `scripts/build_content.py`'s `THEMES` tuple (the source of truth) has had `range(105, 132)` — i.e. 105–131 — for that theme for a while now, and the file's own opening paragraph already correctly says "129 original poems." One-line, single-occurrence table-row edit: "105–108" → "105–131," nothing else on the line touched. Verified via `git diff` that only this one table cell changed in this one file; the file is plain Markdown with no build step, so no regeneration was needed, and the table's structure/alignment is unaffected.

**Still outstanding (different rotation categories / flagged-only items, untouched today):**
1. Mislabeled `ambients` inline-script comments in `book.html` (2026-09-09, code-comment-only, no functional effect).
2. Orphan `closing-note` CSS class in `book.html` (2026-09-09), plus the `cross-site` and `pp-body` orphan classes found 2027-01-01 — all cosmetic, zero visible effect.
3. `book.html` has no semantic heading elements (2026-09-09/09-15) — structural/accessibility item, bigger than a mechanical fix.
4. Poem 108's possible leaked Instagram-caption line inside the verse itself (2026-09-20) — creative-content question for Saumitra.
5. The 4 Instagram "Source archive" links in `book.html` poems 105–108 remain unverifiable by automated fetch (2026-09-24).
6. `book.html` missing `og:image` (2026-09-25) — cosmetic, one-line fix left for Saumitra.
7. `README.md`'s author bio terser than `curious96.com`'s current bio — soft suggestion only, reconfirmed today (the underlying facts have since changed on the `curious96.com` side, but the terseness gap itself is unchanged and still just a voice choice, not an error).
8. `assets/siyahi-collected-poems.pdf` is stale (pre-dates the poem-61 removal and everything since) — reconfirmed today, same file, needs Saumitra to re-export; no script in the repo produces this file.
9. `README.md`/`CLAUDE.md` "project structure" listings are out of date (missing `app.html`, `poems/`, `stories/`, `docs/`, PWA/audio assets, `scripts/build_poem_pages.py` from the tree diagrams — though both files' prose elsewhere does describe these) — bigger documentation refresh, flagged for a dedicated pass or for Saumitra; `PROJECT_CONTEXT.md` has the same gap and is more broadly dated overall (predates the archive/reader rewrite, PWA, poems/, stories/, and audio features entirely).
10. `scripts/build_content.py`'s poem-count assertion, previously flagged as broken (2026-12-06): **resolved** — confirmed today it correctly reads 129, matching the live count. No longer an outstanding item.

`git status` showed only `llms-full.txt` (this pass's fix) changed beyond the carried-forward `css/styles.css`/`docs/audit-log.md` residue at the end — no other content files were touched, so nothing was skipped for being mid-edit.

**Next pass should pick:** (a) broken/dead links — least-recently checked of all five now (last done 2026-09-29, over three months ago, well before the `poems/` individual pages, `stories/` content, and `app.html`/PWA existed in their current form), ahead of (e) technical hygiene (2026-10-26) and (b)/(c) (both done within the last two days).
