/** Renders the site-owned theme toggle using the shared icon sprite. */
import type { JSX } from "preact"
import type { QuartzComponent, QuartzComponentProps } from "../../quartz/components/types"
import { i18n } from "../../quartz/i18n"
import { SiteIcon } from "../icons/SiteIcon"

// ============================================================================

/** Renders the theme toggle in the sidebar toolbar. */
export const SiteDarkmode: QuartzComponent = ({ cfg }: QuartzComponentProps): JSX.Element => (
  <button
    type="button"
    class="site-darkmode"
    aria-label={i18n(cfg.locale).components.themeToggle.darkMode}
  >
    <SiteIcon name="sun" className="site-darkmode-sun" />
    <SiteIcon name="moon" className="site-darkmode-moon" />
  </button>
)
