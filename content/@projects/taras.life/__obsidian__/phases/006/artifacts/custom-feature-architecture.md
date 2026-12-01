---
publish: true
created: 2026-11-29T22:40:13.701Z
modified: 2026-11-30T16:13:41.257Z
published: 2026-11-30T16:13:41.257Z
---
# Phase 006 — Custom Feature Architecture Investigation

## Purpose and status

This note records the architecture discussion and targeted source investigation for migrating the site's custom features from `C:/Users/Taras/Dev/typescript/taras-life-old` to the new Quartz 5.3.1 checkout. Its focus is how to keep the site understandable and future upstream merges manageable without making every local feature a separately packaged Quartz plugin.

This is a **discussion and investigation artifact**, not an implemented design or a completed phase plan. Proposed wiring and example directories below still need implementation-level design and verification. Refer to `quartz-5-3-1-migration-inventory.md` and `top-level-migration-inventory.md` in this folder for the broader migration and repository-workflow inventories. Some older references point to the earlier location `__obsidian__/artifacts/quartz-5-3-1-migration-inventory.md`; this phase's attached copy is in `__obsidian__/phases/006/artifacts/`.

### Evidence and limits

- Findings are based on targeted inspection of the old site's source, the new checkout's source, and focused exploration of its local Quartz documentation. They are not a complete diff or exhaustive audit.
- **No shell commands, installations, tests, builds, browser checks, or deployment checks were run for this investigation.** Source-level traces below are not claims of runtime verification.
- The new checkout's lockfile resolves `@quartz-community/obsidian-flavored-markdown` to **2.5.4**. Its installed source was not found in the new checkout or the checked comparison-checkout path during investigation. The old site's installed copy was **2.3.1**; its implementation must not be assumed identical to 2.5.4.
- The moved `__obsidian__/docs/AGENTS.md` describes the old fork in several places. It is historical context, not reliable proof of the new checkout's current architecture.
- The owner states Git is set up, working, and connected to upstream; Git history and setup are not a subject for this architecture discussion. Earlier inventories may still contain proposed Git investigations that the owner has since set aside.

## 1. Direction and boundaries

### Owner preference and working direction

- Maintain an upgradeable Quartz baseline while keeping site-specific behavior easy to locate and understand.
- Prefer a top-level **`custom-features/`** directory as the single, obvious home for approximately 99% of custom feature code, rather than scattering it through Quartz core. Exact layout and exceptions remain to be designed.
- Prefer ordinary local TypeScript/TSX and styles, built as part of the site, over a separate local plugin package for each feature when that can be done cleanly and reliably.
- Use Quartz extension points where they fit; accept a small, explicit and documented Quartz change when the alternative is fragile or an extension point is insufficient.
- Keep upstream functionality and improvements; do not copy the old loader, renderer, frame system, or router wholesale to port site behavior.
- These preferences are a working architectural direction, not a claim that every feature can be implemented without a Quartz change or a package.

A possible organization, **illustrative only**, is:

```text
custom-features/
  explorer/       # navigation component and its implementation
  sidebar/        # frame/composition, controls and browser behavior
  folding/        # marker/comment handling, transforms and browser behavior
  ...             # other site-owned features and possibly presentation code

quartz.ts         # existing site entry; proposed thin connection to site code
quartz/           # Quartz engine; targeted changes only when justified
```

The location of global site styles, fonts, assembly helpers, and tests is not yet decided. `custom-features/` is a preference for site ownership, not proof Quartz loads files from that folder automatically. Actual imports, type checking, format rules, watch behavior, and build loaders must be checked.

### What “without a plugin package” means

Quartz has plugin interfaces for components, transformers, frames, and resources. Site-owned code can use some of those interfaces directly without having a separate package manifest, local plugin install/link, or committed plugin `dist/` for each feature. This does **not** mean removing Quartz's community plugins: the site can continue to use them for Search and other capabilities.

A package remains a valid fallback when it solves a concrete integration problem better than direct site code. Equally, direct imports of Quartz types and internals are a deliberate trade-off: simpler local development, but site code may need adjustment when upstream interfaces change.

For any unavoidable core change, record its purpose, why existing extension points were insufficient, the expected behavior, and how to verify it after an upgrade. A conflict-free merge alone does not prove behavior is unchanged.

## 2. Site configuration, layout, and resource collection

### Existing Quartz behavior

- `quartz.ts` currently calls `loadQuartzConfig()` and `loadQuartzLayout()` from `quartz/plugins/loader/config-loader.ts`; it does not yet assemble these local features.
- Quartz supports TypeScript layout overrides using `loadQuartzLayout({ defaults, byPageType })`. A slot override **replaces** that slot's array; it does not append. For a given slot, a TypeScript `byPageType` override can replace a YAML page-type value; YAML page-type exclusions/cleared slots can in turn take precedence over a TypeScript `defaults` override.
- During `loadQuartzConfig()`, Quartz creates a page dispatcher holding the layout's default and page-type objects. A later `loadQuartzLayout(overrides)` updates the active objects in place so the dispatcher can observe the overrides. This mechanism was traced in `quartz/plugins/loader/config-loader.ts` and `quartz/plugins/pageTypes/dispatcher.ts`.
- `PageTypeDispatcher.getQuartzComponents()` collects components in resolved page layout slots. `quartz/plugins/emitters/componentResources.ts` collects the returned components and registered components, then reads component CSS and `beforeDOMLoaded` / `afterDOMLoaded` scripts. Therefore a directly placed component can have its resources collected without a separate plugin registration.
- The dispatcher collects the components present in slots; it does **not** recursively inspect the children a custom component renders. A composite must expose its children's necessary resources itself, or ensure they are otherwise collected. Quartz's `quartz/components/Flex.tsx` shows how to aggregate child CSS and both script categories.

### Avoid fragile layout reconstruction

YAML config chooses and places plugin components; the resolved layout contains component functions, potentially wrapped or grouped. The registry can find registered constructors, but it is not a documented name-to-exact-YAML-placed-instance lookup with the final merged options. Finding a desired component by array position or guessed function name is brittle.

For the custom sidebar, favor **explicit site-owned composition** using known component references and deliberately selected options. Determine how YAML-selected community components and their options are passed into that assembly without duplicating or silently losing configuration. This exact handoff is unresolved. Replacing the `left` slot requires including every component the site intends to keep.

## 3. Explorer

### Old behavior and implementation

The old `quartz/features/explorer/README.md` and implementation describe a flat, build-time navigation list, not the stock nested folder explorer:

- `Explorer.tsx` receives processed page data, including `allFiles` and the current page, and renders links and icons.
- `explorerNavigation.ts` identifies root `index.md` and immediate-folder `_<folder>.md` entry pages, derives labels, sorts section entries with Home last, and uses published slugs.
- `explorerIcons.tsx` provides trusted SVG icons and fallbacks; `explorer.css` provides presentation.
- The old loader constructs and places the component; the old frame puts it in the sidebar panel.
- Existing tests cover navigation, icons, and rendered output. The old README documents a watch-mode limitation in which metadata changes may leave baked navigation stale on unchanged pages.

The old Explorer also has special link handling for 404 and site base paths. Preserve the behavior, not necessarily every old internal API.

### Proposed 5.3.1 integration

Implement Explorer as a site-owned component under `custom-features/`, import it through site assembly, and place it directly in the appropriate Quartz layout slot. The layout-aware component resource collection described above provides a source-supported way to include its styles and scripts without a separate local package or a loader modification.

This is the clearest package-free route of the three features. It remains subject to an actual clean build, type/API compatibility, and browser checks. Verify home and section discovery, ordering, labels, icons, active state, processed slugs, nested links, 404/base-path handling, watch mode, and all intended page types.

## 4. Mobile sidebar and site frame

### Old behavior

The old `quartz/features/sidebar/README.md`, `LeftSidebarControls.tsx`, `leftSidebar.ts`, and `quartz/components/frames/DefaultFrame.tsx` divide the left sidebar into a stationary top region, panel content, and panel controls. At the old site's `800px` breakpoint, a toggle opens the mobile panel; Escape closes it except while Search is active; navigation and returning to desktop reset it. A backdrop, accessibility attributes, cleanup, and consistent CSS/JavaScript/frame contracts matter.

The old frame assigns components to regions using `leftSidebarRegion`. Preserving that particular metadata convention is not required if a clearer explicit composition reproduces the behavior. Existing tests include `leftSidebar.test.ts` and `DefaultFrame.test.tsx`.

### Frame registry and selection in 5.3.1

- Quartz exposes `frameRegistry` from `quartz/components/frames/registry.ts` and `quartz/components/frames/index.ts`. The registry's `register(name, frame, source)` stores a named frame; it is not restricted to manifest-loaded frames.
- The normal CLI build bundles local Quartz modules and the site's `quartz.ts` into its build graph. Source tracing indicates direct registration in that graph and the renderer's `resolveFrame` use the same registry instance. Parsing workers have separate module graphs and import site configuration independently; they are not shown rendering pages. Verify actual build and development behavior.
- Register a site frame before configuration loading if configuration refers to it: layout loading checks known frame names. This direct use of the registry is supported by the code, but is not documented as a dedicated site-level workflow; regard it as an integration seam to revisit on upgrades.
- Use a distinct frame name. `resolveFrame` special-cases missing or `default` names and returns Quartz's `DefaultFrame` directly; registering another `default` does not replace it. An unknown frame falls back to `DefaultFrame` with a warning, so a successful build is not proof that the intended frame loaded.
- `quartz/plugins/pageTypes/dispatcher.ts` chooses a page-type layout override's frame, then the page type's own frame, then `default`. The built-in 404 page uses the `minimal` frame unless overridden. Decide frame selection per relevant page type.

### Proposed integration

Keep the site frame, controls, scripts, styles, and sidebar composition in site-owned code. Assemble the top, panel, and controls explicitly using Quartz's existing slots instead of adding new slots to core types. A custom composite must forward child resources as described in section 2.

No core edit or separate package is currently shown to be necessary. Verify frame identity and selection rather than relying on fallback, YAML/community-component options, all relevant page types, 404, resource output, desktop and mobile layout, the shared breakpoint, Escape/Search interaction, navigation reset, and cleanup.

## 5. Folding and visible Obsidian comments

### Old behavior to preserve

The old `quartz/features/folding/README.md` and the broader migration inventory describe:

- Independent heading-section and eligible list-item folds, including nested folds and list guides. Folds start open unless an eligible label ends with the exact authored `%% fold %%` marker.
- Exact marker handling, including suitable inline formatting; marker removal from output; near-matches and marker-like code must not become markers.
- Fold controls with synchronized accessibility state, `hidden="until-found"` where supported, and `beforematch` synchronization for browser-triggered reveal.
- Reveal of only the closed ancestors of a fragment destination; direct load and SPA navigation need correct timing. History traversal should not cause an extra forced scroll.
- Printing folded contents and applying the content-tree transform after transclusion expansion.
- Ordinary Obsidian comments displayed as styled content without delimiters. This is separate from the special fold marker.

Local Search adoption, folding in Search previews, and copied-content/popover-specific folding integration were future work, not established old parity. Quartz community Search itself already exists; do not confuse it with the planned local Search work.

### 5.1 Local transformer and ordering

A site-owned transformer instance can be inserted into `config.plugins.transformers` in site assembly after `loadQuartzConfig()` returns. Parsing, render-transform collection, and plugin resource collection read the configured transformer list. `quartz/worker.ts` imports the site configuration independently, so top-level configuration and layout initialization run in each worker's separate module graph as well as the main build; the transformer arrays are not shared. Setup must be deterministic and worker-safe.

**Ordering is load-bearing:** the loader has already sorted its list before a post-load insertion. Inserting at the end does not recreate a YAML `order` or `before` constraint. If the comment handler must precede the Obsidian Markdown transform, place it deliberately and check that the required transformer is present; decide an explicit failure or fallback rather than silently inserting at the wrong position. Inspect actual instances and parser behavior during implementation.

This uses Quartz's transformer interface without requiring a separate local plugin package. It is not yet an executed implementation.

### 5.2 Comment and marker parser compatibility — unresolved

In the old `quartz/processors/parse.ts`, a local `obsidianComments` transform is installed after `remarkParse` and before the configured Markdown transforms. This is a Markdown-tree stage; an HTML-stage transform would not automatically be equivalent. The old `quartz/processors/obsidianComments.ts` consumes `comment` nodes, their value, inline children, and source offsets. It converts ordinary comments into visible styled nodes; the folding handler in `quartz/features/folding/obsidianComments.ts` replaces only the exact value `" fold "` with a text-free marker. The folding tree later consumes the resulting marker in the rendered tree.

The new Quartz docs describe Obsidian Markdown `legacy` and `strict` parser presets and document comments as stripped in normal output. The default documented legacy parser replaces Quartz's Markdown parser; strict has different extension behavior. These descriptions do **not** establish that version 2.5.4 yields the same nodes or that an earlier local transformer can preserve the old semantics. Nor is `comments: false`, a preset change, a dependency patch, or a core parser change proven to be the right answer.

When dependencies are available, inspect and exercise the actual locked 2.5.4 package with the old tests and real pipeline. Include ordinary inline and multiline comments, inline formatting and links, block-looking text, exact and near-match markers, headings and list labels, inline/fenced code, delimiter and unclosed-comment cases, and downstream transforms. Verify other Obsidian syntax if changing parser preset. Avoid unsafe raw text replacement that could change code or other syntax.

**Status:** the package-free transformer hook exists; exact parser/comment behavior remains unproven. A parser seam or dependency change is a possible outcome, not an established requirement.

### 5.3 Folding after transclusion — supported hook

`quartz/components/renderPage.tsx` clones the tree, applies transformer `before` transforms, expands transclusions, applies page-type tree transforms, then applies transformer `after` transforms. A local transformer can provide folding through `renderTransforms.after` without replacing the renderer.

The dispatcher applies this when it emits regular pages and generated virtual pages, including on relevant partial emissions. Virtual-page body HTML preparation is a separate preliminary path and does not itself run this after-transform; the containing emitted page's final tree can subsequently receive it. Browser-constructed popovers do not get an additional render-transform pass. Component-rendered 404 content should not automatically be assumed part of the transformed content tree.

Verify the old folding tests plus actual page/section/block, repeated and circular transclusions, marker handling, duplicate IDs, relevant page types, and emitted output.

### 5.4 Browser behavior and resources

A transformer can supply `externalResources`, including CSS and JavaScript. However, plugin-provided scripts are emitted separately from component scripts. The component-resource emitter's production orchestration waits for component after-DOM scripts before importing the SPA router; serve mode combines them in order. This explicit router-last guarantee does not automatically cover separately loaded transformer scripts, especially mixed classic/module resources.

For behavior that must register before router initialization, consider attaching the folding browser script through a suitable component resource collected on all relevant page types, or otherwise prove the required script order. This is a proposed integration, not yet a tested component. Preserve delegated controls, `beforematch`, direct-load reconciliation, and cleanup as appropriate. Verify the rendered HTML and browser behavior.

### 5.5 Fragment navigation — likely small core seam

The old `folding.ts` helper reveals closed fold ancestors and synchronizes controls without scrolling. Its direct-load script reconciles control state and scrolls to the fragment only if it had to open remaining ancestors.

The new `quartz/components/scripts/spa.inline.ts` has distinct routes:

- Same-page fragment click: resolves and scrolls to the target without `prenav` or `nav`.
- Cross-page navigation: dispatches `prenav`, patches the body, scrolls, then dispatches `nav`.
- Same-page and cross-page Back/Forward: restore a stored position or fall back to a fragment; page patching occurs for the cross-page case.
- Direct load and programmatic navigation have their own entry paths.

`prenav` is before the destination DOM exists for a page swap; `nav` is after the router scrolls. Existing events therefore do not provide one suitable pre-scroll integration point for all paths. The likely maintainable solution is a **small general-purpose router hook/event** at the appropriate target/reveal-before-scroll points, with site-owned folding listening to it. Design its payload and timing against redirects, same-page links, cross-page links, Back/Forward, saved positions, direct loads, and unrelated folds. A URL hash alone does not imply Quartz will scroll to that fragment: a saved position takes priority during restoration. Do not force a new fragment scroll, replace Quartz's newer scroll restoration, or blindly copy the old router. Browser behavior must be tested before concluding the seam is sufficient or strictly necessary.

## 6. Build conventions and worker considerations

- In the inspected `quartz/cli/handlers.js`, build loaders handle `.scss` and `.inline.ts` / `.inline.js` imports by extension, not by requiring files to live under `quartz/`. The old feature `.css` imports should not be assumed to have equivalent handling in the new setup. Site feature styles can use `.scss` with ordinary CSS syntax where appropriate.
- `quartz/processors/parse.ts` separately bundles the parsing worker. Its worker build stubs `.scss` and `.inline.ts` / `.inline.js` imports as empty text. Site code loaded by workers must not depend on those resource strings' contents during parsing. The main build must emit the actual resources.
- Local modules are bundled into the relevant graphs; package dependencies are marked external by the inspected esbuild configurations. Worker and main-thread module state are separate.
- Prove clean build, development rebuild/watch behavior, single-thread and worker parsing where applicable, actual generated CSS/JS/HTML, and Windows behavior. A successful process exit alone does not demonstrate every custom component or resource loaded.

## 7. Styling, fonts, and theme — high-level direction

These topics were discussed at a high level and have not received the same feature-by-feature investigation as Explorer, sidebar, and folding.

### Styling ownership

Keep Quartz 5.3.1's SCSS toolchain; do not recreate the old fork's plain-CSS conversion. Distinguish:

- **Global site identity:** background, typography, article measure, headings, prose links, general code/table styles, and broad responsive adjustments.
- **Feature-owned styling:** styles needed specifically for Explorer, folding, sidebar controls, theme controls, and similar features; keep these near their behavior where practical.

Quartz's `quartz/styles/custom.scss` is an intended customization surface. The inspected emitter appends it outside the `quartz-base` layer; component styles are collected separately in that layer. CSS cascade, selector specificity, and resource ordering still need actual verification. A small upstream-facing entry that imports site-owned styles may be worth investigating, but its build/import behavior and exact location have not been decided. Do not assume the old CSS cascade or markup is identical to 5.3.1; preserve intentional appearance and upstream fixes, then compare visual test pages and real content.

### Fonts

The old site uses self-hosted Atkinson Hyperlegible Next with Source Sans Pro Cyrillic faces, JetBrains Mono, specific fallback/weight choices, and selected preloads. Preserve the intended licenses, files, Unicode coverage, fallback behavior, and no-unexpected-font-CDN requirement.

Quartz's built-in Fonts emitter supports `googleFonts`, `selfHosted`, and `local` origins. Its `selfHosted` mode downloads Google Fonts during the build; it is not simply a way to load the site's existing checked-in font files. Its `local` mode does not itself load files, so font faces and asset paths still need an explicit solution. Choose one clear authority for font-family names and loading, then verify root and nested URLs, actual font requests, Latin/Cyrillic, weights, italics, code, and preloads. Whether Quartz configuration or custom declarations provide the best combination remains open.

### Three-mode theme

The old site's `light`, `dark`, and `dark-low` modes include saved-choice precedence, OS preference as an initial seed, early initialization, theme toggle and event, browser theme color, SPA compatibility, and build-time palette consumers. Quartz's built-in theme model primarily supplies light/dark values; its stock syntax stylesheet also targets the `dark` saved-theme selector, so `dark-low` syntax highlighting needs deliberate handling.

Prefer one clear palette authority or a reliable derivation between representations; avoid silently maintaining competing values in YAML, styles, and TypeScript. Prototype early initialization and build-time color access before choosing the final format. The supported `additionalHead` placement has not been proven to meet the old strict no-wrong-theme-flash requirement; a small Head seam may be needed, but that is not yet established.

## 8. Verification and follow-up priorities

1. **Install/inspect the actual locked Obsidian package when appropriate.** The new checkout lacked accessible installed 2.5.4 source during this investigation. Use the project's chosen clean-install workflow; no install was run here.
2. **Test parser compatibility early.** Port focused old comment and marker fixtures against the actual parser and selected preset/order before committing to a parser integration.
3. **Prove direct assembly with a small component and frame.** Verify emitted HTML, CSS, browser script, registry identity, frame selection/fallback, page types, development rebuild, and worker compatibility.
4. **Design the sidebar composition and configuration handoff.** Avoid component-array indices and unintended duplication/loss of Search/title options; ensure child resources propagate.
5. **Design folding navigation against the current router.** Cover every relevant scroll/restoration branch and test in real browsers, including native Find and print.
6. **Port feature tests and compare old/new behavior.** In particular, retain Explorer, sidebar, folding tree/comment, transclusion, and navigation coverage; validate generated output rather than relying solely on build exit status.
7. **Reconcile durable documentation after decisions and implementation.** Update `__obsidian__/docs/AGENTS.md` and create concise READMEs for site-owned logical modules as appropriate. The upstream `quartz/` tree inspected does not follow the old module-README convention; do not mistake missing upstream module READMEs for proof that feature code is undocumented. Decide documentation boundaries without indiscriminately modifying upstream directories.

## 9. Source map

**Old site:** `C:/Users/Taras/Dev/typescript/taras-life-old/` — particularly `quartz/features/{explorer,sidebar,folding}/README.md`, the feature source/tests, `quartz/components/frames/DefaultFrame.tsx`, `quartz/processors/{README.md,parse.ts,obsidianComments.ts,obsidianComments.test.ts}`, and the old site configuration/styles.

**New checkout:** `quartz.ts`; `quartz/plugins/loader/config-loader.ts`; `quartz/plugins/pageTypes/dispatcher.ts`; `quartz/plugins/emitters/componentResources.ts`; `quartz/plugins/types.ts`; `quartz/components/{Flex.tsx,renderPage.tsx}`; `quartz/components/frames/{index.ts,registry.ts,DefaultFrame.tsx}`; `quartz/components/scripts/spa.inline.ts`; `quartz/processors/parse.ts`; `quartz/worker.ts`; `quartz/cli/handlers.js`; `quartz/styles/custom.scss`; `quartz/util/theme.ts`; `quartz/plugins/builtins/fonts.ts`; `quartz.config.default.yaml`; `package-lock.json`.

**Planning context:** `__obsidian__/phases/006/artifacts/quartz-5-3-1-migration-inventory.md`, `__obsidian__/phases/006/artifacts/top-level-migration-inventory.md`, and `__obsidian__/phases/006/_plan_006.md`.
