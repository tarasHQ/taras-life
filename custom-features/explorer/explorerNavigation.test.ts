/** Checks the flat Explorer's entry selection, labels, destinations, ordering, and icon metadata. */
import assert from "node:assert/strict"
import test from "node:test"
import type { QuartzPluginData } from "../../quartz/plugins/vfile"
import { isFilePath, isFullSlug, slugifyFilePath } from "../../quartz/util/path"
import { buildExplorerNavigation } from "./explorerNavigation"

// ============================================================================

test("selects only Home and matching immediate-folder entry pages", () => {
  const files = [
    page("index.md"),
    page("@system/_@SYSTEM.MD"),
    page("_static/__static.md"),
    page("R&D!/_r&d!.md"),
    page("My Folder/_my folder.md"),
    page("@system/projects/_projects.md"),
    page("@system/index.md"),
    page("@system/ordinary.md"),
    page("@system/_system.md"),
    page("_@system.md"),
    page("404.md"),
    page("data.base"),
    {},
    { relativePath: page("Missing/_Missing.md").relativePath },
    { slug: page("Missing/_Missing.md").slug },
  ]

  const entries = buildExplorerNavigation(files)
  assert.deepEqual(
    entries.map((entry) => entry.relativePath).sort(),
    [
      "index.md",
      "@system/_@SYSTEM.MD",
      "_static/__static.md",
      "R&D!/_r&d!.md",
      "My Folder/_my folder.md",
    ].sort(),
  )
  assert.deepEqual(
    entries
      .filter((entry) => entry.kind === "section")
      .map((entry) => entry.label)
      .sort(),
    ["@SYSTEM", "_static", "r&d!", "my folder"].sort(),
  )
})

test("sorts displayed titles, preserves published destinations, and puts Home last", () => {
  const files = [
    page("A/_A.md", { title: "Zulu" }),
    page("index.md", { title: "First" }, "published-home"),
    page("Z/_Z.md", { title: "Alpha" }, "published/landing"),
    page("B/_B.md", { title: "_B" }),
  ]
  const entries = buildExplorerNavigation(files)

  assert.deepEqual(
    entries.map(({ label, slug, kind }) => ({ label, slug, kind })),
    [
      { label: "Alpha", slug: "published/landing", kind: "section" },
      { label: "B", slug: files[3].slug, kind: "section" },
      { label: "Zulu", slug: files[0].slug, kind: "section" },
      { label: "Home", slug: "published-home", kind: "home" },
    ],
  )
  assert.deepEqual(
    files.map((file) => file.frontmatter?.title),
    ["Zulu", "First", "Alpha", "_B"],
  )
})

test("uses filename fallbacks, retains differently cased titles, and breaks ties by source path", () => {
  const plain = page("Plain/_Plain.md")
  delete plain.frontmatter
  const entries = buildExplorerNavigation([
    page("Z/_Z.md", { title: "Shared" }),
    plain,
    page("A/_A.md", { title: "Shared" }),
    page("System/_System.md", { title: "_SYSTEM" }),
  ])

  assert.equal(
    entries.find((entry) => entry.relativePath === "System/_System.md")?.label,
    "_SYSTEM",
  )
  assert.deepEqual(
    entries
      .filter((entry) => entry.label !== "_SYSTEM")
      .map(({ relativePath, label }) => ({ relativePath, label })),
    [
      { relativePath: "Plain/_Plain.md", label: "Plain" },
      { relativePath: "A/_A.md", label: "Shared" },
      { relativePath: "Z/_Z.md", label: "Shared" },
    ],
  )
})

test("distinguishes missing icon metadata from supplied values without excluding pages", () => {
  const entries = buildExplorerNavigation([
    page("Absent/_Absent.md"),
    page("Selected/_Selected.md", { title: "", icon: "stone" }),
    page("Null/_Null.md", { title: "", icon: null }),
    page("Unknown/_Unknown.md", { title: "", icon: "unrecognized" }),
    page("Invalid/_Invalid.md", { title: "", icon: false }),
  ])

  assert.deepEqual(
    entries.map(({ label, icon }) => ({ label, icon })),
    [
      { label: "Absent", icon: { supplied: false } },
      { label: "Invalid", icon: { supplied: true, value: false } },
      { label: "Null", icon: { supplied: true, value: null } },
      { label: "Selected", icon: { supplied: true, value: "stone" } },
      { label: "Unknown", icon: { supplied: true, value: "unrecognized" } },
    ],
  )
})

// ============================================================================
// Local Functions

/** Creates a processed-page fixture with validated source and published paths. */
function page(
  relativePath: string,
  frontmatter: { title: string; [key: string]: unknown } = { title: "" },
  publishedSlug?: string,
): QuartzPluginData {
  assert.ok(isFilePath(relativePath))
  const slug = publishedSlug ?? slugifyFilePath(relativePath)
  assert.ok(isFullSlug(slug))
  return { relativePath, slug, frontmatter }
}
