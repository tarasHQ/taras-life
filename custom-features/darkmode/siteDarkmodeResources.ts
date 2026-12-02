/** Exposes the early theme script to Quartz's resource collector. */
import type { QuartzComponent } from "../../quartz/components/types"
// Quartz transforms inline-script imports into browser script text.
// @ts-expect-error Inline scripts are transformed into strings by the Quartz build.
import script from "./siteDarkmode.inline"

// ============================================================================

/** Creates a resource-only component for theme initialization and interactions. */
export function siteDarkmodeResources(): QuartzComponent {
  const SiteDarkmodeResources: QuartzComponent = () => null
  SiteDarkmodeResources.beforeDOMLoaded = script
  return SiteDarkmodeResources
}
