/** Matches page titles and source paths without indexing page contents. */
import fuzzysort from "fuzzysort"

// ============================================================================

/** Page metadata emitted alongside the Pagefind content index. */
export type SiteSearchPage = {
  slug: string
  filePath: string
  title: string
}

// ============================================================================

/** Returns page records ranked by fuzzy title and path matches. */
export function searchSitePages(query: string, pages: readonly SiteSearchPage[]): SiteSearchPage[] {
  const normalizedQuery = query.trim().replace(/\s+/g, " ")
  if (!normalizedQuery) return []

  return fuzzysort
    .go(normalizedQuery, pages, {
      keys: [(page) => page.title, (page) => page.filePath.replace(/\.md$/i, "")],
      threshold: 0,
      limit: 0,
    })
    .map((result) => result.obj)
}
