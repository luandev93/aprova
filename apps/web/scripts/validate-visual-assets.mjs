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

// Canonical brand source. Browser/PWA metadata must now use the approved gradient mark,
// not the retired rounded-square monogram.
for (const asset of ["src/app/icon.svg", "public/brand/aprova-mark.svg"]) {
  assertFile(asset, "Marca oficial");
}
const iconSource = read("src/app/icon.svg");
const canonicalSource = read("public/brand/aprova-mark.svg");
assert(iconSource.includes('viewBox="0 0 858 710"'), "src/app/icon.svg não usa a geometria canônica da marca.");
assert(canonicalSource.includes('viewBox="0 0 858 710"'), "aprova-mark.svg inválido.");

const manifestSource = read("src/app/manifest.ts");
assert(manifestSource.includes("/brand/aprova-mark.svg?v=3"), "Manifest deve usar aprova-mark.svg versionado.");
const layoutSource = read("src/app/layout.tsx");
assert(layoutSource.includes("/icon.svg?v=3"), "Metadata deve usar o favicon SVG versionado.");
const logoSource = read("src/components/logo.tsx");
assert(logoSource.includes('viewBox="0 0 858 710"'), "LogoMark ainda não usa a marca aprovada.");
const swSource = read("public/sw.js");
assert(swSource.includes("aprova-shell-v3-brand"), "Service Worker precisa invalidar o cache visual antigo.");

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
