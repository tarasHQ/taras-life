/** Applies registered dependency changes after npm installs the project. */
import { applyDependencyPatches } from "./dependencyPatches.mjs"

try {
  await applyDependencyPatches()
} catch (error) {
  console.error(error)
  process.exitCode = 1
}
