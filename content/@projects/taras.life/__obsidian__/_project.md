# Project "taras.life"

## Docs

| Reflections                                                                                                                                                                                                                                                                                                                                                   | Ideas                                                                                                                                                         | Artifacts                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <ul><li>[[@projects/taras.life/__obsidian__/_reflections/on-navigation-and-structure.md\|on-navigation-and-structure]]</li><li>[[@projects/taras.life/__obsidian__/_reflections/what-to-do-abstractly.md\|what-to-do-abstractly]]</li><li>[[@projects/taras.life/__obsidian__/_reflections/what-to-do-with-website.md\|what-to-do-with-website]]</li></ul> | <ul><li>[[@projects/taras.life/__obsidian__/ideas/Capture.md\|Capture]]</li><li>[[@projects/taras.life/__obsidian__/ideas/remark42.md\|remark42]]</li></ul> | <ul><li>[[@projects/taras.life/__obsidian__/artifacts/dependency-patching.md\|dependency-patching]]</li><li>[[@projects/taras.life/__obsidian__/artifacts/the-pond-design.md\|the-pond-design]]</li></ul> |


## Phases

- ### Polishing
  - #### IDEAS
    - ###### Scroll Restoration %% fold %%
      - **Refs**: `C:/Users/Taras/Dev/_other/TurnTrout.com-main/__obsidian__/artifacts/the-pond-design.md` (§"Solution: Preempt the page paint", quotes; links historical `quartz/static/scripts/instantScrollRestoration.js`, absent from snapshot) · `C:/Users/Taras/Dev/_other/TurnTrout.com-main/quartz/components/scripts/spa.inline.ts` (current SPA router — no save/restore)
      - **Problem**: back/refresh restores scroll before images reserve space → restored offset drifts as layout grows; browser-native `scrollRestoration` is unreliable+racy on static sites.
      - **Solution shape**: inline pre-paint script (NOT external, NOT `beforeDOMLoaded` — must run before first frame); sets `history.scrollRestoration = "manual"` to stop native restoration fighting; reads stored position from multiple stores (`history.state` / `sessionStorage` / `localStorage` — different nav paths populate different ones).
      - **rAF loop**: instead of one-shot restore, adjusts position each frame for ~3s to absorb late-loading content growth below restore point, imperceptibly.
      - **Key insight — user vs layout-shift disambiguation**: script can't tell user scroll from layout shift by deltas; instead treats causes as disjoint: `wheel`/`touchstart`/`pointerdown`/`keydown` listeners, `passive: true` + `once: true`, set `userInteracted` → cancel adjustment loop. Layout shifts cannot emit input events.
      - **SPA interplay**: with micromorph SPA nav, back/forward = `popstate` → `navigate(isBack)` which doesn't scroll (body patched in place, scroll preserved naturally) → restoration script only matters on full page loads (first visit, refresh, external back); safe to always run (no-op when nothing stored).
      - **Port note for our repo**: inline via `additionalHead` in Head.tsx; complements image aspect-ratio feature (that one shrinks the 3s correction need).
    - ###### Private config properties %% fold %%
      - Make your remark42 config url private. It's not a secret to see the address, and it's protected(rejected) but to just not confuse people? Though it may be PIA. Cuz you theoretically need to configure variables in github AND cloudflare. So it's like 2-3 sources of truth. On another hand, do you need those locally, since localhost origin banned as well, and also on github, since you just build to test/check that it builds.
        - it's just unclear. If I will build locally and worker will only run it - then it's easier, I guess? I don't know.
    - ###### SEO - Worth to research %% fold %%
      - Just placeholder. I need to have at least basics set up. Do proper research. And make sure it's all good.

- ### Doing Now
  - #### IDEAS
    - Why? %% fold %%
      - To connect the website with living human being. You read all those other website and they felt like footprint of dead people. While this "doing now" logic will allow to kinda unconsciously give the website more meaning.
    - Upload mechanism
      - auth'ed cloudflare R2 upload (private)
      - worker - downloads from R2 and serves (or serves directly)
      - R2 here have much-much-much higher limits than KV storage. So you actually can kinda like have timelapses or something though it might be overkill. But like showing last 5 minutes maybe? As like 30 images? I don't know. Seems like overkill. For sure should start with 1-2-3 images. Max.
    - ##### Fetching latest journaling log %% fold %%
      - Without git. Probably obsidian cli on proxmox OR utilizing SMB syncing somehow? Like proxmox host only syncs from smb to specific lxc (to have single point of access. While other lxc provides endpoint for worker, or something. )
      - It's actually beneficial for you too. To have more quality time logs. Where you reflect more.
    - ##### Spotify %% fold %%
      - Sync Options
        - `last.fm`
        - `nowplaying.site`
    - ##### TickTick Schedule %% fold %%
      - ###### Cron on worker %% fold %%
        - fetches once per 5 minutes, stores at `KV`(or right away to baking), does baked-in snippet as asset, so it can be read without limits?
      - ###### Scheduling database? (LONG TERM) %% fold %%
        - you had an idea to show on the side view ticktick schedule, during viewing journal entries.
        - what if worker uses r2 or something, and saves each viewed day? so not only you can view "doing now", but also have cached data for all journaling entries?
    - ##### 1-minute WebP/Gif Snippets %% fold %%
      - Logic
        - Use comments infrastructure.
        - Python script that fetches last recording and with ffmpeg extracts like 1/10 keyframes. Then either single webp OR gif, to have the picture like moving a bit.
        - Cached with ttl 1-2 minutes.
        - Worker fetches. OR you do that through website, but not good though, unnecessary traffic. While worker will allow to centralize asset requests.
        - If there's no update at expected timestamp (+-5 seconds) - don't keep last image. Have placeholder instead. (if something explicit gets on camera and you shut down the recording? )

- ### Remark42(obsolete) => Artalk(new one)
  - #### IDEAS
    - ###### Match website style
    - ###### Anon Login %% fold %%
      - To make it NOT less secure - you would have to read docs and do some additional work around this.
      - But it's definitely worth it if those comments is what will give you fuel and meaning to go on.
    - ##### Notifications %% fold %%
      - ###### Telegram channel %% fold %%
        - Comment comes in - bot writes it there. You notified. If people want to like follow social activity on the website (if there will be any), then they can subscribe to that telegram channel as well.
      - ###### TG Bot %% fold %%
        - For channel AND user notifications (if latter is possible)
      - ###### Email %% fold %%
        - That's a bit more complex. Having email subscription for replies could be huge. Much more easier to use than telegram. Statistically.
        - But there's a lot of issues about WHO sends those emails, how to not get flagged as spam, how to store those securely, so even admins can't read them through website or something.
    - ###### Oauth %% fold %%
      - Add all other ones. Including Yandex (should work theoretically).
    - Read plugin's readme for more. (with some overlap)
    - Precalc size of comments block to avoid layout jumping?

- ### Optimization
  - #### IDEAS
    - ###### FetchPriority %% fold %%
      - Minor tweak on core stylesheets to have priority in download queue.
    - ###### Cache static images %% fold %%
      - Like OG or favicon?
      - I'm not sure about ALL images, but I can do 8bits of hash suffix to their name. They're unlikely to change too, especially with the same name. It's just if I overuse it - it may be hundreds of megabytes of cached data. On another hand, I don't really overuse images, and on top of webp compression - 100 images would take like 10 megabytes of cache, which is negligible.
    - #### Images
      - ##### Favicon/OpenGraph/Logo %% fold %%
        - ###### OpenGraph %% fold %%
          - No idea whatsoever.
        - ###### Logo %% fold %%
          - Also not sure. Do website first, and then fit logo under styling
          - You can use that Dore's painting + LLM to have some variations?
      - ##### Async loading %% fold %%
        - ###### Loading %% fold %%
          - Notes
            - Issue isn't as much about the size (until it's extreme, which it won't be), but about the response delays. Like current page with only 4 images for inspiration would probably be 200-300kb optimized. Which takes some time for cloudflare. I don't know how it works, but in my tests there's is significant difference.
            - So I guess it's the way. Load text + baked in blur at first, and then separate request will update async images after.
          - Logic
            - transformer adds` loading="lazy"` + `decoding="async"` attributes.
            - but also probably should be "smart". If image is likely to be in a viewport on load - then maybe it should load instantly unless it's like 100kb+ in size, then it's async too?
            - Also transformer plugin would need to add height/width attributes, so loading won't shift layout.
            - uses `img`'s `complete` to not run the whole flow for image that is already loaded.
        - ###### Animating %% fold %%
          - **blurred** placeholder, extremely cheap, prevents image "pop up" out of nowhere %% fold %%
            - which means we would have to create that blurred image in the first place, maybe even bake into the page? Those can be like really small and cheap, so it won't be an issue at all.
          - fade-in from blurred to original.
      - ###### Images pre-sizing for layout stability %% fold %%
        - **Refs**: `C:/Users/Taras/Dev/_other/TurnTrout.com-main/__obsidian__/artifacts/the-pond-design.md` (source of the quote + design rationale) · `C:/Users/Taras/Dev/_other/TurnTrout.com-main/package.json` (sharp dependency, unused by any such transformer in snapshot) · `C:/Users/Taras/Dev/_other/TurnTrout.com-main/quartz/plugins/` (transformer wiring point, implementation absent in snapshot)
        - **Goal**: eliminate CLS (Cumulative Layout Shift) — images loading async otherwise reflow the page once their dimensions become known.
        - **Mechanism**: browsers derive implicit `aspect-ratio` from explicit `width`/`height` attributes on `<img>` and reserve the box before any bytes download; CSS still controls rendered size, attributes only communicate the ratio. Derived height = rendered width ÷ ratio.
        - **Implementation**: build-time transformer walks hast for `<img>` (and similar embeds), reads intrinsic dimensions of the asset (sharp's metadata read — cheap, no full decode), writes `width`/`height` attributes before HTML emission. "Linked assets" phrasing covers remote URLs too (needs build-time fetch).
        - **Status in snapshot**: NOT implemented (aspirational, from `the-pond-design.md`); `sharp` is in `package.json` but unused by any such transformer. Live site likely has it.
        - **Pair-with guardrails**: `loading="lazy"` + `decoding="async"` on offscreen images.
        - **Port note for our repo**: natural fit = rehype transformer visiting `img` nodes + sharp metadata; nothing CSS-side needed.

- ### Refactor
  - #### IDEAS
    - ###### Search adoption and Folding integration %% fold %%
      - Adopt Search locally so its matching, previews, and navigation can be maintained and integrated with Folding. The community Search component already provides search; this is not a plan to build a new search engine.
      - Initially retain FlexSearch and the existing page-level content index; preserve keyboard, tag, mobile, and sidebar behavior. Revisit the current implementation and architecture before choosing the local integration, and retain attribution and direct dependencies for any adopted source.
      - Coordinate matching, highlighting, and revealing: open only the necessary folded ancestors before scrolling, and decide what happens for title-only, tag-only, and other results without a suitable body match. Keep preview and destination matching consistent where practical.
      - Handle Search previews and link popovers as independent copies: start from author defaults, scope controls and revealing to the copy, and avoid conflicting IDs. Preserve page, section, and block transclusions; their processing order matters. Copied-content integration is unfinished, not a completed Folding capability.
      - Check the actual checkout and current migration direction first: archived Phase 005 records report Folding implemented, but its feature files were absent when the phase was closed. See `phases/_archived/005/_plan_005.md` and its initial reflection for historical decisions and details.

    - ###### Mermaid Diagrams %% fold %%
      - I plan on using them. Later.
      - `pele` package was recommended on one website (with ref link though).
        - Used by Obsidian too now. So worth checking.
        - You need fast and lightweight one.
        - You need to be able to zoom and pan
      - OR you can consider SVG approach on build time. And cover under image viewer feature.

    - ###### Image Viewer %% fold %%
      - Scroll to zoom in/out into mouse position on the image.

    - ###### Remove CLI entirely %% fold %%
      - `bootstrap-cli.mjs` + `quartz/cli/*` → thin `scripts/build.mjs` (esbuild transpile + run `build.ts`)
      - Kills: `create`/`upgrade`/`restore`/`sync`/`plugin *` commands, `cli/templates/*.yaml`, `plugin-git-handlers.js`, `plugin-data.js`
      - Kills deps: `yargs`, `@clack/prompts`, `serve-handler`, `ws`, `ansi-truncate`, maybe `isomorphic-git`/`@napi-rs/simple-git` (check git-date source first)
      - OPEN: keep `--serve` (port ~100 lines to `scripts/serve.mjs`) or drop preview entirely?

    - ###### Remove 30 unused i18n locales %% fold %%
      - Keep `en-US` + `definition.ts` only; external plugins don't import `quartz/i18n` (verified)

    - ###### Remove verified-dead code files %% fold %%
      - `quartz/util/emoji.ts` (og-image bundles its own emoji util)
      - `quartz/components/frames/FullWidthFrame.tsx` (only `minimal` + `default` used)

    - ###### Remove `emojimap.json` (15 MB) %% fold %%
      - ⚠️ `og-image` bundled code reads it by filesystem path — move file, build, verify OG images before deleting

    - ###### Remove unused/redundant styles %% fold %%
      - After SCSS→CSS migration: audit base/callouts/popover for styles of removed plugins (e.g. things tied to dropped features)

- ### Pages
  - ###### Refined entry pages %% fold %%
    - Replace temporary folder-tree listings with more specific, visually refined navigation as each section develops; consider how entry pages and existing READMEs should relate.
  - ###### Scroll-aware mobile header %% fold %%
    - Revisit showing or hiding the mobile top bar based on scrolling; the current sticky bar is deliberately simpler.
  - ###### JavaScript-required warning %% fold %%
    - Show a warning when JavaScript is unavailable, explaining that the website requires JavaScript to work. This is a separate future feature, not an Explorer-specific no-JavaScript fallback.
  - ##### Buttons %% fold %%
    - ###### Up/Down Floating Block %% fold %%
      - On bottom right. Scrolls up/down. Especially useful if you'll have that planned navigation on top of the page.
    - ###### Download .md or .pdf + copy .md + get link to page %% fold %%
      - Why not? Compact. If I want to debug something - easy. Download a page to put into LLM - good too. So yeah. Wouldn't hurt for sure.
      - Location. Either top near title, or bottom. Check examples, see what fits it more.
  - ###### `_static` %% fold %%
    - maybe for
    - scripts and other files it'll parse description from top-level comment and/or frontmatter? Because in case of static (and maybe some other files) - it'll be pretty tedious to write all scripts manually into index.md. And dataview flat list will be suboptimal as well, because who knows what each script/template does. Brief description for each one would be helpful. And automatic parsing from frontmatter or top-comment will make it automatic.
  - ###### **In-page navigation** %% fold %%
    - here's the thing. Do I need this in obsidian? I would say no. Like it'll be PIA to do. Though I won't say it's impossible, but no.
    - So, this thing would be website only.
    - Ok, recently opened pages can play bigger role here.
    - But here's the thing I see. Top of the page navigational block. You established pages with underscore to be entry points. So, it means that every file should have a page with underscore. as parent. For example. `Temptations/_reflections/test-reflection.md` - will have automatic backlink to `../_temptations.md` Now. Question whether it should be automatic OR done by the widget or something.
    - Like some of those will have that backlink for pure ease of use inside obsidian. Then. It'll be duplicated You can create custom html + js code through dataview that will open parent folder, seek for the underscore parent and place back button. with id, so it can be styled on the website as well.
    - But here's edge case.
    - `@system/projects/shared/flows/flow.md` while shared folder won't have index. Well, it's easily covered by looking one folder above. Like it's not an issue at all. You just go up until you find underscore file.
    - You can have up to 3 buttons.
      - excluding on homepage index.
      - so 1st level indexes can have back to home. 2nd level - back to home or back to 1st level. And third level is the same.
      - 3rd level will cover... or not. No. projects are `/projects/taras.life/__obsidian__/_project.md` which means that projects have subprojects, and it's actually 4 levels deep to `_project.md`, and it shouldn't go further into phases for `_plan_xxx.md` it'll be covered by the project.md.
      - so, you would have homepage at `_index.md`, then `_projects.md` then `_taras.life.md` then `_project.md` That's what I'm talking about. Potentially will be even more
      - ⭐But we need exclusions here, so I can avoid processing phases.
      - ⭐I would lock in 2 buttons. Back up one level or go to home. Pages will load fast, most of them will be cached. So it'll be fine on both phones and PCs. Styling would be an issue though, but I'll figure something out.
        - Either look for inspiration/examples OR copy like windows explorer.

- ### Widgets
  - ###### **CALENDAR** %% fold %%
    - sidebar on pc(widget), top bar on mobile (button + modal with the same widget)
    - But how to figure out all types of intervals. Daily can be on dates, weekly can be on side row with weeks numbers, monthly on month name and quarterly? well, month can have Q1 near it + year. So everything will be accessible.
    - I'm not sure I'll do all of those but it's better to be prepared and stay flexible
    - **HUGE** %% fold %%
      - Combine with doing now? Like single widget that will contain everything?
      - but not sure on this. Because doing now can be like small pill on the top, that expands on popup...
      - Nah, not huge. But just worth to consider.
  - ###### **Recently opened** %% fold %%
    - Another widget idea. Can be under explorer on both pc and mobile.
    - OR can be done somewhere at the top of the page as tabs.
    - Like another powerful navigation tool to not get lost.
    - Saved into local storage? Last 20 pages?
  - ###### **Bookmarks widget** %% fold %%
    - Separate idea. But kinda like calendar. Can be on the right or left. Saves to local storage. Why not? Like if you want to have project bookmarked. The only issue though is links getting broken if I change something. So yeah... But it's worth to extract to archive of ideas and implement later.

---

- ### 02 Basic Functionality
  - **Ideas**
    - Widgets ideas
    - Pages category of ideas
    - scroll restoration
    - ###### Relative Links
      - dataview queries are broken. Maybe something else too. Need to redo dataview queries to dataview js probably. with some id. and style either in dataviewjs or, more likely, through quartz's css.
    - Minor fixes
      - Size of menu button to iOS safari buttons size
      - Make menu button transparent maybe even glass like from iOS
      - bug when I’m scrolled down on the page, then pick another explorer page it scrolls up, which is bad and wrong
      - indentation of lists should be 1/3 of now for phones(in obsidian too)
      - During scroll menu button isn’t clickable but should be
        - iOS Safari consumes the first tap during page momentum scrolling. A standalone test on iPhone worked: make the content an independently scrollable area (`overflow-y: auto`) and place the floating button outside it, so tapping the button during scrolling registers immediately.
        - Test this approach in the actual site later; changing the main scroll area also requires checking SPA navigation, heading links, scroll restoration, and the sticky header.
        - There's also this thing... I don't remember what, but it's setting "manipulation" on the button which allows to bypass 300ms timeout for click
  - #### Phase 006 -
  - #### ~~Phase 005 - Site Structure, Search & Foldings~~ [plan](phases/_archived/005/_plan_005.md) %% fold %%
    %%Local feature organization, folding, marker defaults, visible comments, and navigation revealing. Search adoption, copied-content integration, and configuration changes remain future work; the recorded Folding files were absent from the checkout at closure.%%
  - #### ~~Phase 004 - Structure & Explorer~~ [plan](./phases/_archived/004/_plan_004.md) %% fold %%
    %%Custom Explorer and a focused vault-structure update: create needed entry pages with generic Dataview listings. Keep the complete desktop sidebar; on mobile retain a sticky title/Search/theme bar and slide navigation/widgets separately. Refined entry pages and scroll-aware header behavior are future work.%%
- ### 01 Fundamentals
  - #### ~~Phase 003 - Visual Identity~~ [plan](./phases/_archived/003/_plan_003.md) %% fold %%
    %%Palette and three modes, typography, accents, background, favicon, and published visual test pages.%%
  - #### ~~Phase 002 - Removing SCSS, Theming, Fonts plugin~~ [plan](./phases/_archived/002/_plan_002.md) %% fold %%
    %%SCSS → plain CSS, static theming (theme.css SSOT), generation machinery + Google Fonts + quartz-fonts out, CLI create/git-flow out, README set + AGENTS.md aligned, semantic review.%%
  - #### ~~Phase 001 - Remark42 plugin rewrite~~ [plan](phases/_archived/001/_plan_001.md) %% fold %%
    %%Remark42 plugin rewritten from scratch as a self-contained compiled package (`custom-plugins/remark42/`), shipped and documented. Deferred to future work: visual polish%%
