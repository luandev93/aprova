#!/usr/bin/env node

import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { buildProfessorEnsinoInfantil } from "./build-professor-ensino-infantil-module.mjs";

const root = process.cwd();
const contentDir = path.join(root, "content");
const stagingDir = path.join(contentDir, "staging");
const manifestPath = path.join(contentDir, "professor-i-anos-iniciais-trindade-pe-2026-v3.json");

function sanitizeMarkdown(markdown) {
  if (typeof markdown !== "string" || !markdown) return markdown;

  return markdown
    // Evidências usadas na calibração editorial não devem aparecer para o aluno.
    .replace(/\n### Evidências de cobrança IGEDUC\n[\s\S]*?(?=\n## )/g, "")
    // Proteção adicional contra qualquer referência nominal residual no conteúdo público.
    .split("\n")
    .filter((line) => !/Pão de Açúcar\s*\/\s*AL|Pão de Açúcar\s*-\s*AL|Prefeitura de Pão de Açúcar/i.test(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function sanitizeJsonFile(filePath, transform) {
  const data = JSON.parse(await readFile(filePath, "utf8"));
  const changed = transform(data);
  await writeFile(filePath, JSON.stringify(changed, null, 2) + "\n", "utf8");
}

await sanitizeJsonFile(manifestPath, (manifest) => {
  for (const subject of manifest.subjects ?? []) {
    for (const lesson of subject.lessons ?? []) {
      lesson.content_markdown = sanitizeMarkdown(lesson.content_markdown);
    }
  }
  return manifest;
});

const stagingFiles = (await readdir(stagingDir))
  .filter((name) => /^professor-.*\.json$/i.test(name));

for (const name of stagingFiles) {
  const filePath = path.join(stagingDir, name);
  await sanitizeJsonFile(filePath, (staging) => {
    if (staging.lesson?.content_markdown) {
      staging.lesson.content_markdown = sanitizeMarkdown(staging.lesson.content_markdown);
    }
    return staging;
  });
}

// O módulo de Educação Infantil reutiliza apenas as três disciplinas realmente
// compartilhadas com o Professor I. Ele é materializado aqui, depois da
// sanitização do manifesto-base, para não herdar referências editoriais que
// não devem aparecer para o aluno. Conhecimentos Profissionais é específico.
const professorInfantil = await buildProfessorEnsinoInfantil({ root, contentDir });

console.log(JSON.stringify({
  sanitized: true,
  manifest: path.relative(root, manifestPath),
  stagingFiles: stagingFiles.length,
  publicOfficialLabel: "Já caiu em prova",
  provenanceMetadataPreserved: true,
  professorEnsinoInfantil: professorInfantil,
}, null, 2));
