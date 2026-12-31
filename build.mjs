// node build.mjs  →  writes index.html (Arabic), en/index.html (English) and assets/site.css
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { page } from './src/page.mjs';
import { prices } from './src/prices.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const at = (...p) => join(root, ...p);
const sha = (s) => `'sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}'`;
const css = readFileSync(at('src/site.css'), 'utf8');
const js = readFileSync(at('src/site.js'), 'utf8');
const facts = existsSync(at('src/facts.json')) ? JSON.parse(readFileSync(at('src/facts.json'), 'utf8')) : {};

const build = {
  site: 'https://qais-qasem.github.io/',
  v: createHash('sha256').update(css + js).digest('hex').slice(0, 8),
  base: css.slice(0, css.indexOf('[lang=ar] .only-en')),      // fonts, colours and plain elements, for the prices page
  finds: facts.finds || [],
  // set to true in src/facts.json once the PneuDx repository is public
  pneudx: !!facts.pneudx,
  skFirst: facts.skFirst || 'أَنَا أُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ',
  skExamples: facts.skExamples || ['أنا أحب اللغة العربية'],
  // the section that opens with a code, already encrypted by lock.mjs
  lock: JSON.parse(readFileSync(at('src/lock.json'), 'utf8')),
  // nothing on the page may load from, or talk to, anywhere but this site
  csp: (...inline) => [
    "default-src 'none'", `script-src 'self' ${inline.map(sha).join(' ')}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data:",
    "media-src 'self'", "font-src 'self'", "connect-src 'self'", "manifest-src 'self'", "base-uri 'none'", "form-action 'none'",
  ].join('; '),
};
mkdirSync(at('en'), { recursive: true });
writeFileSync(at('assets/site.css'), css);
writeFileSync(at('assets/js/site.js'), js);
writeFileSync(at('index.html'), page('ar', build));
writeFileSync(at('en/index.html'), page('en', build));
for (const [L, d] of [['ar', 'prices'], ['en', 'en/prices']]) {
  mkdirSync(at(d), { recursive: true });
  writeFileSync(at(d, 'index.html'), prices(L, build));
}
console.log('built', build.v);
