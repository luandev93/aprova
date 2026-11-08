#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const file = path.join(root, "content", "professor-ensino-infantil-trindade-pe-2026-v3.json");
const manifest = JSON.parse(await readFile(file, "utf8"));
let removedIDs = 0;

for (const subject of manifest.subjects ?? []) {
  for (const lesson of subject.lessons ?? []) {
    for (const question of lesson.questions ?? []) {
      if (Object.hasOwn(question, "id")) {
        delete question.id;
        removedIDs += 1;
      }
    }
  }
}

await writeFile(file, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(JSON.stringify({
  status: "PASS",
  file: "content/professor-ensino-infantil-trindade-pe-2026-v3.json",
  removed_non_schema_question_ids: removedIDs
}, null, 2));
