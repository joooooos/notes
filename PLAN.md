# Notes implementation plan

**Goal:** Publish five existing articles at /notes/ and link from both Forma experiences.

**Architecture:** Independent GitHub Pages project with static HTML generated from a manifest and Markdown AST. The main-site source links to it without merging deployments. Existing standalone URLs remain operational.

**Stack:** Node.js, marked, CSS, vanilla JavaScript, GitHub Actions and Pages.

**Constraints:** Preserve all source text and figure assets. Avoid regex chapter splitting. Provide accessible TOC, responsive layout, themed reading, source downloads, stable links and canonical URLs. Do not change legacy repositories or overwrite shared publish cache.

## Tasks

- [ ] Add regression tests for Markdown parsing, fenced headings, duplicate headings, references, figures and manifest validation.
- [ ] Build static catalog and article pages from the exact five sources; produce working links, figures and Markdown downloads.
- [ ] Test full output and responsive interaction using Chromium where available.
- [ ] Add explicit links to the actual 3D studio and scroll-site source, respecting existing navigation and build rules.
- [ ] Build and test the existing portfolio; independently deploy Notes via Pages, then deploy portfolio through its official generated artifact workflow using an isolated cache.
- [ ] Verify online content, links and preservation of old paths; document maintenance and known limitations.
