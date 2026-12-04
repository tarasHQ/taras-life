/** Connects the site Search window to Quartz's SPA navigation lifecycle. */
import { SiteSearchController } from "./SiteSearchController"

const siteSearch = new SiteSearchController()
document.addEventListener("nav", () => {
  window.addCleanup(siteSearch.connect())
})
