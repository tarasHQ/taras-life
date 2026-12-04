---
status: implemented
state: condensed
---

[← PLAN](../_plan_007.md)

# 01 — Search Indexing

## Outcome and design

- `quartz.ts` registers the site-owned `siteSearchIndex()` emitter. A normal Quartz build creates search data after rendered pages and the in-memory content index are prepared; Quartz core and the parallel `static/contentIndex.json` emitter are not modified or relied on for emission. Pagefind `1.6.0` is pinned as a development dependency.
- For each available rendered page in `ctx.contentIndex`, the emitter parses the full HTML and marks its `ContentPage` article with `data-pagefind-body` **in memory**. Pagefind receives the full document for metadata but indexes the marked article; the emitted page is unchanged. Non-`ContentPage` types may have page records but are not guaranteed Content coverage. Entries marked unlisted are excluded by Quartz's content index; missing rendered HTML is skipped with a warning.
- `static/pagefind/` under Quartz's chosen output directory contains the Pagefind bundle and `search-pages.json` records (`slug`, `filePath`, `title`). The latter contains no page bodies; matching and UI are recorded in Steps 02 and 03.
- Pagefind uses `maxFragments: 100` (fragment files per language, not all generated files) and `includeCharacters: "<>%$#@&()[]+"` in addition to its defaults. Neither a traffic measurement nor a cache policy is implied by these settings.
- The emitter stages a bundle before replacement and attempts to restore the previous bundle if installation fails; this is not a single atomic switch and cannot guarantee recovery from every filesystem failure. Watch rebuilds are intended to regenerate search data. A host page may retain stale rendered transclusion content during incremental rebuilds; a fresh full build refreshes it.

## Verification and follow-up

- The user reported a successful build after an emitted-path issue was fixed. A preceding build reported 297 content pages and 297 page records; the final successful build's counts were not separately reported.
- A browser test loaded Pagefind and found 20 candidate pages for `"the anima"`. Initial URLs incorrectly included `/static/`; a later root-hosted console test with `baseUrl: "/"` returned plausible titles and root-relative URLs without that prefix. Opening a returned URL was not confirmed, and the test did not verify the Search controller, path-prefixed hosting, or production. The controller now supplies a base URL from Quartz's body base path, falling back to `/`.
- Watch updates, custom output directories, production deployment, and the latest checks remain unverified. Review generated-page coverage, skipped files and unlisted behavior; do not silently change the user's configuration. Assess fragment sizes, downloads, caching and existing Quartz content-index consumers separately.
- For later in-page search, evaluate code, Mermaid, transclusions and differences between indexed text and the live page. Collapsed callouts use a separate mechanism from site-owned heading/list Folding. Pagefind word positions are not browser offsets; the earlier independently selectable-passages approach was set aside.
- An interrupted earlier attempt reportedly left an empty, unregistered `custom-features/search/buildSearchIndexes.mjs`; its current existence and contents have not been verified. Remove only if still empty and unchanged when a deletion method is available.

## Related files

- `custom-features/search/README.md`, `siteSearchIndex.ts` — scope, emitter and watch caveat.
- `quartz.ts`, `package.json`, `package-lock.json` — registration and Pagefind dependency.
- `__obsidian__/phases/007/_reflections/initial-reflection.md`, `__obsidian__/phases/007/artifacts/passage-diagnostic/results.md` — earlier requirements and diagnostic limits; newer phase direction supersedes selectable passages.
