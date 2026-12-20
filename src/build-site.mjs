import {readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync} from 'node:fs';
import {join, resolve, relative, isAbsolute} from 'node:path';
import assert from 'node:assert/strict';
import {marked} from 'marked';
import {parseHTML} from 'linkedom';
import {validateManifest} from './content.mjs';
import {renderContent} from './render-content.mjs';
import {site} from './site.mjs';
import {glyph} from './type.mjs';
import {homePage, commandsPage, articlePage, redirectPage, notFoundPage, escape, two, categoryOf, anchorOf} from './templates.mjs';
import {
  sectionIds, articleCopy, commands, specialKeywords, searchAliases,
  docAnchors, relatedReading,
} from './editorial.mjs';

const fold = s => s.toLocaleLowerCase().normalize('NFKC');

function headingIds(article, headings, existing) {
  const fixed = sectionIds[article.slug]?.split(/\s+/).filter(Boolean);
  if (fixed) {
    assert.equal(fixed.length, headings.length, `${article.slug}: fixed section ID count`);
    return fixed;
  }
  // New articles without an editorial ID table get stable positional IDs.
  let n = 0;
  const used = new Set(existing);
  return headings.map(() => {
    let id;
    do { id = `heading-${++n}`; } while (used.has(id));
    used.add(id);
    return id;
  });
}

export function buildSite({root, out, articles}) {
  root = resolve(root);
  out = resolve(out);
  // Never allow cleanup to remove the source tree or an ancestor of it.
  const sourceFromOutput = relative(out, root);
  if (!sourceFromOutput || (!sourceFromOutput.startsWith('..') && !isAbsolute(sourceFromOutput))) {
    throw new Error('Output must not contain the source root');
  }
  validateManifest(articles, file => existsSync(join(root, file)));

  const index = [];
  const searchDocs = [];
  const pages = [];
  let totalFixed = 0;

  const items = articles.map((article, i) => {
    const source = readFileSync(join(root, article.file), 'utf8');
    const tokens = marked.lexer(source);
    const h1 = tokens.find(t => t.type === 'heading' && t.depth === 1);
    if (!h1) throw new Error(`Article has no title: ${article.file}`);
    if (h1.text !== article.title) throw new Error(`Title mismatch: ${article.file}`);
    const tocLength = tokens.filter(t => t.type === 'heading' && t.depth === 2).length;
    const copy = articleCopy[article.slug] ?? {short: article.title, dek: article.description ?? article.title};
    const html = renderContent(marked.parse(source), root);
    const {document: d} = parseHTML(`<html><body>${html}</body></html>`);
    const all = s => [...d.querySelectorAll(s)];

    d.querySelector('h1')?.remove();
    for (const l of all('a[href^="../"]')) {
      l.setAttribute('href', l.getAttribute('href').replace(/^\.\.\/([^/]+)\/$/, '$1.html'));
    }
    for (const e of all('details')) { e.setAttribute('open', ''); e.classList.add('extra'); }
    for (const l of all('a[id]')) {
      if (l.parentNode.tagName === 'P' && l.parentNode.textContent.trim() === '') {
        const parent = l.parentNode;
        parent.replaceWith(l);
      }
    }

    const isCode = article.series === 'code';
    const docType = isCode ? '原文整理' : '个人手记';
    const originalTitle = copy.short;

    // Assign fixed heading IDs in document order.
    const headings = all('h2,h3');
    const existing = new Set(all('[id]').map(e => e.id));
    const ids = headingIds(article, headings, existing);
    const toc = [];
    headings.forEach((h, n) => {
      const id = ids[n];
      if (existing.has(id)) throw new Error(`${article.slug}: duplicate section id ${id}`);
      existing.add(id);
      h.id = id;
      const name = h.textContent;
      if (h.tagName === 'H2') {
        const old = d.createElement('span');
        old.className = 'anchor';
        old.id = `section-${toc.length + 1}`;
        h.before(old);
        toc.push({id, name, sub: []});
      } else {
        toc.at(-1).sub.push({id, name});
      }
      const link = d.createElement('a');
      link.setAttribute('href', `#${id}`);
      link.setAttribute('aria-label', `链接至${name}`);
      link.className = 'anchorLink';
      h.append(link);
    });
    totalFixed += headings.length;

    for (const anchor of all('a[id]')) anchor.className = 'anchor';

    let entries = [];
    function add(id, title, kind) {
      const e = {id, title, kind, book: originalTitle, href: `${article.slug}.html#${id}`, keywords: specialKeywords[`${article.slug}:${id}`] || '', commands: []};
      index.push(e);
      entries.push(e);
      return e;
    }

    // Lead block: everything before the first chapter anchor (导读, 关键词, 来源说明).
    const leadEnd = d.querySelector('.anchor');
    const head = d.createElement('div');
    head.className = 'lead';
    while (d.body.firstChild && d.body.firstChild !== leadEnd) head.append(d.body.firstChild);
    d.body.prepend(head);
    if (isCode) {
      const p = [...head.querySelectorAll('p')].find(n => n.textContent.includes('来源说明'));
      if (p) {
        const det = d.createElement('details');
        det.className = 'provenance';
        det.innerHTML = '<summary>来源说明</summary>';
        p.replaceWith(det);
        det.append(p);
      }
    }
    for (const p of head.querySelectorAll('p')) {
      if (p.textContent.startsWith('关键词')) p.classList.add('keywords');
    }

    // Keep the lead as the first child of .body.
    const rawBody = d.createElement('div');
    rawBody.className = 'body';
    for (const child of [...d.body.children]) rawBody.append(child);
    d.body.append(rawBody);

    let textNodeId = 0;
    for (const el of [...rawBody.querySelectorAll('p,li,blockquote,pre,figure,table,details.extra > summary,details.extra > p,details.extra > ul,details.extra > ol,details.extra > blockquote,details.extra > pre,details.extra > figure,details.extra > table,details.extra > h3,details.extra > h4,figcaption,h4')]) {
      if (!el.closest('.lead') && !el.id) el.id = `t-${++textNodeId}`;
    }
    for (const details of rawBody.querySelectorAll('details.extra')) {
      if (!details.id) details.id = `t-${++textNodeId}`;
    }
    for (const h of rawBody.querySelectorAll('h2,h3')) {
      if (h.closest('details') && !h.id) h.id = `t-${++textNodeId}`;
    }

    let curr, prev;
    for (const el of all('h2,h3,details.extra,details.extra a[id],code')) {
      if (el.closest('.lead')) continue;
      if (el.tagName === 'H2' || el.tagName === 'H3') {
        curr = add(el.id, el.textContent, article.slug === 'dynamic-workflows' && el.id === 'appendix' ? '官方补充' : docType);
      } else if (el.tagName === 'DETAILS') {
        prev = curr;
        curr = add(el.id, el.querySelector('summary').textContent.split('｜').at(-1), '官方补充');
      } else if (el.tagName === 'A' && docAnchors.has(el.id)) {
        curr = add(el.id, el.nextElementSibling.textContent, '官方补充');
      } else if (el.tagName === 'CODE' && curr) {
        if (!el.closest('details') && curr.kind === '官方补充' && article.slug === 'loop-engineering') curr = prev;
        if (el.closest('p')?.textContent.startsWith('文档补充')) continue;
        for (const [cmd] of commands) {
          if ((el.textContent === cmd || el.textContent.split('\n').some(line => line.startsWith(cmd + ' '))) && !curr.commands.includes(cmd)) {
            curr.commands.push(cmd);
          }
        }
      }
    }

    for (const [from, to] of relatedReading[article.slug] ?? []) {
      const l = d.createElement('a');
      l.className = 'see';
      l.href = '#' + to;
      l.textContent = '关联阅读　' + rawBody.querySelector('#' + to).textContent + ' ↗';
      rawBody.querySelector('#' + from).after(l);
    }

    const counts = {};
    for (const c of all('a.citation')) {
      const id = c.getAttribute('href').slice(1);
      const dest = d.getElementById(id);
      assert(dest, id);
      const n = counts[id] || 0;
      counts[id] = n + 1;
      const tag = String.fromCharCode(97 + n);
      c.id = `cite-${id}-${tag}`;
      const back = d.createElement('a');
      back.href = '#' + c.id;
      back.className = 'back';
      back.textContent = '↩' + tag;
      back.setAttribute('aria-label', `返回第 ${n + 1} 处引用`);
      dest.append(back);
    }

    const idsNow = all('[id]').map(e => e.id);
    assert.equal(idsNow.length, new Set(idsNow).size, `${article.slug}: duplicate id`);

    const menu = toc.map(({name, id, sub}, j) => {
      const num = id === 'opening' ? '序' : id === 'closing' ? '结' : id === 'sources' ? '引' : ['setup', 'appendix'].includes(id) ? '附' : two(j);
      const short = name.replace(/^[一二三四五六七八九十]+、/, '').split('：')[0].replace('参考资料与延伸阅读', '参考资料');
      return `<div class="branch"><a class="chapter" href="#${id}" title="${escape(name)}"><b>${num}</b>${escape(short)}</a>${sub.map(s => `<a class="sub" title="${escape(s.name)}" href="#${s.id}">${escape(s.name)}</a>`).join('')}</div>`;
    }).join('');

    const cat = categoryOf(article);
    const anchor = anchorOf(article);
    const meta = isCode
      ? `<div class="archive"><span>原作　${escape(article.author ?? '')}</span><span>首发　${escape((article.published ?? '').replaceAll('-', '.'))}</span></div>`
      : `<div class="archive"><span>作者　郭江硕</span><span>个人手记</span></div>`;
    const links = `<div class="tools">${article.source ? `<a href="${escape(article.source)}">官方原文 ↗</a>` : ''}<button type="button" class="print" hidden>打印 A4</button></div>`;
    const title = escape(article.title).replace('：', '：<wbr>');
    const prevNext = [articles[i - 1], articles[i + 1]]
      .filter(it => it?.series === article.series)
      .map(it => `<a href="${it.slug}.html">${articles.indexOf(it) < i ? '← 上一篇' : '下一篇 →'}　${escape(articleCopy[it.slug]?.short ?? it.title)}</a>`)
      .join('');
    const articleHead = `<header class="article-head"><div class="head-main"><p class="eyebrow"><span>${cat}</span><i>/</i><span>${isCode ? '官方文章整理' : '个人手记'}</span></p><h1>${title}</h1><p class="dek">${escape(copy.dek)}</p>${meta}${links}</div><div class="head-aside"><span class="stamp">${isCode ? 'SOURCE<br>TRANSLATED' : 'FIELD<br>NOTES'}</span><span class="issue-no">${two(i + 1)}<i>—</i>${two(articles.length)}</span></div></header>`;
    const folio = `<div class="folio"><span>${glyph(i)}<a href="index.html#${anchor}">${cat}</a><em>/</em>${isCode ? '官方博客中文整理' : '原创场景与方法'}</span><a class="file" download href="${article.slug}.md" aria-label="下载 Markdown"><span>${article.slug}</span>.md ↓</a></div>`;

    const html2 = articlePage({
      article: {...article, copy},
      menu,
      tocLength: toc.length,
      rawBody: rawBody.outerHTML,
      articleHead,
      folio,
      prevNext,
    });
    pages.push([`${article.slug}.html`, html2]);

    // Full-text search records use visible DOM text and the same JS UTF-16 offsets used by the browser.
    let chapter = '写在前面', subsection = '', sectionId = toc[0]?.id ?? '';
    const blocks = [];
    const visibleText = el => {
      const clone = el.cloneNode(true);
      for (const item of clone.querySelectorAll('a.citation,.back,.anchorLink')) item.remove();
      return clone.textContent.replace(/\s+/g, ' ').trim();
    };
    for (const el of [...rawBody.children]) {
      if (el.tagName === 'H2') {
        chapter = el.textContent.trim();
        sectionId = el.id;
        subsection = '';
        blocks.push({id: el.id, chapter, subsection, sectionId, text: visibleText(el)});
      } else if (el.tagName === 'H3') {
        subsection = el.textContent.trim();
        blocks.push({id: el.id, chapter, subsection, sectionId, text: visibleText(el)});
      } else if (el.matches('details.extra')) {
        const detailId = el.id;
        const summary = el.querySelector(':scope > summary');
        const summaryText = summary ? visibleText(summary) : '';
        const bodyText = [...el.children].filter(child => child !== summary).map(visibleText).filter(Boolean).join(' ');
        blocks.push({id: detailId, chapter, subsection, sectionId, text: summaryText ? `${summaryText} ${bodyText}` : bodyText});
        if (summary) blocks.push({id: summary.id, chapter, subsection, sectionId, text: summaryText});
        for (const child of [...el.children]) {
          if (child === summary) continue;
          if (child.matches('a.anchor')) {
            sectionId = child.id;
            subsection = '';
            const next = child.nextElementSibling;
            if (next && !next.matches('a.anchor')) {
              const anchorText = visibleText(next);
              if (anchorText) blocks.push({id: child.id, chapter, subsection, sectionId, text: anchorText});
            }
          } else if (child.tagName === 'P' || child.tagName === 'FIGURE') {
            blocks.push({id: child.id, chapter, subsection, sectionId, text: visibleText(child)});
          } else if (child.tagName === 'UL' || child.tagName === 'OL') {
            for (const li of [...child.children].filter(n => n.tagName === 'LI')) blocks.push({id: li.id, chapter, subsection, sectionId, text: visibleText(li)});
          } else if (child.matches('div.table-scroll')) {
            blocks.push({id: child.firstElementChild?.id || child.id, chapter, subsection, sectionId, text: visibleText(child)});
          } else if (child.matches('pre,blockquote')) {
            blocks.push({id: child.id, chapter, subsection, sectionId, text: visibleText(child)});
          }
        }
      } else if (el.matches('a.anchor')) {
        sectionId = el.id;
        subsection = '';
        const next = el.nextElementSibling;
        if (next && !next.matches('a.anchor')) {
          const anchorText = visibleText(next);
          if (anchorText) blocks.push({id: el.id, chapter, subsection, sectionId, text: anchorText});
        }
      } else if (el.matches('p,blockquote')) {
        if (sectionId) blocks.push({id: el.id, chapter, subsection, sectionId, text: visibleText(el)});
      } else if (el.matches('ul,ol')) {
        if (sectionId) for (const li of [...el.children].filter(n => n.tagName === 'LI')) blocks.push({id: li.id, chapter, subsection, sectionId, text: visibleText(li)});
      } else if (el.matches('pre,table,figure')) {
        if (sectionId) blocks.push({id: el.id, chapter, subsection, sectionId, text: visibleText(el)});
      }
    }
    const articleBlocks = blocks.filter(b => b.text);
    const idSet = new Set(articleBlocks.map(b => b.id));
    const aliasSet = new Set(searchAliases[article.slug] ?? []);
    for (const block of articleBlocks) if (aliasSet.has(block.id)) block.anchor = block.id;
    for (const entry of entries) {
      const block = articleBlocks.find(b => b.id === entry.id);
      const targetBlock = block || articleBlocks.find(b => b.id === entry.id.replace(/-\d+$/, ''));
      if (targetBlock) {
        targetBlock.keywords = [entry.keywords, fold(targetBlock.keywords || '').trim()].filter(Boolean).join(' ');
        if (entry.commands?.length) targetBlock.commands = [...new Set([...(targetBlock.commands || []), ...entry.commands])];
        const isAlias = !block;
        const receiver = isAlias
          ? {id: entry.id, chapter: targetBlock.chapter, subsection: targetBlock.subsection, sectionId: targetBlock.sectionId, text: targetBlock.text, anchor: targetBlock.id, keywords: targetBlock.keywords, commands: targetBlock.commands}
          : targetBlock;
        if (isAlias) { articleBlocks.push(receiver); idSet.add(receiver.id); }
        if (entry.id !== receiver.id && !idSet.has(entry.id)) receiver.anchor = entry.id;
      }
    }
    searchDocs.push({slug: article.slug, title: article.title, series: article.series, blocks: articleBlocks});

    return {...article, source, tocLength, copy};
  });

  // Default glyph function for templates needs items; import lazily to avoid circular use.
  const rows = commands.filter(([, slug]) => items.some(a => a.slug === slug)).map(([cmd, slug, key, caption]) => {
    const result = index.find(r => r.href === `${slug}.html#${key}`);
    assert(result, `${slug}#${key}`);
    return `<a class="cmd" href="${result.href}"><code>${escape(cmd)}</code><span>${escape(caption)}<small>${escape(result.book)}　/　${escape(result.kind)}</small></span><b>↗</b></a>`;
  }).join('');

  // Everything validated; replace the previous build now.
  rmSync(out, {recursive: true, force: true});
  mkdirSync(out, {recursive: true});
  cpSync(join(root, 'assets'), join(out, 'assets'), {recursive: true, filter: file => !file.endsWith('.DS_Store')});
  if (existsSync(join(root, 'cinematic'))) cpSync(join(root, 'cinematic'), join(out, 'cinematic'), {recursive: true, filter: file => !file.endsWith('.DS_Store')});

  for (const [name, html] of pages) writeFileSync(join(out, name), html);
  writeFileSync(join(out, 'index.html'), homePage(items));
  writeFileSync(join(out, 'commands.html'), commandsPage(rows));
  writeFileSync(join(out, '404.html'), notFoundPage());
  writeFileSync(join(out, '.nojekyll'), '');
  // Only listed sources are public. Files awaiting editorial approval never enter dist.
  for (const article of items) writeFileSync(join(out, `${article.slug}.md`), article.source);
  // Keep the former slug directory URLs working.
  for (const article of items) {
    const dir = join(out, article.slug);
    mkdirSync(dir, {recursive: true});
    writeFileSync(join(dir, 'index.html'), redirectPage(article.slug));
  }
  const data = JSON.stringify(index).replaceAll('<', '\\u003c');
  writeFileSync(join(out, 'index.json'), data);
  writeFileSync(join(out, 'assets/lookup.js'), 'const entries = ' + data + ';');
  writeFileSync(join(out, 'assets/search-index.js'), 'const searchDocs = ' + JSON.stringify(searchDocs).replaceAll('<', '\\u003c') + ';');
  writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'commands.html', ...items.map(a => `${a.slug}.html`)].map(path => `\n<url><loc>${new URL(path, site.base).href}</loc></url>`).join('')}\n</urlset>\n`);

  // Report the number of articles whose headings were assigned fixed editorial IDs.
  const count = items.length;
  if (count === 5) assert.equal(totalFixed, 189);
  return count;
}
