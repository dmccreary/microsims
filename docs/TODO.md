---
title: Zensical Migration TODO
---

# Zensical Migration TODO

This file is excluded from the build (`exclude_docs:` in `mkdocs.yml`). It
tracks gaps the Zensical migration found but did not fix, for the author to
decide on.

## Live regression: legacy `/sims/<name>/` redirects stop working under Zensical

`plugins/legacy_sims_redirects.py` is an `on_post_build` hook that writes a
small redirect page at `site/sims/<name>/...` for every old MicroSim that
moved from `docs/sims/<name>/` to `docs/microsims-old/<name>/`, so that old
bookmarks and external `<iframe>` embeds pointing at the pre-rewrite
`/sims/<name>/` URLs keep working. As of this migration, that's **109** of
the 111 directories under `docs/microsims-old/` (the other two still share a
name with a current `docs/sims/` MicroSim and are correctly skipped by the
hook) -- confirmed empirically: `mkdocs build` writes exactly **232** such
redirect HTML files, which fully accounts for the page-count difference
between the two builders (766 for `mkdocs build`, 534 for `zensical build
-s`, same 534 real content pages either way).

Zensical does not run `hooks:` entries at all -- not just the social-preview
one, any of them. `.github/workflows/docs.yml` builds production with
`zensical build --clean`, so from the first deploy on this workflow, **all
232 of those legacy `/sims/<name>/` redirect pages will 404** instead of
redirecting. This is a real, functional regression (not cosmetic, like the
social-preview gap was before this migration) for anyone who bookmarked or
embedded a MicroSim at its old URL before it moved to `microsims-old/`.

This needs a hook-free reimplementation before relying on it in production --
for example, writing the redirect `index.html` files directly into
`docs/sims/<name>/` as committed static content (or a `static_templates`-style
approach) so they ship as ordinary files both builders copy verbatim, rather
than being generated at build time. Left undone here deliberately: this is a
content/architecture decision for the author, not something to guess at while
migrating the build tool. The hook stays listed in `mkdocs.yml` so `mkdocs
build`/`mkdocs serve` keep producing the redirects during the transition
period.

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
