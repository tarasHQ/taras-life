/** Checks the initial scroll-restoration guard and its failure timeout. */
import assert from "node:assert/strict"
import test from "node:test"
import { FixScrollRestoration } from "./FixScrollRestoration.ts"

/** Supplies the document and timer operations used by the guard. */
function restorationFixture(state, initialOpacity = "", initialPriority = "") {
  const doc = new EventTarget()
  let opacity = initialOpacity
  let priority = initialPriority
  let pendingTimeout
  let timeoutDelay
  const style = {
    getPropertyValue: () => opacity,
    getPropertyPriority: () => priority,
    setProperty: (_name, value, nextPriority) => {
      opacity = value
      priority = nextPriority
    },
    removeProperty: () => {
      opacity = ""
      priority = ""
    },
  }
  const documentStub = Object.assign(doc, { documentElement: { style } })
  const view = {
    history: { state },
    setTimeout: (callback, delay) => {
      pendingTimeout = callback
      timeoutDelay = delay
      return 1
    },
    clearTimeout: () => {
      pendingTimeout = undefined
    },
  }
  return {
    doc,
    guard: new FixScrollRestoration(documentStub, view),
    opacity: () => opacity,
    priority: () => priority,
    delay: () => timeoutDelay,
    timeout: () => pendingTimeout?.(),
    hasTimeout: () => pendingTimeout !== undefined,
  }
}

test("saved scroll position stays hidden until initial navigation completes", () => {
  const fixture = restorationFixture({ scrollY: 400 }, "0.8", "important")
  fixture.guard.start()
  assert.equal(fixture.opacity(), "0")
  assert.equal(fixture.priority(), "important")
  assert.equal(fixture.delay(), 1500)

  fixture.doc.dispatchEvent(new Event("nav"))
  assert.equal(fixture.opacity(), "0.8")
  assert.equal(fixture.priority(), "important")
  assert.equal(fixture.hasTimeout(), false)

  fixture.doc.dispatchEvent(new Event("nav"))
  assert.equal(fixture.opacity(), "0.8")
})

test("timeout reveals the page if Quartz does not finish initialization", () => {
  const fixture = restorationFixture({ scrollY: 400 })
  fixture.guard.start()
  fixture.timeout()
  assert.equal(fixture.opacity(), "")
  assert.equal(fixture.hasTimeout(), false)
  fixture.doc.dispatchEvent(new Event("nav"))
  assert.equal(fixture.opacity(), "")
})

test("pages without a valid saved position are never hidden", () => {
  for (const state of [
    null,
    {},
    { scrollY: 0 },
    { scrollY: -1 },
    { scrollY: "400" },
    { scrollY: NaN },
  ]) {
    const fixture = restorationFixture(state)
    fixture.guard.start()
    assert.equal(fixture.opacity(), "")
    assert.equal(fixture.hasTimeout(), false)
  }
})
