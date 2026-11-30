import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { siteFontPreloads } from "./custom-features/styling/siteFontPreloads"
import { cloudflareHeaders } from "./custom-features/cloudflare/cloudflareHeaders"
import { siteAppHeadLinks } from "./custom-features/site-metadata/siteAppHeadLinks"

const config = await loadQuartzConfig()
config.plugins.transformers.push(siteFontPreloads(), siteAppHeadLinks())
config.plugins.emitters.push(cloudflareHeaders())
export default config
export const layout = await loadQuartzLayout()
