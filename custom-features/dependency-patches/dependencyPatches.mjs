/** Defines and safely applies exact-match changes to installed dependencies. */
import { readFile, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"

const attachmentOriginal = `const attachment = [
                    ".jxl",
                    ".png",
                    ".jpg",
                    ".jpeg",
                    ".gif",
                    ".bmp",
                    ".webp",
                    ".svg",`
const attachmentPatched = attachmentOriginal.replace(
  '                    ".svg",',
  '                    ".avif",\n                    ".svg",',
)
const imagesOriginal =
  'var imageExtensions = [".jxl", ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".webp"];'
const imagesPatched =
  'var imageExtensions = [".jxl", ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".webp", ".avif"];'

export const dependencyPatches = [
  {
    name: "Obsidian AVIF embeds",
    packageName: "@quartz-community/obsidian-flavored-markdown",
    replacements: [
      { name: "attachment extensions", original: attachmentOriginal, patched: attachmentPatched },
      { name: "image extensions", original: imagesOriginal, patched: imagesPatched },
    ],
  },
]

/** Returns a fully patched string, or rejects unexpected and partially patched content. */
export function applyDependencyPatch(source, patch) {
  const states = patch.replacements.map((replacement) => {
    const originals = source.split(replacement.original).length - 1
    const patched = source.split(replacement.patched).length - 1
    if (originals === 1 && patched === 0) return "original"
    if (originals === 0 && patched === 1) return "patched"
    throw new Error(
      `${patch.name}: unexpected ${replacement.name} (found ${originals} original and ${patched} patched matches); inspect the installed dependency before updating the patch`,
    )
  })

  if (states.every((state) => state === "patched")) return source
  if (!states.every((state) => state === "original")) {
    throw new Error(`${patch.name}: dependency is partially patched; reinstall it before retrying`)
  }

  return patch.replacements.reduce(
    (content, replacement) => content.replace(replacement.original, replacement.patched),
    source,
  )
}

/** Resolves the dependency's ES module entry point to a local file path. */
export function resolveDependencyEntry(packageName) {
  return fileURLToPath(import.meta.resolve(packageName))
}

/** Resolves, validates, and updates each registered dependency entry point. */
export async function applyDependencyPatches(patches = dependencyPatches) {
  for (const patch of patches) {
    let entry
    try {
      entry = resolveDependencyEntry(patch.packageName)
      const source = await readFile(entry, "utf8")
      const result = applyDependencyPatch(source, patch)
      if (result !== source) await writeFile(entry, result, "utf8")
      console.log(
        `[dependency patches] ${patch.name}: ${result === source ? "already applied" : "applied"}`,
      )
    } catch (error) {
      throw new Error(
        `[dependency patches] ${patch.name}: could not patch ${entry ?? patch.packageName}`,
        {
          cause: error,
        },
      )
    }
  }
}
