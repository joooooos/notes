# Release verification

Verified on 2026-12-19 for the reading edition.

## Published

- Notes https://joooooos.github.io/notes/
- Source https://github.com/joooooos/notes
- Main studio https://joooooos.github.io/
- Scroll site https://joooooos.github.io/site/

The Notes catalog contains five full articles in the V3 home + single-page reading layout. Both main-site experiences link to it.

## Evidence

- `npm test` passes: full rendered text matches parsed Markdown for all five articles; downloadable source bytes match; 189 fixed heading IDs are in place and unique; local links and anchors resolve; the lead block (导读 / 关键词 / 来源说明) is present and is the first child of `.body`; the command index lists 13 commands and the search index contains body text; source articles without images stay image-free; new-article publishing excludes unlisted drafts and rejects missing images.
- `npm run build` builds all five articles plus `index.html`, `commands.html`, `404.html`, `sitemap.xml`, `.nojekyll`, the search index and the `<slug>/` redirect pages.
- Playwright (Chromium) checked all seven pages at 1440, 1024, 768, 390, 375 and 320 px: no horizontal overflow and all in-page anchors exist. The search dialog is fixed at 760×680 on desktop and keeps its size after reload; the query and the scroll position are restored; searching a body phrase highlights the matched text in place; `/goal` returns the three expected result URLs; `窗梃` lands on after-hours `#s3-4` and its related-reading link reaches `#s5-3`; eight citation round-trips work; the command index and citations work without JavaScript; A4 PDF output has an A4 MediaBox.
- The legacy standalone repositories `joooooos/claude-code-notes`, `joooooos/claude-code-loops` and `joooooos/frame-notes` were deleted after confirming their content is already maintained here, and their local directories were removed.

## Decisions

- Publish Notes as an independent project Pages site. The existing portfolio build deletes its output directory, so independent hosting prevents a portfolio rebuild from removing the blog.
- Adopt flat URLs (`<slug>.html`) matching the approved reading prototype, and keep `<slug>/` as lightweight meta-refresh redirect pages so old shared links keep working.
- Fix the prototype bug that dropped the lead block, and retain the lead at the top of the reading body.
- Keep the 189 editorial heading IDs in `src/editorial.mjs` instead of comments in the Markdown, so source downloads stay byte-identical to the originals.
- Maintain the copied Markdown in this repository as the editorial source. The former standalone sites were removed and their links are rewritten to in-site pages at build time.

## Remaining concerns

- Chromium occasionally reports `AbortError: Transition was skipped` during cross-document navigation; links and interactions complete. This is a visual-transition diagnostic, not a content failure.
- Original standalone sites are gone; only the in-repo `<slug>/` redirect pages cover former `/notes/<slug>/` URLs. External links directly to the deleted standalone domains are not redirected automatically.
- GitHub Actions may report a Node.js 20 deprecation warning for upstream action runtimes; the application build explicitly uses Node.js 22.

No claim is made that all browsers, future content, external references or the underlying product behavior are free of defects.
