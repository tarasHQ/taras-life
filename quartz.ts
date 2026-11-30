import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { siteFontPreloads } from "./custom-features/styling/siteFontPreloads"
import { cloudflareHeaders } from "./custom-features/cloudflare/cloudflareHeaders"

const config = await loadQuartzConfig()
config.plugins.transformers.push(siteFontPreloads())
config.plugins.emitters.push(cloudflareHeaders())
export default config
export const layout = await loadQuartzLayout()
