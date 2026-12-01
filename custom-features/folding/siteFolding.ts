/** Exposes the site's fold tree transform at Quartz's post-transclusion stage. */
import type { QuartzTransformerPluginInstance } from "@quartz-community/types"
import { siteFoldingTree } from "./siteFoldingTree"

// ============================================================================

/** Creates the render-time folding transformer. */
export function siteFolding(): QuartzTransformerPluginInstance {
  return {
    name: "SiteFolding",
    renderTransforms() {
      return { after: [siteFoldingTree] }
    },
  }
}
