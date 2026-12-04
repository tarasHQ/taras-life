# Passage diagnostic: initial observations

## Setup

The user ran the isolated hand-written HTML fixture with Pagefind **1.6.0 (Extended)**. Pagefind indexed one English page. A browser script compared Pagefind result locations with DOM text and attempted strict word-for-word mapping within ID-bearing fixture blocks. The fixture is not Quartz output and no actual site navigation, Folding behavior, scrolling, or flashing was tested.

## Observed

- All nine quoted test phrases found the fixture page. Pagefind indexed phrases across bold, link, strikethrough, and highlight markup, as well as text in a table, list, and two nested `hidden` containers.
- In each quoted case, the reported word locations were mapped to the expected browser text range using the fixture's explicit block ID and strict text comparison. Ranges crossed text nodes for the inline-formatting examples. Hidden-content mapping reported two hidden ancestors; it did not open them.
- For both repeated and identical phrases, quoted queries reported only the first occurrence on the page. The independent literal DOM scan found both.
- The corresponding unquoted queries reported locations for both repeated phrases, which the diagnostic mapped to their separate blocks. This does not establish a general method for reconstructing quoted-phrase results.
- Unquoted `the golden thread` returned many individual `the` locations across the page as well as the intended phrase. Unquoted `quiet river` also returned `quietly.` in another block. The diagnostic mapped those reported locations, but that does not make them useful or relevant results. This confirms that passage selection needs more care than simply displaying every location.
- Pagefind's anchor descriptions omitted the struck-through and highlighted words in this fixture, even though the searchable content and excerpts included them. Do not assume anchor text equals the block's full text.
- Some unquoted `the hidden signal` locations were deliberately left unmapped because the simplified block-anchor mapping could not safely associate them with a block.

## Limits and next investigation

- The explicit paragraph, cell, and list-item IDs were added to the fixture. Their availability, stability, uniqueness, and coverage in real Quartz output are not established. Transclusions can complicate IDs.
- Grouping adjacent Pagefind word locations is only a diagnostic heuristic: adjacency does not prove phrase identity or relevance, and unquoted locations can represent separate terms or related word forms. The experiment does not implement query semantics.
- Strict indexed-block/DOM-word equality works for these controlled blocks but may fail with normalization, ignored elements, generated controls, nested structures, or changed content. No positional guessing is used on mismatch.
- Next, inspect representative actual rendered Quartz HTML and test whether existing anchors provide enough coverage before deciding if additional render-time identifiers are warranted. Test Pagefind results, repeated occurrences, formatting and actual Folding/SPA navigation with safe fallback. Investigate how to surface all relevant exact-phrase occurrences without assuming unquoted search has the same semantics.
