/** Connects floating scroll controls after each Quartz navigation. */
import { SiteFloatingScroll } from "./SiteFloatingScroll"

document.addEventListener("nav", () => {
  window.addCleanup(new SiteFloatingScroll().connect())
})
