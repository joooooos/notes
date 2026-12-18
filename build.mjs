import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import articles from './src/articles.mjs';
import {buildSite} from './src/build-site.mjs';

const root = dirname(fileURLToPath(import.meta.url));
console.log(`Built ${buildSite({root, out:join(root, 'dist'), articles})} articles`);
