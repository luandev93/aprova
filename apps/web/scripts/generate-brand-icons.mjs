import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=await fs.readFile(path.join(root,'public/brand/aprova-mark.svg'),'utf8');
const mark=source.replace(/<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
function iconSvg(size,maskable=false){
  const width=size*(maskable?.60:.80),height=width*710/858;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="#ffffff"/><svg x="${(size-width)/2}" y="${(size-height)/2}" width="${width}" height="${height}" viewBox="0 0 858 710">${mark}</svg></svg>`;
}
async function png(size,maskable=false){return sharp(Buffer.from(iconSvg(size,maskable))).png().toBuffer();}
await fs.mkdir(path.join(root,'public/brand'),{recursive:true});
for(const size of [192,512]){
 await fs.writeFile(path.join(root,`public/brand/icon-v2-${size}.png`),await png(size));
 await fs.writeFile(path.join(root,`public/icon-${size}.svg`),iconSvg(size));
}
await fs.writeFile(path.join(root,'public/brand/icon-v2-maskable-512.png'),await png(512,true));
await fs.writeFile(path.join(root,'src/app/apple-icon.png'),await png(180));
await fs.writeFile(path.join(root,'src/app/icon.svg'),iconSvg(64));
// ICO supports PNG payloads. Include native 16, 32 and 48 pixel entries.
const sizes=[16,32,48],images=await Promise.all(sizes.map(size=>png(size)));
const header=Buffer.alloc(6+16*sizes.length);header.writeUInt16LE(1,2);header.writeUInt16LE(sizes.length,4);
let offset=header.length;
for(let i=0;i<sizes.length;i++){
 const at=6+i*16;header[at]=sizes[i];header[at+1]=sizes[i];header.writeUInt16LE(1,at+4);header.writeUInt16LE(32,at+6);header.writeUInt32LE(images[i].length,at+8);header.writeUInt32LE(offset,at+12);offset+=images[i].length;
}
await fs.writeFile(path.join(root,'src/app/favicon.ico'),Buffer.concat([header,...images]));
console.log('Brand icons generated: favicon ICO, SVG, Apple 180, PWA 192/512 and maskable 512.');
