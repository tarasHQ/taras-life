/** Sets up the mobile sidebar after each Quartz navigation. */
import { setupSiteSidebar } from "./SiteSidebarController"

document.addEventListener("nav", () => {
  window.addCleanup(setupSiteSidebar())
})
