import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = await fs.readFile(path.join(root, 'public/brand/aprova-mark.svg'), 'utf8');
const mark = source
  .replace(/<svg[^>]*>/, '')
  .replace(/<\/svg>\s*$/, '')
  .replace(/fill="url\(#[^)]+\)"/g, 'fill="#ffffff"');

// Full-bleed brand tile. The approved mark keeps its geometry and is rendered
// white for contrast. A separate maskable size keeps the mark inside the
// central safe area, so Android/launchers never clip the logo and no white
// frame appears around the tile.
function iconSvg(size, maskable = false) {
  const width = size * (maskable ? 0.60 : 0.76);
  const height = width * 710 / 858;
  const x = (size - width) / 2;
  const y = (size - height) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="icon-bg" x1="0" y1="0" x2="${size}" y2="${size}" gradientUnits="userSpaceOnUse">
      <stop stop-color="#1168f2"/>
      <stop offset=".52" stop-color="#0647c8"/>
      <stop offset="1" stop-color="#04184f"/>
    </linearGradient>
    <radialGradient id="icon-glow" cx=".28" cy=".16" r=".82">
      <stop stop-color="#8bd4ff" stop-opacity=".52"/>
      <stop offset=".55" stop-color="#3b9cff" stop-opacity=".12"/>
      <stop offset="1" stop-color="#3b9cff" stop-opacity="0"/>
    </radialGradient>
    <filter id="icon-shadow" x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="${size * 0.012}" stdDeviation="${size * 0.014}" flood-color="#02102f" flood-opacity=".35"/>
    </filter>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#icon-bg)"/>
  <rect width="${size}" height="${size}" fill="url(#icon-glow)"/>
  <svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="0 0 858 710" style="filter:url(#icon-shadow)">${mark}</svg>
</svg>`;
}

async function png(size, maskable = false) {
  return sharp(Buffer.from(iconSvg(size, maskable))).png().toBuffer();
}

await fs.mkdir(path.join(root, 'public/brand'), { recursive: true });
for (const size of [192, 512]) {
  await fs.writeFile(path.join(root, `public/brand/icon-app-${size}.png`), await png(size));
  await fs.writeFile(path.join(root, `public/icon-${size}.svg`), iconSvg(size));
}
await fs.writeFile(path.join(root, 'public/brand/icon-app-maskable-512.png'), await png(512, true));
await fs.writeFile(path.join(root, 'src/app/apple-icon.png'), await png(180));
await fs.writeFile(path.join(root, 'src/app/icon.svg'), iconSvg(64));

// ICO supports PNG payloads. Include native 16, 32 and 48 pixel entries.
const sizes = [16, 32, 48], images = await Promise.all(sizes.map((size) => png(size)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
for (let i = 0; i < sizes.length; i++) {
  const at = 6 + i * 16;
  header[at] = sizes[i];
  header[at + 1] = sizes[i];
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(images[i].length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
}
await fs.writeFile(path.join(root, 'src/app/favicon.ico'), Buffer.concat([header, ...images]));
console.log('App icons generated: full-bleed favicon ICO/SVG, Apple 180, PWA 192/512 and maskable 512.');
