/** Renders the site's sidebar regions around Quartz's existing page slots. */
import type { PageFrame } from "../../quartz/components/frames/types"
import { SiteIcon } from "../icons/SiteIcon"
import { SiteIconSprite } from "../icons/SiteIconSprite"

/** Uses the header slot for sidebar controls and the left slot for panel content. */
export const SiteSidebarFrame: PageFrame = {
  name: "site-sidebar",
  render({
    componentData,
    header,
    beforeBody,
    pageBody: Content,
    afterBody,
    left,
    right,
    footer,
    sidebars,
  }) {
    return (
      <>
        <SiteIconSprite />
        <aside class="left sidebar" data-sidebar-mode={sidebars?.left ?? "fit"}>
          <div class="left-sidebar-top">
            {header.map((Component) => (
              <Component {...componentData} />
            ))}
          </div>
          <div class="left-sidebar-panel">
            {left.map((Component) => (
              <Component {...componentData} />
            ))}
          </div>
          <div class="left-sidebar-backdrop" />
          <div class="left-sidebar-controls">
            <button type="button" class="left-sidebar-toggle" aria-label="Toggle navigation">
              <SiteIcon name="sidebar-toggle-line" className="left-sidebar-toggle-line top" />
              <SiteIcon name="sidebar-toggle-line" className="left-sidebar-toggle-line middle" />
              <SiteIcon name="sidebar-toggle-line" className="left-sidebar-toggle-line bottom" />
            </button>
          </div>
        </aside>
        <main class="center">
          <div class="page-header">
            <div class="popover-hint">
              {beforeBody.map((Component) => (
                <Component {...componentData} />
              ))}
            </div>
          </div>
          <Content {...componentData} />
          <hr />
          <div class="page-footer">
            {afterBody.map((Component) => (
              <Component {...componentData} />
            ))}
          </div>
        </main>
        <aside class="right sidebar" data-sidebar-mode={sidebars?.right ?? "fit"}>
          {right.map((Component) => (
            <Component {...componentData} />
          ))}
        </aside>
        {footer.map((Component) => (
          <Component {...componentData} />
        ))}
      </>
    )
  },
}
