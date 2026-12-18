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

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const text = html => parseHTML(`<html><body>${html}</body></html>`).document.body.textContent.replace(/\s+/gu, '');

test('publishes the five full articles, sources and figures with working local links', () => {
  const out = mkdtempSync(join(tmpdir(), 'forma-notes-test-'));
  try {
    buildSite({root, out, articles});
    assert.match(readFileSync(join(out, 'assets/site.css'), 'utf8'), /@view-transition\s*\{\s*navigation:\s*auto\s*;?\s*\}/, 'Receiving pages must opt into the main site cross-document transition');
    const home = parseHTML(readFileSync(join(out, 'index.html'), 'utf8')).document;
    assert.equal(home.querySelectorAll('.entry').length, 5);
    for (const article of articles) {
      const source = readFileSync(join(root, article.file), 'utf8');
      assert.equal(readFileSync(join(out, article.file), 'utf8'), source);
      const file = join(out, article.slug, 'index.html');
      const doc = parseHTML(readFileSync(file, 'utf8')).document;
      assert.equal(doc.querySelectorAll('h1').length, 1);
      assert.equal(text(doc.querySelector('h1').innerHTML + doc.querySelector('.article-content').innerHTML), text(marked.parse(source)), article.slug);
      const ids = [...doc.querySelectorAll('[id]')].map(e => e.id);
      assert.equal(new Set(ids).size, ids.length, `${article.slug}: duplicate id`);
      for (const el of doc.querySelectorAll('[href], [src]')) {
        const url = new URL(el.getAttribute('href') ?? el.getAttribute('src'), `https://joooooos.github.io/notes/${article.slug}/`);
        if (url.origin !== 'https://joooooos.github.io' || !url.pathname.startsWith('/notes/')) continue;
        let local = join(out, decodeURIComponent(url.pathname.slice('/notes/'.length)));
        if (url.pathname.endsWith('/')) local = join(local, 'index.html');
        assert(existsSync(local), `${article.slug}: missing ${url.href}`);
        if (url.hash && local.endsWith('.html')) {
          const target = parseHTML(readFileSync(local, 'utf8')).document;
          assert(target.getElementById(decodeURIComponent(url.hash.slice(1))), `Missing anchor ${url.href}`);
        }
      }
      assert(doc.querySelector('details#contents summary'), 'TOC must remain accessible with JavaScript off');
      assert.equal(doc.querySelector('meta[property="og:url"]').content, `https://joooooos.github.io/notes/${article.slug}/`);
    }
    for (const slug of ['cinematic-visual-design', 'after-hours']) {
      const doc = parseHTML(readFileSync(join(out, slug, 'index.html'), 'utf8')).document;
      assert.equal(doc.querySelectorAll('img').length, 0, 'Model-made article images must be absent');
      assert.equal(doc.querySelectorAll('.cover-comparison,.cover-switch').length, 0);
      const source = readFileSync(join(root, articles.find(a => a.slug === slug).file), 'utf8');
      assert.doesNotMatch(source, /!\[[^\]]*\]\(/, 'Downloads must not reference removed images');
    }
    assert(!existsSync(join(out, 'assets/figures')), 'Removed images must not remain in published assets');
    assert(!existsSync(join(out, 'content/figures')), 'Removed images must not remain in downloads');
    const workflows = parseHTML(readFileSync(join(out, 'dynamic-workflows/index.html'), 'utf8')).document;
    assert(workflows.querySelector('.article-content a[href="../loop-engineering/"]'));
    const afterHours = parseHTML(readFileSync(join(out, 'after-hours/index.html'), 'utf8')).document;
    assert(afterHours.querySelector('.article-content a[href="../cinematic-visual-design/"]'));
  } finally { rmSync(out, {recursive:true, force:true}); }
});

test('new articles publish without leaking drafts, clean stale output and reject missing images', () => {
  const fixture = mkdtempSync(join(tmpdir(), 'forma-source-test-'));
  const out = join(fixture, 'dist');
  try {
    mkdirSync(join(fixture, 'content/engineering'), {recursive:true});
    mkdirSync(join(fixture, 'assets/figures'), {recursive:true});
    for (const name of ['site.js', 'site.css']) writeFileSync(join(fixture, 'assets', name), '');
    const file = 'content/engineering/example.md';
    writeFileSync(join(fixture, file), '# Example\n\n> Introduction\n\n## Chapter\n\nA claim.[1]\n\n```text\n[1] remains literal\n```\n\n## References\n\n**[1] Reference**\n');
    writeFileSync(join(fixture, 'content/engineering/private-draft.md'), '# Unfinished');
    const manifest = [{slug:'example',file,series:'code',title:'Example',description:'Example article'}];
    mkdirSync(out);writeFileSync(join(out, 'removed-article.html'), 'stale');
    buildSite({root:fixture, out, articles:manifest});
    assert(!existsSync(join(out, 'removed-article.html')));
    assert(!existsSync(join(out, 'content/engineering/private-draft.md')));
    const doc = parseHTML(readFileSync(join(out, 'example/index.html'), 'utf8')).document;
    assert.equal(doc.querySelector('a[href="#ref-1"]').textContent, '[1]');
    assert(doc.querySelector('#ref-1'));
    assert.equal(doc.querySelector('pre code').textContent.trim(), '[1] remains literal');
    writeFileSync(join(fixture,file), '# Example\n\n## Chapter\n\n![Missing](../figures/missing.svg)\n');
    assert.throws(() => buildSite({root:fixture,out,articles:manifest}), /missing.*image|image.*missing/i);
  } finally {rmSync(fixture, {recursive:true, force:true});}
});
