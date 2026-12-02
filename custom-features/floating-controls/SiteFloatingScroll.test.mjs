/** Checks floating scroll destinations, interruptions, and cleanup. */
import assert from "node:assert/strict"
import test from "node:test"
import { SiteFloatingScroll } from "./SiteFloatingScroll.ts"

/** Supplies a page with an article ending above extra footer content. */
function scrollFixture() {
  const up = new EventTarget()
  const down = new EventTarget()
  const doc = new EventTarget()
  const view = new EventTarget()
  const calls = []
  const windowStub = Object.assign(view, {
    scrollY: 0,
    innerHeight: 800,
    getComputedStyle: () => ({ marginTop: "32px" }),
    scrollTo: (options) => calls.push(options),
  })
  const marker = { getBoundingClientRect: () => ({ top: 2032 - windowStub.scrollY }) }
  const documentStub = Object.assign(doc, {
    scrollingElement: { scrollHeight: 3200 },
    querySelector: (selector) => {
      if (selector === ".site-floating-up") return up
      if (selector === ".site-floating-down") return down
      if (selector === "[data-article-end]") return marker
      return null
    },
  })
  return {
    up,
    down,
    doc,
    view: windowStub,
    calls,
    connect: () => new SiteFloatingScroll(documentStub, windowStub).connect(),
  }
}

test("down targets article end, then page bottom even during the first scroll", () => {
  const fixture = scrollFixture()
  const cleanup = fixture.connect()
  fixture.down.dispatchEvent(new Event("click"))
  assert.deepEqual(fixture.calls.at(-1), { top: 1200, behavior: "smooth" })
  fixture.down.dispatchEvent(new Event("click"))
  assert.deepEqual(fixture.calls.at(-1), { top: 2400, behavior: "smooth" })
  cleanup()
})

test("scroll completion resets the pending action before a new jump", () => {
  const fixture = scrollFixture()
  const cleanup = fixture.connect()
  fixture.down.dispatchEvent(new Event("click"))
  fixture.view.dispatchEvent(new Event("scrollend"))
  fixture.down.dispatchEvent(new Event("click"))
  assert.deepEqual(fixture.calls.at(-1), { top: 1200, behavior: "smooth" })
  cleanup()
})

test("manual position, interrupted scroll, top and cleanup", () => {
  const fixture = scrollFixture()
  const cleanup = fixture.connect()
  fixture.view.scrollY = 1198
  fixture.down.dispatchEvent(new Event("click"))
  assert.deepEqual(fixture.calls.at(-1), { top: 2400, behavior: "smooth" })
  fixture.view.scrollY = 300
  fixture.down.dispatchEvent(new Event("click"))
  fixture.view.dispatchEvent(new Event("wheel"))
  fixture.down.dispatchEvent(new Event("click"))
  assert.deepEqual(fixture.calls.at(-1), { top: 1200, behavior: "smooth" })
  fixture.up.dispatchEvent(new Event("click"))
  assert.deepEqual(fixture.calls.at(-1), { top: 0, behavior: "smooth" })
  const count = fixture.calls.length
  cleanup()
  fixture.down.dispatchEvent(new Event("click"))
  assert.equal(fixture.calls.length, count)
})
