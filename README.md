# vimma-site

The website for Vimma, a keyboard-first Firefox fork with a Neovim-style modal layer and a
tmux-style `ctrl+b` prefix. It is set in Vimma's own colours, the aqua and teal-black of its logo
with magenta beside the aqua, and a light variant for light systems: Space Grotesk for headings
(served from `assets/fonts/`, SIL Open Font License), the system sans-serif for text and monospace
for code and keys, a header with the logo, the pages centred in a rounded tray and the keys hint,
and Vim keys on the site itself (press `?`).

The home page is a retro-futurist poster and spec sheet. The hero is left-aligned, a monospace
label over a large headline and two buttons, with the mark large and faint behind it as a
watermark and, at its foot, a perspective grid running to a horizon with one lens flare, under
faint scanlines. Racing stripes divide the bands below: the facts as an instrument strip, the
video in a terminal window, the features as numbered spec panels (both in HUD corner brackets),
and a closing band. Every effect is a CSS gradient, so nothing loads but the stylesheet, the font
and the mark. The other pages keep a reading column under the same header.

**Deployed** on Cloudflare Workers at [vimma.dev](https://vimma.dev). A push to `main` goes live
in a minute or two. See [Deploying](#deploying).

## Pages

| Path       | Source                   | What                                                               |
| ---------- | ------------------------ | ------------------------------------------------------------------ |
| `/`        | `src/pages/index.html`   | Headline and buttons, facts, the promo video, features, closing   |
| `/docs/`   | `src/docs/`, `data/docs/`| Start here, Why Vimma, then pages from the guide                   |
| `/keys/`   | `src/pages/keys.html`    | Every default binding, filterable, from `data/bindings.json`       |
| `/install/`| `src/pages/install.html` | Package repositories, release packages, build from source          |
| `/about/`  | `src/pages/about.html`   | Name, Firefox base, maker, licence, source, site privacy, accessibility, links, thanks |
| `/support/`| `src/pages/support.html` | Help: where to start, first checks, the guide's FAQ, Vimma's topics, Firefox's help, reporting a bug, where to ask |
| `404.html` | `src/pages/404.html`     | Not found (links are root-absolute: it assumes the site is at `/`) |

The build also writes, for search engines and AI tools, `sitemap.xml`, `robots.txt`, `llms.txt`
and `llms-full.txt` at the root (see [Search engines and link previews](#search-engines-and-link-previews)),
and copies whatever is in `static/` there as it is.

## Commands

Node 22 or later.

```sh
npm ci
npm run build       # tsc, then .build/build.js: dist/
npm run serve       # dist/ at http://127.0.0.1:8080/ (PORT=… to change)
npm run check       # tsc --noEmit (both projects), then the dist/ checks below
npm test            # unit tests of the build scripts and of release-sync.yml's branch step (node:test)
npm run wording     # no process wording in the Markdown, the pages or code comments (below)
npm run release:sync               # copy the latest Vimma release's facts, docs and keys (network)
npm run release:sync -- v0.1.2     # … of a given release tag
```

`npm run check` runs on the built `dist/`:

- **html**: doctype, `lang`, one `<title>`, `<h1>` and `<main>`, viewport and CSP metas, balanced
  tags, unique ids, `alt` on images, no inline scripts, styles or handlers, no frames, objects
  or audio; a `<video>` only with `controls`, `muted`, `playsinline`, a poster, width and height,
  `preload` `none` or `metadata`, and no `autoplay`; the header's tabs, in order: Home, Docs,
  Keys, Install, Help, About, GitHub. No HTML validator is
  installed on the dev machine or in CI, so this is a structural subset, not full validation.
- **links**: every internal `href`, `src` and `srcset` resolves to a file, and each `#fragment`
  to an id.
- **external**: nothing loads from another origin (resource elements, CSS `url()`/`@import`, and
  network calls or URLs in the shipped JS). Plain `<a>` links to other sites are allowed.
- **contrast**: each text/background token pair, in both palettes, is at least 4.5:1 (WCAG AA).
- **weight**: what each page loads (HTML, stylesheets, scripts and their imports) stays under
  150 KB. The home page's bands have their own stylesheet (`assets/css/home.css`), so the docs
  pages do not load them. The build ships the stylesheets without comments or the whitespace
  around braces (`scripts/css.ts`). If a sync pushes a page over, slim the page or split it, not
  the budget. The keys page reached 150.4 KB with Vimma 0.1.37 (about 6 KB a month with the
  bindings), 31 KB of it `data-search` attributes that repeated each row's text for the filter;
  the filter now reads the rows' own cells (`src/ts/site.ts`, `rowSearch`), which took the page
  to 120 KB. The heaviest page is now a docs page (`docs/modes/`, about 142 KB). Two scripts load only on first use, on any page, and so have budgets of their own:
  the docs search index (`assets/js/docs-index.js`, 150 KB like a page, about 112 KB today),
  imported on the first search with the search's scoring (`assets/js/search.js`, about 1 KB),
  and the `?` overlay's list of Vimma keys (`assets/js/vimma-keys.js`, 32 KB, about 22 KB
  today). The overlay's keys reached 31.3 KB of their 32 KB with Vimma 0.1.33, having grown
  about 3 KB a month with Vimma's bindings (29.2 KB at 0.1.20); a third of the file was the field
  names repeated on each of some 300 rows, so a row is now an array (`[action, name, keys]`, a key
  `[chords, mode]`; `src/ts/vimma-keys.d.ts`), and the budget stays. If they outgrow it again,
  look for more bytes no one reads before raising it. The index used to count against every docs page, so each new guide section pushed all
  of them toward 150 KB at once and left about 40 KB for a page's own content. Its own budget was
  112 KB until the index reached it with the 0.1.33 guide: it had grown from 85 KB in seven weeks
  with the guide's sections, not with anything it should not hold, so it now gets a page's
  budget, since the first search loads one more file. The index leaves out common words (a stop
  list) and verb forms nearly every section has, shell syntax from the install commands (`${v}`,
  `2>&1`), words already in a section's page title, heading or snippet, and words inside a longer
  word of the same section (the search matches substrings), and names each page's title and path
  once; if it outgrows its budget, slim it the same way. It also leaves out each page's key tables and its "Known limits"
  links, which repeat the keys page and the known limits page, and has the release's facts
  filled in, as the pages do.
- **seo**: one `<link rel="canonical">` per page with its `https://vimma.dev/` address (none, and
  `noindex`, on the 404 page), the Open Graph and `twitter:card` tags, titles and descriptions
  unique across pages, JSON-LD that parses, each `VideoObject` in it with a name, description,
  `thumbnailUrl`, `uploadDate`, `contentUrl` (both built files) and an ISO 8601 duration,
  `og:video` naming a built file with its type and size, a well-formed `sitemap.xml` that lists every page but
  404 and only built ones, a `Sitemap:` line in `robots.txt`, and `llms.txt` links that resolve.

## How it is built

- `src/layout.html` is the shared shell (header with the logo, the tabs and the `?` hint, footer, `?` overlay);
  `src/pages/*.html` are page bodies with a one-line JSON meta comment on top.
  `build.ts` fills `{{placeholders}}`; an unknown one fails the build. No page types a version:
  `{{version}}`, `{{firefox}}` (`158.0`), `{{firefox_major}}` (`158`), `{{release_tag}}`, `{{deb}}`,
  `{{appimage}}`, `{{tarball}}`, `{{rpm}}`, and `{{dmg}}` with `{{dmg_version}}`, `{{dmg_tag}}`
  and `{{dmg_note}}` (the macOS `.dmg`, which can come from an older release; see below) come from
  `data/release.json` (see [Keeping up with releases](#keeping-up-with-releases)), and `{{arch_install}}` is the command that builds the Arch package from the release's `PKGBUILD`
  (`ARCH_INSTALL` in `scripts/release.ts`), so the install page and the docs show
  the same line.
- `src/ts/site.ts` is the one script every page loads (an ES module): the keys (`j k d u gg G / ? [ ]
  g h g d g k g i g a`), the overlay, the keys filter,
  the docs search and the install command's copy button (hidden where the clipboard API is missing).
  Every page works without it. The docs search's scoring and ranking are `src/ts/search.ts`, loaded
  with the index on the first search, so the build's tests (`scripts/docs.test.ts`) rank results
  with the same code. Both load by paths relative to `assets/js/`, since `import()` resolves
  against the script's address, not the page's.
- **The promo video** (`assets/video/`): one 70-second 16:9 cut (about 10 MB), no sound, H.264 with the
  `moov` atom first (`+faststart`), with a WebP poster. Every screen, phones included, gets the
  same `<video>`, scaled to the column's width. With `preload="none"` it downloads nothing until
  it is played (the poster does, 58 KB). No autoplay. A caption under it lists what it shows, since the video has captions in the picture
  but no audio description. `og:video` and a `VideoObject` in the JSON-LD (`PROMO_VIDEO` in
  `scripts/seo.ts`) name the 16:9 cut. About 10 MB of binaries in git; Workers static assets
  take files up to 25 MiB.

  To replace the cut (same name, same size), run `scripts/video.sh` on the new file. It copies
  it in with `+faststart` (a remux, no re-encode) and remakes the poster from a fixed frame
  (`WIDE_AT`, in seconds; the current cut uses 50, the agent's payment question); it needs ffmpeg with libwebp:

  ```sh
  scripts/video.sh ~/Videos/vimma/v2/vimma-promo-1080p.mp4
  ```

  If the length changes, update `duration` in `PROMO_VIDEO` and the duration in the page's
  fallback link; update `uploadDate` with a new cut.
- **The keys** come from Vimma's `docs/bindings.json`, which Vimma's `npm run gen-docs` writes from
  the same keymap as its default `config.toml` and its own `ctrl+b ?` overlay. `npm run release:sync`
  copies it unchanged from the latest release's tag into `data/bindings.json`, and records the
  commit in `data/bindings-source.json`. Both are committed, so the build works offline and
  without Vimma's repository. The keys page, the docs pages' key tables and the `?` overlay are all
  built from it, and the build fails if its shape is not the one `gen-keys.ts` expects.
- **The `?` overlay** has two parts: "This site" (the site's keys and the shortcuts toggle), then
  "In Vimma", every default binding grouped as Vimma's `ctrl+b ?` groups them, with a `/`
  filter. The build writes the Vimma part as the data module `assets/js/vimma-keys.js`, which
  the overlay imports when it first opens. In the overlay, `q`, `?` and `Esc` close it, `/`
  filters, and `j k d u gg G` scroll it; in the filter, `Esc` clears it, then closes the overlay.

## Firefox's help links

Firefox builds every "Learn more" link, Help > Get Help and Settings' support button from the pref
`app.support.baseURL` plus a topic name. Vimma sets that pref to
`https://vimma.dev/support/%VERSION%/%OS%/%LOCALE%/`, so a link arrives as
`/support/159.0.1/Linux/en-US/<topic>`. The rules live in `scripts/support.ts`, and a small Worker
script, `scripts/worker.ts`, answers them. `wrangler.jsonc` runs it first for `/support/*` and
the [retired pages](#retired-pages) only (`run_worker_first`); every other address is served from
`dist/` by Cloudflare's static assets without it, and an address under `/support/` that no rule
matches (the help page itself, or a link with a part missing) goes to the assets too:

- `firefox-help` and `preferences` (and the base with no topic) go to the help page, `/support/`.
- A topic Vimma documents goes to its docs page (`SUPPORT_TOPICS`: data collection, add-ons,
  containers, search engines, keyboard shortcuts).
- Every other topic goes to `https://support.mozilla.org/1/firefox/<version>/<os>/<locale>/<topic>`,
  the address Firefox itself would have opened, so the reader gets the same article. The rule is
  a server redirect rather than a page with a link, because it lands the reader on the article in
  one step and Vimma's interface still names only vimma.dev. Its host is fixed and the path keeps
  the request's own percent-encoding, so it cannot send a reader to another site; `npm run check`
  fails if a rule points anywhere but this site or support.mozilla.org. The query string goes
  along.
- Every rule is a 302, not a 301, because browsers keep a 301 for good and a topic that gets a
  Vimma page later would still open Mozilla's article for anyone who followed it once.

The rules are a script rather than a `_redirects` file, because in production Cloudflare did not
apply the file's placeholder rules in the file's order, as its documentation describes
(<https://developers.cloudflare.com/workers/static-assets/redirects/>): every topic went to the
forward to support.mozilla.org, while `wrangler dev` applied the same file top to bottom.
`npm run check` fails if a `_redirects` file appears in `dist/`.

### Retired pages

When a docs page is merged into another page, its address keeps working: `REDIRECTS` in
`scripts/redirects.ts` maps it to the page (and heading) that now holds its content, and the same
Worker script answers it with a 301, the query string going along. `wrangler.jsonc` runs the
script first for each retired page's address, with and without the trailing slash and with
`index.html` (`workerFirstPaths`; `scripts/worker.test.ts` holds `run_worker_first` to that
list). A 301, unlike the help links' 302, because a retired address does not come back, and
browsers and search engines should move to the new one. A target with no fragment leaves the
reader's own: a browser carries `#heading` across a redirect whose `Location` has none, so a link
to a heading lands on it when the new page keeps the heading's id.

`npm run check` fails if a target is not a built page with its fragment, or if a retired page is
still built (the Worker runs first for it, so its file would never be served). Add the entry in
the same change that removes the page, so no deployed state redirects to a missing page.

`npm run serve` serves files only and does not run the script; to try the links locally, run
`npx wrangler dev` after `npm run build` (see [Deploying](#deploying)).

## Keeping up with releases

The site describes Vimma's latest published release, not its `main`: the version on every page,
the package names, the docs and the keys all come from the commit the release's tag points to,
so they match what a visitor downloads. It follows each release without a hand-made change:

1. Publishing a release in Vimma starts its `site-dispatch.yml`, which sends this repository a
   `repository_dispatch` of type `vimma-release`, authenticated as the organisation's GitHub App
   `vimma-site-dispatch`.
2. That starts `.github/workflows/release-sync.yml` here, which syncs the release into `data/`
   and opens the pull request `release-sync/<tag>` with auto-merge on.
3. The pull request merges itself once its required `build` check passes.
4. Cloudflare's Workers Builds builds `main` and deploys it to vimma.dev (see
   [Deploying](#deploying)), a minute or two after the merge.

The workflow also runs every hour, so a missed dispatch costs at most an hour, and by hand.
A sync that stops on this side is reported in an issue: see [When the sync is
stuck](#when-the-sync-is-stuck). A dispatch that fails in Vimma turns its own run red, and the
hourly run picks the release up.

- `npm run release:sync` (`scripts/sync-release.ts`) reads the latest published release from
  GitHub (or the tag given), takes the Vimma and Firefox versions from its title (`Vimma 0.1.2 ·
  Firefox 158.0`; Firefox from `surfer.json` at the tag if the title has none), the `.deb`,
  AppImage, tarball, `.rpm` and macOS `.dmg` names from its assets, and copies `docs/guide.md`,
  `docs/limits.md`, `docs/config.md` and `docs/bindings.json` at the tag's commit. It writes `data/release.json`, `data/docs/` and
  `data/bindings.json` with their source files, and only once everything is fetched and checked.
  It uses `GITHUB_TOKEN` when set, for the API's higher rate limit. Every value it records must
  have its expected form (a version number, a full commit hash, a release URL), since the pages
  print them as they are, and each package name must be the one of its release's version. A
  scheduled run refuses a "latest" release older than the one the site shows; going back takes
  the tag, by hand.
- **A release without a macOS build** still syncs, because macOS is built apart from Linux and a
  release can come out without its `.dmg` (0.1.12 did). The sync records the `.dmg` of the newest
  older release that has one, with that release's tag as `dmg_from`, and the install page's macOS
  section then says which release a Mac gets and links that release, so macOS visitors keep a
  working download while Linux visitors get the new release. This was chosen over a macOS
  section that only says the release has no package, which would leave a Mac with no download
  link. Only when no release has a `.dmg` does `{{dmg}}` fail the build. The Linux packages come
  from one build, so a release that lacks one of them fails the sync instead.
- A `data/release.json` that says the same as the release in another key order (one edited by
  hand) is left as it is, so it does not count as a change.
- The build reads only those committed files and never calls GitHub, so it works offline and
  Cloudflare's builders, which share GitHub's unauthenticated rate limit, cannot fail it. It
  fails if `data/release.json` is missing or malformed.
- `.github/workflows/release-sync.yml` runs the sync on Vimma's `vimma-release` dispatch, every
  hour as a fallback, and by hand (Actions → release-sync → Run workflow, with an optional tag). When `data/` changes, a read-only job runs
  the gates of `ci.yml`'s `build` check (the build, `npm test` and `npm run check`), and a second job, which holds the write token and runs no npm code, opens
  or updates the pull request `release-sync/<tag>`. A push made with the
  workflow's own token starts no workflows, so it starts `ci.yml` on the branch itself
  (`workflow_dispatch`). The pull request's own `ci` run waits for approval, since
  `github-actions[bot]` is an outside contributor here and Actions asks approval for all of them,
  and that waiting run holds the merge, so the job approves it. It then turns on auto-merge
  (squash), so the pull request merges once the required `build` check passes, and Cloudflare
  deploys it.
- When the new release renames or drops a guide heading, paragraph or limits section that
  `scripts/docs-pages.ts` names, the build fails on purpose. The pull request then says which
  one, is not set to merge, and stays red: fix `scripts/docs-pages.ts` on its branch and merge
  it by hand. The next run keeps those commits and adds its own on top. A branch with only the
  workflow's own commits that main has moved past (a fix merged to main, say) is instead rebuilt
  on main and force-pushed, so the fix reaches it and it does not conflict. A sync for an older
  release that never merged is closed when a newer one opens; its branch is kept, with any fix on
  it. Sync branches stay on the remote after they merge. A later sync of the same release meets
  such a branch, and replaces it when it is still at the commit its merged pull request took. A
  `release-sync/<tag>` branch with any other history and no open pull request stops the sync for
  that tag, with an error saying so, until it is deleted.
- It needs two repository settings: "Allow GitHub Actions to create and approve pull requests"
  (Settings → Actions → General) and "Allow auto-merge" (Settings → General).

### When the sync is stuck

The workflow's last job, `report`, runs after every run, whatever its trigger. It treats the
sync as stuck when:

- the `sync` or `publish` job failed (GitHub unreachable, a malformed release, a branch it may
  not replace);
- the site does not build with the new release, so its pull request is not set to merge;
- an open `release-sync/<tag>` pull request has a failed check, or is still open two hours after
  it opened (one that passes its checks merges within minutes).

It then opens the issue "release-sync: the site is not following Vimma's releases" in this
repository, or updates its description when it is already open, with the run's link and what is
stuck; the run fails, and its summary links the issue. GitHub notifies the repository's watchers
of the new issue. The first later run that finds nothing stuck
closes the issue with a comment. The job runs no repository code and holds only `issues: write`
and read access to pull requests, checks and statuses.

To clear it: read the failed run's log or the pull request's checks, fix the cause (usually on
the pull request's branch), and merge; the next hourly run closes the issue.

## The docs

`/docs/` is modelled on a classic docs site: a sidebar of pages, an "on this page" list, a search
box, previous/next links (`[` and `]`). The sidebar groups the pages by what a reader wants to do
("Get started", "Browse with the keyboard", "Organise tabs and windows", "Make it yours", "Use it
with AI agents", "Trust and limits", "Get help"), in the order of `DOC_PAGES` in
`scripts/docs-pages.ts`; `scripts/docs-nav.test.ts` holds it to that list. Each page has two tiers:

1. **A hand-written guide** (`src/docs/<slug>.html`, and "Start here" in `src/docs/start-here.html`):
   task first ("to do X, press Y"), plain words, the common keys only. Keep its keys and facts in
   line with the synced guide below; nothing checks that automatically.
2. **The reference**, cut at build time: the page's keys table from `bindings.json`, then the
   matching `guide.md` sections under one "Details" heading, then links to the known limits.
   They come from copies of Vimma's `docs/guide.md` and `docs/limits.md` in
   `data/docs/`, taken from the latest release's tag by `npm run release:sync` and committed with
   the commit they came from.

"Every setting" (`settings`) is Vimma's `docs/config.md`, the config.toml reference, rendered in
full: every setting with its default, one table per section, generated in Vimma from the same
lines as its default `config.toml`, so it follows each release with nothing to keep in step here.

"Why Vimma" (`src/docs/why.html`, `handWritten` in `docs-pages.ts`) has only the first tier: why a
browser and not an extension, the long version of the home page's block, then "Vimma compared",
which sets Vimma beside Vimium, Tridactyl, qutebrowser and Zen Browser: one table row per
dimension, and a short guide to choosing. Its claims about Vimma are
checked by hand against Vimma's guide and source, like the other hand-written text. Every claim
about another project comes from its own site, docs or repository, listed at the foot of the page
with the date they were checked; recheck them and update that date when you edit the comparison.
Keep the tone fair: no project is put down.

- `scripts/docs-pages.ts` lists the pages and what each is made of: guide sections by heading,
  rows of the guide's keys table by their first cell, paragraphs by their opening words,
  bindings sections, and links to the known-limits sections. If upstream renames or drops any
  of them, the build fails and names it: update that file to match the synced copy. `GUIDE_REWRITES` there
  strips internal names (milestones, spec links, code names) from the guide's text; a rewrite
  that no longer matches is reported at build time.
- `scripts/md.ts` is a small Markdown reader for the subset the guide uses. Links to other
  guide headings are pointed at whichever docs page renders them; links to specs, ADRs and the
  runbook point at the file in the public repository on GitHub, at the release tag the copies
  came from.
- The known-limits page leaves out the `limits.md` lines the same commit's guide contradicts
  (listed in `STALE_LIMITS`, reported at build time), so they disappear when upstream fixes them.
- Search: the build writes `assets/js/docs-index.js` (each section's heading, a snippet and its
  distinct words; no full URLs, only paths under `docs/`), which the docs pages import on first
  use. It covers the help, install and about pages too (`SITE_PAGES` in `scripts/docs.ts`), so a
  search for "update", "uninstall" or "bug" finds them. No server, no third party.
- The help page (`/support/`) shows the guide's "FAQ and troubleshooting" section in full
  (`{{faq}}`), and a guide link to it points there.
- `assets/img/` holds the logo (with its tagline) as AVIF, WebP and PNG at 256 and 512 px, and
  the window+V mark as 16/32/48 px favicons and the 180 px apple-touch-icon, made by
  `scripts/optimize-logo.sh` (ImageMagick, avifenc) from the main repository's
  `docs/assets/vimma-logo-square.png` and `vimma-mark.png`, and committed.
- Fonts: the system's monospace stack (`ui-monospace`, JetBrains Mono, Cascadia, SF Mono, Menlo,
  DejaVu Sans Mono, …). No font is downloaded.
- Search engines and link previews: see [below](#search-engines-and-link-previews).
- Privacy: no cookies, no analytics, no third-party requests. A CSP meta (`default-src 'none'`,
  `'self'` for scripts, styles, images and media) backs that up in the browser. The keys toggle is the
  only stored state, in `localStorage`.

## Search engines and link previews

`scripts/seo.ts` holds what crawlers and link previews read; `build.ts` uses it for every page:

- **Head tags.** A canonical URL on `https://vimma.dev`, the `<title>` and meta description from
  the page's meta line (docs pages: `headTitle`, else `title`, and `description` in
  `docs-pages.ts`), Open Graph tags and `twitter:card` `summary_large_image`. The 404 page gets
  `noindex` and no canonical, since it is served at any missing address.
- **The preview image**, `assets/img/og-image.png` (1200×630): the logo, the tagline and the
  site's colours, made by `scripts/og-image.sh` (ImageMagick 7 and JetBrains Mono) from the main
  repository's `docs/assets/vimma-logo-square.png` and committed. Rerun it if the logo changes.
- **JSON-LD** on the home page: a `SoftwareApplication` (free, Linux, MPL-2.0, the GitHub
  repository, its promo video as a `VideoObject`) and a `WebSite`. It is a data `<script>`, never run, so the CSP is unchanged; the
  check allows inline scripts of type `application/ld+json` only. There is no `SearchAction`: the
  docs search takes no query from the URL.
- **`sitemap.xml`**: every page but 404, with `lastmod` from the last commit that touched the
  page's source (`src/pages/…`, `src/docs/…`, and the synced guide or limits for the docs pages
  built from them); in a shallow clone, or without git, the build date.
- **`robots.txt`**: everything allowed, the sitemap, and Cloudflare's content signals
  `search=yes, ai-input=yes, ai-train=yes`: the owner allows search, AI answers and training.
- **`llms.txt`** ([llmstxt.org](https://llmstxt.org) format): the summary and a link with a line
  for each page; **`llms-full.txt`**: the synced `guide.md` and `limits.md` as one Markdown file,
  with the same rewrites as the docs and every link made absolute, so it follows each docs sync.

## Accessibility

Semantic landmarks and headings, a skip link, visible focus, AA contrast in both schemes, and a
layout that works down to 320 px. Nothing is fixed to the foot of the viewport: viewed in Vimma,
a second status bar under Vimma's own was confusing, so the tabs (the current one
highlighted, its position also given to screen readers) and the `?` hint sit in the header. The site's single-key shortcuts never fire while typing in a field or with a modifier
held, and can be turned off in the `?` overlay (WCAG 2.1.4); `?` keeps working so they can be
turned back on. The blinking cursor stops under `prefers-reduced-motion`.
The promo video never plays by itself, has no sound, and has a text summary under it.

## Writing

The pages, the Markdown and the code comments are written for readers outside the project: they
say what something is and why, never who asked for it, when, quoted chat or notes from the work.
`npm run wording` (`scripts/wording.ts`, run in CI) fails on wording that only makes sense as such
a record. It is a port of Vimma's `tools/md-wording` checks, with the same patterns, and leaves
out the copies of Vimma's docs in `data/docs/`, which Vimma checks. A paragraph that has to name
one of the phrases carries `<!-- process-wording: <reason> -->`; a comment block,
`process-wording: <reason>`.

## Deploying

Cloudflare's Workers Builds (the `vimma-site` Worker) builds the repository and serves `dist/` at
**vimma.dev**:

- **Production** is `main`. Each push to it builds and deploys; the new version is live a minute
  or so later. A failed build leaves the previous version live. The build and deploy commands are
  set in the Cloudflare dashboard (Workers → `vimma-site` → Settings → Build): `npm run build`,
  then Wrangler, which reads `wrangler.jsonc`. That file states the Worker as it is (static assets
  from `dist/`, the script for `/support/*` and the retired pages, the vimma.dev domain,
  workers.dev, logs), so keep it in line with the dashboard: a deploy applies what it says.
- **Other branches** get a Preview: Workers Builds runs `npx wrangler preview`, which needs the
  empty `previews` block in `wrangler.jsonc`, and the pull request's check links to it.
- **Access:** vimma.dev is public: no Cloudflare Access application or other login is in front
  of it.
- **CI** (`.github/workflows/ci.yml`) runs `npm test` and `npm run wording`, builds, and runs
  `npm run check` on every push and pull request. It does not deploy, and Cloudflare does not wait for it, so a red CI run can still go
  live: check it before merging.

**Search engines.** Search engines can index the site, which is public:

- **Google Search Console / Bing Webmaster Tools.** Add `https://vimma.dev` as a property. For
  the HTML tag method, put the token they give you in `VERIFICATION_META` in `scripts/seo.ts`
  (`{ name: "google-site-verification", content: "…" }`, `{ name: "msvalidate.01", content: "…" }`);
  every page then carries it. For the file method, put the file (`google….html`,
  `BingSiteAuth.xml`) in `static/`: the build copies it to the root of `dist/` as it is, and the
  checks skip it. Deploy, verify, then submit `https://vimma.dev/sitemap.xml` in both. A DNS TXT
  record works too and needs no change here. Keep the token or file afterwards: they check again.
- **robots.txt.** The built `robots.txt` is a file in `dist/`, so the Worker serves it. Cloudflare's
  managed `robots.txt` (Security → Settings, bot traffic: "Manage your robots.txt" / AI Crawl
  Control) does not replace it but prepends its own block to it: today only the comments that
  explain content signals; with its AI-crawler option on, `Disallow` rules for AI crawlers too,
  which would contradict the content signals. Either turn the managed file off, so ours is served as it
  is, or keep it with only the comments. Keep "Block AI bots" off either way. Check the result with
  `curl https://vimma.dev/robots.txt`.

Keep the site's guarantees on Cloudflare: Web Analytics and other injected scripts stay off, no
CDN fonts, and the CSP should become a real response header (`frame-ancestors 'none'` too, which a
meta tag cannot set), for example in a `_headers` file copied into `dist/`.

## Licence

[MPL-2.0](LICENSE), like Vimma and Firefox, for the code. Vimma's repository names no separate
licence for its text or logo, so the site's text and the Vimma logo are MPL-2.0 here too.

Dependencies (development only, nothing ships to the browser): `typescript` (Apache-2.0; its
platform binary package `@typescript/typescript-linux-x64` is Apache-2.0 too) compiles the site
script and the build tools; `@types/node` (MIT, with `undici-types`, MIT) types the Node scripts.
Plain `tsc` and no bundler: the browser loads two small ES modules.
