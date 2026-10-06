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

// Asset aprovado e já usado no login: nunca pode desaparecer da branch.
assertFile(
  "public/mascot/support/support-fox-official-192.png",
  "Ícone oficial de suporte",
);

// Published icons must match manifest dimensions and survive removal of old assets.
const brandIcons = [
  ["public/brand/icon-v2-192.png", 192],
  ["public/brand/icon-v2-512.png", 512],
  ["public/brand/icon-v2-maskable-512.png", 512],
  ["src/app/apple-icon.png", 180],
];
for (const [relativePath, size] of brandIcons) {
  assertFile(relativePath, "Ícone da marca");
  const bytes = fs.readFileSync(path.join(root, relativePath));
  assert(bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])), `PNG inválido: ${relativePath}`);
  assert(bytes.readUInt32BE(16) === size && bytes.readUInt32BE(20) === size, `Dimensões incorretas: ${relativePath}`);
}
for (const asset of ["src/app/favicon.ico", "src/app/icon.svg", "public/brand/aprova-mark.svg"]) assertFile(asset, "Marca oficial");
const manifestSource = read("src/app/manifest.ts");
for (const [asset] of brandIcons.filter(([asset]) => asset.startsWith("public/"))) {
  assert(manifestSource.includes(asset.slice(6)), `Ícone ausente no manifest: ${asset}`);
}

const audio = configuredAssets("src/lib/audio-feedback.ts");
assertFile("public/home/trilha-hu-brasil.webp", "Banner HU Brasil com jaleco branco");
assert(audio.assets.length === 3, `Esperados 3 efeitos sonoros; encontrados ${audio.assets.length}.`);
assert(
  new Set(audio.assets.map((item) => item.src)).size === audio.assets.length,
  "Os efeitos sonoros não podem apontar para o mesmo arquivo.",
);

const professions = configuredAssets("src/lib/profession-skins.ts");
assert(professions.assets.length === 10, `Esperadas 10 skins profissionais; encontradas ${professions.assets.length}.`);
assert(
  !/transito|trânsito/i.test(professions.source),
  "Agente de Trânsito não pertence ao catálogo atual de skins do APROVA.",
);
assert(
  new Set(professions.assets.map((item) => item.src)).size === professions.assets.length,
  "Cada profissão deve apontar para um asset próprio.",
);

let enabledCount = 0;
for (const [label, configured] of [
  ["áudio", audio],
  ["skin profissional", professions],
]) {
  for (const asset of configured.assets) {
    if (!asset.enabled) continue;
    enabledCount += 1;
    assertFile(publicFile(asset.src), `${label} habilitado`);
  }
}

console.log(
  `Visual asset guard: OK (${audio.assets.length} áudios, ${professions.assets.length} profissões, ${enabledCount} asset(s) opcional(is) habilitado(s)).`,
);
