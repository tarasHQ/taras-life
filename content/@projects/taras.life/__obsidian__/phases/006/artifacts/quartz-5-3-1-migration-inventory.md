---
publish: true
created: 2026-11-29T16:07:11.731Z
modified: 2026-11-29T16:09:34.730Z
published: 2026-11-29T16:09:34.730Z
---
# Quartz 5.3.1 Migration Inventory

## Purpose and scope

This document inventories the current `taras.life` repository against the supplied clean Quartz **5.3.1** checkout at `C:/Users/Taras/Dev/_other/quartz/quartz-5`, and organizes the site-specific work into logical migration steps.

The intended direction is to use 5.3.1 as the engine baseline, retain the site's repository and history, and move the site's behavior into upstream-supported configuration, local plugins, components, frames, and styles where practical. Where an extension point is insufficient, a small, explicit Quartz change is preferable to a fragile workaround or a wholesale copy of an older engine file.

**Remark42 is outside scope.** Its plugin, configuration, build machinery, and service are not migration items in this document. The migrated site will not have comments until a replacement is implemented; migrating existing comment data is a separate project.

**Evidence limits:** This is a detailed, targeted source comparison, not a Git diff or a complete audit of every file. Current package metadata says Quartz 5.0.0; the comparison checkout says 5.3.1. That does not prove when each difference arose. Some are deliberate local changes, others reflect subsequent upstream development. The phase records provide historical intent and reported checks, not independently reproduced results. No commands, builds, tests, browser checks, Git-history checks, or deployment checks were run during this investigation. Verify remaining unknowns during migration.

### Labels used below

- **Preserve** — site behavior, content, or operational requirement to carry forward, unless deliberately changed.
- **Reconsider** — a particular implementation should not be copied automatically; preserve the underlying behavior instead where applicable.
- **Keep upstream** — retain the 5.3.1 implementation or capability rather than repeating an old removal or overwriting the engine.
- **Investigate** — the right integration or compatibility is not yet proven.
- **Future** — an idea or planned feature, not an implemented behavior to claim as migrated.

## Migration principles

1. Preserve reader-facing behavior and publishing safety, not every line of the old fork.
2. **Do not repeat upstream cleanup.** Keep upstream's CLI, SCSS pipeline, theme/font machinery, supported plugins, and other framework features in the engine even when this site does not enable or use them.
3. A feature being available in the engine does not mean it must be enabled in the site's configuration. In particular, do not enable default analytics, Google Fonts, or unrelated upstream features accidentally.
4. Start from upstream package/configuration foundations and selectively apply site requirements. Do not replace the new package manifest, lockfile, renderer, loader, frame, or router wholesale with their old versions.
5. Keep site-specific code together under local plugin/package boundaries where supported. Test clean checkout, plugin resources, and Windows behavior; don't assume a local path or successful build means a component loaded.
6. Keep existing upstream capabilities, especially newer transclusion, navigation, and scroll handling, unless a deliberate decision replaces them.
7. Maintain the existing site repository and its history. A clean checkout is a code baseline, not a reason to copy `.git` or discard history.
8. Inventory current behavior separately from future ideas and from decisions still needing an experiment.

## 1. Repository and architecture changes

### 1.1 Current architecture

**Current:** `quartz/README.md` describes a deliberately modified vendored Quartz fork. Site configuration and layout are in `quartz.config.yaml`; `quartz.ts` loads them and injects theme data parsed from `quartz/styles/theme.css`. The existing loader constructs local Explorer, ThemeToggle, and sidebar controls in addition to configured plugins. `quartz/features/README.md` documents the local feature clusters.

**5.3.1:** YAML configuration and the TypeScript bridge remain supported; the loader has newer configuration, compatibility, plugin-ordering, built-in, and diagnostic behavior. Local plugin packages, components, frames, page types, and transformer hooks are supported.

**Migration:** Preserve site settings and feature behavior, but do not copy the current loader or assembly wholesale. Prefer configuration and local packages. Phase 005's proposed explicit TypeScript assembly is **planned, not implemented**, and should be reassessed after the 5.3.1 extension points are tested.

### 1.2 Historical removals and refactors — inventory, not a port list

Phase 002 and `quartz/README.md` document deliberate reductions in the old fork:

- SCSS was converted to plain CSS; Sass build machinery was removed and CSS is composed/minified with Lightning CSS.
- Quartz theme generation, Google Fonts integration, and the Quartz Fonts plugin were removed or replaced by a local theme/CSS setup.
- CLI scaffolding and upstream Git-management flows, including create, upgrade/update, sync, and restore, were removed; build, development and plugin functions remained.
- Numerous unused built-in/community integrations were removed, including categories such as citations, OxHugo, Roam, explicit publish, stacked pages, tag/folder/canvas pages, graph, LaTeX, encrypted pages, reader mode, CNAME, and draft-related plugins. This does **not** mean all were enabled on the site before removal.

**Keep upstream:** Do not reproduce those deletions on 5.3.1. Leave its CLI, build infrastructure, and available functionality intact. Disable unwanted features in site configuration rather than deleting upstream implementations. Preserve the site's intentional appearance, self-hosted fonts, publication policy, and other actual behavior separately.

**References:** `quartz/README.md`, `quartz/cli/README.md`, `quartz/styles/README.md`, `__obsidian__/phases/_archived/002/`, upstream `quartz.config.default.yaml`, upstream `quartz/bootstrap-cli.mjs`.

## 2. Fonts and static identity

### 2.1 Self-hosted fonts

**Current / preserve:** `quartz/static/fonts/` contains committed WOFF2 fonts and licensing documentation. `quartz/styles/custom.css` declares font faces; `quartz/styles/theme.css` defines font stacks. Body/heading text uses Atkinson Hyperlegible Next, with Source Sans Pro Cyrillic faces registered under the Atkinson family and restricted by Unicode range; code uses JetBrains Mono with configured system fallbacks. The fonts README documents available weights, italics, Cyrillic fallback, and the heading/table-header weight decision. No font CDN is intended.

`quartz/components/Head.tsx` preloads three chosen local font files: Atkinson regular and semibold, and JetBrains Mono regular. Preload URLs must remain consistent with actual files and use appropriate cross-origin behavior.

**5.3.1:** Upstream has built-in font/theme configuration and supports local as well as Google Fonts; its default configuration uses Google Fonts. It is not necessary to delete upstream font support to keep this site's fonts local.

**Migration:** Carry the font files, licenses, face declarations, family/weight choices, fallback behavior, and appropriate preloads. Choose a single authority for font family names and loading so upstream configuration and custom styles do not conflict. Determine whether upstream local-font support or explicit custom styles best reproduces the existing subset and fallback behavior. Verify generated HTML and actual font requests; do not assume a configured local font also preserves the current preloads.

**Checks:** Latin and Cyrillic text, bold/italic, code and code fallback, nested-page font URLs, missing-font fallback, no unexpected external font requests, and correct font loading for all modes.

**References:** `quartz/static/fonts/README.md`, `quartz/styles/custom.css`, `quartz/styles/theme.css`, `quartz/components/Head.tsx`; upstream `quartz/plugins/builtins/fonts.ts`, `quartz/util/theme.ts`, `quartz/components/Head.tsx`.

### 2.2 Favicon, touch icon, social asset

**Current / preserve:** `quartz/static/favicon.svg` is the site-specific icon; `quartz/static/apple-touch-icon.png` is linked for Apple devices. `Head.tsx` emits their page-relative URLs. `quartz/static/og-image.png` is a static social-image asset; generated OG images are disabled in current YAML.

**5.3.1:** The inspected upstream Head uses a different default icon path (`static/icon.png`), and the upstream configuration offers additional favicon/OG behavior.

**Migration:** Keep the site's intended assets and metadata without accidentally emitting conflicting default icons. Verify root, nested pages, 404, browser tab, touch icon, and social metadata. How to change upstream Head behavior through a plugin/configuration rather than a core edit needs confirmation.

## 3. Styling and visual identity

### 3.1 SCSS-to-CSS refactor

**Current:** `quartz/styles/theme.css`, `syntax.css`, `callouts.css`, and `base.css` are composed by `quartz/plugins/emitters/componentResources.ts` in a `quartz-base` layer, then `custom.css` is appended outside that layer. Component styles, including `quartz/components/styles/popover.css`, are separate. Lightning CSS minifies/lowers CSS nesting. Worker bundling treats CSS imports as text because the theme is also consumed as build data.

**5.3.1:** Upstream uses SCSS, including `quartz/styles/base.scss`, `variables.scss`, `callouts.scss`, `syntax.scss`, `custom.scss`, and Sass-specific resource handling.

**Keep upstream / reconsider:** Do not port the plain-CSS conversion, removed Sass dependency, modified emitter, or worker loader wholesale. Retain upstream SCSS and express site-specific overrides in `custom.scss` and/or local feature styles. CSS syntax can largely remain CSS syntax; using the upstream toolchain does not require complex Sass.

**Important:** The current CSS is not merely a format conversion. Selectively migrate the intentional visual changes below and compare rendering with upstream's current layout and components. Its rules and cascade may not match the old base styles.

### 3.2 Site presentation

**Current / preserve visual intent:** `quartz/styles/base.css`, `theme.css`, and `custom.css` implement:

- A warm background and gradient/wash rather than just a flat default background.
- Local typography, an 18px root font size, article measure, heading sizing and level-specific heading accent colors, selection and balanced wrapping choices.
- Distinct internal/external prose link underlines rather than the stock internal-link pill treatment.
- Site-specific body, code, table, heading, and font-weight choices.
- Theme-aware syntax styling for both `dark` and `dark-low`.

`quartz/styles/callouts.css` and `quartz/components/styles/popover.css` also participate in the rendered design. The current callout stylesheet differs from upstream in some rules, so compare behavior rather than copying it as a presumed equivalent.

**Migration:** Compare the published visual test pages under `content/_static/markdown-tests/` (`type`, `lists`, `code`, `links`, `bg`) and representative real pages. Port intentional appearance as overrides; retain relevant upstream fixes for layout, callouts, embeds, accessibility, and mobile. Verify CSS cascade ordering rather than assuming old `@layer` behavior survives unchanged.

### 3.3 Three-mode theme

**Current / preserve:** `quartz/features/theme/README.md`, `themeContract.ts`, `ThemeToggle.tsx`, and `theme-toggle.css` define:

- `light`, `dark`, and `dark-low`, cycling in that order.
- `saved-theme` on the root element and the `theme` storage key.
- A valid saved reader choice wins; OS preference only seeds the initial choice when no valid stored choice exists. There is no continuous OS-preference listener.
- Early initialization in Head to avoid a wrong-theme flash; toggle behavior and icons; a `themechange` event; browser `theme-color` updates for the selected mode.
- SPA-compatible delegated interaction and a root attribute that survives body swaps.
- `dark-low` changes the neutral ramp while retaining dark accent/chromatic values; code highlighting also treats it as dark.

`quartz/styles/theme.css` is not just visual CSS: `quartz/util/theme.ts` parses it, and `quartz.ts` supplies light/dark palettes and font data to build-time consumers, plus three browser-chrome colors. The current contract uses two OG palettes rather than a separate dark-low OG palette.

**5.3.1:** Upstream's theme model generates variables from configuration and has a light/dark contract. `additionalHead` allows head additions, but normal component `beforeDOMLoaded` scripts are collected into an external prescript. Upstream's `nav` lifecycle and component resources are not automatically equivalent to current pre-paint initialization.

**Investigate:** Prototype early inline initialization via supported head resources. The upstream Head renders `additionalHead` after CSS resources; whether that path meets the current strict before-styles/no-flash contract must be demonstrated, not assumed. If not, consider the smallest maintainable Head integration. Avoid silently creating two competing palette sources.

**Checks:** first load with valid/invalid/missing storage, OS light/dark seed, storage/media failure, all three toggle steps, reload, SPA navigation, `themechange`, browser chrome, syntax highlighting, and build-time consumers. Existing tests: `quartz/features/theme/themeContract.test.ts`, `quartz/util/theme.test.ts`.

## 4. Site configuration, content, and publishing

### 4.1 Site identity and global settings

**Current / preserve deliberately:** `quartz.config.yaml` sets title `taras.life`, suffix ` - taras.life`, base URL `taras.life`, locale `en-US`, SPA and popovers on, and `analytics: null`. Cloudflare Web Analytics is injected by a separate dashboard rule, outside this repository. Ignore patterns include `.obsidian`, `_private`, and `@projects/0vibes`.

**5.3.1:** The default template differs, including Plausible analytics, Google Fonts theme configuration, and shortest Markdown link resolution. It is a template, not the site's desired configuration.

**Migration:** Translate each site setting to the 5.3.1 configuration model; do not copy either YAML file blindly. Do not accidentally introduce duplicate analytics or publish excluded material. Review upstream prefetch behavior as an independent network/UX choice.

### 4.2 Enabled behavior and layout inventory

Current YAML enables, with site-specific ordering/options:

| Area | Current selected behavior |
|---|---|
| Dates | Created/modified date; default modified; frontmatter → Git → filesystem priority. |
| Markdown | Obsidian-flavored Markdown with comments, highlights, wikilinks, callouts, Mermaid, tags, arrows, block refs, video/YouTube, and checkboxes; HTML embeds disabled. GitHub-flavored Markdown; hard line breaks. |
| Content processing | Syntax highlighting with GitHub light/dark themes and no retained code background; description; table of contents; relative Markdown link resolution; unlisted pages. |
| Output | Alias redirects; content index with RSS and sitemap; content pages; Bases pages. |
| UI | Search in the left top toolbar; page title; article title; content metadata; note properties; table of contents on the right; footer without configured links. |
| Note properties | Include description, tags, and aliases; exclude others by default; visible property view with YAML-style delimiters. |
| Local placements | ThemeToggle in the top toolbar; custom Explorer in the left panel; mobile panel controls. These are injected by the current loader rather than all being standalone YAML plugin entries. |

Current configuration disables Quartz theme-core, generated OG images, backlinks, and recent notes. Disabled means the site does not currently use them, not that the upstream implementation should be removed.

**5.3.1 translation:** Some previously configured plugins became built-ins, including frontmatter, link resolution, drafts, and content-index behavior. Upstream release notes describe changed Markdown ordering and line-break defaults. Preserve the site's *rendered behavior*, relative links, RSS/sitemap, and publication policy while translating configuration; do not assume old plugin entries or order remain correct.

**References:** `quartz.config.yaml`, `quartz.ts`, `quartz/plugins/loader/README.md`, upstream `quartz.config.default.yaml`, upstream `CHANGELOG.md` (5.1–5.3).

### 4.3 Content and privacy

**Current / preserve:** `content/` is the authored/synced publishing input. `public/` is disposable build output and should not be copied as source. Existing content includes section entry pages, project/journal material, `_static` files, published Markdown visual tests, attachments, and a synced project record. The Explorer relies on root `index.md` and immediate-folder entry pages named `_<folder>.md`; it uses processed slugs as destinations.

The build ignores configured paths, and `.gitignore` also records private-content exclusions. The current asset emitter copies non-Markdown content files unless excluded or handled by a page type. **Underscore names and attachment status alone are not privacy controls.** Audit actual output and private asset exposure on the new engine. Upstream has additional publishing/asset configuration; do not change publication scope accidentally by adopting its defaults.

**URLs / preserve:** Existing routes, relative wikilinks, aliases, anchors, image paths, content index, RSS, and sitemap are part of the site's external contract. Upstream changes to slugging, permalink, heading IDs, embeds, and block anchors make a representative old/new output comparison important. Do not enable optional slug changes casually. The last generated `public/sitemap.xml` may help enumerate URLs if available, but generated output may be stale and is not authoritative source.

**Checks:** ignored directories and attachments absent from output; current published URLs and aliases remain valid; real nested links and images work; no accidental homepage or section-entry changes; sitemap/RSS match intended content.

## 5. Explorer and mobile navigation

### 5.1 Explorer

**Current / preserve:** `quartz/features/explorer/` implements a build-time, flat navigation list, not the stock nested folder tree. `explorerNavigation.ts` discovers Home and immediate-folder entry pages by the site's naming convention, derives labels, sorts section entries, uses published slugs, and tracks the current section. `explorerIcons.tsx` contains selected trusted SVG icons and fallbacks; `Explorer.tsx` renders links and active state; `explorer.css` styles the list.

The README documents title/icon fallbacks and a watch-mode limitation: changing navigation metadata may leave unchanged pages with stale baked navigation until a full rebuild. Existing tests include `explorerNavigation.test.ts`, `explorerIcons.test.ts`, and `Explorer.test.ts`.

**5.3.1:** The community Explorer supports a nested file/folder model and options; it is not established as a drop-in equivalent to this site's flat, entry-page-based navigation.

**Migration:** Port the behavior as a local component plugin, with explicit layout placement, rather than retaining loader-specific hardcoding. Preserve tests and check current-section selection, titles, icons, ordering, links, 404 behavior, fresh builds, and watch behavior. A local plugin is a likely fit, but clean-build and package loading still need proof.

### 5.2 Mobile sidebar and frame

**Current / preserve:** The desktop left sidebar remains available. On mobile, a stationary top region holds title/Search/theme controls, while a separate panel contains navigation/widgets. `quartz/components/frames/DefaultFrame.tsx` splits left components into top, panel, and panel-controls. `quartz/features/sidebar/LeftSidebarControls.tsx`, `leftSidebar.ts`, and `left-sidebar.css` supply the button, backdrop, drawer, and behavior.

At the 800px boundary, the button toggles the panel; Escape closes it except while Search is active; navigation and returning to desktop reset it. CSS, layout, and JavaScript share the breakpoint and must agree. Relevant tests include `leftSidebar.test.ts` and `DefaultFrame.test.tsx`.

**5.3.1:** Upstream has a frame registry and supports plugin-provided frames, but its default frame/sidebar structure differs from the current region contract.

**Migration:** Prototype a custom frame and component placements using the supported frame mechanism. Preserve accessible controls, backdrop, focus/keyboard behavior as implemented, the responsive transition, Search interaction, and 404/page-type layouts. Do not replace the entire upstream frame system. The project idea for scroll-aware header visibility is **future**, not an existing requirement.

## 6. Folding and Obsidian comments

### 6.1 Existing behavior

**Current / preserve:** `quartz/features/folding/README.md` is the primary behavior reference. The feature implements:

- Independent folding of heading sections and eligible list-item contents, including nested structures and list indentation guides.
- Folds initially open unless an eligible heading/list label ends with the exact authored `%% fold %%` marker.
- Exact marker recognition, including suitable inline formatting, followed by marker removal from output; near-matches and marker-like text in code must not become fold markers.
- Fold controls, synchronized accessibility state, and `hidden="until-found"` for browser Find where supported; `beforematch` synchronizes controls.
- Revealing closed ancestors of fragment targets on direct page load and SPA navigation, without opening unrelated folds.
- Printing folded contents and applying the tree transform after transclusions.
- Ordinary Obsidian comments rendered visibly as styled content without their delimiters. This is separate from the special folding marker and must not be lost by assuming all comments should be hidden.

**Current integration:** `quartz/processors/parse.ts` installs `quartz/processors/obsidianComments.ts` with `quartz/features/folding/obsidianComments.ts` before configured Markdown plugins. `quartz/plugins/pageTypes/dispatcher.ts` appends the folding tree transform for emitted pages; `quartz/plugins/emitters/componentResources.ts` supplies the feature's CSS and browser script; `quartz/components/scripts/spa.inline.ts` calls the reveal helper at navigation points.

**Tests to adapt:** `quartz/features/folding/foldingTree.test.ts`, `folding.test.ts`, `quartz/processors/obsidianComments.test.ts`, plus real browser tests for native Find and navigation. Existing transclusion tests are useful but do not alone prove folding/transclusion integration.

### 6.2 Upstream integration questions

**5.3.1:** Transformer `renderTransforms.after` is applied after transclusion expansion and page-type tree transforms, offering a promising replacement for the dispatcher modification. Plugins can also supply Markdown/HTML transforms and browser resources.

**Investigate before implementation:**

1. Can the exact marker and visible-comment semantics be implemented using transformer ordering, without upstream parser changes? Test against the actual 5.3.1 parser and selected Obsidian Markdown version. A raw text rewrite is not automatically safe inside code and other contexts.
2. Can a plugin reliably reveal destination ancestors *before* SPA scrolling? In the inspected upstream router, `prenav` occurs before page replacement and `nav` after the body swap **and scroll**. No dedicated post-swap/pre-scroll hook was found. If necessary, introduce a small general-purpose core hook and document it; avoid replacing the entire upstream router.
3. Confirm folding resources are emitted for all relevant page types, including partial/virtual pages, and work with upstream transclusion markup and ID handling.

**Not implemented / future:** Local Search adoption, Search result/preview integration, and copied-content/popover folding integration are still phase 005 work. The site already has community Search; lack of a local Search source file does not mean Search itself is missing. Do not represent those planned integrations as existing parity requirements.

## 7. Navigation, rendering, and upstream improvements

### 7.1 SPA, scroll, prefetch, popovers

**Current:** The SPA router patches the page, handles fragment reveal, and includes navigation-race/pending-destination handling. The site enables SPA and popovers. Current popovers fetch linked pages and construct separate previews; they do not integrate folding reveal. The current router does not have the inspected 5.3.1 router's explicit per-history-entry scroll restoration.

**5.3.1 / keep upstream:** The newer router includes saved scroll positions for history traversal/reload, same-page heading handling, redirects, and prefetch integration. Upstream prefetch supports configurable modes and shares fetched pages with navigation/popovers. These are meaningful improvements, not dead code to remove.

**Migration:** Start from the new router; identify which current race and folding semantics must be preserved, and integrate them without discarding upstream scroll/redirect behavior. Evaluate network/privacy implications before selecting prefetch settings. Browser-test same-page fragments, cross-page fragments, direct load, reload, Back/Forward, interrupted navigation, redirect destinations, popovers, and nested closed folds.

**Future:** The project idea for repeated scroll correction during late layout shifts is not an implemented feature. Upstream history restoration should be tested, not assumed to solve image-induced layout shifts.

### 7.2 Transclusions and renderer

**Current:** `quartz/components/renderPage.tsx` resolves page, heading, and block transclusions, detects cycles while allowing repeated sibling embeds, clones trees before transforms, and then applies folding. Existing tests cover several transclusion cases.

**5.3.1 / keep upstream:** The inspected renderer adds or changes Obsidian-style embed markup, transcluded ID scoping, heading aliases, footnote handling, and before/after render transforms. It also has newer resource setup and content-index failure handling.

**Migration:** Do not copy the old renderer to get folding. Verify real page, section, block, recursive, repeated, and circular embeds, links inside embeds, duplicate IDs, and folded content. Preserve upstream fixes unless a documented site need requires a targeted adjustment.

## 8. Assets, 404, caching, and deployment

### 8.1 Static assets and Cloudflare headers

**Current / preserve intent:** `quartz/plugins/emitters/static.ts` has an explicitly marked local change: ordinary `quartz/static/` assets go under output `static/`, while Cloudflare `_headers` and `_redirects` are placed at the output root. `quartz/static/_headers` defines one-week immutable caching for selected generated assets and fonts; HTML is intentionally not given that rule. Its own comments warn about caching stable-named files.

**5.3.1:** The inspected upstream static emitter copies static files into `static/` without this root-placement exception.

**Migration:** Ensure the intended `_headers` file reaches `public/_headers` and is accepted by the Cloudflare assets deployment. Prefer an upstream-supported separate asset/copy mechanism if available; otherwise keep a small explicit change. Reassess cache rules for hashed versus stable filenames; do not accidentally make frequently changed assets stale. Verify generated output, not just the source file.

### 8.2 404 and hosting

**Current / preserve behavior:** `wrangler.jsonc` deploys Workers Static Assets from `public/`, uses `404-page` handling, the `taras.life` route, and disables Workers.dev and preview URLs. Build configuration and analytics rules also exist in the Cloudflare dashboard, outside this repository. The site 404 uses a base-path-aware resource/home link and attempts a lowercase content-index match for differently cased URLs.

**Migration:** Keep this Workers deployment contract; do not replace it with upstream's own Pages-oriented deployment workflow. Compare the upstream 404 implementation before modifying it and test direct missing nested URLs, asset loading, home links, case fallback, HTTP behavior, and custom-domain deployment. Dashboard settings cannot be verified from source.

## 9. Dependencies, patching, tests, and developer workflow

### 9.1 Runtime and lockfile

**Current:** `package.json` selects npm 12.2.1 and constrains Node to `^22.22.2 || ^24.15.0 || >=26.0.0`; `.node-version` selects 24.22.1. `.npmrc` enables engine strictness and legacy peer resolution. CI explicitly checks its selected versions.

**5.3.1:** Its declared engine and dependency ranges differ; it contains Sass and a broader upstream plugin/CLI dependency set. Some package versions, including Preact, differ from the current fork.

**Migration:** Reconcile the site toolchain requirements with upstream's manifest; retain intentional constraints where appropriate. Generate/reconcile `package-lock.json` for the chosen manifest and npm version, then verify `npm ci` on a clean checkout. Do not copy the old manifest/lockfile as a pair wholesale or regenerate blindly and assume all patches and platform packages are correct. Keep upstream CLI and its dependencies.

### 9.2 AVIF Obsidian embeds

**Current / preserve behavior:** `patches/@quartz-community/obsidian-flavored-markdown@2.3.1.patch` adds AVIF to recognized Obsidian image embed extensions. `quartz/processors/obsidian-embeds.test.mjs` checks AVIF and uppercase AVIF, dimensions, PNG, and note-transclusion cases. `__obsidian__/artifacts/dependency-patching.md` explains patch/manifest/lockfile coordination.

**5.3.1:** The upstream dependency version differs. Whether it already supports the desired behavior has not been verified here.

**Migration:** Run the behavioral cases against the selected new version. If fixed upstream, retain the test and remove the obsolete patch deliberately; otherwise create a version-appropriate patch with matching lock metadata. Also test actual asset copying and browser display; the processor test alone does not prove either.

### 9.3 CI, hooks, tests, and local plugin packaging

**Current / preserve purpose:** `.github/workflows/ci.yaml` runs clean installation, checks, tests, and build for PRs and main, with full Git history for date behavior. `lefthook.yml` runs a fast-fail pre-push sequence; its README-review pre-commit hook is disabled. Adapt these to the new package and local feature set instead of copying scripts that target excluded or removed code.

Preserve or adapt tests for Explorer, theme contract, fold tree/comment handling, sidebar, relevant SPA behavior, transclusion, page layout, path/slug behavior, static output, and AVIF. Existing tests of old loader internals should be reassessed when that loader is no longer site-owned. A green build is not visual or browser parity.

**Local plugin bootstrap / investigate:** 5.3.1 supports `source: ./...` package directories and loads package manifests/exports. Decide whether site plugins commit built output or build it reproducibly during setup; prove that a clean checkout and Cloudflare build have everything required. Current Windows linking has a symlink → junction → copy fallback; verify what 5.3.1 actually does and whether copied plugins update during development. Inspect generated HTML/resources and loader warnings: a successful process exit is not sufficient proof that every custom component rendered. Avoid relying on machine-specific absolute paths in plugin lock entries.

## 10. Meaningful migration steps

These are proposed steps and gates, not a claim that the implementation decisions are already locked. Keep steps independently reviewable; a step may be divided further during planning.

### Step 0 — Safety, Git history, and comparison baseline

- Inspect working-tree status, remotes, history, and actual ancestry of the site and the upstream checkout. Preserve current work and create a recoverable migration branch/backup.
- Establish how to retain site history while introducing the selected 5.3.1 baseline and a real upstream relationship. Do not copy `.git` or assume ancestry.
- Capture representative existing output/URLs and visual references, taking care not to commit `public/` as source. Document the known current behavior and accepted caveats.
- **Gate:** agreed, recoverable Git strategy; known upstream version; no accidental content or private-data loss.

### Step 1 — Runnable 5.3.1 site foundation

- Bring in upstream 5.3.1 using the agreed history strategy; retain its CLI, SCSS, plugin support, and other general functionality.
- Translate basic site identity, content input, ignore patterns, deployment configuration, and compatible package/toolchain requirements. Do not carry excluded comments integration.
- Reconcile lockfiles and create a clean-install/build/CI path. Confirm private files and assets are excluded before any deployment.
- **Gate:** clean checkout installs, builds, and emits the intended site and Cloudflare configuration; existing history and upstream upgrade path are understood. Appearance parity is not required yet.

### Step 2 — Fonts and identity assets

- Port local font files, licenses, font faces/fallbacks and intended preloads; configure upstream to avoid unwanted remote fonts.
- Port favicon, Apple touch icon, and static social asset/metadata choices.
- **Gate:** real generated URLs and browser font/icon requests work on root and nested pages; Cyrillic/weights/fallbacks render correctly; no unexpected font CDN.

### Step 3 — Visual styling and theme

- Retain upstream SCSS and selectively recreate the palette, background, typography, links, headings, code, callouts, and relevant custom styling.
- Prototype and port all three theme modes, initial head behavior, toggle, storage, OS seed, browser theme color, and build-time theme consumers.
- **Gate:** visual comparison against published test pages and representative content, plus mode/storage/first-paint/SPA checks. Resolve or explicitly document the early-head integration seam.

### Step 4 — Explorer, responsive frame, and sidebar

- Package the site's Explorer as a local component; configure layout placement. Prototype a supported custom frame and mobile controls without replacing upstream's frame infrastructure.
- Port tests and check page types, Search placement, current section, icons, ordering, breakpoint, Escape, backdrop, and navigation reset.
- **Gate:** desktop and mobile behavior match the current site across fresh build and representative navigation; plugin is demonstrably loaded in a clean checkout.

### Step 5 — Content semantics and output compatibility

- Translate 5.0-era plugin settings into 5.3.1 built-ins and plugin order. Preserve relative link resolution, dates, note properties, aliases, index/RSS/sitemap, Bases, and intended Markdown behavior.
- Verify Obsidian embeds, AVIF, published/private asset scope, transclusions, heading/block links, 404 and URLs. Decide prefetch behavior explicitly.
- **Gate:** representative source/output comparison, private-data audit, and old public links/assets validated. Some configuration work will necessarily begin in Step 1; this step completes compatibility rather than postponing safety.

### Step 6 — Folding, visible comments, and navigation integration

- First prove safe marker/comment handling, after-transclusion transformation, CSS/JS registration, and destination reveal against 5.3.1. Use existing tests as fixtures and add cases where the integration changes.
- Port the feature into supported plugin surfaces where demonstrated; if a pre-scroll or parser seam is missing, implement the smallest justified upstream change and record why.
- **Gate:** heading/list/default markers, code/near-matches, visible comments, Find, print, transclusions, direct links, SPA fragments and Back/Forward work without losing upstream router behavior.

### Step 7 — Full regression, documentation, and cutover

- Run the selected quality gates from a clean checkout and manually test the representative desktop/mobile matrix. Confirm Cloudflare dashboard/build settings and production routes before deploying.
- Review intentionally retained upstream edits, plugin package freshness policy, caching, and release/upgrade workflow.
- Update `AGENTS.md`, module READMEs, phase 005, and project index to reflect the resulting architecture; decide whether to revise or supersede phase 005 rather than pretending its old assembly plan was implemented.
- **Gate:** site owner accepts behavior and known differences; deployment and rollback are understood; remaining future work is recorded separately.

### Dependency notes

- The steps are ordered for comprehension, not because every task is strictly sequential. Fonts, styles, and theme are tightly related; early theme feasibility can be prototyped before the visual port.
- The most uncertain seams—fold-marker interception, pre-scroll reveal, early head script, local plugin loading, and custom frame—should be prototyped early, even if full feature migration happens later. A failed prototype should inform the architecture before much code is ported.
- Content privacy, core build, and deployment safety are foundation requirements, not deferred until the final regression.

## 11. Future upstream upgrade workflow

**Important:** The inspected 5.3.1 `quartz upgrade` targets the moving `upstream/v5` branch, not a chosen release tag. It uses Git pull/autostash and runs `npm install`; it has special handling for `quartz.lock.json`, not a blanket guarantee against conflicts or lost work. The current stripped CLI cannot perform this upstream workflow, but the migration should retain the upstream CLI.

After Git ancestry and remotes are verified, define a repeatable process: clean working tree and dedicated branch; inspect the upstream release and choose a release/tag or intentionally choose `v5`; merge with an understood history; review the few documented site integration seams and dependency/lock changes; run clean checks and browser regression; deploy only after acceptance. Whether to use Quartz's command or another Git procedure remains an implementation decision. Never assume a file copy or a clean clone alone establishes mergeability.

## 12. Explicitly outside the migration inventory

- Remark42 implementation and integration.
- Future Artalk implementation and any comment-data migration.
- Future Search/folding and copied-preview integration not implemented in the current snapshot.
- Planned scroll-aware header, repeated layout-shift scroll correction, image pre-sizing/async placeholders, SEO research, calendar/recently-opened/bookmark widgets, and refined entry pages. These ideas are in `__obsidian__/_project.md`; do not claim they already exist.
- Repeating historical cleanup of upstream CLI, SCSS, theme infrastructure, or unused engine features.

## Main source map

**Current repo:** `__obsidian__/_project.md`; `__obsidian__/phases/_archived/002/`, `003/`, `004/`; `__obsidian__/phases/005/_plan_005.md`; `quartz/README.md`; `quartz/features/{explorer,sidebar,theme,folding}/README.md`; `quartz/styles/README.md`; `quartz/static/fonts/README.md`; `quartz/processors/README.md`; `quartz/plugins/{loader,emitters}/README.md`; `quartz.config.yaml`; `quartz.ts`; `package.json`; `.github/workflows/ci.yaml`; `wrangler.jsonc`; `quartz/static/_headers`.

**Comparison checkout:** `C:/Users/Taras/Dev/_other/quartz/quartz-5/` — especially `package.json`, `CHANGELOG.md`, `quartz.config.default.yaml`, `quartz/components/Head.tsx`, `quartz/components/renderPage.tsx`, `quartz/components/scripts/spa.inline.ts`, `quartz/plugins/loader/`, `quartz/plugins/emitters/`, `quartz/plugins/types.ts`, `quartz/styles/`, and focused documentation for configuration, components, plugins, and upgrading.
