/** Exposes the folding browser entry to Quartz's component resource collector. */
import type { QuartzComponent } from "../../quartz/components/types"
// Quartz's inline-script loader supplies this import as browser script text.
// @ts-expect-error Inline scripts are transformed into strings by the Quartz build.
import script from "./siteFolding.inline"

// ============================================================================

/** Creates a resource-only component for the folding browser script. */
export function siteFoldingResources(): QuartzComponent {
  const SiteFoldingResources: QuartzComponent = () => null
  SiteFoldingResources.afterDOMLoaded = script
  return SiteFoldingResources
}
