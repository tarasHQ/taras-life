/** Controls one page's responsive sidebar and cleans up its listeners. */

// =============================================================================
// Public API
// =============================================================================

/** Connects the current sidebar controls and returns their cleanup. */
export function setupSiteSidebar(doc: Document = document, view: Window = window): () => void {
  const button = doc.querySelector<HTMLButtonElement>(".left-sidebar-toggle")
  const controls = doc.querySelector<HTMLElement>(".site-floating-controls")
  const sidebar = doc.querySelector<HTMLElement>(".left.sidebar")
  const panel = sidebar?.querySelector(".left-sidebar-panel")
  if (!button || !controls || !sidebar || !panel) return () => {}

  // Keep this breakpoint aligned with Quartz's mobile layout and the site frame CSS.
  const mobile = view.matchMedia("(max-width: 800px)")
  let transitionFrame: number | undefined
  const disableLayoutTransitions = () => {
    if (transitionFrame !== undefined) view.cancelAnimationFrame(transitionFrame)
    transitionFrame = undefined
    controls.classList.remove("layout-transitions-ready")
  }
  const close = () => {
    sidebar.classList.remove("is-mobile-open")
    controls.classList.remove("is-mobile-open")
    button.setAttribute("aria-expanded", "false")
  }
  const reset = () => {
    close()
    sidebar.classList.remove("has-mobile-transition")
  }
  const toggle = () => {
    if (mobile.matches) {
      sidebar.classList.add("has-mobile-transition")
      const open = sidebar.classList.toggle("is-mobile-open")
      controls.classList.toggle("is-mobile-open", open)
      button.setAttribute("aria-expanded", String(open))
    }
  }
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape" && !doc.querySelector(".site-search-overlay:not([hidden])")) close()
  }
  const onWidth = () => {
    if (!mobile.matches) reset()
  }

  const onNavigation = () => {
    disableLayoutTransitions()
    reset()
  }

  disableLayoutTransitions()
  reset()
  button.addEventListener("click", toggle)
  doc.addEventListener("keydown", onKey, true)
  doc.addEventListener("prenav", onNavigation)
  mobile.addEventListener("change", onWidth)
  sidebar.classList.add("sidebar-ready")
  controls.classList.add("sidebar-ready")
  // Allow the browser to paint the initial positions before enabling resize transitions.
  transitionFrame = view.requestAnimationFrame(() => {
    transitionFrame = view.requestAnimationFrame(() => {
      transitionFrame = undefined
      controls.classList.add("layout-transitions-ready")
    })
  })

  return () => {
    onNavigation()
    sidebar.classList.remove("sidebar-ready")
    controls.classList.remove("sidebar-ready")
    button.removeEventListener("click", toggle)
    doc.removeEventListener("keydown", onKey, true)
    doc.removeEventListener("prenav", onNavigation)
    mobile.removeEventListener("change", onWidth)
  }
}
