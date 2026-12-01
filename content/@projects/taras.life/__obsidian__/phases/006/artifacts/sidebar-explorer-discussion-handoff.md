---
publish: true
created: 2026-11-30T15:52:35.527Z
modified: 2026-11-30T15:52:37.842Z
published: 2026-11-30T15:52:37.842Z
---
# Sidebar and Explorer migration — discussion handoff

## Purpose and status

This artifact records the investigation and conversation about migrating the old site's Explorer and responsive sidebar to the current Quartz 5.3.1 checkout. It is a handoff for a **fresh design discussion**, not an approved implementation plan. Source-level observations below are not proof of build or browser behavior.

**No implementation changes were applied in this discussion.** The assistant attempted a batch of edits to Quartz core files, but every edit call was denied by the user. No tests, build, browser checks, or deployment checks were run by the assistant. This handoff is the only file created in this discussion.

### Why the discussion is being restarted

The user became concerned that the assistant's descriptions emphasized configuration and `quartz.ts` wiring, but the first proposed implementation batch actually changed several Quartz core files. Earlier messages did list core changes, but the practical extent, maintenance cost, and relationship to site-owned wiring were not made sufficiently clear. The user wants to reassess the design in a cleaner context, not implicitly approve that batch.

Treat the previously proposed explicit-region solution as **one option**, not a locked decision. The user agreed to work on the sidebar before Explorer, but wants the sidebar architecture re-discussed. Do not treat earlier agreement as approval to edit Quartz core.

## Project context and instructions

- Current checkout: `taras.life`, based on Quartz 5.3.1. Old reference checkout: `C:/Users/Taras/Dev/typescript/taras-life-old/`. Inspect actual files and user edits before making changes. The old checkout is a behavioral reference, not something to copy wholesale.
- Read `__obsidian__/docs/AGENTS.md` and `C:/Users/Taras/Documents/obsidian-vault/@system/projects/LLM.md`; read applicable local module READMEs before their source. Before coding, read `__obsidian__/docs/DEV_RULES.md`. `DEV_COMMANDS.md` is only needed when working on commands, tasks, or scripts. Follow the project instructions on focused reading and planning flows.
- Relevant prior investigations: `__obsidian__/phases/006/artifacts/quartz-5-3-1-migration-inventory.md`, especially section 5, and `__obsidian__/phases/006/artifacts/custom-feature-architecture.md`, especially sections 1–4 and 6. These are investigations/proposed directions, not approved designs or runtime verification.
- Relevant old module READMEs: `C:/Users/Taras/Dev/typescript/taras-life-old/quartz/features/explorer/README.md` and `C:/Users/Taras/Dev/typescript/taras-life-old/quartz/features/sidebar/README.md`. Read relevant old loader/components/frame READMEs before associated source.
- Site-owned feature code is preferably under `custom-features/`; direct site-owned code is preferred to separate packages where it fits cleanly. A small justified core change is permissible in principle, but its actual extent must be explained and agreed; preserving upstream compatibility matters.
- Phase 006 step 01 already exists and was condensed by the user. Do not create or overwrite it. Do not invent approved phase steps or change planning records without agreement.
- No shell/terminal or web access is available to the assistant. Ask the user to run checks if needed. `npx quartz build` clears `public/`; warn before requesting a build and ask the user to save anything needed there. Do not assume earlier builds, CI, browser checks, or deployment succeeded.
- The current visual identity uses Quartz's standard **two-mode light/dark** theme; do not restore the old custom three-mode toggle. Preserve the existing agreed visual work and site metadata. The user did not ask to recheck identity assets or reopen the Cloudflare README issue.
- Existing 404 decision: `quartz.config.yaml` specifies `layout.byPageType."404"` with `template: default`, `positions: null`, and excludes article-title and content-meta. Preserve Quartz's English 404 wording and its single existing heading. A custom frame may require deliberately changing the selected frame while preserving that intent.
- Remark42, Artalk, folding, Search implementation/adoption, scroll-aware header, general URL/content parity, AVIF, deployment, and Cloudflare cutover are outside this work. Existing community Search and its interaction with the sidebar are in scope. Privacy audit remains separate.

## User's goals

1. **Discuss and implement the responsive sidebar first**, then work on the Explorer. This sequence was agreed, subject to revisiting the sidebar design.
2. Preserve the old responsive experience in principle: a desktop left sidebar; on mobile a stationary/sticky top region containing title, Search, and theme controls; a separate panel containing navigation and future widgets; a panel button and backdrop.
3. The user explicitly said they need **custom mobile-header styling and logic** and expect a **calendar and potentially other widgets** in the sidebar. Those requirements do not by themselves establish a need for multiple separately scrolling panel regions; exact header behavior and widget requirements remain to be discussed when relevant.
4. Restore the old site's **flat entry-page-based Explorer**, not automatically Quartz's community nested tree. Explorer implementation follows sidebar work.
5. The user needs a concrete, understandable recommendation with exact files, change boundaries, trade-offs, and maintenance implications—not a multitude of vaguely described choices.

## Old implementation: verified source-level observations

### Sidebar structure

Old `quartz/components/frames/DefaultFrame.tsx` partitions the existing left-slot components using `leftSidebarRegion` metadata:

- `"top"`: title, Search, and theme control region.
- No region label: panel content, including Explorer.
- `"panel-controls"`: mobile toggle and backdrop. Controls are rendered only when the panel has content.

The ordinary Quartz `header` slot remains separately rendered in the center/article area. The old `quartz/components/types.ts` extends `QuartzComponent` with `leftSidebarRegion?: "top" | "panel-controls"`.

The old `quartz/plugins/loader/config-loader.ts` labels YAML-configured components, constructs/injects site-owned Explorer, old custom theme toggle, and sidebar controls, and carries region metadata through toolbar grouping. It uses wrappers to preserve CSS and browser scripts without mutating the original component. It rejects a left-side group with members from different regions. Old loader, component types, default frame, schema/configuration-related integration, and styles were customized; do not assume the old changes can be transplanted directly into Quartz 5.3.1.

Old YAML config places Page Title and Search in the left top region. The old loader inserts its custom theme toggle in the same toolbar. Do **not** port that old theme toggle; the current site uses the standard Quartz two-mode toggle.

### Responsive behavior and limits

Old sidebar files: `quartz/features/sidebar/LeftSidebarControls.tsx`, `leftSidebar.ts`, `left-sidebar.inline.ts`, `left-sidebar.css`, and `leftSidebar.test.ts`. Old base layout also participates in the breakpoint.

- Mobile uses `max-width: 800px` and a sticky top bar, a fixed full-viewport scrollable panel, a floating toggle, and a visual backdrop. CSS, browser code, and base layout must agree on the breakpoint.
- Toggle changes panel state; Escape closes the panel unless Search is active; navigation (`prenav`), return to desktop width, and cleanup reset it. Browser setup occurs on `nav` and registers cleanup.
- Old code does **not** add a click handler to close by clicking the backdrop, does not trap focus, and does not move focus into the panel. The old button has an accessible label but the inspected code does not maintain `aria-expanded`. The old tests check Search/Escape sequencing, reset, cleanup, and missing elements, but do not prove actual browser focus behavior.
- The current project's `DEV_RULES.md` says not to add accessibility scaffolding on one's own initiative beyond what a feature needs to function, and not to remove pre-existing accessibility attributes. Apply that rule rather than assuming a focus-management design. Browser keyboard/focus behavior still needs verification.
- Old CSS includes a mobile Search-button scroll-margin adjustment to coordinate with page scroll padding.

### Flat Explorer reference (later scope)

Old files: `quartz/features/explorer/explorerNavigation.ts`, `Explorer.tsx`, `explorerIcons.tsx`, stylesheet and corresponding tests.

- Build-time flat list from root `index.md` and immediate-folder entry pages named `_<folder>.md`, with case-insensitive filename/folder matching; missing source path or published slug means no entry.
- Home label is `Home` and sorts last. Section title uses a distinct processed frontmatter title, otherwise falls back to the entry filename with its first underscore removed. Sections sort by displayed label with English collation and source path as a tie-break.
- Destinations use published slugs. Active section is determined from the source folder, case-insensitively; Home is active only for root `index.md`.
- Trusted icon keys: `stone`, `workflow`, `notebook`, `map`, `folder-closed`, `house`. Missing icon metadata gets `folder-closed`; a supplied invalid value yields no icon.
- 404 links use root/base-path-aware absolute paths because a 404 may be served at arbitrary depth. Ordinary pages use Quartz relative links.
- Old README documents stale Explorer markup on unchanged pages in watch mode when entry metadata/destinations change. Fresh builds are the documented workaround; check behavior before claiming a fix.

## Current Quartz 5.3.1: verified source-level observations

- `quartz.config.yaml` extends `quartz.config.default.yaml`; it currently enables `@quartz-community/explorer` with `folderClickBehavior: collapse`. That is not the old flat entry-page implementation.
- Default left layout includes page title, Search, a mobile-only spacer, the standard darkmode component, and Explorer. Search and darkmode are grouped in `toolbar`; reader mode is disabled by the site. Exact merged YAML and output should be checked as part of implementation.
- `quartz.ts` currently loads configuration with `loadQuartzConfig()`, registers existing site-owned metadata/font/Cloudflare integrations, and exports `await loadQuartzLayout()`. It does not currently create a custom frame or sidebar.
- `quartz/components/frames/DefaultFrame.tsx` renders all left-slot components directly inside an `<aside>`; it does not divide them into old top/panel/control regions.
- Quartz's layout loader (`quartz/plugins/loader/config-loader.ts`) constructs configured components, applies display and condition wrappers, and groups members using `Flex`. Grouping preserves child CSS/scripts, but the final component array does not retain stable per-entry source/group identity for a frame to use to separate arbitrary members. Avoid relying on array positions, guessed component names, or fragile rendered DOM selectors.
- The frame API receives existing slots such as `header`, `left`, and `right`. The frame registry (`quartz/components/frames/registry.ts`) can register a distinct frame name; register before config loading/validation if YAML references it. `default` is special-cased. Unknown frame names warn and fall back to the default, so a successful build does not prove the intended frame ran.
- `quartz/plugins/pageTypes/dispatcher.ts` selects frame using page-type override, then page type's frame, then `default`; shared `defaults.frame` alone is not used by that selection. Current config enables content-page and Bases-page and includes built-in 404; folder/tag/canvas plugins are disabled. Exact runtime layout keys/frames for content and Bases were not independently established from their plugin runtime instances in this discussion; verify before wiring. The site's explicit 404 template is `default`.
- TypeScript layout overrides replace slot arrays; composites must expose child CSS and scripts to Quartz resource collection. Main build and parsing workers can have separate module graphs. Check registration timing and resource inclusion in the actual build, rather than assuming them.
- Current `quartz/styles/variables.scss` uses mobile `max-width: 800px` and tablet `min-width: 800px`, so both media predicates include exactly 800px. The actual cascade and visual behavior at that boundary must be checked.
- Installed `@quartz-community/search` package was inspected at `node_modules/@quartz-community/search/` (version 1.1.5 in the inspected installation; project dependency range is `^1.1.5`). Its bundled implementation opens Search with `.search-container.active`, updates its own trigger's expanded state, focuses its input, and handles Escape/close and focus return. The old sidebar's selector therefore has a plausible current counterpart but depends on community implementation details and DOM ancestry; it is not a stable API guarantee. Verify actual event ordering and focus in a browser.

## Design approaches discussed — all open for re-evaluation

### A. Reuse existing Quartz layout slots

Place title, Search, and standard theme toggle in Quartz's `header` slot; leave Explorer and future sidebar widgets in `left`. A site-owned custom frame renders `header` as the top/mobile-header region and `left` as the panel.

- **Advantage:** likely avoids a new Quartz core region field; components remain constructed from their existing YAML configuration and groups carry resources.
- **Trade-off:** repurposes Quartz's ordinary `header` slot for site sidebar controls. A component intended for Quartz's usual article header would need a different convention. Other frames/page types may render or omit those slots differently. The `left` slot is one panel collection, although custom styling and future widgets remain possible.
- The user's desire for custom header styling/logic and a calendar does **not automatically rule this option out**: a custom frame and site code can provide those, and a calendar can be another panel component. Evaluate whether preserving an independent normal Quartz header and potential future region needs justify more complexity.

### B. Old-style explicit left-sidebar regions

Add a `leftSidebarRegion` field to configuration and carry it as component metadata through the Quartz loader. A site-owned frame renders the regions. Keep Quartz's normal header independent.

- **Advantage:** closest to the old concept; explicit top and panel boundaries; configured Search/title/theme can retain their YAML options; frame and mobile behavior can be site-owned.
- **Trade-off:** requires changes across multiple Quartz core/validation files, with upgrade and testing costs. Group wrapping, conditions, page-type overrides, component caching, and resource collection must be handled safely. This is not just changes to `quartz.ts` and site config.
- Old grouping rejected mixed regions. An alternative of separating groups by region was mentioned during investigation, but that would be a different behavior and was not agreed. Make the desired behavior explicit.

### C. Explicit composition in site-owned code

Create the sidebar structure and instantiate components directly using Quartz's documented component constructors/layout override mechanism.

- **Advantage:** clear site ownership and explicit structure; avoids a new core region feature if supported cleanly.
- **Trade-off:** Quartz's inspected API did not expose an obvious stable way to retrieve the already YAML-instantiated Search/theme components individually. Explicit construction could require moving/duplicating options from YAML, and a composite must propagate child CSS/scripts. Confirm constructor availability and options before recommending; do not claim this is solved.
- TypeScript overrides replace arrays rather than append to them; page-type overrides can take precedence. Avoid fragile position/name extraction.

### D. Rearrangement using CSS / DOM selectors

Trying to infer and move components by order or component markup would be fragile when component layout or package markup changes. The assistant recommended against making this the main architecture. Component attribution may offer a styling hook, but does not supply a stable frame-time configured-component identity.

## The exact proposed core edit batch — attempted, but denied

The assistant announced this first batch as region support, with no YAML/frame change yet. None of these calls was applied:

1. `quartz/components/types.ts`: add `leftSidebarRegion?: "top" | "panel-controls"` to `QuartzComponent`.
2. `quartz/plugins/loader/types.ts`: add the same optional field to the YAML plugin layout declaration.
3. `quartz/plugins/loader/config-loader.ts`: after display/condition wrappers, validate and annotate configured left-slot components using a fresh wrapper that forwards resources; propagate a shared label to `Flex` groups; reject invalid values, regions on non-left slots, and left groups mixing regions.
4. `quartz/plugins/quartz-plugins.schema.json`: allow the field with the two enum values.
5. `quartz/cli/plugin-validation.js`: accept and validate the new layout key and warn for a non-left position.
6. `quartz/plugins/loader/config-loader.test.ts`: proposed focused tests for grouped-region/resource preservation, no cached component mutation, invalid settings, and mixed-region rejection.
7. `quartz/cli/plugin-validation.test.js`: proposed validation tests.

The assistant's broader plan also included **future** new `custom-features/sidebar/` frame, controls, CSS, browser code, README, tests, and changes to `quartz.ts` and `quartz.config.yaml` for registration, regions, controls/resource wiring, and page-type selection. Those were not yet fully designed or edited. In particular, how a site-owned controls component would enter all applicable page-type layouts/resources had not been demonstrated end to end.

**Do not treat the denied batch as reviewed or correct.** For example, runtime validation policy, metadata wrappers' Preact rendering semantics, grouped resources, actual page-type frame selection, worker graph behavior, and interaction with enabled spacer still deserve direct scrutiny if this direction is reconsidered. An independent exploration also proposed region-specific wrapper components instead of metadata; it is a different design with ordering/markup/resource trade-offs, not an established improvement.

## What remains unresolved

- Which design gives the best balance between site ownership, an independent normal article header, preserving community component options/resources, future mobile-header needs, and upgrade cost? Reassess with the user; quantify actual core changes and whether a materially smaller solution exists. Do not label an approach “small” without listing concrete files and reasons.
- How should the top region and panel be assembled in actual current layouts, including the existing mobile-only spacer and any grouping? How will site-owned controls be injected and their resources collected without replacing the loader or using brittle extraction?
- Which actual layout keys and page types should select the custom frame (content, Bases, 404, others if applicable), and how is registration guaranteed before config validation and rendering in relevant build/worker contexts?
- What exact mobile header appearance/logic does the user want? Avoid designing hypothetical features such as a scroll-aware header (explicitly out of scope) or locking in speculative widget structures.
- Which mobile interactions should match the old site exactly, and which should intentionally change? Backdrop click, focus behavior, panel state, Search/Escape ordering, keyboard access, resize/reset, and no-JavaScript behavior require explicit reasoning and/or verification. Respect the project accessibility rules.
- How to verify community Search's current active-state behavior without making an unacknowledged brittle dependency; check installed implementation and actual browser behavior.
- When replacing Explorer, discuss preserving/changing old discovery, icon, 404/base-path, watch-mode, and rendering semantics; do not assume inventory proposals are approved designs.

## Suggested next-conversation approach

1. Read the required instructions, relevant READMEs, and current source before proposing edits. Acknowledge the user's concern and explicitly distinguish **site-owned files**, **site config**, and **Quartz core modifications**.
2. Re-evaluate whether any solution avoids or substantially reduces core changes while meeting the actual requirements. Prefer a reasoned recommendation with one main path and a concise comparison, not another long menu. If uncertainty prevents a responsible decision, state exactly what needs inspection.
3. Agree on the architecture before implementing. Show exact affected file paths and what each change does. Preserve existing user edits.
4. Implement sidebar in coherent, reviewable blocks, then Explorer. Document a new site-owned module with a concise README; do not add upstream README files indiscriminately. `quartz/components/README.md`, `quartz/components/frames/README.md`, `quartz/plugins/loader/README.md`, and `custom-features/README.md` were not found during this discussion; the relevant existing site-owned modules have their own READMEs. No README was found in this artifact directory.
5. Add focused tests for real invariants, then request user-run verification. Check built HTML and emitted CSS/JS, actual frame selection on content/Bases/404, navigation, Search, theme, responsive breakpoint, and watch mode. Ask for desktop/mobile browser checks. Do not call an unrun test successful or equate a successful build with correct feature loading.

## Evidence and verification boundaries

Findings here come from reading project files and focused source exploration, including direct reading of old sidebar and Explorer sources/tests and current loader/frame/config source. No test/build/browser/deployment results were generated. One delegated search failed to locate old files because it searched the current checkout rather than the supplied absolute old path; later direct reads and an old-path-specific exploration did access those files. Another delegated search terminated with a provider error; later narrow exploration produced partial page-type findings with runtime layout keys explicitly unverified.

The user's existing top-level setup and prior decisions from the originating task remain in force; consult the migration inventory and project instructions for relevant details, without reopening unrelated settled work.
