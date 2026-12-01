/** Prevents the Obsidian plugin from generating vendored folding indicators. */
const collapseIndicatorsOriginal = `    htmlPlugins() {
      const plugins = [rehypeRaw];
      plugins.push([
        rehypeObsidian,
        {
          blockReferences: opts.parseBlockReferences,
          youTubeEmbed: opts.enableYouTubeEmbed,
          tweetEmbed: opts.enableTweetEmbed,
          checkbox: opts.enableCheckbox,
          mermaid: opts.mermaid,
          obsidianUri: opts.enableObsidianUri,
          blockWrappers: opts.blockWrappers
        }
      ]);
      plugins.push(() => removeSurplusFootnoteReferences);
      plugins.push(() => removeWikilinkMarkers);
      return plugins;
    },`
const collapseIndicatorsPatched = collapseIndicatorsOriginal.replace(
  "          blockWrappers: opts.blockWrappers\n",
  "          blockWrappers: opts.blockWrappers,\n          collapseIndicators: false\n",
)

export const obsidianCollapseIndicators = {
  name: "Obsidian collapse indicators",
  packageName: "@quartz-community/obsidian-flavored-markdown",
  replacements: [
    {
      name: "HTML plugin options",
      original: collapseIndicatorsOriginal,
      patched: collapseIndicatorsPatched,
    },
  ],
}
