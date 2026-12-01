/** Renders one shared SVG definition for every registered site icon. */
import type { JSX } from "preact"
import { siteIconCatalog } from "./siteIconCatalog"

// ============================================================================

/** Places the registered icon definitions in the current page. */
export function SiteIconSprite(): JSX.Element {
  return (
    <svg aria-hidden="true" width="0" height="0" style="position:absolute;overflow:hidden">
      <defs>
        {Object.entries(siteIconCatalog).map(([name, icon]) => (
          <symbol id={`site-icon-${name}`} viewBox={icon.viewBox} key={name}>
            {icon.content()}
          </symbol>
        ))}
      </defs>
    </svg>
  )
}
