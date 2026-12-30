// Packs /ut into one HTML file that opens without a server: node scripts/build-ut.mjs <output.html>
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DIR = path.join(ROOT, 'ut-assets');
const out = process.argv[2];
if (!out) { console.error('Usage: node scripts/build-ut.mjs <output.html>'); process.exit(1); }
const text = (n) => readFile(path.join(DIR, n), 'utf8');
const uri = async (n, type) => `data:${type};base64,` + (await readFile(path.join(DIR, n))).toString('base64');
const files = { 'logo.svg': await uri('logo.svg', 'image/svg+xml') };
for (const n of (await readdir(path.join(DIR, 'img'))).filter((f) => f.endsWith('.jpg'))) files['img/' + n] = await uri('img/' + n, 'image/jpeg');
/* Each script stays its own module; an import map gives the packed copies their names. */
const imports = {};
for (const n of ['data', 'app', 'research']) {
  const js = (await text(n + '.js')).replace(/from '\.\/(\w+)\.js'/g, "from 'ut-$1'");
  imports['ut-' + n] = 'data:text/javascript;charset=utf-8;base64,' + Buffer.from(js).toString('base64');
}
const swap = (html, from, to) => { if (!html.includes(from)) throw new Error('ut.html changed, not found: ' + from); return html.replace(from, () => to); };
let html = await readFile(path.join(ROOT, 'ut.html'), 'utf8');
html = swap(html, 'href="fonts/pretendardvariable-dynamic-subset.css"', 'href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"');
html = swap(html, '<link rel="stylesheet" href="ut-assets/style.css">', `<style>\n${await text('style.css')}</style>`);
html = swap(html, '<script type="module" src="ut-assets/research.js"></script>', `<script>window.UT_FILES = ${JSON.stringify(files)};</script>\n<script type="importmap">${JSON.stringify({ imports })}</script>\n<script type="module">import 'ut-research';</script>`);
await writeFile(out, html);
console.log(out, Math.round(html.length / 1024) + ' KB');
