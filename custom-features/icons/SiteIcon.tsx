/** Renders a reference to a registered site icon. */
import type { JSX } from "preact"
import { siteIconCatalog } from "./siteIconCatalog"
import type { SiteIconName } from "./siteIconCatalog"

// ============================================================================

/** Renders a decorative icon whose shape is supplied by the page sprite. */
export function SiteIcon({ name, className }: SiteIconProps): JSX.Element {
  return (
    <svg
      class={className}
      viewBox={siteIconCatalog[name].viewBox}
      width="1em"
      height="1em"
      aria-hidden="true"
    >
      <use href={`#site-icon-${name}`} />
    </svg>
  )
}

// ============================================================================
// Local Types

/** Presentation and registered name for a decorative icon. */
type SiteIconProps = {
  name: SiteIconName
  className?: string
}
