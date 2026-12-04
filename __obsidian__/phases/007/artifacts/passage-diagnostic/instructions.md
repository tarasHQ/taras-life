# Pagefind passage diagnostic

A temporary, isolated experiment for comparing real Pagefind results with text in the browser DOM. It is not a production Search implementation or a Quartz-rendered fixture.

From the repository root, run:

```powershell
npx pagefind --version
npx pagefind --site __obsidian__/phases/007/artifacts/passage-diagnostic --serve
```

If prompted to install Pagefind, note the version. Open the server URL printed by Pagefind (commonly `http://localhost:1414/`), press **Run diagnostic**, and copy the complete report back to the discussion, together with the version and any errors. Keep the server running while testing; stop it afterward with Ctrl+C.

The generated `pagefind/` directory is disposable and ignored locally. The command indexes only this fixture directory, not the site or `public/`. Existing Pagefind configuration or environment variables may affect the command; report unexpected output rather than assuming defaults.

The report compares the locations and anchors returned by the installed Pagefind version with case-insensitive literal phrase matches across DOM text nodes. Fixture IDs identify the expected locations for this experiment; they are not assumed to exist on real Quartz pages. Literal matching is deliberately not an implementation of Pagefind's normalization or query semantics.

The nested fold-shaped containers use HTML's `hidden` attribute to retain their text in the DOM. This checks indexing and matching of hidden markup, not Quartz's Folding behavior, SPA navigation, flash, or browser Find. The fixture is hand-written HTML, not output verified from Quartz; those integrations require later testing.
