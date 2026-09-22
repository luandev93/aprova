import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const courseDir = join(root, "content/auxiliar-administrativo-trindade-2026");
const contentDir = join(root, "content");
const desafioDir = join(contentDir, "desafio-simulado");

const calibrationFiles = [
  "calibracao-lote-001-portugues.json",
  "calibracao-lote-001-informatica.json",
  "calibracao-lote-001-conhecimentos-profissionais.json",
  "calibracao-lote-001-direito-administrativo.json",
];

const expectedBySubject = new Map([
  ["Língua Portuguesa", 10],
  ["Informática", 10],
  ["Conhecimentos Profissionais", 15],
  ["Direito Administrativo", 15],
]);

function normalize(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function tokens(text) {
  return new Set(normalize(text).split(" ").filter((token) => token.length > 2));
}

function jaccard(left, right) {
  const a = tokens(left);
  const b = tokens(right);
  let intersection = 0;
  for (const token of a) if (b.has(token)) intersection += 1;
  return intersection / (a.size + b.size - intersection || 1);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function extractQuestions(document) {
  const questions = [];
  if (Array.isArray(document.subjects)) {
    for (const subject of document.subjects) {
      for (const lesson of subject.lessons ?? []) {
        for (const question of lesson.questions ?? []) questions.push(question);
      }
    }
    return questions;
  }

  const walk = (value) => {
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    if (!value || typeof value !== "object") return;
    if (typeof value.statement === "string" && Array.isArray(value.options)) {
      questions.push(value);
      return;
    }
    Object.values(value).forEach(walk);
  };
  walk(document);
  return questions;
}

const calibration = [];
for (const filename of calibrationFiles) {
  const document = JSON.parse(await readFile(join(courseDir, filename), "utf8"));
  const expected = expectedBySubject.get(document.subject);
  assert(expected, `${filename}: disciplina inesperada ${document.subject}`);
  assert(document.questions?.length === expected, `${filename}: esperadas ${expected} questões`);

  for (const question of document.questions) {
    calibration.push({ ...question, subject: document.subject, filename });
  }
}

assert(calibration.length === 50, `lote deve conter 50 questões; encontrou ${calibration.length}`);

const ids = new Set();
const statements = new Set();
const answers = { A: 0, B: 0, C: 0, D: 0, E: 0 };
const difficulty = { FACIL: 0, MEDIO: 0, DIFICIL: 0 };

for (const question of calibration) {
  assert(question.id, "questão sem id");
  assert(!ids.has(question.id), `id duplicado: ${question.id}`);
  ids.add(question.id);

  assert(question.statement?.trim(), `${question.id}: enunciado vazio`);
  assert(question.explanation?.trim(), `${question.id}: explicação vazia`);
  assert(question.review_status === "PENDENTE", `${question.id}: lote de calibração deve permanecer PENDENTE`);
  assert(question.source?.source_type === "INEDITA_APROVA_VALIDADA", `${question.id}: source_type inválido`);
  assert(["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty), `${question.id}: dificuldade inválida`);
  difficulty[question.difficulty] += 1;

  assert(question.options?.length === 5, `${question.id}: são obrigatórias cinco alternativas`);
  assert(question.options.filter((option) => option.is_correct).length === 1, `${question.id}: deve existir uma única correta`);
  assert(question.options.map((option) => option.position).join(",") === "1,2,3,4,5", `${question.id}: posições devem ser 1–5`);
  assert(new Set(question.options.map((option) => normalize(option.body))).size === 5, `${question.id}: alternativas repetidas`);

  const correctIndex = question.options.findIndex((option) => option.is_correct);
  answers["ABCDE"[correctIndex]] += 1;

  const normalized = normalize(question.statement);
  assert(!statements.has(normalized), `${question.id}: enunciado duplicado dentro do lote`);
  statements.add(normalized);
}

assert(Object.values(answers).every((count) => count === 10), `gabarito fora de 10/10/10/10/10: ${JSON.stringify(answers)}`);
assert(difficulty.FACIL === 15 && difficulty.MEDIO === 20 && difficulty.DIFICIL === 15,
  `dificuldade fora de 15/20/15: ${JSON.stringify(difficulty)}`);

const mainManifests = (await readdir(contentDir))
  .filter((name) => /-trindade-pe-2026-v3\.json$/.test(name))
  .filter((name) => !name.startsWith("auxiliar-administrativo-"));

const challengeFiles = (await readdir(desafioDir))
  .filter((name) => name.endsWith(".json"));

const baseline = [];
for (const filename of mainManifests) {
  const document = JSON.parse(await readFile(join(contentDir, filename), "utf8"));
  for (const question of extractQuestions(document)) baseline.push({ filename, question });
}
for (const filename of challengeFiles) {
  const document = JSON.parse(await readFile(join(desafioDir, filename), "utf8"));
  for (const question of extractQuestions(document)) baseline.push({ filename: `desafio-simulado/${filename}`, question });
}

const exact = [];
const lexical = [];
for (const current of calibration) {
  for (const old of baseline) {
    if (normalize(current.statement) === normalize(old.question.statement)) {
      exact.push({ current: current.id, source: old.filename });
      continue;
    }
    const score = jaccard(current.statement, old.question.statement);
    if (score >= 0.55) lexical.push({
      current: current.id,
      source: old.filename,
      score: Number(score.toFixed(3)),
    });
  }
}

assert(exact.length === 0, `coincidências exatas encontradas: ${JSON.stringify(exact.slice(0, 20))}`);
assert(lexical.length === 0, `candidatos lexicais >=0,55 encontrados: ${JSON.stringify(lexical.slice(0, 20))}`);

console.log(JSON.stringify({
  calibration_questions: calibration.length,
  baseline_questions: baseline.length,
  answers,
  difficulty,
  exact_duplicates: exact.length,
  lexical_candidates_ge_055: lexical.length,
}, null, 2));
