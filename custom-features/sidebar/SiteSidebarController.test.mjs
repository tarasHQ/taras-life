/** Checks mobile sidebar interactions and per-page listener cleanup. */
import assert from "node:assert/strict"
import test from "node:test"
import { setupSiteSidebar } from "./SiteSidebarController.ts"

/** Supplies the browser operations used by the sidebar controller. */
function sidebarFixture() {
  const doc = new EventTarget()
  const button = new EventTarget()
  const media = Object.assign(new EventTarget(), { matches: true })
  const values = new Set()
  const classList = {
    add: (name) => values.add(name),
    remove: (name) => values.delete(name),
    contains: (name) => values.has(name),
    toggle: (name) => {
      if (values.has(name)) {
        values.delete(name)
        return false
      }
      values.add(name)
      return true
    },
  }
  let searchActive = false
  let panelPresent = true
  let controlPresent = true
  const sidebar = {
    classList,
    querySelector: (selector) => {
      if (selector === ".left-sidebar-panel") return panelPresent ? {} : null
      return null
    },
  }
  const attributes = new Map()
  const control = Object.assign(button, {
    setAttribute: (name, value) => attributes.set(name, value),
  })
  const controlStates = new Set()
  const controls = {
    classList: {
      add: (name) => controlStates.add(name),
      remove: (name) => controlStates.delete(name),
      toggle: (name, enabled) => (enabled ? controlStates.add(name) : controlStates.delete(name)),
    },
  }
  let nextFrame = 0
  const frames = new Map()
  const view = {
    matchMedia: () => media,
    requestAnimationFrame: (callback) => {
      const id = ++nextFrame
      frames.set(id, callback)
      return id
    },
    cancelAnimationFrame: (id) => frames.delete(id),
  }
  const documentStub = Object.assign(doc, {
    querySelector: (selector) => {
      if (selector === ".site-search-overlay:not([hidden])") return searchActive ? {} : null
      if (selector === ".left-sidebar-toggle") return controlPresent ? control : null
      if (selector === ".site-floating-controls") return controls
      if (selector === ".left.sidebar") return sidebar
      return null
    },
  })
  return {
    doc,
    button,
    media,
    classList,
    attributes,
    controlStates,
    search: (active) => (searchActive = active),
    panel: (present) => (panelPresent = present),
    control: (present) => (controlPresent = present),
    frame: () => {
      const pending = [...frames.values()]
      frames.clear()
      pending.forEach((callback) => callback())
    },
    pendingFrames: () => frames.size,
    setup: () => setupSiteSidebar(documentStub, view),
  }
}

/** Dispatches an Escape key event to the simulated document. */
function escapeSidebar(doc) {
  const event = new Event("keydown")
  Object.defineProperty(event, "key", { value: "Escape" })
  doc.dispatchEvent(event)
}

test("sidebar toggles, respects Search, and resets on navigation, resize, and cleanup", () => {
  const fixture = sidebarFixture()
  const cleanup = fixture.setup()
  assert.equal(fixture.classList.contains("sidebar-ready"), true)
  fixture.button.dispatchEvent(new Event("click"))
  assert.equal(fixture.classList.contains("is-mobile-open"), true)
  assert.equal(fixture.attributes.get("aria-expanded"), "true")
  assert.equal(fixture.controlStates.has("is-mobile-open"), true)
  assert.equal(fixture.classList.contains("has-mobile-transition"), true)

  fixture.search(true)
  escapeSidebar(fixture.doc)
  assert.equal(fixture.classList.contains("is-mobile-open"), true)
  fixture.search(false)
  escapeSidebar(fixture.doc)
  assert.equal(fixture.classList.contains("is-mobile-open"), false)
  assert.equal(fixture.attributes.get("aria-expanded"), "false")
  assert.equal(fixture.controlStates.has("is-mobile-open"), false)

  fixture.button.dispatchEvent(new Event("click"))
  fixture.doc.dispatchEvent(new Event("prenav"))
  assert.equal(fixture.classList.contains("is-mobile-open"), false)
  assert.equal(fixture.classList.contains("has-mobile-transition"), false)

  fixture.button.dispatchEvent(new Event("click"))
  fixture.media.matches = false
  fixture.media.dispatchEvent(new Event("change"))
  assert.equal(fixture.classList.contains("is-mobile-open"), false)
  fixture.button.dispatchEvent(new Event("click"))
  assert.equal(fixture.classList.contains("is-mobile-open"), false)

  fixture.media.matches = true
  fixture.button.dispatchEvent(new Event("click"))
  cleanup()
  assert.equal(fixture.classList.contains("is-mobile-open"), false)
  assert.equal(fixture.classList.contains("has-mobile-transition"), false)
  assert.equal(fixture.classList.contains("sidebar-ready"), false)
  fixture.button.dispatchEvent(new Event("click"))
  assert.equal(fixture.classList.contains("is-mobile-open"), false)

  const cleanupAgain = fixture.setup()
  fixture.button.dispatchEvent(new Event("click"))
  assert.equal(fixture.classList.contains("is-mobile-open"), true)
  cleanupAgain()
})

test("layout transitions wait for setup and are disabled before navigation", () => {
  const fixture = sidebarFixture()
  const cleanup = fixture.setup()
  assert.equal(fixture.controlStates.has("layout-transitions-ready"), false)
  fixture.frame()
  assert.equal(fixture.controlStates.has("layout-transitions-ready"), false)
  fixture.frame()
  assert.equal(fixture.controlStates.has("layout-transitions-ready"), true)

  fixture.doc.dispatchEvent(new Event("prenav"))
  assert.equal(fixture.controlStates.has("layout-transitions-ready"), false)
  cleanup()

  const cleanupAgain = fixture.setup()
  fixture.frame()
  assert.equal(fixture.pendingFrames(), 1)
  fixture.doc.dispatchEvent(new Event("prenav"))
  assert.equal(fixture.pendingFrames(), 0)
  fixture.frame()
  assert.equal(fixture.controlStates.has("layout-transitions-ready"), false)
  cleanupAgain()
})

test("missing controls or panel leave the sidebar uninitialized", () => {
  const fixture = sidebarFixture()
  fixture.control(false)
  fixture.setup()()
  fixture.control(true)
  fixture.panel(false)
  fixture.setup()()
  fixture.button.dispatchEvent(new Event("click"))
  assert.equal(fixture.classList.contains("sidebar-ready"), false)
  assert.equal(fixture.classList.contains("is-mobile-open"), false)
})
