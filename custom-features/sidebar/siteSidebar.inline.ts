/** Sets up the mobile sidebar and header after each Quartz navigation. */
import { SiteMobileHeader } from "./SiteMobileHeader"
import { setupSiteSidebar } from "./SiteSidebarController"

document.addEventListener("nav", () => {
  window.addCleanup(setupSiteSidebar())
  window.addCleanup(new SiteMobileHeader().connect())
})
