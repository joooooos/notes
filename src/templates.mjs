import {site} from './site.mjs';
import {homeSeries} from './editorial.mjs';
import {initial, word, glyph} from './type.mjs';

export const escape = value => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const two = n => String(n).padStart(2, '0');
const seriesKey = article => article.series === 'code' ? 'code' : 'visual';
const anchorOf = article => seriesKey(article) === 'code' ? 'engineering' : 'visual';
const categoryOf = article => homeSeries[seriesKey(article)].title;

const logo = `<a class="brand" href="index.html">${initial}<b>Forma</b><span>/</span>手记</a>`;

const bar = `<header class="top"><div>${logo}<nav><a class="studio" href="${site.home}">工作室 ↗</a><a href="commands.html">命令索引</a><button type="button" hidden class="search"><i></i>搜索 <kbd>⌘ K</kbd></button></nav></div><div class="progress"></div></header>`;

const dialog = `<dialog aria-label="搜索手记"><div class="query"><i></i><input aria-label="搜索词" placeholder="搜索章节、命令或术语" autocomplete="off"><button onclick="this.closest('dialog').close()">关闭</button></div><div class="hits"></div><div class="keys"><kbd>↑</kbd><kbd>↓</kbd> 选择 <kbd>↵</kbd> 打开 <kbd>esc</kbd> 关闭</div></dialog>`;

const scripts = `<script src="assets/lookup.js"></script><script src="assets/search-index.js"></script><script src="assets/paper.js"></script>`;

export function page({title, description, path = '', bodyClass = '', type = 'website', content}) {
  const url = new URL(path, site.base).href;
  const fullTitle = `${title} · ${site.title}`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#fcfcfd">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${escape(fullTitle)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<link rel="canonical" href="${url}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<title>${escape(fullTitle)}</title>
<link rel="stylesheet" href="assets/paper.css">
</head>
<body class="${bodyClass}" id="top">
<a class="skip" href="#paper">跳到正文</a>
${bar}
${content}
${dialog}
${scripts}
</body></html>`;
}

const toolRow = `<a class="row tool" href="cinematic/"><i class="tool-mark" aria-hidden="true">▶</i><div><strong>电影感知识库 · 东方神话史诗</strong><p><span>可翻查的手册</span>把上面两篇手记的方法做成一本能翻、能查的手册：导演法则、五个叙事阶段、四维度参数与示范分镜，附 58 张样片。</p></div><small>交互版</small><b aria-hidden="true">↗</b></a>`;

function homeRow(article, index) {
  return `<a class="row" href="${article.slug}.html">${glyph(index)}<div><strong>${escape(article.title)}</strong><p><span>编者导读</span>${escape(article.copy.dek)}</p></div><small>${two(article.tocLength)} 节</small><b aria-hidden="true">→</b></a>`;
}

export function homePage(items) {
  const count = key => items.filter(a => seriesKey(a) === key).length;
  const jump = `<nav class="jump" aria-label="跳至分类"><a href="#engineering">工程 <sup>${two(count('code'))}</sup></a><a href="#visual">影像 <sup>${two(count('visual'))}</sup></a></nav>`;
  const sections = ['code', 'visual'].map(key => {
    const meta = homeSeries[key];
    const anchor = key === 'code' ? 'engineering' : 'visual';
    const rows = items.map((a, i) => seriesKey(a) === key ? homeRow(a, i) : '').join('');
    const tool = key === 'visual' ? toolRow : '';
    return `<section id="${anchor}"><h2>${meta.title}<small>${meta.note}</small></h2>${rows}${tool}</section>`;
  }).join('');
  const footerNav = `<span class="footer-nav"><a href="${site.home}">个人网站 ↗</a><a href="#top">回到页首 ↑</a></span>`;
  const content = `<main class="single"><article id="paper"><div class="shelf"><h1><span class="sr">Notes。郭江硕的手记</span>${word}</h1>${jump}</div>${sections}<footer><span>郭江硕 / Forma</span>${footerNav}</footer></article></main>`;
  return page({
    title: '文章目录',
    description: '郭江硕关于 AI 产品、工程与画面的文章。',
    content,
    bodyClass: 'home',
  });
}

export function commandsPage(rows) {
  const footerNav = `<span class="footer-nav"><a href="${site.home}">个人网站 ↗</a><a href="index.html">全部手记 ↗</a></span>`;
  const content = `<main class="single"><article id="paper"><div class="folio"><span>工程手记　/　速查</span><span><a href="index.html">全部手记 ↗</a></span></div><h1>命令索引</h1><p>从手记中的命令回到具体章节，查看使用条件和出处。</p>${rows}<footer><span>郭江硕 / Forma</span>${footerNav}</footer></article></main>`;
  return page({
    title: '命令索引',
    description: '从手记中的命令回到具体章节，查看使用条件和出处。',
    path: 'commands.html',
    bodyClass: 'home',
    content,
  });
}

export function articlePage({article, menu, tocLength, rawBody, articleHead, folio, prevNext}) {
  const anchor = anchorOf(article);
  const nav = `<a class="return" href="index.html#${anchor}">← 全部手记</a><details open class="toc"><summary>本篇目录 <small>${two(tocLength)}</small></summary><nav>${menu}</nav></details><a class="up" href="#top">↑ 回到页首</a>`;
  const footer = `<footer>${prevNext}<span class="footer-nav"><a href="${site.home}">个人网站 ↗</a><a href="index.html">全部手记 ↗</a></span></footer>`;
  const content = `<main><aside><div class="side">${nav}</div></aside><article id="paper">${folio}${articleHead}${rawBody}${footer}</article></main>`;
  return page({
    title: article.title,
    description: article.copy.dek,
    path: `${article.slug}.html`,
    bodyClass: article.series === 'code' ? 'reader' : 'reader visual',
    type: 'article',
    content,
  });
}

export {categoryOf, anchorOf, seriesKey, two};

export function redirectPage(slug) {
  const url = new URL(`${slug}.html`, site.base).href;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=../${slug}.html">
<link rel="canonical" href="${url}">
<title>已迁移 · ${site.title}</title>
</head>
<body>
<p>这篇手记已迁移到 <a href="../${slug}.html">${escape(url)}</a>。</p>
<p><a href="${site.home}">回到个人网站 ↗</a></p>
</body>
</html>
`;
}

export function notFoundPage() {
  const home = new URL('', site.base).href;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#fcfcfd">
<title>找不到这篇手记 · ${site.title}</title>
<link rel="icon" href="${home}assets/favicon.svg" type="image/svg+xml">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fcfcfd;color:#17191f;font:16px/1.7 -apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans CJK SC','Microsoft YaHei',sans-serif;padding:24px}main{max-width:32em}h1{font-size:28px;line-height:1.3;margin:0 0 14px}p{color:#626975;margin:0}a{color:#2754d5;text-underline-offset:4px}</style>
</head>
<body>
<main>
<h1>这一页暂时空着。</h1>
<p><a href="${home}">回到手记目录 →</a>　·　<a href="${site.home}">个人网站 ↗</a></p>
</main>
</body>
</html>
`;
}
