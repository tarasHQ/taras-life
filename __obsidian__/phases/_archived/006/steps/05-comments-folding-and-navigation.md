---
status: implemented
state: condensed
---

[← PLAN](../_plan_006.md)

## Description

Restore visible Obsidian comments and site-owned heading/list folding, including fragment navigation integration, while retaining Quartz's transclusion and scroll-restoration behavior.

## Implementation Summary

- **Comments and markers** — `custom-features/obsidian-comments/` exposes the installed Obsidian parser's recognized comment children without `%%` delimiters, using subdued styling. It preserves the parser's interpretation rather than reparsing comment bodies. A fully closed, exact authored `%% fold %%` becomes a text-free `data-fold-marker` element; near-matches and code are not treated as markers. `quartz.ts` inserts the transformer immediately after the Obsidian plugin using origin metadata and fails clearly if that plugin is absent. Missing parsed comment children also fail clearly instead of silently losing content.
- **Fold structure** — `custom-features/folding/siteFolding.ts` supplies the tree transform through `renderTransforms.after`, after transclusions. Headings and eligible list items fold independently; a heading used as a list label gets the list control only. Obsidian heading wrappers are retained. Folds start open unless an eligible label ends with the exact marker; the transform consumes markers, including ineligible ones. Quartz's community heading/list folding options are disabled, and step 04 records the separate patch suppressing their indicator markup.
- **Controls and resources** — Real buttons expose expanded state and labels and reference the shared `site-icon-fold-chevron` sprite rather than repeating SVG shapes. The site-sidebar frame supplies the sprite; another frame rendering folds must also provide it. A resource-only component registers browser behavior through `quartz.ts`, and `quartz/styles/custom.scss` imports feature styles. Nested folds retain their state; list guides close their associated content while the button can reopen it. Manual toggles animate unless reduced motion is requested; navigation reveals are immediate. Custom list bullets align with guides across zoom levels.
- **Find and print** — Closed content uses `hidden="until-found"`; `beforematch` synchronizes controls when a supporting browser reveals content. Print styles expose folded content and hide controls and guides.
- **Fragment navigation** — A small, `CUSTOM CHANGE`-marked addition in `quartz/components/scripts/spa.inline.ts` and `index.d.ts` dispatches `beforefragmentscroll` with the target before Quartz scrolls. Site-owned code opens only closed ancestors; Quartz still owns scrolling, redirects, history and saved positions, which take priority over fragment scrolling. Direct loads are handled separately and correct the fragment scroll only when remaining ancestors must be opened and no numeric saved position takes priority. Preserve the core-change markers when upgrading.
- **Full-load scroll flash** — `custom-features/fix-scroll-restoration/` is a separate early resource that hides the page only for a positive saved `history.state.scrollY`, then restores its previous opacity on initial `nav` or after a 1.5-second safety timeout. It does not restore the position itself; Quartz does. It depends on Quartz's history/event contract, and late-loading content can still shift the position.
- **Boundary** — Search adoption and folding inside Search previews or copied popovers were not part of this port. Visible Obsidian comments are Markdown content, not the discarded Remark42 reader-comment service.

See the READMEs in `custom-features/obsidian-comments/`, `custom-features/folding/` and `custom-features/fix-scroll-restoration/` for current details.
