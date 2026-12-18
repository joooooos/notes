# Release verification

Verified on 2026-12-18.

## Published

- Notes https://joooooos.github.io/notes/
- Source https://github.com/joooooos/notes
- Main studio https://joooooos.github.io/
- Scroll site https://joooooos.github.io/site/

The Notes catalog contains five full articles. Both main-site experiences link to it. The studio has a loading-screen link and a link in the bookshelf view. The scroll site has a navigation link.

## Evidence

- All four automated test groups pass. Tests compare full rendered article text against parsed Markdown, compare downloadable source bytes, check local links and unique IDs, exercise new-article publishing, exclude unlisted drafts, and reject missing images and reserved slugs.
- Built all five articles successfully.
- Chromium checked the catalog and five articles at 320, 390, 800 and 1280 pixels. No page-width overflow was found. TOC links, reference links, cover comparison switches, theme persistence and reading without JavaScript passed.
- Main-site official build and release check passed, covering 28 required files and 10 HTML entry pages.
- Main-site Chromium over HTTP confirmed WebGL initialization, 359 scene children, seven navigation zones, manual open/close, tour and bookshelf views, and clickable Notes links. Scroll deep links at three screen widths reached the expected six-viewport depth.
- All five live article pages and their Markdown sources returned HTTP 200. Downloaded source bytes matched local files.
- The legacy claude-code-notes, claude-code-loops and frame-notes addresses still returned HTTP 200.
- Live Chromium confirmed the studio bookshelf entry and the mobile scroll navigation reach the five-article catalog. Article TOC and cover switches work online.
- Screenshots were retained locally under `/tmp/verify-site/` with `blog-`, `notes-` and `notes-final-` prefixes. They are temporary local evidence and are not required for site operation.

## Decisions

- Publish Notes as an independent project Pages site. The existing portfolio build deletes its output directory, so independent hosting prevents a portfolio rebuild from removing the blog.
- Maintain the copied Markdown in this repository as the editorial source after consolidation. Old standalone sites remain available and do not automatically mirror later revisions.
- Preserve source text and source downloads exactly during initial migration. Presentation-only changes add reference links, internal article links, scrollable tables and native TOC controls.
- Publish only manifest-listed Markdown. Keep figure assets public-only.

## Remaining concerns

- The requested Opus 5.5 independent review could not run because the configured model slug was unavailable. Sonnet fallback also failed. A subsequent inherited-model review failed with an API session-busy error. No completed independent model review is claimed. Verification above was performed by the implementing agent and automated tests.
- Chromium sometimes reports `AbortError: Transition was skipped` during cross-document navigation from the portfolio. The portfolio already enables cross-document transitions. Adding opt-in on Notes removed the message in a controlled comparison and some final runs, but did not eliminate it in every live run. Links and article interactions still completed. This remains a visual-transition diagnostic, and zero page errors across the whole portfolio path is not claimed.
- GitHub Actions reports a Node.js 20 deprecation warning for the upstream action runtime and automatically runs those actions on Node.js 24. The application build explicitly uses Node.js 22 and the deployment succeeded. Upgrade action major versions after compatibility validation.
- Original standalone sites remain separate copies. Search engines may index old and new versions until their migration policy is revisited. New Notes pages declare their own canonical URLs.
- The local HTTP preview server stopped at its background time limit. Published hosting is unaffected.

No claim is made that all browsers, future content, external references or the underlying product behavior are free of defects. The source-byte comparison establishes migration fidelity to the five local drafts. It is not an independent line-by-line audit of every draft against its official external source.
