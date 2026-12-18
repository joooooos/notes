import {parseHTML} from 'linkedom';
import {existsSync} from 'node:fs';
import {join} from 'node:path';

// The former standalone sites have been retired; point their links at the unified pages.
const legacyLinks = new Map([
  ['https://joooooos.github.io/claude-code-notes/', 'rethinking-claude-code.html'],
  ['https://joooooos.github.io/claude-code-loops/', 'loop-engineering.html'],
  ['https://joooooos.github.io/frame-notes/', 'cinematic-visual-design.html'],
]);

// Change presentation and navigation only. Code blocks and downloadable sources stay untouched.
export function renderContent(html, root) {
  const {document} = parseHTML(`<html><body>${html}</body></html>`);
  const body = document.body;
  for (const image of body.querySelectorAll('img')) {
    const source = image.getAttribute('src');
    if (/^https?:\/\//.test(source)) continue;
    const match = source?.match(/^\.\.\/figures\/([a-zA-Z0-9_-]+\.(?:svg|png|jpe?g|webp))$/);
    if (!match || !existsSync(join(root, 'assets/figures', match[1]))) {
      throw new Error(`Missing or unsupported image: ${source}`);
    }
    image.setAttribute('src', `assets/figures/${match[1]}`);
    image.setAttribute('loading', 'lazy');
    image.setAttribute('decoding', 'async');
  }
  for (const link of body.querySelectorAll('a[href]')) {
    const target = legacyLinks.get(link.getAttribute('href'));
    if (target) link.setAttribute('href', target);
  }
  for (const table of [...body.querySelectorAll('table')]) {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-scroll';
    wrapper.setAttribute('tabindex', '0');
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', '表格，可横向滚动');
    table.replaceWith(wrapper);
    wrapper.append(table);
  }
  for (const paragraph of body.querySelectorAll('p')) {
    const first = paragraph.firstElementChild;
    const match = first?.tagName === 'STRONG' && first.textContent.match(/^\[(\d+)\]/);
    if (match) paragraph.id = `ref-${match[1]}`;
  }
  const referenceIds = new Set([...body.querySelectorAll('[id^="ref-"]')].map(el => el.id));
  function linkReferences(node) {
    if (node.nodeType === 1 && (/^(A|PRE|CODE|SCRIPT|STYLE)$/.test(node.tagName) || node.id?.startsWith('ref-'))) return;
    if (node.nodeType === 3) {
      const value = node.textContent;
      const matches = [...value.matchAll(/\[(\d+)\]/g)].filter(m => referenceIds.has(`ref-${m[1]}`));
      if (!matches.length) return;
      const fragment = document.createDocumentFragment();
      let from = 0;
      for (const match of matches) {
        fragment.append(document.createTextNode(value.slice(from, match.index)));
        const a = document.createElement('a');
        a.href = `#ref-${match[1]}`;
        a.className = 'citation';
        a.setAttribute('aria-label', `参考资料 ${match[1]}`);
        a.textContent = match[0];
        fragment.append(a);
        from = match.index + match[0].length;
      }
      fragment.append(document.createTextNode(value.slice(from)));
      node.replaceWith(fragment);
    } else {
      for (const child of [...node.childNodes]) linkReferences(child);
    }
  }
  linkReferences(body);
  return body.innerHTML;
}
