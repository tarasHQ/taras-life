/** Renders the site's flat Explorer navigation from processed pages. */
import type { JSX } from "preact"
import type { QuartzComponentProps } from "../../quartz/components/types"
import type { FullSlug } from "../../quartz/util/path"
import { resolveRelative, simplifySlug } from "../../quartz/util/path"
import { SiteIcon } from "../icons/SiteIcon"
import { isSiteIconName } from "../icons/siteIconCatalog"
import type { SiteIconName } from "../icons/siteIconCatalog"
import { buildExplorerNavigation } from "./explorerNavigation"
import type { ExplorerNavigationEntry } from "./explorerNavigation"

// ============================================================================

/** Renders the ordered entry list with shared icons and the current section highlighted. */
export function SiteExplorer({ allFiles, fileData, cfg, ctx }: QuartzComponentProps): JSX.Element {
  const entries = buildExplorerNavigation(allFiles)

  return (
    <nav class="internal-explorer">
      <ul>
        {entries.map((entry) => {
          const icon = explorerIcon(entry.icon)
          return (
            <li
              class={
                isCurrentExplorerEntry(entry, fileData.relativePath) ? "is-current" : undefined
              }
            >
              <a href={explorerEntryHref(entry.slug, fileData.slug, cfg.baseUrl, ctx.argv.serve)}>
                <span class="explorer-icon-column">
                  {icon && <SiteIcon name={icon} className="explorer-icon" />}
                </span>
                <span>{entry.label}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

// ============================================================================
// Local Functions

/** Defaults absent metadata to a folder; supplied values must be registered site icons. */
function explorerIcon(icon: ExplorerNavigationEntry["icon"]): SiteIconName | undefined {
  if (!icon.supplied) return "folder-closed"
  return isSiteIconName(icon.value) ? icon.value : undefined
}

/** Identifies the current section by its source folder, independent of its published slug. */
function isCurrentExplorerEntry(entry: ExplorerNavigationEntry, currentPath?: string): boolean {
  if (!currentPath) return false
  if (entry.kind === "home") return currentPath.toLowerCase() === "index.md"
  return currentPath.toLowerCase().startsWith(`${entry.relativePath.split("/")[0].toLowerCase()}/`)
}

/** Resolves links from normal pages and from 404 pages served at arbitrary depths. */
function explorerEntryHref(
  destination: FullSlug,
  currentSlug: FullSlug | undefined,
  baseUrl: string | undefined,
  serving: boolean,
): string {
  if (currentSlug === "404") {
    // Keep this base path aligned with the 404 resource path in Quartz's page dispatcher.
    const base = serving ? "/" : new URL(`https://${baseUrl ?? "example.com"}`).pathname
    return `${base.replace(/\/$/, "")}/${simplifySlug(destination).replace(/^\//, "")}`
  }
  return currentSlug ? resolveRelative(currentSlug, destination) : ""
}
