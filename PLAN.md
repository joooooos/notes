# Notes implementation plan

**Goal:** Publish the five articles at /notes/ in the reading edition (V3 home + single-page reading layout) and link from both Forma experiences.

**Architecture:** Independent GitHub Pages project with static HTML generated from a manifest and Markdown AST. The main-site source links to it without merging deployments. The former standalone repositories have been retired; their URLs and source files live only in this repository.

**Stack:** Node.js, marked, linkedom, CSS, vanilla JavaScript, GitHub Actions and Pages.

**Constraints:** Preserve all source text and figure assets. Avoid regex chapter splitting. Keep 189 fixed heading anchors. Provide accessible TOC, full-text search, command index, responsive layout, A4 printing, source downloads, stable links and canonical URLs.

## Tasks

- [x] Add regression tests for Markdown parsing, fenced headings, duplicate headings, references, figures and manifest validation.
- [x] Build static catalog, reading pages, command index, search index and Markdown downloads from the exact five sources.
- [x] Apply the approved V3 home and reading-page layout; restore the lead block (导读 / 关键词 / 来源说明) that the prototype build dropped.
- [x] Keep the 189 editorial heading IDs in `src/editorial.mjs`; keep legacy `<slug>/` URLs as redirect pages.
- [x] Test full output and responsive interaction using Chromium.
- [x] Publish Notes via Pages; verify online content, links, search and redirects.
- [x] Retire the legacy standalone repositories (local directories and GitHub repositories).
- [x] Document maintenance and known limitations.
