/** Defines the site's registered icon shapes and their self-contained drawing styles. */
import {
  ChevronDown,
  ChevronsDown,
  ChevronsUp,
  FolderClosed,
  House,
  Map,
  Moon,
  Notebook,
  Stone,
  Sun,
  Workflow,
} from "@lucide/icons"
import { h } from "preact"
import type { JSX } from "preact"

// ============================================================================

/** A registered icon's coordinate system and styled SVG content. */
type SiteIconDefinition = {
  viewBox: string
  content: () => JSX.Element
}

/** The complete site-wide subset included in the page sprite. */
export const siteIconCatalog = {
  stone: lucideSiteIcon(Stone), // sidebar custom folder icon
  workflow: lucideSiteIcon(Workflow), // sidebar custom folder icon
  notebook: lucideSiteIcon(Notebook), // sidebar custom folder icon
  map: lucideSiteIcon(Map), // sidebar custom folder icon
  "folder-closed": lucideSiteIcon(FolderClosed), // sidebar default folder icon
  house: lucideSiteIcon(House), // sidebar home page icon
  sun: lucideSiteIcon(Sun), // darkmode toggle
  moon: lucideSiteIcon(Moon), // darkmode toggle
  "fold-chevron": lucideSiteIcon(ChevronDown), // article's folding chevron
  "scroll-up": lucideSiteIcon(ChevronsUp), // floating controls
  "scroll-down": lucideSiteIcon(ChevronsDown), // floating controls
  // floating control's menu line (3 horizontal ones) for morphing
  "sidebar-toggle-line": {
    viewBox: "0 0 24 24",
    content: () => (
      <path
        d="M4 12h16"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      />
    ),
  },
  // floating control's close X for morphing
  "sidebar-close": {
    viewBox: "0 0 24 24",
    content: () => (
      <g
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M5 5l14 14M19 5 5 19" />
      </g>
    ),
  },
} satisfies Record<string, SiteIconDefinition>

/** Names that can be referenced by site components. */
export type SiteIconName = keyof typeof siteIconCatalog

/** Checks an external value against registered icon names. */
export function isSiteIconName(value: unknown): value is SiteIconName {
  return typeof value === "string" && Object.hasOwn(siteIconCatalog, value)
}

// ============================================================================
// Local Functions

/** Converts Lucide's trusted icon data into a self-contained outline definition. */
function lucideSiteIcon(icon: SiteLucideIconData): SiteIconDefinition {
  const width = icon.size ?? icon.width ?? 24
  const height = icon.size ?? icon.height ?? 24
  return {
    viewBox: `0 0 ${width} ${height}`,
    content: () => (
      <g
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        {icon.node.map(lucideSiteIconNode)}
      </g>
    ),
  }
}

/** Converts a trusted Lucide node and its children into SVG elements. */
function lucideSiteIconNode(node: SiteLucideIconNode): JSX.Element {
  const [tag, attributes, children = []] = node
  return h(tag, attributes, ...children.map(lucideSiteIconNode))
}

// ============================================================================
// Local Types

/** The Lucide fields used to build a site's sprite definition. */
type SiteLucideIconData = {
  node: SiteLucideIconNode[]
  size?: number
  width?: number
  height?: number
}

/** A Lucide SVG element, its attributes, and optional child elements. */
type SiteLucideIconNode =
  [string, Record<string, unknown>] | [string, Record<string, unknown>, SiteLucideIconNode[]]
