/** Registers the early scroll-restoration guard with Quartz. */
import type { QuartzComponent } from "../../quartz/components/types"
// Quartz's inline-script loader supplies this import as browser script text.
// @ts-expect-error Inline scripts are transformed into strings by the Quartz build.
import script from "./fixScrollRestoration.inline"

// =============================================================================
// Public API
// =============================================================================

/** Creates a resource-only component for the initial page guard. */
export function fixScrollRestorationResources(): QuartzComponent {
  const FixScrollRestorationResources: QuartzComponent = () => null
  FixScrollRestorationResources.beforeDOMLoaded = script
  return FixScrollRestorationResources
}
