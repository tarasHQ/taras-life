# custom-features/explorer/

## Why it exists?
- Builds the site's flat navigation from selected processed pages rather than a nested folder tree.

## Module map
- `explorerNavigation.ts` — discovers entries, labels, published destinations, and icon metadata; orders sections with Home last.
- `SiteExplorer.tsx` — renders links, current-section highlighting, and shared icon references.
- `explorer.scss` — list presentation.
- `explorerNavigation.test.ts`, `SiteExplorer.test.tsx` — check discovery and rendering behavior.

## Entry points
- `quartz.ts` appends the Explorer to the configured shared left slot. Page types with an explicit left-slot override need their own placement.
- `quartz/styles/custom.scss` imports the Explorer stylesheet.

## Decisions and nuances
- Entries are root `index.md` and immediate-folder pages named `_<folder>.md`, matched case-insensitively. The published slug is kept separately from the source path.
- Home is labeled `Home`. A section uses its processed title unless it is empty or identical to the filename stem; otherwise the label is the stem without its leading underscore.
- Missing icon metadata defaults to `folder-closed`; supplied values must name a registered site icon or no icon is shown. Icon shapes come from `custom-features/icons/`.
- Current-section highlighting uses the source folder. Published slugs supply destinations; 404 links use the serve root or configured base path because the missing URL can be arbitrarily deep.
- Watch mode can leave unchanged pages with stale navigation after entry metadata or destinations change; use a fresh build and reload.
