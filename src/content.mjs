import {marked} from 'marked';

export function splitArticle(markdown) {
  const tokens = marked.lexer(markdown);
  const title = tokens.find(t => t.type === 'heading' && t.depth === 1);
  if (!title) throw new Error('Article has no title');
  const sections = [];
  const lead = [];
  let current;
  for (const token of tokens) {
    if (token === title) continue;
    if (token.type === 'heading' && token.depth === 2) {
      current = {id:`section-${sections.length+1}`, title:token.text, tokens:[]};
      sections.push(current);
    } else if (current) current.tokens.push(token);
    else lead.push(token);
  }
  return {title:title.text, lead:marked.parser(lead), sections:sections.map(s => ({...s, html:marked.parser(s.tokens)}))};
}

export function validateManifest(items, exists = () => true) {
  const slugs = new Set();
  for (const item of items) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug || '')) throw new Error('Invalid slug');
    if (['assets', 'content', 'index', '404', 'commands'].includes(item.slug)) throw new Error('Reserved slug');
    if (slugs.has(item.slug)) throw new Error('Duplicate slug');
    slugs.add(item.slug);
    if (!/^content\/(engineering|visual)\/[a-z0-9-]+\.md$/.test(item.file || '')) throw new Error('Invalid file');
    if (!exists(item.file)) throw new Error(`Missing file: ${item.file}`);
    if (!['code','visual'].includes(item.series) || !item.title) throw new Error('Invalid metadata');
  }
}
