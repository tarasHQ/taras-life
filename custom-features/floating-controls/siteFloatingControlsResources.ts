/** Exposes the floating controls browser entry to Quartz's resource collector. */
import type { QuartzComponent } from "../../quartz/components/types"
// Quartz transforms inline-script imports into browser script text.
// @ts-expect-error Inline scripts are transformed into strings by the Quartz build.
import script from "./siteFloatingControls.inline"

/** Creates a resource-only component for floating controls. */
export function siteFloatingControlsResources(): QuartzComponent {
  const SiteFloatingControlsResources: QuartzComponent = () => null
  SiteFloatingControlsResources.afterDOMLoaded = script
  return SiteFloatingControlsResources
}
