/** Defines the Obsidian plugin's AVIF embed support patch. */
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

export const obsidianAvifEmbeds = {
  name: "Obsidian AVIF embeds",
  packageName: "@quartz-community/obsidian-flavored-markdown",
  replacements: [
    { name: "attachment extensions", original: attachmentOriginal, patched: attachmentPatched },
    { name: "image extensions", original: imagesOriginal, patched: imagesPatched },
  ],
}
