import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertFile(relativePath, reason) {
  const absolute = path.join(root, relativePath);
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
    throw new Error(`${reason}: arquivo ausente em ${relativePath}`);
  }
}

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function configuredAssets(configRelativePath) {
  const source = read(configRelativePath);
  const assets = [];
  const pattern = /src:\s*"([^"]+)"[\s\S]*?enabled:\s*(true|false)/g;
  for (const match of source.matchAll(pattern)) {
    assets.push({ src: match[1], enabled: match[2] === "true" });
  }
  assert(assets.length > 0, `Nenhum asset configurado encontrado em ${configRelativePath}`);
  return { source, assets };
}

function publicFile(src) {
  assert(src.startsWith("/"), `Asset público deve começar com '/': ${src}`);
  return path.join("public", src.slice(1));
}

assertFile("public/mascot/support/support-fox-official-192.png", "Ícone oficial de suporte");

// Canonical brand source remains the approved gradient mark. The installable
// app icon is a full-bleed brand tile so launchers never show a white frame or
// clip the mark; the manifest keeps separate any/maskable entries.
for (const asset of ["public/brand/aprova-mark.svg"]) {
  assertFile(asset, "Marca oficial");
}
const iconSource = read("src/app/icon.svg");
const canonicalSource = read("public/brand/aprova-mark.svg");
assert(iconSource.includes('viewBox="0 0 64 64"'), "src/app/icon.svg deve ser quadrado e full-bleed.");
assert(iconSource.includes('viewBox="0 0 858 710"'), "src/app/icon.svg não usa a geometria canônica da marca.");
assert(canonicalSource.includes('viewBox="0 0 858 710"'), "aprova-mark.svg inválido.");
assert(!iconSource.includes('<rect width="64" height="64" fill="#ffffff"'), "Ícone não pode voltar ao fundo branco com moldura.");

const manifestSource = read("src/app/manifest.ts");
assert(manifestSource.includes("/brand/icon-app-192.png"), "Manifest deve usar o PNG 192.");
assert(manifestSource.includes("/brand/icon-app-512.png"), "Manifest deve usar o PNG 512.");
assert(manifestSource.includes("/brand/icon-app-maskable-512.png"), "Manifest deve manter um maskable separado.");
assert(!manifestSource.includes("/brand/aprova-mark.svg"), "Manifest não deve usar a marca crua como ícone instalável.");
const layoutSource = read("src/app/layout.tsx");
assert(layoutSource.includes("/icon.svg?v=4"), "Metadata deve usar o favicon SVG versionado.");
assert(layoutSource.includes("/apple-icon.png"), "Metadata deve declarar o ícone Apple 180.");
const logoSource = read("src/components/logo.tsx");
assert(logoSource.includes('viewBox="0 0 858 710"'), "LogoMark ainda não usa a marca aprovada.");
const swSource = read("public/sw.js");
assert(swSource.includes("aprova-shell-v4-brand"), "Service Worker precisa invalidar o cache visual antigo.");
for (const asset of ["/brand/icon-app-192.png", "/brand/icon-app-512.png", "/brand/icon-app-maskable-512.png"]) {
  assert(swSource.includes(asset), `Service Worker não pré-cacheia ${asset}.`);
}

function pngDimensions(relativePath) {
  const buffer = fs.readFileSync(path.join(root, relativePath));
  assert(buffer.length > 24 && buffer.slice(1, 4).toString() === "PNG", `PNG inválido: ${relativePath}`);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}
for (const [relativePath, expected] of [
  ["public/brand/icon-app-192.png", 192],
  ["public/brand/icon-app-512.png", 512],
  ["public/brand/icon-app-maskable-512.png", 512],
  ["src/app/apple-icon.png", 180],
]) {
  const { width, height } = pngDimensions(relativePath);
  assert(width === expected && height === expected, `${relativePath} deve ser ${expected}x${expected}; obtido ${width}x${height}.`);
}

const audio = configuredAssets("src/lib/audio-feedback.ts");
assertFile("public/home/trilha-hu-brasil.webp", "Banner HU Brasil com jaleco branco");
assert(audio.assets.length === 3, `Esperados 3 efeitos sonoros; encontrados ${audio.assets.length}.`);
assert(new Set(audio.assets.map((item) => item.src)).size === audio.assets.length, "Os efeitos sonoros não podem apontar para o mesmo arquivo.");

const professions = configuredAssets("src/lib/profession-skins.ts");
assert(professions.assets.length === 10, `Esperadas 10 skins profissionais; encontradas ${professions.assets.length}.`);
assert(!/transito|trânsito/i.test(professions.source), "Agente de Trânsito não pertence ao catálogo atual de skins do APROVA.");
assert(new Set(professions.assets.map((item) => item.src)).size === professions.assets.length, "Cada profissão deve apontar para um asset próprio.");

let enabledCount = 0;
for (const [label, configured] of [["áudio", audio], ["skin profissional", professions]]) {
  for (const asset of configured.assets) {
    if (!asset.enabled) continue;
    enabledCount += 1;
    if (asset.src.startsWith("synth:")) continue;
    assertFile(publicFile(asset.src), `${label} habilitado`);
  }
}

console.log(`Visual asset guard: OK (${audio.assets.length} áudios, ${professions.assets.length} profissões, ${enabledCount} asset(s) opcional(is) habilitado(s)).`);
