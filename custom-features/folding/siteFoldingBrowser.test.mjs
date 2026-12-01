/** Checks folding interactions without depending on a browser DOM package. */
import assert from "node:assert/strict"
import test from "node:test"
import { reconcileSiteFoldingFragment, setupSiteFolding } from "./siteFoldingBrowser.ts"

/** Supplies the element operations used by the folding browser code. */
class TestElement {
  parentElement = null
  children = []
  attributes = new Map()

  constructor(tagName, ...classes) {
    this.tagName = tagName
    const names = new Set(classes)
    this.classList = {
      contains: (name) => names.has(name),
      [Symbol.iterator]: () => names.values(),
    }
  }

  append(...children) {
    for (const child of children) {
      child.parentElement = this
      this.children.push(child)
    }
  }

  get nextElementSibling() {
    const siblings = this.parentElement?.children ?? []
    return siblings[siblings.indexOf(this) + 1] ?? null
  }

  closest(selector) {
    let node = this
    while (node) {
      if (
        (selector === '.fold-content[hidden="until-found"]' &&
          node.classList.contains("fold-content") &&
          node.getAttribute("hidden") === "until-found") ||
        (selector === ".fold-content" && node.classList.contains("fold-content")) ||
        (selector === "li" && node.tagName === "li") ||
        (selector === ".fold-list-guide" && node.classList.contains("fold-list-guide")) ||
        (selector === "button.fold-toggle" &&
          node.tagName === "button" &&
          node.classList.contains("fold-toggle"))
      )
        return node
      node = node.parentElement
    }
    return null
  }

  querySelectorAll(selector) {
    assert.equal(selector, "button.fold-toggle")
    return this.children.flatMap((child) => [
      ...(child.tagName === "button" && child.classList.contains("fold-toggle") ? [child] : []),
      ...child.querySelectorAll(selector),
    ])
  }

  setAttribute(name, value) {
    this.attributes.set(name, value)
  }
  getAttribute(name) {
    return this.attributes.get(name) ?? null
  }
  hasAttribute(name) {
    return this.attributes.has(name)
  }
  removeAttribute(name) {
    this.attributes.delete(name)
  }
}

/** Provides a button class for the browser's native type checks. */
class TestButton extends TestElement {
  constructor(...classes) {
    super("button", "fold-toggle", ...classes)
  }
}

/** Dispatches a document event originating from a simulated element. */
function dispatchFrom(document, type, target) {
  const event = new Event(type)
  Object.defineProperty(event, "target", { value: target })
  document.dispatchEvent(event)
}

test("manual animation handles interruptions, immediate navigation, and reduced motion", () => {
  const names = ["Element", "HTMLElement", "HTMLButtonElement"]
  const originals = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name))
  Object.defineProperty(globalThis, "Element", { value: TestElement, configurable: true })
  Object.defineProperty(globalThis, "HTMLElement", { value: TestElement, configurable: true })
  Object.defineProperty(globalThis, "HTMLButtonElement", { value: TestButton, configurable: true })
  try {
    const page = new TestElement("main")
    const heading = new TestElement("h2")
    const button = new TestButton()
    const body = new TestElement("div", "fold-content")
    const target = new TestElement("span")
    page.append(heading, body)
    heading.append(button)
    body.append(target)
    let height = 100
    let reducedMotion = false
    const created = []
    body.getBoundingClientRect = () => ({ height })
    body.animate = (frames, options) => {
      const animation = { frames, options, cancelled: false, onfinish: null }
      animation.cancel = () => {
        animation.cancelled = true
        height = 100
      }
      created.push(animation)
      return animation
    }
    const view = Object.assign(new EventTarget(), {
      matchMedia: () => ({ matches: reducedMotion }),
    })
    const document = Object.assign(new EventTarget(), {
      defaultView: view,
      querySelectorAll: (selector) => page.querySelectorAll(selector),
    })
    const cleanup = setupSiteFolding(document)

    dispatchFrom(document, "click", button)
    assert.equal(button.getAttribute("aria-expanded"), "false")
    assert.equal(body.hasAttribute("hidden"), false)
    assert.equal(created[0].options.duration, 200)
    assert.ok(created[0].frames.every((frame) => frame.clipPath === "inset(0 -100vmax)"))
    assert.ok(created[0].frames.every((frame) => frame.overflowY === "clip"))
    height = 40
    dispatchFrom(document, "click", button)
    assert.equal(created[0].cancelled, true)
    assert.equal(created[1].frames[0].height, "40px")
    created[1].onfinish()
    assert.equal(body.hasAttribute("hidden"), false)

    height = 100
    dispatchFrom(document, "click", button)
    const fragmentEvent = new Event("beforefragmentscroll")
    Object.defineProperty(fragmentEvent, "detail", { value: { target } })
    document.dispatchEvent(fragmentEvent)
    assert.equal(created[2].cancelled, true)
    assert.equal(button.getAttribute("aria-expanded"), "true")
    assert.equal(body.hasAttribute("hidden"), false)

    dispatchFrom(document, "click", button)
    created[3].onfinish()
    assert.equal(body.getAttribute("hidden"), "until-found")
    reducedMotion = true
    dispatchFrom(document, "click", button)
    assert.equal(body.hasAttribute("hidden"), false)
    assert.equal(created.length, 4)
    reducedMotion = false
    dispatchFrom(document, "click", button)
    cleanup()
    assert.equal(created[4].cancelled, true)
    assert.equal(body.getAttribute("hidden"), "until-found")
  } finally {
    for (const [index, name] of names.entries()) {
      if (originals[index]) Object.defineProperty(globalThis, name, originals[index])
      else Reflect.deleteProperty(globalThis, name)
    }
  }
})

test("controls wrapped headings and nested list folds independently and synchronizes Find", () => {
  const originals = ["Element", "HTMLElement", "HTMLButtonElement"].map((name) =>
    Object.getOwnPropertyDescriptor(globalThis, name),
  )
  Object.defineProperty(globalThis, "Element", { value: TestElement, configurable: true })
  Object.defineProperty(globalThis, "HTMLElement", { value: TestElement, configurable: true })
  Object.defineProperty(globalThis, "HTMLButtonElement", { value: TestButton, configurable: true })
  try {
    const page = new TestElement("main")
    const wrapper = new TestElement("div", "el-h2")
    const heading = new TestElement("h2")
    const headingButton = new TestButton()
    const headingBody = new TestElement("div", "fold-content")
    const item = new TestElement("li")
    const label = new TestElement("p")
    const listButton = new TestButton("fold-toggle-list")
    const listBody = new TestElement("div", "fold-content", "fold-list-content")
    const guide = new TestElement("span", "fold-list-guide")
    const otherHeading = new TestElement("h2")
    const otherButton = new TestButton()
    const otherBody = new TestElement("div", "fold-content")
    page.append(wrapper, headingBody, otherHeading, otherBody)
    wrapper.append(heading)
    heading.append(headingButton)
    headingBody.append(item)
    item.append(label, listBody)
    label.append(listButton)
    const target = new TestElement("span")
    let scrolls = 0
    target.scrollIntoView = () => scrolls++
    listBody.append(guide, target)
    otherHeading.append(otherButton)
    listBody.setAttribute("hidden", "until-found")
    otherBody.setAttribute("hidden", "until-found")
    const document = Object.assign(new EventTarget(), {
      querySelectorAll: (selector) => page.querySelectorAll(selector),
      getElementById: (id) => (id === "destination" ? target : null),
    })
    const cleanup = setupSiteFolding(document)
    assert.equal(headingButton.getAttribute("aria-expanded"), "true")
    assert.equal(listButton.getAttribute("aria-expanded"), "false")

    dispatchFrom(document, "click", headingButton)
    assert.equal(headingBody.getAttribute("hidden"), "until-found")
    dispatchFrom(document, "click", headingButton)
    assert.equal(headingBody.hasAttribute("hidden"), false)
    assert.equal(listBody.getAttribute("hidden"), "until-found")
    assert.equal(otherBody.getAttribute("hidden"), "until-found")

    dispatchFrom(document, "beforematch", listBody)
    assert.equal(listButton.getAttribute("aria-expanded"), "true")
    assert.equal(listButton.getAttribute("aria-label"), "Collapse section")
    // The browser removes hidden after dispatching beforematch.
    listBody.removeAttribute("hidden")
    dispatchFrom(document, "click", guide)
    assert.equal(listBody.getAttribute("hidden"), "until-found")
    assert.equal(listButton.getAttribute("aria-expanded"), "false")
    dispatchFrom(document, "click", listButton)
    assert.equal(listBody.hasAttribute("hidden"), false)

    dispatchFrom(document, "click", headingButton)
    dispatchFrom(document, "click", listButton)
    const fragmentEvent = new Event("beforefragmentscroll")
    Object.defineProperty(fragmentEvent, "detail", { value: { target } })
    document.dispatchEvent(fragmentEvent)
    assert.equal(headingBody.hasAttribute("hidden"), false)
    assert.equal(listBody.hasAttribute("hidden"), false)
    assert.equal(otherBody.getAttribute("hidden"), "until-found")
    assert.equal(scrolls, 0)

    dispatchFrom(document, "click", headingButton)
    dispatchFrom(document, "click", listButton)
    reconcileSiteFoldingFragment(document, "#destination", { scrollY: 0 })
    assert.equal(headingBody.getAttribute("hidden"), "until-found")
    assert.equal(listBody.getAttribute("hidden"), "until-found")
    assert.equal(scrolls, 0)
    reconcileSiteFoldingFragment(document, "#destination", null)
    assert.equal(headingBody.hasAttribute("hidden"), false)
    assert.equal(listBody.hasAttribute("hidden"), false)
    assert.equal(otherBody.getAttribute("hidden"), "until-found")
    assert.equal(scrolls, 1)
    reconcileSiteFoldingFragment(document, "#destination", null)
    reconcileSiteFoldingFragment(document, "#%invalid", null)
    assert.equal(scrolls, 1)

    cleanup()
    dispatchFrom(document, "click", headingButton)
    assert.equal(headingBody.hasAttribute("hidden"), false)
  } finally {
    for (const [index, name] of ["Element", "HTMLElement", "HTMLButtonElement"].entries()) {
      if (originals[index]) Object.defineProperty(globalThis, name, originals[index])
      else Reflect.deleteProperty(globalThis, name)
    }
  }
})
