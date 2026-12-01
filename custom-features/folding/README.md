# custom-features/folding

## Why it exists?
- Keeps the site's heading and list folding separate from Quartz and its Obsidian plugin.

## Module Map
- `siteFoldingTree.ts` — adds fold controls and content regions to a rendered content tree.
- `siteFolding.ts` — exposes the tree transform through Quartz's post-transclusion hook.
- `siteFoldingBrowser.ts` and `siteFolding.inline.ts` — handle fold interaction and browser-triggered reveals.
- `siteFoldingResources.ts` — exposes the browser script to Quartz's resource collector.
- `siteFolding.scss` — styles controls, list guides, and printing.
- `siteFoldingTree.test.mjs`, `siteFoldingBrowser.test.mjs` — check fold structure, processing, and interaction logic.

## Decisions and nuances
- Heading sections and list items fold independently; a heading used as a list label receives the list control only.
- The transform recognizes Obsidian's per-block wrappers without removing them. It runs after transclusion so embedded content receives its own folds.
- Exact fold markers are supplied by `custom-features/obsidian-comments/`; the tree transform uses eligible trailing markers for initial state and removes all marker elements.
- Controls reference the shared icon sprite. Frames rendering folded content must provide it.
- List guides close their associated fold; the button remains available to reopen it. Manual toggles animate unless reduced motion is requested; navigation reveals are immediate. During animation, vertical overflow is clipped so shrinking folds do not leave their contents extending the scrollable page, while horizontal protrusions remain visible. Closed regions use `hidden="until-found"`, and browser `beforematch` events synchronize their controls.
- `quartz.ts` registers the transform and browser resource; `quartz/styles/custom.scss` imports the styles. Quartz's SPA router dispatches `beforefragmentscroll` with the destination immediately before scrolling to a fragment. Folding opens only its closed ancestors; saved scroll positions retain priority. Direct loads are reconciled separately.
- Default bullet points are hidden and custom ones are rendered to the same reference point indentation lines are, because otherwise on different zoom levels those were drifting apart.