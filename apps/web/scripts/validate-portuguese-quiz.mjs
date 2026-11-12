import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "src/data");
const quizFiles = fs
  .readdirSync(dataDir)
  .filter((name) => /^portuguese-quiz(?:-batch-\d+)?\.ts$/.test(name))
  .sort();

if (quizFiles.length === 0) {
  throw new Error("Quiz de Português: nenhum arquivo de banco encontrado");
}

const source = quizFiles
  .map((name) => fs.readFileSync(path.join(dataDir, name), "utf8"))
  .join("\n");

const ids = [...source.matchAll(/id:\s*"([^"]+)"/g)].map((m) => m[1]);
const statements = [...source.matchAll(/statement:\s*"([^"]+)"/g)].map((m) => m[1]);
const explanations = [...source.matchAll(/explanation:\s*"([^"]+)"/g)].map((m) => m[1]);
const answers = [...source.matchAll(/correct:\s*(true|false)/g)].map((m) => m[1] === "true");

function fail(message) {
  throw new Error(`Quiz de Português: ${message}`);
}

function duplicateEntries(values) {
  const firstIndex = new Map();
  const duplicates = [];
  values.forEach((value, index) => {
    if (firstIndex.has(value)) {
      duplicates.push({ value, first: firstIndex.get(value), second: index });
    } else {
      firstIndex.set(value, index);
    }
  });
  return duplicates;
}

if (ids.length === 0) fail("nenhum item encontrado");
const duplicateIds = duplicateEntries(ids);
if (duplicateIds.length > 0) {
  const sample = duplicateIds
    .slice(0, 5)
    .map(({ value, first, second }) => `${value} (${first + 1} e ${second + 1})`)
    .join(", ");
  fail(`IDs duplicados detectados: ${sample}`);
}
if (statements.length !== ids.length) fail("todo item deve possuir enunciado");
if (explanations.length !== ids.length) fail("todo item deve possuir explicação");
if (answers.length !== ids.length) fail("todo item deve possuir gabarito booleano");

const normalizedStatements = statements.map((text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .toLowerCase(),
);

const duplicateStatements = duplicateEntries(normalizedStatements);
if (duplicateStatements.length > 0) {
  const sample = duplicateStatements
    .slice(0, 5)
    .map(({ first, second }) => `${ids[first]} = ${ids[second]}: “${statements[second]}”`)
    .join(" | ");
  fail(`enunciados duplicados detectados: ${sample}`);
}

for (let i = 0; i < statements.length; i += 1) {
  if (statements[i].trim().length < 20) fail(`enunciado muito curto em ${ids[i]}`);
  if (explanations[i].trim().length < 20) fail(`explicação muito curta em ${ids[i]}`);
}

const trueCount = answers.filter(Boolean).length;
const falseCount = answers.length - trueCount;
const trueShare = trueCount / answers.length;

if (trueShare < 0.4 || trueShare > 0.6) {
  fail(`equilíbrio Certo/Errado fora da faixa 40/60: ${trueCount} certo, ${falseCount} errado`);
}

if (ids.length > 1000) fail(`banco ultrapassou a meta de 1.000 itens: ${ids.length}`);

console.log(`Portuguese quiz guard: OK (${ids.length}/1000 itens; ${trueCount} certo; ${falseCount} errado; ${quizFiles.length} lote(s)).`);
