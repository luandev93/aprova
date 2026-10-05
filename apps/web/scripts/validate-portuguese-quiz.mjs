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

if (ids.length === 0) fail("nenhum item encontrado");
if (ids.length !== new Set(ids).size) fail("IDs duplicados detectados");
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

if (normalizedStatements.length !== new Set(normalizedStatements).size) {
  fail("enunciados duplicados detectados");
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
