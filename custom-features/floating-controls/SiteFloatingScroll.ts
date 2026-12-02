/** Controls the page's top, article-end, and page-bottom scroll actions. */

const POSITION_TOLERANCE = 4
const SCROLL_SETTLE_DELAY = 1000
const SCROLL_START_DELAY = 2000

/** Connects the floating scroll buttons for one page and releases them on navigation. */
export class SiteFloatingScroll {
  private readonly up: HTMLButtonElement | null
  private readonly down: HTMLButtonElement | null
  private readonly articleEnd: HTMLElement | null
  private pendingArticleScroll = false
  private settleTimer: ReturnType<typeof setTimeout> | undefined

  /** Finds the controls and article boundary belonging to the current page. */
  constructor(privateDoc: Document = document, privateView: Window = window) {
    this.doc = privateDoc
    this.view = privateView
    this.up = this.doc.querySelector(".site-floating-up")
    this.down = this.doc.querySelector(".site-floating-down")
    this.articleEnd = this.doc.querySelector("[data-article-end]")
  }

  private readonly doc: Document
  private readonly view: Window

  /** Adds listeners and returns a cleanup for this page. */
  connect(): () => void {
    this.up?.addEventListener("click", this.scrollUp)
    this.down?.addEventListener("click", this.scrollDown)
    this.view.addEventListener("scroll", this.onScroll, { passive: true })
    this.view.addEventListener("scrollend", this.cancelPending)
    this.view.addEventListener("wheel", this.cancelPending, { passive: true })
    this.doc.addEventListener("pointerdown", this.onPointerDown, { passive: true })
    this.doc.addEventListener("keydown", this.onKey)
    return () => {
      this.cancelPending()
      this.up?.removeEventListener("click", this.scrollUp)
      this.down?.removeEventListener("click", this.scrollDown)
      this.view.removeEventListener("scroll", this.onScroll)
      this.view.removeEventListener("scrollend", this.cancelPending)
      this.view.removeEventListener("wheel", this.cancelPending)
      this.doc.removeEventListener("pointerdown", this.onPointerDown)
      this.doc.removeEventListener("keydown", this.onKey)
    }
  }

  /** Scrolls smoothly to a page position. */
  private scrollTo(top: number): void {
    this.view.scrollTo({ top, behavior: "smooth" })
  }

  /** Returns to the highest possible page position. */
  private readonly scrollUp = (): void => {
    this.cancelPending()
    this.scrollTo(0)
  }

  /** Goes to the article end first, then the page bottom on a subsequent press. */
  private readonly scrollDown = (): void => {
    const root = this.doc.scrollingElement
    if (!root || !this.articleEnd) return
    const bottom = Math.max(0, root.scrollHeight - this.view.innerHeight)
    const margin = Number.parseFloat(this.view.getComputedStyle(this.articleEnd).marginTop) || 0
    const end = this.articleEnd.getBoundingClientRect().top + this.view.scrollY - margin
    const articlePosition = Math.max(0, Math.min(bottom, end - this.view.innerHeight))
    if (this.pendingArticleScroll || this.view.scrollY >= articlePosition - POSITION_TOLERANCE) {
      this.cancelPending()
      this.scrollTo(bottom)
      return
    }
    this.pendingArticleScroll = true
    this.scheduleSettle(SCROLL_START_DELAY)
    this.scrollTo(articlePosition)
  }

  /** Clears the in-flight state after scrolling has stopped. */
  private readonly onScroll = (): void => {
    if (this.pendingArticleScroll) this.scheduleSettle(SCROLL_SETTLE_DELAY)
  }

  /** Restarts the quiet-period timer used to recognize a settled scroll. */
  private scheduleSettle(delay: number): void {
    if (this.settleTimer !== undefined) clearTimeout(this.settleTimer)
    this.settleTimer = setTimeout(this.cancelPending, delay)
  }

  /** Clears a pending article jump after interruption or completion. */
  private readonly cancelPending = (): void => {
    this.pendingArticleScroll = false
    if (this.settleTimer !== undefined) clearTimeout(this.settleTimer)
    this.settleTimer = undefined
  }

  /** Recognizes manual page interaction without treating button taps as interruptions. */
  private readonly onPointerDown = (event: PointerEvent): void => {
    if (event.target instanceof Element && event.target.closest(".site-floating-controls")) return
    this.cancelPending()
  }

  /** Recognizes keyboard input that can interrupt a scroll. */
  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.target === this.up || event.target === this.down) return
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
      this.cancelPending()
    }
  }
}
