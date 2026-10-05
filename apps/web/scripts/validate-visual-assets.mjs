import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function assertFile(relativePath, reason) {
  const absolute = path.join(root, relativePath);
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
    throw new Error(`${reason}: arquivo ausente em ${relativePath}`);
  }
}

function configuredAssets(configRelativePath) {
  const source = fs.readFileSync(path.join(root, configRelativePath), "utf8");
  const assets = [];
  const pattern = /src:\s*"([^"]+)"[\s\S]*?enabled:\s*(true|false)/g;

  for (const match of source.matchAll(pattern)) {
    assets.push({ src: match[1], enabled: match[2] === "true" });
  }

  if (assets.length === 0) {
    throw new Error(`Nenhum asset configurado encontrado em ${configRelativePath}`);
  }

  return assets;
}

function publicFile(src) {
  if (!src.startsWith("/")) {
    throw new Error(`Asset público deve começar com '/': ${src}`);
  }
  return path.join("public", src.slice(1));
}

// Asset já aprovado e usado no login: nunca pode desaparecer da branch.
assertFile(
  "public/mascot/support/support-fox-official-192.png",
  "Ícone oficial de suporte",
);

const groups = [
  ["src/lib/audio-feedback.ts", "áudio"],
  ["src/lib/profession-skins.ts", "skin profissional"],
];

let enabledCount = 0;
for (const [configPath, label] of groups) {
  for (const asset of configuredAssets(configPath)) {
    if (!asset.enabled) continue;
    enabledCount += 1;
    assertFile(publicFile(asset.src), `${label} habilitado`);
  }
}

console.log(`Visual asset guard: OK (${enabledCount} asset(s) opcional(is) habilitado(s)).`);
