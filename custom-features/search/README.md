# custom-features/search

## Why it exists?
- Provides a site-owned Search window and separate page and content discovery.

## Module map
- `siteSearchIndex.ts` — Quartz emitter for Pagefind content data and separate page metadata.
- `searchSitePages.ts` — fuzzy title and source-path matching over page metadata.
- `SiteSearchButton.tsx`, `SiteSearchWindow.tsx`, `siteSearch.scss` — header trigger, overlay markup, and responsive styles.
- `SiteSearchController.ts`, `siteSearch.inline.ts` — lazy data loading, result navigation, and Quartz SPA lifecycle.

## Entry point
- `quartz.ts` registers the emitter and header trigger; the site sidebar frame renders the overlay outside the moving header. `npx quartz build` and content watch rebuilds generate `static/pagefind/` under the selected output directory.

## Decisions and nuances
- Pagefind receives rendered `ContentPage` article HTML, marked in memory without changing emitted pages. The full document is supplied so Pagefind can read document metadata; other page types are not guaranteed content-search coverage.
- `static/pagefind/search-pages.json` contains Quartz's slug, source path, and title records for separate page discovery, without page contents. Both outputs use Quartz's in-memory content index, which excludes unlisted entries.
- Pages use Fuzzysort over title and source path, with the `.md` suffix omitted; explicitly typed `@` and `_` remain meaningful. The matcher accepts all fuzzy scores and does not limit result count; a caller may choose how many to display.
- Pagefind Content search preserves `<>%$#@&()[]+` as searchable characters, in addition to its defaults; this is separate from Pages matching.
- Pagefind groups content fragments into at most 100 files per language; other index files are not covered by that limit.
- A fresh bundle is staged and then replaces the previous generated directory. Missing rendered pages are skipped with a warning; other indexing failures are reported through Quartz.
- Watch rebuilds regenerate the search data, but Quartz may not re-render an unchanged page when its transcluded source changes. A fresh full build refreshes that rendered content.
- The browser client must set Pagefind's `baseUrl` to the site's actual base path before searching: the bundle lives under `static/pagefind/`, so Pagefind's automatic default incorrectly prefixes result URLs with `/static/` at the site root. Use `/` for a root deployment; account for Quartz's base path when hosted under a prefix.
- Search loads the page list and Pagefind on demand when the trimmed query contains at least three characters. Each group shows its total and displays results in batches of 30; Pagefind result details load only when their batch is needed. The query persists in memory across Quartz navigation; content results show plain-text excerpts and open pages without seeking to a passage.
- Search locks document scrolling while open and releases the lock on close or navigation cleanup; the result lists remain independently scrollable.
- Pagefind result titles and URLs, custom output paths, and watch updates need browser/build verification.
