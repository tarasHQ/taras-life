/** Renders the Search trigger in the site header. */
import type { JSX } from "preact"
import type { QuartzComponent } from "../../quartz/components/types"
// Quartz bundles inline browser scripts as strings.
// @ts-expect-error Inline scripts are transformed by the Quartz build.
import script from "./siteSearch.inline"

// ============================================================================

/** Opens the site-owned Search window. */
export const SiteSearchButton: QuartzComponent = (): JSX.Element => (
  <button type="button" class="site-search-button" aria-label="Open Search">
    <span class="site-search-button-icon" aria-hidden="true">
      ⌕
    </span>
    <span class="site-search-button-text">Search</span>
  </button>
)

SiteSearchButton.afterDOMLoaded = script
