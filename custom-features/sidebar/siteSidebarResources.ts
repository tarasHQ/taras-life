/** Exposes the sidebar browser entry to Quartz's component resource collector. */
import type { QuartzComponent } from "../../quartz/components/types"
// Quartz's inline-script loader supplies this import as browser script text.
// @ts-expect-error Inline scripts are transformed into strings by the Quartz build.
import script from "./siteSidebar.inline"

// =============================================================================
// Public API
// =============================================================================

/** Creates a resource-only component for the sidebar browser script. */
export function siteSidebarResources(): QuartzComponent {
  const SiteSidebarResources: QuartzComponent = () => null
  SiteSidebarResources.afterDOMLoaded = script
  return SiteSidebarResources
}
