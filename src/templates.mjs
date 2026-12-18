import {site, series, comparisons} from './site.mjs';

export const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export function page({title, description, path='', content, depth=''}) {
  const url = new URL(path, site.base).href;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#eeeae0">
<meta property="og:type" content="${path ? 'article' : 'website'}">
<meta property="og:title" content="${escape(title)} | ${site.title}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<link rel="canonical" href="${url}">
<link rel="icon" href="${depth}assets/favicon.svg" type="image/svg+xml">
<title>${escape(title)} | ${site.title}</title>
<script>try{const t=localStorage.getItem('forma-notes-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;else if(matchMedia('(prefers-color-scheme:dark)').matches)document.documentElement.dataset.theme='dark'}catch{}</script>
<link rel="stylesheet" href="${depth}assets/site.css">
<script defer src="${depth}assets/site.js"></script>
</head>
<body id="top">
<a class="skip" href="#main">跳到正文</a>
<header class="site-header"><div class="bar"><a class="brand" href="${depth}index.html"><span class="brand-mark" aria-hidden="true">●</span> Forma <small>/ 手记</small></a><nav aria-label="站点导航"><a href="${site.home}">工作室 ↗</a><button id="theme" type="button" aria-label="切换深色阅读" aria-pressed="false" hidden>◐</button></nav></div><div class="progress" aria-hidden="true"><i id="progress"></i></div></header>
${content}
<footer class="footer"><a href="${depth}index.html">Forma · 手记</a><a href="${site.home}">回到工作室 ↗</a><a href="${site.repository}">GitHub ↗</a></footer>
</body></html>`;
}

export function homePage(items) {
  const shelves = Object.entries(series).map(([key, meta], index) => {
    const entries = items.filter(a => a.series === key);
    const list = entries.map((a, i) => `<a class="entry" href="${a.slug}/"><span class="entry-no">${String(i+1).padStart(2,'0')}</span><span class="entry-body"><strong>${escape(a.title)}</strong><span>${escape(a.description)}</span><small>约 ${a.minutes} 分钟阅读</small></span><span class="arrow" aria-hidden="true">↗</span></a>`).join('\n');
    return `<section id="${meta.anchor}"><div class="series-head"><div><span class="eyebrow">${String(index+1).padStart(2,'0')} / ${meta.english}</span><h2>${meta.label}</h2><p>${meta.description}</p></div><span class="series-count">${entries.length} 篇</span></div>${list}</section>`;
  }).join('\n');
  return page({title:'手记', description:'郭江硕关于 AI 产品、工程与画面的文章。', content:`<main id="main" class="home"><section class="home-hero"><div class="eyebrow">FORMA / NOTES &nbsp; · &nbsp; 郭江硕</div><h1>手记<span>Notes<span class="dot">.</span></span></h1><p>关于 AI 产品、工程与画面的思考。<br>把值得反复翻阅的经验，留在这里。</p><nav class="index-meta" aria-label="文章系列">${items.length} 篇文章 <span>/</span> <a href="#engineering">工程手记</a><span>·</span><a href="#visual">影像手记</a></nav></section><div class="shelf">${shelves}</div></main>`});
}

function coverComparison(slug) {
  const comparison = comparisons[slug];
  if (!comparison) return '';
  const frames = comparison.frames.map((f,i) => `<figure data-frame="${i}"><img src="../assets/figures/${f.file}" alt="${escape(f.caption)}" width="1200" height="${slug==='after-hours'?'600':'570'}" ${i===comparison.selected?'fetchpriority="high"':'loading="lazy"'}><figcaption>${String(i+1).padStart(2,'0')} / ${escape(f.caption)}</figcaption></figure>`).join('\n');
  const buttons = comparison.frames.map((f,i) => `<button type="button" data-view="${i}" aria-pressed="${i===comparison.selected}">${String(i+1).padStart(2,'0')} ${escape(f.label)}</button>`).join('');
  return `<section class="cover-comparison" aria-label="画面对照" data-selected="${comparison.selected}">${frames}<div class="cover-switch" role="group" aria-label="切换对照画面" hidden>${buttons}</div></section>`;
}

export function articlePage(article, items, contentHtml) {
  const meta = series[article.series];
  const siblings = items.filter(a => a.series===article.series);
  const index = siblings.indexOf(article);
  const toc = article.sections.map((s,i) => `<a href="#${s.id}"><span>${String(i+1).padStart(2,'0')}</span>${escape(s.title)}</a>`).join('\n');
  const adjacent = [[siblings[index-1],'上一篇'],[siblings[index+1],'下一篇']].filter(([a])=>a).map(([a,label])=>`<a href="../${a.slug}/"><small>${label}</small>${escape(a.title)}</a>`).join('');
  const content = `<main id="main" class="reader"><div class="article-hero"><a class="back" href="../index.html#${meta.anchor}">← ${meta.label}</a><div class="eyebrow">${meta.english} / ${String(index+1).padStart(2,'0')}</div><h1>${escape(article.title)}</h1><p>${escape(article.description)}</p><div class="article-meta">约 ${article.minutes} 分钟阅读 <span>·</span> <a href="../${article.file}" download>下载 Markdown ↓</a></div></div>${coverComparison(article.slug)}<div class="reading-layout"><details id="contents" open><summary>文章目录 <span>CONTENTS</span></summary><nav aria-label="文章目录">${toc}<a class="to-top" href="#top">↑ 回到顶部</a></nav></details><article class="article"><div class="article-content">${contentHtml}</div><nav class="related" aria-label="同系列文章">${adjacent}</nav></article></div></main>`;
  return page({title:article.title,description:article.description,path:`${article.slug}/`,content,depth:'../'});
}
