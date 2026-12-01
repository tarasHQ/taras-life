/** Starts the site's document-level folding interactions. */
import { reconcileSiteFoldingFragment, setupSiteFolding } from "./siteFoldingBrowser"

setupSiteFolding(document)
reconcileSiteFoldingFragment(document, window.location.hash, history.state)
