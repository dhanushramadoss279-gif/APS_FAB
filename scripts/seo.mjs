// Write absolute URLs for canonical / Open Graph tags and generate sitemap.xml + robots.txt.
//   npm run seo -- https://www.example.com      (or set SITE_URL in .env)
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from '../server/config.js';

const raw = process.argv[2] || process.env.SITE_URL || '';
let site;
try { site = new URL(raw); } catch { console.error('Usage: npm run seo -- https://your-domain.com  (or set SITE_URL in .env)'); process.exit(1); }
const base = site.origin;

const file = path.join(ROOT, 'index.html');
let html = await readFile(file, 'utf8');
html = html.replace(/(<(?:link|meta)\b[^>]*?(?:href|content)=")([^"]*)("[^>]*\bdata-site-url\b[^>]*>)/g, (m, a, url, b) => {
  const pathPart = url.replace(/^https?:\/\/[^/]+/, '') || '/';
  return `${a}${base}${pathPart}${b}`;
});
await writeFile(file, html);

const today = new Date().toISOString().slice(0, 10);
await writeFile(path.join(ROOT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${base}/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`);
await writeFile(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`);
console.log(`SEO URLs set to ${base}; sitemap.xml and robots.txt written.`);
