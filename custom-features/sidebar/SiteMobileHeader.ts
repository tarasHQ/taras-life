/** Shows or hides the existing sidebar header based on mobile page scrolling. */

const MOBILE_BREAKPOINT = "(max-width: 800px)"
const SCROLL_THRESHOLD = 35
const TOP_THRESHOLD = 50

// =============================================================================
// Public API
// =============================================================================

/** Controls one page's mobile header and releases its listeners on navigation. */
export class SiteMobileHeader {
  private readonly doc: Document
  private readonly view: Window
  private readonly header: HTMLElement | null
  private readonly sidebar: HTMLElement | null
  private readonly mobile: MediaQueryList
  private referenceScroll = 0
  private frame: number | undefined

  /** Finds the current frame's header and responsive layout. */
  constructor(doc: Document = document, view: Window = window) {
    this.doc = doc
    this.view = view
    this.sidebar = doc.querySelector(
      ".page[data-frame='site-sidebar'] > #quartz-body > .sidebar.left",
    )
    this.header = this.sidebar?.querySelector<HTMLElement>(".left-sidebar-top") ?? null
    this.mobile = view.matchMedia(MOBILE_BREAKPOINT)
  }

  /** Connects the current page and returns its cleanup. */
  connect(): () => void {
    if (!this.header || !this.sidebar) return () => {}

    this.reset()
    this.view.addEventListener("scroll", this.onScroll, { passive: true })
    this.header.addEventListener("focusin", this.onFocus)
    this.mobile.addEventListener("change", this.onBreakpoint)

    return () => {
      if (this.frame !== undefined) this.view.cancelAnimationFrame(this.frame)
      this.frame = undefined
      this.view.removeEventListener("scroll", this.onScroll)
      this.header?.removeEventListener("focusin", this.onFocus)
      this.mobile.removeEventListener("change", this.onBreakpoint)
      this.header?.style.removeProperty("--site-header-transform")
    }
  }

  /** Keeps elastic overscroll outside the range used for direction detection. */
  private scrollPosition(): number {
    const root = this.doc.scrollingElement
    const bottom = root ? Math.max(0, root.scrollHeight - this.view.innerHeight) : 0
    return Math.max(0, Math.min(bottom, this.view.scrollY))
  }

  /** Sets the target state without changing the header's reserved layout space. */
  private setHidden(hidden: boolean): void {
    this.header?.style.setProperty(
      "--site-header-transform",
      hidden ? "translateY(calc(-100% + var(--site-header-fade-height)))" : "none",
    )
  }

  /** Shows the header and starts direction tracking at the current position. */
  private reset(): void {
    this.referenceScroll = this.scrollPosition()
    this.setHidden(false)
  }

  /** Schedules at most one scroll update per frame. */
  private readonly onScroll = (): void => {
    if (!this.mobile.matches || this.frame !== undefined) return
    this.frame = this.view.requestAnimationFrame(() => {
      this.frame = undefined
      this.update()
    })
  }

  /** Changes state only after enough travel in the opposite direction. */
  private update(): void {
    if (!this.header || !this.sidebar) return
    const position = this.scrollPosition()

    if (!this.mobile.matches || position <= Math.max(TOP_THRESHOLD, this.header.offsetHeight)) {
      this.referenceScroll = position
      this.setHidden(false)
    } else if (this.sidebar.classList.contains("is-mobile-open")) {
      this.referenceScroll = position
    } else if (
      this.doc.activeElement &&
      this.header.contains(this.doc.activeElement) &&
      this.doc.activeElement.matches(":focus-visible")
    ) {
      this.referenceScroll = position
      this.setHidden(false)
    } else {
      const delta = position - this.referenceScroll
      if (Math.abs(delta) > SCROLL_THRESHOLD) {
        this.referenceScroll = position
        this.setHidden(delta > 0)
      }
    }
  }

  /** Resets the header when entering or leaving the mobile layout. */
  private readonly onBreakpoint = (): void => {
    if (this.frame !== undefined) this.view.cancelAnimationFrame(this.frame)
    this.frame = undefined
    this.reset()
  }

  /** Reveals a header control when keyboard focus reaches it. */
  private readonly onFocus = (event: FocusEvent): void => {
    if (event.target instanceof Element && event.target.matches(":focus-visible")) this.reset()
  }
}
