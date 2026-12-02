import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { frameRegistry } from "./quartz/components/frames/registry"
import { componentRegistry } from "./quartz/components/registry"
import { SiteSidebarFrame } from "./custom-features/sidebar/SiteSidebarFrame"
import { siteSidebarResources } from "./custom-features/sidebar/siteSidebarResources"
import { siteFloatingControlsResources } from "./custom-features/floating-controls/siteFloatingControlsResources"
import { fixScrollRestorationResources } from "./custom-features/fix-scroll-restoration/fixScrollRestorationResources"
import { SiteExplorer } from "./custom-features/explorer/SiteExplorer"
import { siteFontPreloads } from "./custom-features/styling/siteFontPreloads"
import { cloudflareHeaders } from "./custom-features/cloudflare/cloudflareHeaders"
import { siteAppHeadLinks } from "./custom-features/site-metadata/siteAppHeadLinks"
import { siteObsidianComments } from "./custom-features/obsidian-comments/siteObsidianComments"
import { siteFolding } from "./custom-features/folding/siteFolding"
import { siteFoldingResources } from "./custom-features/folding/siteFoldingResources"
import { getPluginOrigin } from "./quartz/util/diagnostics"

frameRegistry.register(SiteSidebarFrame.name, SiteSidebarFrame, "site-sidebar")
componentRegistry.register("site-sidebar-resources", siteSidebarResources, "site-sidebar")
componentRegistry.register(
  "site-floating-controls-resources",
  siteFloatingControlsResources,
  "site-floating-controls",
)
componentRegistry.register("site-folding-resources", siteFoldingResources, "site-folding")
componentRegistry.register(
  "fix-scroll-restoration-resources",
  fixScrollRestorationResources,
  "fix-scroll-restoration",
)

const config = await loadQuartzConfig()
const obsidianPluginIndex = config.plugins.transformers.findIndex(
  (plugin) => getPluginOrigin(plugin)?.source === "@quartz-community/obsidian-flavored-markdown",
)
if (obsidianPluginIndex === -1) {
  throw new Error("Site Obsidian comments require the Obsidian-flavored Markdown plugin")
}
config.plugins.transformers.splice(obsidianPluginIndex + 1, 0, siteObsidianComments())
config.plugins.transformers.push(siteFolding(), siteFontPreloads(), siteAppHeadLinks())
config.plugins.emitters.push(cloudflareHeaders())
export default config
const configuredLayout = await loadQuartzLayout()
export const layout = await loadQuartzLayout({
  defaults: { left: [...(configuredLayout.defaults.left ?? []), SiteExplorer] },
})
