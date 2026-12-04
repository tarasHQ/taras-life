/** Coordinates the Search window, its lazy data sources, and per-page listeners. */
import { simplifySlug } from "@quartz-community/utils"
import { searchSitePages } from "./searchSitePages"
import type { SiteSearchPage } from "./searchSitePages"

// ============================================================================

/** A Pagefind result whose details are fetched on demand. */
type SiteContentResult = { data: () => Promise<unknown> }
/** The browser API exposed by the generated Pagefind bundle. */
type SitePagefind = {
  init: () => Promise<void>
  search: (query: string) => Promise<{ results: SiteContentResult[] } | null>
}
/** The generated module creates independently configured search instances. */
type SitePagefindModule = {
  createInstance: (options: { basePath: string; baseUrl: string }) => SitePagefind
}
/** A single result rendered as a normal Quartz navigation link. */
type SiteSearchResult = { title: string; detail: string; href: string }
/** The two independent result groups. */
type SiteSearchGroup = "pages" | "content"
/** Result details are prepared only when their batch is displayed. */
type SiteSearchBatch = {
  total: number
  loaded: number
  generation: number
  load: (start: number, end: number) => Promise<SiteSearchResult[]>
  pending?: Promise<boolean>
}

const BATCH_SIZE = 30
const SCROLL_THRESHOLD = 100

// ============================================================================

/** Keeps query and loaded indexes in memory while reconnecting on SPA navigation. */
export class SiteSearchController {
  private query = ""
  private pages?: Promise<SiteSearchPage[]>
  private pagefind?: Promise<SitePagefind>
  private generation = 0

  /** Connects the current page's Search controls and returns their cleanup. */
  public connect(): () => void {
    const button = document.querySelector<HTMLButtonElement>(".site-search-button")
    const buttonText = button?.querySelector<HTMLElement>(".site-search-button-text")
    const overlay = document.querySelector<HTMLElement>(".site-search-overlay")
    const input = overlay?.querySelector<HTMLInputElement>(".site-search-input")
    const closeButton = overlay?.querySelector<HTMLButtonElement>(".site-search-close")
    const prompt = overlay?.querySelector<HTMLElement>(".site-search-prompt")
    const errors = overlay?.querySelector<HTMLElement>(".site-search-errors")
    const errorMessage = overlay?.querySelector<HTMLElement>(".site-search-error-message")
    const retry = overlay?.querySelector<HTMLButtonElement>(".site-search-retry")
    const groups = overlay?.querySelector<HTMLElement>(".site-search-groups")
    const pagesList = overlay?.querySelector<HTMLElement>(
      '[data-group="pages"] .site-search-results',
    )
    const contentList = overlay?.querySelector<HTMLElement>(
      '[data-group="content"] .site-search-results',
    )
    const pagesCount = overlay?.querySelector<HTMLElement>(
      '[data-group="pages"] .site-search-count',
    )
    const contentCount = overlay?.querySelector<HTMLElement>(
      '[data-group="content"] .site-search-count',
    )
    if (
      !button ||
      !buttonText ||
      !overlay ||
      !input ||
      !closeButton ||
      !prompt ||
      !errors ||
      !errorMessage ||
      !retry ||
      !groups ||
      !pagesList ||
      !contentList ||
      !pagesCount ||
      !contentCount
    )
      return () => {}

    let timer: ReturnType<typeof setTimeout> | undefined
    let previousFocus: HTMLElement | null = null
    let connected = true
    const failures = new Set<SiteSearchGroup>()
    const lists = { pages: pagesList, content: contentList }
    const counts = { pages: pagesCount, content: contentCount }
    const batches: Partial<Record<SiteSearchGroup, SiteSearchBatch>> = {}
    const remembered: Partial<Record<SiteSearchGroup, HTMLAnchorElement>> = {}
    const updateButton = () => {
      buttonText.textContent = this.query.trim() || "Search"
    }
    const showErrors = () => {
      errors.hidden = failures.size === 0
      errorMessage.textContent = failures.size
        ? `Could not load ${[...failures].join(" and ")} search. Please retry.`
        : ""
    }
    const invalidate = () => {
      this.generation++
      if (timer !== undefined) clearTimeout(timer)
      timer = undefined
    }
    const close = (restoreFocus = true) => {
      invalidate()
      overlay.hidden = true
      document.documentElement.classList.remove("site-search-scroll-locked")
      // preventScroll to avoid scroll jumps on closing overlay
      if (restoreFocus) previousFocus?.focus({ preventScroll: true })
    }
    const appendResults = (group: SiteSearchGroup, results: SiteSearchResult[]) => {
      const list = lists[group]
      for (const result of results) {
        const link = document.createElement("a")
        link.className = "site-search-result"
        link.href = result.href
        const title = document.createElement("span")
        title.className = "site-search-result-title"
        title.textContent = result.title
        const detail = document.createElement("span")
        detail.className = "site-search-result-detail"
        detail.textContent = result.detail
        link.append(title, detail)
        list.append(link)
      }
    }
    const clearGroup = (group: SiteSearchGroup) => {
      const hadFocus = lists[group].contains(document.activeElement)
      delete batches[group]
      delete remembered[group]
      lists[group].replaceChildren()
      counts[group].textContent = ""
      if (hadFocus) input.focus()
    }
    const failed = (group: SiteSearchGroup, error: unknown, generation: number) => {
      if (!connected || overlay.hidden || generation !== this.generation) return
      console.error(`[SiteSearch] ${group} search failed`, error)
      clearGroup(group)
      failures.add(group)
      showErrors()
    }
    const loadNext = (group: SiteSearchGroup): Promise<boolean> => {
      const batch = batches[group]
      if (!batch || batch.generation !== this.generation || batch.loaded >= batch.total)
        return Promise.resolve(false)
      if (batch.pending) return batch.pending
      const start = batch.loaded
      const end = Math.min(start + BATCH_SIZE, batch.total)
      batch.pending = batch
        .load(start, end)
        .then((results) => {
          if (
            !connected ||
            overlay.hidden ||
            batch.generation !== this.generation ||
            batches[group] !== batch
          )
            return false
          appendResults(group, results)
          batch.loaded = end
          return true
        })
        .catch((error: unknown) => {
          failed(group, error, batch.generation)
          return false
        })
        .finally(() => {
          batch.pending = undefined
          if (
            batches[group] === batch &&
            batch.generation === this.generation &&
            lists[group].clientHeight > 0 &&
            lists[group].scrollHeight <= lists[group].clientHeight
          )
            void loadNext(group)
        })
      return batch.pending
    }
    const showBatch = async (group: SiteSearchGroup, batch: SiteSearchBatch) => {
      const results = await batch.load(0, Math.min(BATCH_SIZE, batch.total))
      if (!connected || overlay.hidden || batch.generation !== this.generation) return
      const hadFocus = lists[group].contains(document.activeElement)
      delete remembered[group]
      lists[group].replaceChildren()
      lists[group].scrollTop = 0
      counts[group].textContent = ` (${batch.total})`
      batches[group] = batch
      batch.loaded = results.length
      if (results.length) appendResults(group, results)
      else {
        const empty = document.createElement("p")
        empty.className = "site-search-empty"
        empty.textContent = "No results."
        lists[group].append(empty)
      }
      if (hadFocus) {
        const first = lists[group].querySelector<HTMLAnchorElement>("a")
        ;(first ?? input).focus()
      }
      if (lists[group].clientHeight > 0 && lists[group].scrollHeight <= lists[group].clientHeight)
        void loadNext(group)
    }
    const run = () => {
      invalidate()
      const query = this.query.trim()
      failures.clear()
      showErrors()
      const canSearch = Array.from(query).length >= 3
      prompt.hidden = canSearch
      groups.hidden = !canSearch
      if (!canSearch) {
        clearGroup("pages")
        clearGroup("content")
        return
      }
      const generation = this.generation
      const current = () => connected && !overlay.hidden && generation === this.generation
      void this.loadPages()
        .then(async (pages) => {
          if (!current()) return
          const base = document.body.dataset.basepath ?? ""
          const matches = searchSitePages(query, pages)
          await showBatch("pages", {
            total: matches.length,
            loaded: 0,
            generation,
            load: async (start, end) =>
              matches.slice(start, end).map((page) => ({
                title: page.title,
                detail: page.filePath.replace(/\.md$/i, ""),
                href: sitePageHref(page.slug, base),
              })),
          })
        })
        .catch((error: unknown) => failed("pages", error, generation))
      void this.loadPagefind()
        .then(async (pagefind) => {
          if (!current()) return
          const response = await pagefind.search(query)
          if (!current()) return
          const matches = response?.results ?? []
          await showBatch("content", {
            total: matches.length,
            loaded: 0,
            generation,
            load: async (start, end) => {
              const results = await Promise.all(
                matches.slice(start, end).map((result) => result.data()),
              )
              return results.map((result) => siteContentResult(result))
            },
          })
        })
        .catch((error: unknown) => failed("content", error, generation))
    }
    const open = () => {
      if (!overlay.hidden) return
      previousFocus =
        document.activeElement instanceof HTMLElement ? document.activeElement : button
      overlay.hidden = false
      document.documentElement.classList.add("site-search-scroll-locked")
      input.value = this.query
      input.focus()
      input.select()
      run()
    }
    const onInput = () => {
      this.query = input.value
      updateButton()
      invalidate()
      if (Array.from(this.query.trim()).length < 3) run()
      else timer = setTimeout(run, 50)
    }
    const onOverlayClick = (event: MouseEvent) => {
      if (event.target === overlay) close()
    }
    const focusResult = (
      group: SiteSearchGroup,
      target: HTMLAnchorElement,
      direction: "up" | "down",
    ) => {
      const list = lists[group]
      target.focus({ preventScroll: true })
      const listRect = list.getBoundingClientRect()
      const targetRect = target.getBoundingClientRect()
      const top = listRect.top + list.clientTop
      const bottom = top + list.clientHeight
      if (direction === "up" && targetRect.top < top) list.scrollTop += targetRect.top - top
      else if (direction === "down" && targetRect.bottom > bottom)
        list.scrollTop += targetRect.bottom - bottom
      else if (targetRect.top < top) list.scrollTop += targetRect.top - top
      else if (targetRect.bottom > bottom) list.scrollTop += targetRect.bottom - bottom
    }
    const onKey = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault()
        if (overlay.hidden) open()
        else close()
        return
      }
      if (overlay.hidden) return
      if (event.key === "Escape") {
        event.preventDefault()
        close()
        return
      }
      const focused = document.activeElement
      if (focused === input && event.key === "ArrowDown") {
        const first =
          pagesList.querySelector<HTMLAnchorElement>("a") ??
          contentList.querySelector<HTMLAnchorElement>("a")
        if (first) {
          event.preventDefault()
          focusResult(pagesList.contains(first) ? "pages" : "content", first, "down")
        }
        return
      }
      if (!(focused instanceof HTMLAnchorElement) || !overlay.contains(focused)) return
      const group: SiteSearchGroup = pagesList.contains(focused) ? "pages" : "content"
      const currentLinks = Array.from(lists[group].querySelectorAll<HTMLAnchorElement>("a"))
      const index = currentLinks.indexOf(focused)
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault()
        const next = index + (event.key === "ArrowUp" ? -1 : 1)
        if (next < 0) input.focus()
        else if (next < currentLinks.length)
          focusResult(group, currentLinks[next], event.key === "ArrowUp" ? "up" : "down")
        else if (event.key === "ArrowDown") {
          void loadNext(group).then((loaded) => {
            if (loaded && document.activeElement === focused) {
              const target = lists[group].querySelectorAll<HTMLAnchorElement>("a")[next]
              if (target) focusResult(group, target, "down")
            }
          })
        }
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const other: SiteSearchGroup = group === "pages" ? "content" : "pages"
        const target = remembered[other] ?? lists[other].querySelector<HTMLAnchorElement>("a")
        if (target) {
          event.preventDefault()
          focusResult(other, target, "down")
        }
      }
    }
    const onClose = () => close()
    const onResultFocus = (event: FocusEvent) => {
      const target = event.target
      if (!(target instanceof HTMLAnchorElement)) return
      if (pagesList.contains(target)) remembered.pages = target
      else if (contentList.contains(target)) remembered.content = target
    }
    const onPagesScroll = () => {
      if (pagesList.scrollHeight - pagesList.scrollTop - pagesList.clientHeight <= SCROLL_THRESHOLD)
        void loadNext("pages")
    }
    const onContentScroll = () => {
      if (
        contentList.scrollHeight - contentList.scrollTop - contentList.clientHeight <=
        SCROLL_THRESHOLD
      )
        void loadNext("content")
    }
    updateButton()
    button.addEventListener("click", open)
    closeButton.addEventListener("click", onClose)
    retry.addEventListener("click", run)
    input.addEventListener("input", onInput)
    overlay.addEventListener("click", onOverlayClick)
    overlay.addEventListener("focusin", onResultFocus)
    pagesList.addEventListener("scroll", onPagesScroll)
    contentList.addEventListener("scroll", onContentScroll)
    document.addEventListener("keydown", onKey)
    return () => {
      connected = false
      close(false)
      button.removeEventListener("click", open)
      closeButton.removeEventListener("click", onClose)
      retry.removeEventListener("click", run)
      input.removeEventListener("input", onInput)
      overlay.removeEventListener("click", onOverlayClick)
      overlay.removeEventListener("focusin", onResultFocus)
      pagesList.removeEventListener("scroll", onPagesScroll)
      contentList.removeEventListener("scroll", onContentScroll)
      document.removeEventListener("keydown", onKey)
    }
  }

  /** Loads and validates the page records once, allowing retries after failures. */
  private loadPages(): Promise<SiteSearchPage[]> {
    if (!this.pages) {
      this.pages = Promise.resolve()
        .then(() => fetch(siteSearchAsset("search-pages.json")))
        .then((response) => {
          if (!response.ok) throw new Error(`Page records returned HTTP ${response.status}`)
          return response.json() as Promise<unknown>
        })
        .then((value) => {
          if (!Array.isArray(value) || !value.every(isSiteSearchPage))
            throw new Error("Invalid page records")
          return value
        })
        .catch((error: unknown) => {
          this.pages = undefined
          throw error
        })
    }
    return this.pages
  }

  /** Imports and configures the generated browser bundle once, allowing retries after failures. */
  private loadPagefind(): Promise<SitePagefind> {
    if (!this.pagefind) {
      this.pagefind = Promise.resolve()
        .then(async () => {
          const url = siteSearchAsset("pagefind.js")
          const module: unknown = await import(url.href)
          if (!isSitePagefindModule(module)) throw new Error("Invalid Pagefind browser API")
          const instance = module.createInstance({
            basePath: new URL(".", url).pathname,
            baseUrl: document.body.dataset.basepath || "/",
          })
          await instance.init()
          return instance
        })
        .catch((error: unknown) => {
          this.pagefind = undefined
          throw error
        })
    }
    return this.pagefind
  }
}

// ============================================================================
// Local Functions

/** Resolves a search asset relative to Quartz's static directory. */
function siteSearchAsset(name: string): URL {
  if (!window.quartzStaticUrl) throw new Error("Quartz static asset URL is unavailable")
  return new URL(`pagefind/${name}`, window.quartzStaticUrl)
}

/** Checks page-list data received across the network boundary. */
function isSiteSearchPage(value: unknown): value is SiteSearchPage {
  return (
    typeof value === "object" &&
    value !== null &&
    "slug" in value &&
    typeof value.slug === "string" &&
    "filePath" in value &&
    typeof value.filePath === "string" &&
    "title" in value &&
    typeof value.title === "string"
  )
}

/** Checks the generated Pagefind module before calling its browser API. */
function isSitePagefindModule(value: unknown): value is SitePagefindModule {
  return (
    typeof value === "object" &&
    value !== null &&
    "createInstance" in value &&
    typeof value.createInstance === "function"
  )
}

/** Converts a public Quartz slug into a deployment-relative page URL. */
function sitePageHref(slug: string, base: string): string {
  const simple = simplifySlug(slug)
  return `${base}/${simple === "/" ? "" : simple.split("/").map(encodeURIComponent).join("/")}`
}

/** Validates and converts a Pagefind result to a safe same-site link and plain text. */
function siteContentResult(value: unknown): SiteSearchResult {
  if (
    typeof value !== "object" ||
    value === null ||
    !("url" in value) ||
    typeof value.url !== "string" ||
    !("meta" in value) ||
    typeof value.meta !== "object" ||
    value.meta === null ||
    !("title" in value.meta) ||
    typeof value.meta.title !== "string" ||
    !("plain_excerpt" in value) ||
    typeof value.plain_excerpt !== "string"
  )
    throw new Error("Invalid Pagefind result")
  const url = new URL(value.url, document.baseURI)
  if (url.origin !== window.location.origin || !["http:", "https:"].includes(url.protocol))
    throw new Error("Pagefind returned an external URL")
  return { title: value.meta.title, detail: value.plain_excerpt, href: url.href }
}
