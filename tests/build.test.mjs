import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, writeFileSync, mkdirSync, existsSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseHTML} from 'linkedom';
import {marked} from 'marked';
import articles from '../src/articles.mjs';
import {buildSite} from '../src/build-site.mjs';
import {sectionIds} from '../src/editorial.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const text = html => parseHTML(`<html><body>${html}</body></html>`).document.body.textContent.replace(/\s+/gu, '');

test('publishes the five full articles in the reading edition with working local links', () => {
  const out = mkdtempSync(join(tmpdir(), 'forma-notes-test-'));
  try {
    buildSite({root, out, articles});
    assert.match(readFileSync(join(out, 'assets/paper.css'), 'utf8'), /@view-transition\s*\{\s*navigation:\s*auto\s*;?\s*\}/, 'Receiving pages must opt into the main site cross-document transition');

    const home = parseHTML(readFileSync(join(out, 'index.html'), 'utf8')).document;
    assert.equal(home.querySelectorAll('a.row:not(.tool)').length, 5);
    assert.equal(home.querySelectorAll('#engineering a.row').length, 3);
    assert.equal(home.querySelectorAll('#visual a.row:not(.tool)').length, 2);
    assert(home.querySelector('#visual a.row.tool[href="cinematic/"]'), 'Visual section links to the cinematic knowledge base');
    assert(home.querySelector('.shelf .bitmap'));
    assert(home.querySelector('a.studio[href="https://joooooos.github.io/"]'), 'Top bar links back to the personal site');
    assert(home.querySelector('footer a[href="https://joooooos.github.io/"]'), 'Home footer links back to the personal site');

    const commands = parseHTML(readFileSync(join(out, 'commands.html'), 'utf8')).document;
    assert.equal(commands.querySelectorAll('a.cmd').length, 13);
    assert(commands.querySelector('a.cmd[href="loop-engineering.html#s2-3"]'));
    assert(commands.querySelector('a.studio[href="https://joooooos.github.io/"]'));
    assert(commands.querySelector('footer a[href="https://joooooos.github.io/"]'));

    const css = readFileSync(join(out, 'assets/paper.css'), 'utf8');
    assert.doesNotMatch(css, /\.studio[^{}]*\{[^{}]*display\s*:\s*none/u, 'The personal-site link must stay visible on mobile');

    const notFound = parseHTML(readFileSync(join(out, '404.html'), 'utf8')).document;
    assert(notFound.querySelector('a[href="https://joooooos.github.io/"]'), '404 page links back to the personal site');

    const lookup = readFileSync(join(out, 'assets/lookup.js'), 'utf8');
    assert.match(lookup, /^const entries = \[/);
    const searchIndex = readFileSync(join(out, 'assets/search-index.js'), 'utf8');
    assert.match(searchIndex, /^const searchDocs = \[/);
    assert.match(searchIndex, /窗梃/);

    let fixedHeadings = 0;
    for (const article of articles) {
      const source = readFileSync(join(root, article.file), 'utf8');
      assert.equal(readFileSync(join(out, `${article.slug}.md`), 'utf8'), source);
      const file = join(out, `${article.slug}.html`);
      const doc = parseHTML(readFileSync(file, 'utf8')).document;
      assert.equal(doc.querySelectorAll('h1').length, 1);

      // The lead (导读 / 关键词 / 来源说明) stays the first child of the body.
      const body = doc.querySelector('.body');
      assert.equal(body.firstElementChild.className, 'lead');
      const lead = body.querySelector('.lead');
      assert(lead.querySelector('blockquote'));
      assert(lead.querySelector('p.keywords'));
      assert.equal(Boolean(lead.querySelector('details.provenance')), article.series === 'code');

      // Full text equals the rendered markdown (minus back-links and related-reading chrome).
      const clone = body.cloneNode(true);
      for (const el of clone.querySelectorAll('.back,.see,details.provenance > summary')) el.remove();
      assert.equal(text(doc.querySelector('h1').innerHTML + clone.innerHTML), text(marked.parse(source)), article.slug);

      // Fixed heading IDs from the editorial table, all unique.
      const headings = [...doc.querySelectorAll('.body h2[id], .body h3[id]')];
      const expected = sectionIds[article.slug].split(/\s+/);
      assert.deepEqual(headings.map(h => h.id), expected, `${article.slug}: fixed heading ids`);
      fixedHeadings += headings.length;
      const ids = [...doc.querySelectorAll('[id]')].map(e => e.id);
      assert.equal(new Set(ids).size, ids.length, `${article.slug}: duplicate id`);

      // Local links resolve and hash targets exist.
      for (const el of doc.querySelectorAll('[href], [src]')) {
        const url = new URL(el.getAttribute('href') ?? el.getAttribute('src'), `https://joooooos.github.io/notes/${article.slug}.html`);
        if (url.origin !== 'https://joooooos.github.io' || !url.pathname.startsWith('/notes/')) continue;
        const local = join(out, decodeURIComponent(url.pathname.slice('/notes/'.length)));
        assert(existsSync(local), `${article.slug}: missing ${url.href}`);
        if (url.hash && local.endsWith('.html')) {
          const target = parseHTML(readFileSync(local, 'utf8')).document;
          assert(target.getElementById(decodeURIComponent(url.hash.slice(1))), `Missing anchor ${url.href}`);
        }
      }

      // TOC remains accessible without JavaScript; print button hidden until JS reveals it.
      assert(doc.querySelector('details.toc nav'));
      assert(doc.querySelector('button.print[hidden]'));
      assert(doc.querySelector('a.studio[href="https://joooooos.github.io/"]'), `${article.slug}: top bar links back to the personal site`);
      assert(doc.querySelector('footer a[href="https://joooooos.github.io/"]'), `${article.slug}: footer links back to the personal site`);
      assert.equal(doc.querySelector('meta[property="og:url"]').content, `https://joooooos.github.io/notes/${article.slug}.html`);
      assert.equal(doc.querySelector('link[rel="canonical"]').href, `https://joooooos.github.io/notes/${article.slug}.html`);
      assert(doc.querySelector('meta[name="description"]').content.length > 0);
      assert(doc.querySelector('meta[name="theme-color"]').content === '#fcfcfd');

      // Former slug URLs redirect to the flat pages.
      const redirect = readFileSync(join(out, article.slug, 'index.html'), 'utf8');
      assert.match(redirect, new RegExp(`http-equiv="refresh" content="0; url=\\.\\./${article.slug}\\.html"`));
    }
    assert.equal(fixedHeadings, 189);

    for (const slug of ['cinematic-visual-design', 'after-hours']) {
      const doc = parseHTML(readFileSync(join(out, `${slug}.html`), 'utf8')).document;
      assert.equal(doc.querySelectorAll('img').length, 0, 'Model-made article images must be absent');
      assert.equal(doc.querySelectorAll('.cover-comparison,.cover-switch').length, 0);
      const source = readFileSync(join(root, articles.find(a => a.slug === slug).file), 'utf8');
      assert.doesNotMatch(source, /!\[[^\]]*\]\(/, 'Downloads must not reference removed images');
    }
    assert(!existsSync(join(out, 'assets/figures')), 'Removed images must not remain in published assets');
    assert(!existsSync(join(out, 'content/figures')), 'Removed images must not remain in downloads');

    const workflows = parseHTML(readFileSync(join(out, 'dynamic-workflows.html'), 'utf8')).document;
    assert(workflows.querySelector('a[href="loop-engineering.html"]'), 'Legacy loops link resolves to the flat page');
    const afterHours = parseHTML(readFileSync(join(out, 'after-hours.html'), 'utf8')).document;
    assert(afterHours.querySelector('a[href="cinematic-visual-design.html"]'), 'Legacy frame-notes link resolves to the flat page');
    assert(afterHours.querySelector('#s3-4 + .see[href="#s5-3"]'));
    assert(afterHours.querySelector('#s5-3 + .see[href="#s3-4"]'));

    const sitemap = readFileSync(join(out, 'sitemap.xml'), 'utf8');
    assert.match(sitemap, /https:\/\/joooooos\.github\.io\/notes\/loop-engineering\.html/);
    assert.match(sitemap, /https:\/\/joooooos\.github\.io\/notes\/commands\.html/);
    assert(existsSync(join(out, '404.html')));
    assert(existsSync(join(out, '.nojekyll')));
  } finally { rmSync(out, {recursive: true, force: true}); }
});

test('new articles publish without leaking drafts, clean stale output and reject missing images', () => {
  const fixture = mkdtempSync(join(tmpdir(), 'forma-source-test-'));
  const out = join(fixture, 'dist');
  try {
    mkdirSync(join(fixture, 'content/engineering'), {recursive: true});
    mkdirSync(join(fixture, 'assets/figures'), {recursive: true});
    for (const name of ['paper.js', 'paper.css', 'text.css']) writeFileSync(join(fixture, 'assets', name), '');
    const file = 'content/engineering/example.md';
    writeFileSync(join(fixture, file), '# Example\n\n> Introduction\n\n## Chapter\n\nA claim.[1]\n\n```text\n[1] remains literal\n```\n\n## References\n\n**[1] Reference**\n');
    writeFileSync(join(fixture, 'content/engineering/private-draft.md'), '# Unfinished');
    const manifest = [{slug: 'example', file, series: 'code', title: 'Example', description: 'Example article'}];
    mkdirSync(out); writeFileSync(join(out, 'removed-article.html'), 'stale');
    buildSite({root: fixture, out, articles: manifest});
    assert(!existsSync(join(out, 'removed-article.html')));
    assert(!existsSync(join(out, 'content/engineering/private-draft.md')));
    const doc = parseHTML(readFileSync(join(out, 'example.html'), 'utf8')).document;
    assert.equal(doc.querySelector('a[href="#ref-1"]').textContent, '[1]');
    assert(doc.querySelector('#ref-1'));
    assert.equal(doc.querySelector('pre code').textContent.trim(), '[1] remains literal');
    assert.equal(doc.querySelector('.lead').firstElementChild.tagName, 'BLOCKQUOTE');
    writeFileSync(join(fixture, file), '# Example\n\n## Chapter\n\n![Missing](../figures/missing.svg)\n');
    assert.throws(() => buildSite({root: fixture, out, articles: manifest}), /missing.*image|image.*missing/i);
  } finally { rmSync(fixture, {recursive: true, force: true}); }
});
