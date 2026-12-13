// Builds optimised web images from assets/originals into assets/img.
//   npm run images
// - every photo -> WebP at its original size (photos are never upscaled)
// - logo -> original PNG plus a reversed "light" version for dark backgrounds
// - favicon / apple-touch icon from the logo mark
// - og-image.jpg (1200x630) for social sharing
import sharp from 'sharp';
import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'assets/originals');
const OUT = path.join(root, 'assets/img');
const GOLD = [0xc6, 0xa1, 0x5b];
const WHITE = [0xf5, 0xf4, 0xf0];
const CHARCOAL = '#101214';

await mkdir(OUT, { recursive: true });

const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png)$/i.test(f));
for (const f of files) {
  const name = f.replace(/\.(jpe?g|png)$/i, '');
  if (name === 'logo') continue;
  await sharp(path.join(SRC, f)).webp({ quality: 80, effort: 6 }).toFile(path.join(OUT, `${name}.webp`));
}

// Logo: keep the original, and derive a reversed version (warm-white wordmark, gold mark).
const logoSrc = path.join(SRC, 'logo.png');
await sharp(logoSrc).png().toFile(path.join(OUT, 'logo.png'));
const { data, info } = await sharp(logoSrc).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const out = Buffer.alloc(info.width * info.height * 4);
for (let i = 0, o = 0; i < data.length; i += 4, o += 4) {
  const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
  const ink = 255 - Math.min(r, g, b); // distance from the white plate
  const alpha = Math.max(0, Math.min(255, (ink - 30) * 1.25)) * (a / 255);
  const col = r - b > 60 ? GOLD : WHITE; // the red triangle mark becomes gold
  out[o] = col[0]; out[o + 1] = col[1]; out[o + 2] = col[2]; out[o + 3] = alpha;
}
const light = sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
await light.clone().png().toFile(path.join(OUT, 'logo-light.png'));
await light.clone().webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(OUT, 'logo-light.webp'));

// Favicon from the triangle mark (left part of the logo).
const markW = Math.round(info.height * 1.05);
const mark = await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
  .extract({ left: 0, top: 0, width: markW, height: info.height }).png().toBuffer();
for (const [size, file] of [[32, 'favicon-32.png'], [180, 'apple-touch-icon.png'], [512, 'icon-512.png']]) {
  const inner = Math.round(size * 0.74);
  const m = await sharp(mark).resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: CHARCOAL } })
    .composite([{ input: m, gravity: 'center' }]).png().toFile(path.join(OUT, file));
}

// Open Graph image.
const logoForOg = await sharp(path.join(OUT, 'logo-light.png')).resize(520).toBuffer();
await sharp(path.join(SRC, 'hero-glass-staircase.jpg'))
  .resize(1200, 630, { fit: 'cover' })
  .modulate({ brightness: 0.55 })
  .composite([{ input: logoForOg, gravity: 'southwest', top: 520, left: 60 }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(OUT, 'og-image.jpg'));

console.log(`Built ${files.length} images into assets/img`);
