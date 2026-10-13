import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

const documentsPath = new URL("../src/content/legal-documents.json", import.meta.url);
const migrationPath = new URL("../../api/db/migrations/000029_billing_legal_access.up.sql", import.meta.url);
const documents = JSON.parse(await readFile(documentsPath, "utf8"));
const migration = await readFile(migrationPath, "utf8");

function canonicalText(document) {
  const lines = [document.title, document.intro];
  for (const section of document.sections) {
    lines.push(section.heading, ...section.paragraphs);
  }
  return `${lines.join("\n")}\n`;
}

const required = new Set(["purchase_terms", "platform_terms", "privacy_policy"]);
for (const document of documents) {
  required.delete(document.type);
  const digest = createHash("sha256").update(canonicalText(document), "utf8").digest("hex");
  if (digest !== document.sha256) {
    throw new Error(`${document.type}: sha256 declarado ${document.sha256} difere do conteúdo ${digest}`);
  }
  if (!migration.includes(`'${document.type}', '${document.version}'`) || !migration.includes(`'${document.sha256}'`)) {
    throw new Error(`${document.type}: versão/hash não estão sincronizados com a migration de billing`);
  }
}
if (required.size) throw new Error(`documentos legais ausentes: ${[...required].join(", ")}`);
console.log(`Legal documents OK (${documents.length})`);
