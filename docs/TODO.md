---
title: Zensical Migration TODO
---

# Zensical Migration TODO

This file is excluded from the build (`exclude_docs:` in `mkdocs.yml`). It
tracks gaps the Zensical migration found but did not fix, for the author to
decide on.

## Live regression: legacy `/sims/<name>/` redirects — fixed 2026-12-02

`plugins/legacy_sims_redirects.py` was an `on_post_build` hook that wrote a
small redirect page at `site/sims/<name>/...` for every old MicroSim that
moved from `docs/sims/<name>/` to `docs/microsims-old/<name>/`, so that old
bookmarks and external `<iframe>` embeds pointing at the pre-rewrite
`/sims/<name>/` URLs kept working. 109 of the 111 directories under
`docs/microsims-old/` qualified (the other two still share a name with a
current `docs/sims/` MicroSim and were correctly skipped) — exactly **232**
redirect HTML files. Zensical never runs `hooks:`, so all 232 silently
404'd in production from the first `zensical build --clean` deploy on.

**Fix:** ran the hook one last time under `mkdocs build` to generate its
232 redirect pages as ground truth, then froze that exact output as 232
committed static files under `docs/sims/<name>/...` instead of generating
them at build time. Both builders already copy any non-`.md` file under
`docs/` verbatim, no hook needed — verified byte-for-byte identical
between the hook's original output and a fresh no-hook build, under both
`mkdocs build` and `zensical build --clean`. Removed the hook. Verified
live in a real browser: both the `main.html` (iframe-embed) and directory
(`index.html`, lesson-page bookmark) redirect variants fire correctly,
including query-string and `#fragment` preservation through the redirect.

**One real tradeoff**, same shape as the slide-viewer fix in
`ai-for-ee-research`/`intelligent-textbooks`: these 232 files are now a
point-in-time snapshot, not auto-regenerated. If another MicroSim moves to
`microsims-old/` in the future, its redirect won't exist until someone
restores `plugins/legacy_sims_redirects.py` from git history (`git log --
plugins/legacy_sims_redirects.py` to find it), runs it once more as a
plain script, and commits the new output the same way.

## `mkdocs build --strict` does not pass clean (pre-existing, not a regression)

Neither builder's strict mode passes clean, and this predates the migration
(none of the affected files were touched here beyond frontmatter `image:`/
`social:` fields, which don't change link resolution):

- `mkdocs build --strict` aborts on 127 warnings; `zensical build -s` aborts
  on 64 (one fewer after this migration fixed the `character-sheet.md` ->
  `image-prompts.md` dead link, the same recurring pattern documented in
  `zensical-test`'s own migration notes).
- All of it is genuine pre-existing content: dead relative links inside
  `docs/microsims-old/` (old sim pages referencing images/pages that were
  never committed, e.g. `microsims-old/index.md`'s links to sims that don't
  exist under `microsims-old/`, `circuits/circuits-v2.md`'s links to
  never-written `switch.md`/`motor.md`/etc.) and `docs/chapters-old/`
  (referencing an old, pre-restructure chapter layout), plus glossary-anchor
  mismatches in `about.md`, `index.md`, `chapters-old/*`, and
  `learning-graph/diagram-table.md`/`diagram-details.md` (linking to
  `#p5js`/`#library`/etc. anchors the glossary page doesn't actually have, and
  a diagram anchor with a literal `?` in it).
- Not fabricated or fixed, since the actual intended fix (writing the missing
  files, or deciding whether `chapters-old`/missing `microsims-old` pages
  should exist at all) is a content decision, not a build-tool one.

## Pre-existing, unrelated to this migration

- **No `docs/stories/` content yet.** The directory exists (empty) but isn't
  in `nav:`. Nothing to add until a story is written.
- **`docs/chapters-old/` (12 files) is not linked from `nav:` at all**, unlike
  `docs/microsims-old/`, which got its own "Original MicroSims (1.0)" nav
  section when the sims were split the same way. Whether to give
  `chapters-old` an equivalent archive nav section, or delete it, is a content
  decision left to the author -- it predates this migration and isn't a
  Zensical-vs-MkDocs difference.
- **13 MicroSim pages have `image:` frontmatter pointing at a `.png` that was
  never generated** (real gap, not fabricated): `projectile-motion`,
  `spinning-3d-shapes`, `temp-and-pressure`, `solar-battery`, `chemistry`,
  `ooda`, `rainbow-color-picker`, `microsim-uniqueness`, `microsim-layout`,
  `seven-segment-display`, `p5-coordinate-system`, `virus` (all under
  `docs/microsims-old/`) -- plus the `docs/sims/template/` scaffold's
  placeholder path, which is expected to not resolve.
