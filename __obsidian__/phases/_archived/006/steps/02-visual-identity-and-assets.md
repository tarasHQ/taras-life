---
status: implemented
state: condensed
---

[← PLAN](../_plan_006.md)

## Description

Restore the site's visual identity, local fonts, identity assets and 404 presentation on the upstream Quartz styling and theme infrastructure.

## Implementation Summary

- **Fonts** — `quartz/static/fonts/` contains the licensed WOFF2 files. `custom-features/styling/fonts.scss` defines Atkinson Hyperlegible Next for body text, Source Sans Pro Cyrillic subsets under the Atkinson family for per-character fallback, and JetBrains Mono for code, including available 400/600 weights, italics and Unicode ranges. Headings use Times New Roman with Georgia and other fallbacks, at weight 400; the stylesheet overrides Quartz Fonts' direct heading-family rules. JetBrains Mono Cyrillic-ext is not included.
- **One local font setup** — `quartz.config.yaml` sets both `theme.fontOrigin` and `fonts.fontOrigin` to `local` because separate Quartz paths read them. Font names live in configuration; face declarations and fallbacks live in site-owned styles. `siteFontPreloads.ts` registers page-relative preloads for Atkinson Latin 400/600 and JetBrains Mono Latin 400 through `additionalHead`; 404 uses a base-path-aware URL. Quartz's Head is not replaced.
- **Theme and presentation** — The user chose Quartz's standard **light and dark** modes and toggle, not the old `dark-low` mode or a custom toggle. Quartz's palette lives in `quartz.config.yaml`; `presentation.scss` owns mode-specific gradient and heading accents and the heading scale. `links.scss` gives internal and external prose links different underline styles, with tag and direct-image-link exceptions, without changing navigation. Site SCSS enters through `quartz/styles/custom.scss`; Quartz's SCSS pipeline remains intact. Existing article width, callouts, table and code styling were accepted without further porting.
- **Identity assets** — Quartz's existing favicon uses `icon.png`. `custom-features/site-metadata/` adds Apple touch-icon and web-app-manifest links through `additionalHead`, with paths suitable for regular and 404 pages. The manifest provides standalone installation and local 192/512 icons, not offline support.
- **404** — The current Quartz English wording and visible home link were retained, rather than restoring the old comments thread. The 404 page inherits site navigation and excludes article title and content metadata so its existing `404` heading is not duplicated. The later site-sidebar frame selection is recorded in step 03.
- **Cloudflare headers** — `custom-features/cloudflare/cloudflareHeaders.ts` copies the site-owned `_headers` into the selected output root without modifying Quartz's static emitter; it does not handle `_redirects`. Editing the source alone does not trigger a rebuild. Stable-named fonts have a one-week cache rule, so replacing them without renaming can leave cached copies until expiry.

See `custom-features/styling/README.md`, `custom-features/site-metadata/README.md`, `custom-features/cloudflare/README.md` and `quartz/static/fonts/README.md` for current details.
