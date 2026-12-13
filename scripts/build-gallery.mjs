// Generates the project gallery markup in index.html (between the gallery markers)
// from the list below, so images are in the HTML for SEO and work without JavaScript.
//   npm run gallery
// Captions are the ones used on the original website. Do not invent project names or clients.
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const CATEGORIES = {
  railings: 'Railings',
  gates: 'Gates',
  roofing: 'Roofing',
  furniture: 'Metal Furniture',
  sculptures: 'Sculptures',
  architectural: 'Architectural Metal Works',
};

const range = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix}-${i + 1}`);
const ITEMS = {
  railings: [
    ['glass-staircase', 'Glass Staircase'],
    ...range('glass-railing', 4).map((f) => [f, 'Glass Railing']),
    ['brass-railing', 'Brass Railing'], ['pipe-railing', 'Pipe Railing'], ['bend-railing', 'Bend Railing'],
    ['ms-railing-1', 'MS Railing'], ['ms-railing-2', 'MS Railing'],
  ],
  roofing: [
    ['curved-glass-canopy', 'Curved Glass Canopy'], ['glass-canopy', 'Glass Canopy'], ['glass-pyramid-skylight', 'Glass Pyramid Skylight'],
  ],
  gates: [
    ['ss-ms-gate', 'SS & MS Gate'], ['laser-cut-gate', 'Laser-cut Gate'], ['collapsible-gate', 'Collapsible Gate'],
    ['brass-main-door', 'Brass Main Door'], ...range('gate', 8).map((f) => [f, 'Gate']), ['main-door', 'Main Door'],
    ...range('safety-gate', 3).map((f) => [f, 'Safety Gate']),
  ],
  furniture: [
    ...range('furniture-base', 24).map((f) => [f, 'Furniture Metal Base']),
    ...range('sofa-legs', 3).map((f) => [f, 'Sofa Legs']), ['centre-table', 'Centre Table'],
    ['mirror-frame-1', 'Mirror Frame'], ['mirror-frame-2', 'Mirror Frame'], ['swing', 'Swing'],
  ],
  sculptures: [
    ['sculpture-1', 'Sculpture'], ['innovative-ideas-2', 'Innovative Ideas'], ['sculpture-2', 'Sculpture'],
    ['innovative-ideas-3', 'Innovative Ideas'], ['innovative-ideas-1', 'Innovative Ideas'],
  ],
  architectural: [
    ['glass-lift-1', 'Glass Lift'], ['laser-cut-grill', 'Laser-cut Grill'], ['corten-steel-1', 'Corten Steel'],
    ['glass-lift-2', 'Glass Lift'], ['post-box', 'Post Box'], ['corten-steel-2', 'Corten Steel'],
    ['laser-cutting-1', 'Laser Cutting'], ['laser-cutting-2', 'Laser Cutting'], ['ss-chamber-cover', 'SS Chamber Cover'],
    ['pooja-room', 'Pooja Room'], ['metal-beading', 'Metal Beading'],
    ...range('schools-colleges', 4).map((f) => [f, 'Schools & Colleges']),
  ],
};

// Interleave categories so "All" shows variety first.
const order = ['railings', 'gates', 'roofing', 'architectural', 'furniture', 'sculptures'];
const queues = order.map((c) => ITEMS[c].map(([file, title]) => ({ file, title, cat: c })));
const list = [];
while (queues.some((q) => q.length)) for (const q of queues) if (q.length) list.push(q.shift());

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
let html = '';
for (const it of list) {
  const { width, height } = await sharp(path.join(root, 'assets/img', `${it.file}.webp`)).metadata();
  const r = (width / height).toFixed(3);
  const label = CATEGORIES[it.cat];
  html +=
    `<figure class="gitem" data-cat="${it.cat}" style="--r:${r}">` +
    `<button type="button" class="gitem__btn" aria-label="View ${esc(it.title)} (${esc(label)})">` +
    `<img src="/assets/img/${it.file}.webp" alt="${esc(it.title)} — ${esc(label.toLowerCase())} by APS Fabrication" width="${width}" height="${height}" loading="lazy" decoding="async">` +
    `</button><figcaption><span>${esc(label)}</span>${esc(it.title)}</figcaption></figure>\n`;
}

const file = path.join(root, 'index.html');
const src = await readFile(file, 'utf8');
const out = src.replace(/(<!-- gallery:start -->\n)[\s\S]*?(<!-- gallery:end -->)/, `$1${html}$2`);
if (out === src && !src.includes('<!-- gallery:start -->')) throw new Error('gallery markers not found in index.html');
await writeFile(file, out);
console.log(`Gallery: ${list.length} items written to index.html`);
