import test from 'node:test';
import assert from 'node:assert/strict';
import {splitArticle, validateManifest} from '../src/content.mjs';

test('ignores headings inside fenced code and produces unique section ids', () => {
  const article = splitArticle('# Title\n\n> intro\n\n## Same\n\n```md\n## Not a chapter\n```\n\n## Same\n\nlast\n');
  assert.equal(article.title, 'Title');
  assert.equal(article.sections.length, 2);
  assert.deepEqual(article.sections.map(x => x.id), ['section-1', 'section-2']);
  assert.match(article.sections[0].html, /## Not a chapter/);
  assert.match(article.sections[1].html, /last/);
});

test('manifest rejects duplicate and unsafe slugs and absent source files', () => {
  const item = {slug:'valid', file:'content/engineering/a.md', series:'code', title:'Title'};
  assert.throws(() => validateManifest([item, item]), /duplicate/i);
  assert.throws(() => validateManifest([{...item, slug:'../bad'}]), /slug/i);
  assert.throws(() => validateManifest([{...item, slug:'assets'}]), /reserved/i);
  assert.throws(() => validateManifest([{...item, slug:'content'}]), /reserved/i);
  assert.throws(() => validateManifest([{...item, slug:'commands'}]), /reserved/i);
  assert.throws(() => validateManifest([{...item, file:'../outside.md'}]), /file/i);
  assert.throws(() => validateManifest([{...item, file:'content/engineering/missing.md'}], () => false), /missing/i);
});
