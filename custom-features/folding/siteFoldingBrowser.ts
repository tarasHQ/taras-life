/** Coordinates fold controls and regions in the browser. */

// ============================================================================

/** Connects document-level interactions and reconciles browser-revealed folds. */
export function setupSiteFolding(document: Document): () => void {
  const animations = new SiteFoldingAnimations(document)

  /** Toggles the fold belonging to a button or a list guide. */
  function handleClick(event: Event): void {
    if (!(event.target instanceof Element)) return
    const guide = event.target.closest(".fold-list-guide")
    const body = guide?.parentElement
    const button =
      body instanceof HTMLElement ? foldControl(body) : event.target.closest("button.fold-toggle")
    if (!(button instanceof HTMLButtonElement)) return
    animations.toggle(button, button.getAttribute("aria-expanded") !== "true")
  }

  /** Keeps the control in sync when the browser reveals a Find match. */
  function handleBeforeMatch(event: Event): void {
    const body = event.target
    if (!(body instanceof HTMLElement)) return
    if (!body.classList.contains("fold-content") || body.getAttribute("hidden") !== "until-found")
      return
    const button = foldControl(body)
    if (button) setFoldControlExpanded(button, true)
  }

  /** Opens the target's folds before Quartz performs its fragment scroll. */
  function handleFragmentScroll(event: CustomEventMap["beforefragmentscroll"]): void {
    revealFoldAncestors(event.detail.target, (button) => animations.reveal(button))
  }

  /** Settles in-flight folds before the page is replaced or printed. */
  function settleAnimations(): void {
    animations.settleAll()
  }

  document.addEventListener("click", handleClick)
  document.addEventListener("beforematch", handleBeforeMatch)
  document.addEventListener("beforefragmentscroll", handleFragmentScroll)
  document.addEventListener("prenav", settleAnimations)
  document.defaultView?.addEventListener("beforeprint", settleAnimations)
  for (const button of document.querySelectorAll<HTMLButtonElement>("button.fold-toggle")) {
    const body = foldBody(button)
    if (body) setFoldControlExpanded(button, !body.hasAttribute("hidden"))
  }

  return () => {
    document.removeEventListener("click", handleClick)
    document.removeEventListener("beforematch", handleBeforeMatch)
    document.removeEventListener("beforefragmentscroll", handleFragmentScroll)
    document.removeEventListener("prenav", settleAnimations)
    document.defaultView?.removeEventListener("beforeprint", settleAnimations)
    animations.settleAll()
  }
}

/** Reconciles a direct fragment load without overriding a saved scroll position. */
export function reconcileSiteFoldingFragment(
  document: Document,
  hash: string,
  state: unknown,
): void {
  if (
    typeof state === "object" &&
    state !== null &&
    "scrollY" in state &&
    typeof state.scrollY === "number"
  )
    return
  if (!hash) return
  let id: string
  try {
    id = decodeURIComponent(hash.slice(1))
  } catch {
    return
  }
  const target = id ? document.getElementById(id) : null
  if (target && revealFoldAncestors(target)) target.scrollIntoView()
}

// ============================================================================
// Local Classes
// ============================================================================

/** Manages temporary animations while keeping the authored hidden state authoritative. */
class SiteFoldingAnimations {
  private readonly active = new Map<
    HTMLElement,
    { animation: Animation; button: HTMLButtonElement }
  >()

  constructor(privateDocument: Document) {
    this.document = privateDocument
  }

  private readonly document: Document

  /** Animates a manual change from its current height, including interrupted changes. */
  toggle(button: HTMLButtonElement, expanded: boolean): void {
    const body = foldBody(button)
    if (!body) return
    const view = this.document.defaultView
    if (
      !view ||
      typeof body.animate !== "function" ||
      typeof view.matchMedia !== "function" ||
      view.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      this.active.get(body)?.animation.cancel()
      this.active.delete(body)
      setFoldExpanded(button, expanded)
      return
    }
    const previous = this.active.get(body)
    const wasHidden = body.hasAttribute("hidden")
    const startHeight = wasHidden ? 0 : body.getBoundingClientRect().height
    previous?.animation.cancel()
    this.active.delete(body)
    body.removeAttribute("hidden")
    const endHeight = expanded ? body.getBoundingClientRect().height : 0
    setFoldControlExpanded(button, expanded)

    if (startHeight === endHeight) {
      setFoldExpanded(button, expanded)
      return
    }

    const animation = body.animate(
      [
        {
          height: `${startHeight}px`,
          opacity: expanded && wasHidden ? 0 : 1,
          clipPath: "inset(0 -100vmax)",
          overflowY: "clip",
        },
        {
          height: `${endHeight}px`,
          opacity: expanded ? 1 : 0,
          clipPath: "inset(0 -100vmax)",
          overflowY: "clip",
        },
      ],
      { duration: 200, easing: "ease", fill: "both" },
    )
    this.active.set(body, { animation, button })
    animation.onfinish = () => {
      if (this.active.get(body)?.animation !== animation) return
      this.active.delete(body)
      setFoldExpanded(button, expanded)
      animation.cancel()
    }
  }

  /** Immediately reveals a destination, including one currently animating. */
  reveal(button: HTMLButtonElement): void {
    const body = foldBody(button)
    if (!body) return
    this.active.get(body)?.animation.cancel()
    this.active.delete(body)
    setFoldExpanded(button, true)
  }

  /** Finishes active folds before their page is replaced or printed. */
  settleAll(): void {
    for (const [body, { animation, button }] of this.active) {
      animation.cancel()
      setFoldExpanded(button, button.getAttribute("aria-expanded") === "true")
      this.active.delete(body)
    }
  }
}

// ============================================================================
// Local Functions
// ============================================================================

/** Opens containing folds and settles moving ancestors before a destination scroll. */
function revealFoldAncestors(
  target: Element,
  reveal: (button: HTMLButtonElement) => void = (button) => setFoldExpanded(button, true),
): boolean {
  let opened = false
  let body = target.closest<HTMLElement>(".fold-content")
  while (body) {
    const parent = body.parentElement
    const button = foldControl(body)
    if (button) {
      if (body.hasAttribute("hidden") || button.getAttribute("aria-expanded") === "false")
        opened = true
      reveal(button)
    }
    body = parent?.closest<HTMLElement>(".fold-content") ?? null
  }
  return opened
}

/** Locates the region owned by a list control or a plain or wrapped heading. */
function foldBody(button: HTMLButtonElement): HTMLElement | null {
  const parent = button.parentElement
  if (!parent) return null
  if (button.classList.contains("fold-toggle-list")) {
    const item = button.closest("li")
    if (!item) return null
    return (
      Array.from(item.children).find(
        (child): child is HTMLElement =>
          child instanceof HTMLElement && child.classList.contains("fold-content"),
      ) ?? null
    )
  }

  const wrapper = parent.parentElement
  const headingBlock =
    wrapper && Array.from(wrapper.classList).some((name) => /^el-h[1-6]$/.test(name))
      ? wrapper
      : parent
  const sibling = headingBlock.nextElementSibling
  return sibling instanceof HTMLElement && sibling.classList.contains("fold-content")
    ? sibling
    : null
}

/** Finds the control that owns a region without mistaking a nested control for it. */
function foldControl(body: HTMLElement): HTMLButtonElement | null {
  const parent = body.parentElement
  if (!parent) return null
  for (const button of parent.querySelectorAll<HTMLButtonElement>("button.fold-toggle")) {
    if (foldBody(button) === body) return button
  }
  return null
}

/** Updates the accessible state and label without changing region visibility. */
function setFoldControlExpanded(button: HTMLButtonElement, expanded: boolean): void {
  button.setAttribute("aria-expanded", String(expanded))
  button.setAttribute("aria-label", expanded ? "Collapse section" : "Expand section")
}

/** Changes one fold without resetting the state of nested folds. */
function setFoldExpanded(button: HTMLButtonElement, expanded: boolean): void {
  const body = foldBody(button)
  if (!body) return
  setFoldControlExpanded(button, expanded)
  if (expanded) body.removeAttribute("hidden")
  else body.setAttribute("hidden", "until-found")
}
