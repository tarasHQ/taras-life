/** Selects and orders the site's flat Explorer entries from Quartz's processed pages. */
import type { QuartzPluginData } from "../../quartz/plugins/vfile"
import type { FilePath, FullSlug } from "../../quartz/util/path"

// ============================================================================

/** Keeps source identity and icon metadata separate from the published destination. */
export type ExplorerNavigationEntry = {
  kind: "home" | "section"
  relativePath: FilePath
  slug: FullSlug
  label: string
  icon: { supplied: false } | { supplied: true; value: unknown }
}

// ============================================================================

/** Discovers Home and immediate-folder entry pages, sorting sections by label and Home last. */
export function buildExplorerNavigation(
  allFiles: readonly QuartzPluginData[],
): ExplorerNavigationEntry[] {
  const entries: ExplorerNavigationEntry[] = []

  for (const file of allFiles) {
    const { relativePath, slug, frontmatter } = file
    if (!relativePath || !slug) continue

    const segments = relativePath.split("/")
    const filename = segments[segments.length - 1]
    const isHome = relativePath.toLowerCase() === "index.md"
    const isSection =
      segments.length === 2 &&
      segments[0] !== "" &&
      filename.toLowerCase() === `_${segments[0]}.md`.toLowerCase()
    if (!isHome && !isSection) continue

    const stem = filename.slice(0, -3)
    const title = frontmatter?.title
    // Quartz's fallback title is the filename stem, indistinguishable from an authored match.
    const label = isHome ? "Home" : title && title !== stem ? title : stem.slice(1)

    entries.push({
      kind: isHome ? "home" : "section",
      relativePath,
      slug,
      label,
      icon: Object.hasOwn(frontmatter ?? {}, "icon")
        ? { supplied: true, value: frontmatter?.icon }
        : { supplied: false },
    })
  }

  return entries.sort(compareExplorerEntries)
}

// ============================================================================
// Local Functions

/** Sorts labels using English collation and breaks ties by source path. */
function compareExplorerEntries(
  left: ExplorerNavigationEntry,
  right: ExplorerNavigationEntry,
): number {
  if (left.kind !== right.kind) return left.kind === "home" ? 1 : -1
  return (
    left.label.localeCompare(right.label, "en") ||
    left.relativePath.localeCompare(right.relativePath, "en")
  )
}
