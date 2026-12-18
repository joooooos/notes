import {readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync} from 'node:fs';
import {join, dirname, resolve, relative, isAbsolute} from 'node:path';
import {splitArticle, validateManifest} from './content.mjs';
import {renderContent} from './render-content.mjs';
import {homePage, articlePage, escape, page} from './templates.mjs';
import {site, comparisons} from './site.mjs';

export function buildSite({root, out, articles}) {
  root = resolve(root);
  out = resolve(out);
  // Never allow cleanup to remove the source tree or an ancestor of it.
  const sourceFromOutput = relative(out, root);
  if (!sourceFromOutput || (!sourceFromOutput.startsWith('..') && !isAbsolute(sourceFromOutput))) {
    throw new Error('Output must not contain the source root');
  }
  validateManifest(articles, file => existsSync(join(root, file)));
  const items = articles.map(article => {
    const source = readFileSync(join(root, article.file), 'utf8');
    const parsed = splitArticle(source);
    if (parsed.title !== article.title) throw new Error(`Title mismatch: ${article.file}`);
    return {...article, ...parsed, source, minutes:Math.max(1, Math.ceil((source.match(/\p{Script=Han}/gu)||[]).length/400))};
  });
  // Validate all content before replacing the previous build.
  const rendered = new Map(items.map(article => {
    const sections = article.sections.map(s => `<section class="chapter"><h2 id="${s.id}">${escape(s.title)}</h2>${s.html}</section>`).join('\n');
    return [article.slug, renderContent(`<div class="lead">${article.lead}</div>${sections}`, root)];
  }));
  for (const article of items) {
    for (const frame of comparisons[article.slug]?.frames ?? []) {
      if (!existsSync(join(root, 'assets/figures', frame.file))) throw new Error(`Missing cover image: ${frame.file}`);
    }
  }
  rmSync(out, {recursive:true, force:true});
  mkdirSync(out, {recursive:true});
  cpSync(join(root, 'assets'), join(out, 'assets'), {recursive:true, filter:file=>!file.endsWith('.DS_Store')});
  // Only listed sources are public. Files awaiting editorial approval never enter dist.
  for (const article of items) {
    const target = join(out, article.file);
    mkdirSync(dirname(target), {recursive:true});
    writeFileSync(target, article.source);
    const dir = join(out, article.slug);
    mkdirSync(dir, {recursive:true});
    writeFileSync(join(dir, 'index.html'), articlePage(article, items, rendered.get(article.slug)));
  }
  // Relative image links also work when readers open the downloadable Markdown.
  if (existsSync(join(root, 'assets/figures'))) cpSync(join(root, 'assets/figures'), join(out, 'content/figures'), {recursive:true});
  writeFileSync(join(out, 'index.html'), homePage(items));
  writeFileSync(join(out, '404.html'), page({title:'找不到这篇手记', description:'返回手记目录查找文章。',content:'<main id="main" class="home"><section class="home-hero"><h1>这一页暂时空着。</h1><p><a href="https://joooooos.github.io/notes/">回到手记目录 →</a></p></section></main>',depth:site.base}));
  writeFileSync(join(out, '.nojekyll'), '');
  writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...items.map(a=>`${a.slug}/`)].map(path=>`\n<url><loc>${new URL(path,site.base).href}</loc></url>`).join('')}\n</urlset>\n`);
  return items.length;
}
