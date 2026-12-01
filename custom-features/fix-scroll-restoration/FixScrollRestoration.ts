/** Hides the initial page briefly while Quartz restores a saved scroll position. */

const RESTORATION_TIMEOUT_MS = 1500

// =============================================================================
// Public API
// =============================================================================

/** Guards the first page paint without changing Quartz's scroll restoration. */
export class FixScrollRestoration {
  private timeout: number | undefined
  private previousOpacity = ""
  private previousPriority = ""
  private active = false

  constructor(
    private readonly doc: Document = document,
    private readonly view: Window = window,
  ) {}

  /** Starts the guard only when the current history entry has a saved position. */
  start(): void {
    const state: unknown = this.view.history.state
    if (
      this.active ||
      typeof state !== "object" ||
      state === null ||
      !("scrollY" in state) ||
      typeof state.scrollY !== "number" ||
      !Number.isFinite(state.scrollY) ||
      state.scrollY <= 0
    ) {
      return
    }

    const style = this.doc.documentElement.style
    this.previousOpacity = style.getPropertyValue("opacity")
    this.previousPriority = style.getPropertyPriority("opacity")
    this.active = true
    this.doc.addEventListener("nav", this.reveal)
    this.timeout = this.view.setTimeout(this.reveal, RESTORATION_TIMEOUT_MS)
    style.setProperty("opacity", "0", "important")
  }

  /** Restores the page after navigation setup or the safety timeout. */
  private reveal = (): void => {
    if (!this.active) return
    this.active = false
    this.doc.removeEventListener("nav", this.reveal)
    if (this.timeout !== undefined) this.view.clearTimeout(this.timeout)
    this.timeout = undefined

    const style = this.doc.documentElement.style
    if (this.previousOpacity) {
      style.setProperty("opacity", this.previousOpacity, this.previousPriority)
    } else {
      style.removeProperty("opacity")
    }
  }
}
