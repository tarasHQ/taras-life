/** Keeps Quartz's theme state and the browser's theme color in sync. */

// ============================================================================

const colorScheme = window.matchMedia("(prefers-color-scheme: dark)")

/** Reads the saved theme when browser storage is available. */
function readSavedTheme(): string | null {
  try {
    return localStorage.getItem("theme")
  } catch (error) {
    console.warn("[SiteDarkmode] Could not read the saved theme:", error)
    return null
  }
}

/** Saves the selected theme when browser storage is available. */
function saveTheme(theme: string): void {
  try {
    localStorage.setItem("theme", theme)
  } catch (error) {
    console.warn("[SiteDarkmode] Could not save the theme:", error)
  }
}

/** Reflects the current header color in browser metadata without duplicating it. */
function syncBrowserColor(): void {
  const color = getComputedStyle(document.documentElement)
    .getPropertyValue("--site-header-background")
    .trim()
  if (!color) return

  const current = document.head.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"][data-site-theme-color]',
  )
  if (current?.content === color) return

  const meta = document.createElement("meta")
  meta.name = "theme-color"
  meta.content = color
  meta.dataset.siteThemeColor = ""
  meta.dataset.persist = ""
  if (current) {
    current.replaceWith(meta)
  } else {
    document.head.appendChild(meta)
  }
}

/** Keeps Quartz-compatible body classes aligned with the root theme. */
function syncBodyTheme(): void {
  const theme = document.documentElement.getAttribute("saved-theme") ?? "light"
  document.body?.classList.remove("theme-dark", "theme-light")
  document.body?.classList.add(`theme-${theme}`)
}

/** Applies and saves a theme, then notifies Quartz-compatible listeners. */
function applyTheme(theme: "light" | "dark"): void {
  document.documentElement.setAttribute("saved-theme", theme)
  saveTheme(theme)
  syncBodyTheme()
  syncBrowserColor()
  document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }))
}

const savedTheme = readSavedTheme()
document.documentElement.setAttribute(
  "saved-theme",
  savedTheme ?? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"),
)
syncBrowserColor()

colorScheme.addEventListener("change", (event) => {
  applyTheme(event.matches ? "dark" : "light")
})

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest(".site-darkmode")) return
  applyTheme(document.documentElement.getAttribute("saved-theme") === "dark" ? "light" : "dark")
})

document.addEventListener("nav", () => {
  syncBodyTheme()
  syncBrowserColor()
})

document.addEventListener("render", () => {
  syncBodyTheme()
  syncBrowserColor()
})
