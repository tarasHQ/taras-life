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
    toggle: (name) => (values.has(name) ? values.delete(name) : values.add(name)),
  }
  let searchActive = false
  let panelPresent = true
  let controlPresent = true
  const sidebar = {
    classList,
    querySelector: (selector) => {
      if (selector === ".left-sidebar-panel") return panelPresent ? {} : null
      if (selector === ".search-container.active") return searchActive ? {} : null
      return null
    },
  }
  const control = Object.assign(button, { closest: () => sidebar })
  const documentStub = Object.assign(doc, {
    querySelector: () => (controlPresent ? control : null),
  })
  return {
    doc,
    button,
    media,
    classList,
    search: (active) => (searchActive = active),
    panel: (present) => (panelPresent = present),
    control: (present) => (controlPresent = present),
    setup: () => setupSiteSidebar(documentStub, { matchMedia: () => media }),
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
  assert.equal(fixture.classList.contains("has-mobile-transition"), true)

  fixture.search(true)
  escapeSidebar(fixture.doc)
  assert.equal(fixture.classList.contains("is-mobile-open"), true)
  fixture.search(false)
  escapeSidebar(fixture.doc)
  assert.equal(fixture.classList.contains("is-mobile-open"), false)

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
