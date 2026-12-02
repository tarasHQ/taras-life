/** Renders the site's floating page and mobile navigation controls. */
import { SiteIcon } from "../icons/SiteIcon"

/** Provides the fixed controls shared by the page and mobile sidebar. */
export function SiteFloatingControls() {
  return (
    <div class="site-floating-controls">
      <button
        type="button"
        class="site-floating-button site-floating-up"
        aria-label="Scroll to top"
      >
        <SiteIcon name="scroll-up" />
      </button>
      <button
        type="button"
        class="site-floating-button site-floating-down"
        aria-label="Scroll to article end or page bottom"
      >
        <SiteIcon name="scroll-down" />
      </button>
      <button
        type="button"
        class="site-floating-button left-sidebar-toggle"
        aria-label="Toggle navigation"
        aria-expanded="false"
        aria-controls="site-sidebar-panel"
      >
        <SiteIcon name="sidebar-toggle-line" className="left-sidebar-toggle-line top" />
        <SiteIcon name="sidebar-toggle-line" className="left-sidebar-toggle-line middle" />
        <SiteIcon name="sidebar-toggle-line" className="left-sidebar-toggle-line bottom" />
      </button>
    </div>
  )
}
