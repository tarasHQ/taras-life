/** Protects exact-match dependency patches against unsafe or incomplete changes. */
import assert from "node:assert/strict"
import { stat } from "node:fs/promises"
import test from "node:test"
import {
  applyDependencyPatch,
  dependencyPatches,
  resolveDependencyEntry,
} from "./dependencyPatches.mjs"

const patch = dependencyPatches[0]
const original = patch.replacements.map((replacement) => replacement.original).join("\n")

test("dependency patches resolve the installed ES module entry point", async () => {
  const entry = resolveDependencyEntry(patch.packageName)
  assert.ok((await stat(entry)).isFile())
})

test("dependency patch applies each replacement and is safe to repeat", () => {
  const result = applyDependencyPatch(original, patch)
  for (const replacement of patch.replacements) {
    assert.ok(result.includes(replacement.patched), replacement.name)
  }
  assert.equal(applyDependencyPatch(result, patch), result)
})

test("dependency patch rejects missing, duplicate, and partially patched snippets", () => {
  assert.throws(() => applyDependencyPatch("unexpected source", patch), /unexpected/)
  assert.throws(() => applyDependencyPatch(`${original}\n${original}`, patch), /unexpected/)
  const partial = original.replace(patch.replacements[0].original, patch.replacements[0].patched)
  assert.throws(() => applyDependencyPatch(partial, patch), /partially patched/)
})
