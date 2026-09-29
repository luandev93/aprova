#!/usr/bin/env node
// Auditoria local/repositório do curso Auxiliar Administrativo — Trindade/PE 2026.
//
// NÃO toca banco, não importa conteúdo e não publica nada.
// Valida:
// - 59 tópicos / 1.200 questões tópicas;
// - 50 questões de calibração;
// - IDs, alternativas, gabarito, review_status e duplicatas exatas;
// - sequência de gabarito sem padrão detectável;
// - colisão exata e candidatos lexicais >= 0,55 contra manifestos v3 e desafio-simulado.
//
// Uso:
//   node content/tools/audit-auxiliar-administrativo-global.mjs
//
// O baseline REAL de produção continua sendo etapa separada e obrigatória.

import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const courseDir = join(root, "content", "auxiliar-administrativo-trindade-2026");
const moduleDir = join(courseDir, "module-source");
const contentDir = join(root, "content");
const desafioDir = join(contentDir, "desafio-simulado");

const EXPECTED = {
  topic_files: 59,
  topical_questions: 1200,
  calibration_questions: 50,
  by_subject: {
    "Língua Portuguesa": 240,
    "Informática": 180,
    "Conhecimentos Profissionais": 480,
    "Direito Administrativo": 300,
  },
};

const calibrationFiles = [
  "calibracao-lote-001-portugues.json",
  "calibracao-lote-001-informatica.json",
  "calibracao-lote-001-conhecimentos-profissionais.json",
  "calibracao-lote-001-direito-administrativo.json",
];

const LETTERS = ["A", "B", "C", "D", "E"];
const LETTER_REFERENCE = /\b(?:alternativa|Alternativa|opção|Opção|letra|Letra)\s+[A-E]\b|\b(?:item|Item)\s+[A-E]\)/;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function normalize(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

// Igualdade estrita para bloquear somente duplicatas que preservam acento e pontuação.
function exactText(text) {
  return String(text ?? "").normalize("NFC").trim().replace(/\s+/g, " ");
}

function tokenSet(text) {
  return new Set(normalize(text).split(" ").filter((token) => token.length > 2));
}

function jaccardSets(a, b) {
  let intersection = 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  for (const token of small) if (large.has(token)) intersection += 1;
  return intersection / (a.size + b.size - intersection || 1);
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

function validateQuestion(question, context) {
  assert(question.id, `${context}: questão sem id`);
  assert(question.statement?.trim(), `${question.id}: enunciado vazio`);
  assert(question.explanation?.trim(), `${question.id}: explicação vazia`);
  assert(question.review_status === "PENDENTE", `${question.id}: review_status deve ser PENDENTE`);
  assert(["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty), `${question.id}: dificuldade inválida`);
  assert(Array.isArray(question.options) && question.options.length === 5, `${question.id}: devem existir 5 alternativas`);

  const opts = [...question.options].sort((a, b) => a.position - b.position);
  assert(opts.map((option) => option.position).join(",") === "1,2,3,4,5", `${question.id}: posições inválidas`);
  assert(opts.filter((option) => option.is_correct).length === 1, `${question.id}: deve existir exatamente uma correta`);
  assert(new Set(opts.map((option) => exactText(option.body))).size === 5, `${question.id}: alternativas repetidas`);

  const text = [
    question.statement,
    question.explanation,
    ...opts.map((option) => option.body),
  ].join(" ");
  assert(!LETTER_REFERENCE.test(text), `${question.id}: referência explícita à letra do gabarito`);
}

function sequenceMetrics(sequence) {
  let longest = 0;
  let current = 0;
  let last = -1;
  let adjacent = 0;
  const transitions = Array.from({ length: 5 }, () => Array(5).fill(0));

  for (let i = 0; i < sequence.length; i++) {
    const value = sequence[i];
    if (value === last) {
      current += 1;
      if (i > 0) adjacent += 1;
    } else {
      last = value;
      current = 1;
    }
    longest = Math.max(longest, current);
    if (i > 0) transitions[sequence[i - 1]][value] += 1;
  }

  let fiveBlocks = 0;
  let perfectFive = 0;
  for (let i = 0; i + 5 <= sequence.length; i += 5) {
    fiveBlocks += 1;
    const counts = [0, 0, 0, 0, 0];
    for (let j = i; j < i + 5; j++) counts[sequence[j]] += 1;
    if (counts.every((count) => count === 1)) perfectFive += 1;
  }

  const lag = {};
  for (let d = 2; d <= Math.min(8, sequence.length - 1); d++) {
    let same = 0;
    let n = 0;
    for (let i = d; i < sequence.length; i++) {
      n += 1;
      if (sequence[i] === sequence[i - d]) same += 1;
    }
    lag[d] = n ? same / n : 0;
  }

  return {
    max_streak: longest,
    adjacent_repeat_rate: sequence.length > 1 ? adjacent / (sequence.length - 1) : 0,
    perfect_five_rate: fiveBlocks ? perfectFive / fiveBlocks : 0,
    transition_kinds: transitions.flat().filter((count) => count > 0).length,
    lag_match_rates: lag,
  };
}

function auditSequence(sequence, subject) {
  const metrics = sequenceMetrics(sequence);
  assert(metrics.max_streak <= 5, `${subject}: streak excessivo ${metrics.max_streak}`);
  if (sequence.length >= 30) {
    assert(metrics.adjacent_repeat_rate >= 0.08 && metrics.adjacent_repeat_rate <= 0.35,
      `${subject}: repetição adjacente fora da faixa anti-padrão`);
    assert(metrics.perfect_five_rate <= 0.25,
      `${subject}: excesso de blocos perfeitos A-E`);
    for (const [lag, rate] of Object.entries(metrics.lag_match_rates)) {
      assert(rate <= 0.42, `${subject}: periodicidade suspeita em lag ${lag}`);
    }
    if (sequence.length >= 80) {
      assert(metrics.transition_kinds >= 20, `${subject}: poucas transições entre letras`);
    }
  }
  return metrics;
}

// 1. Curso tópico a tópico
const moduleFiles = (await readdir(moduleDir))
  .filter((name) => name.endsWith(".json"))
  .sort();

assert(moduleFiles.length === EXPECTED.topic_files,
  `esperados ${EXPECTED.topic_files} arquivos tópicos; encontrados ${moduleFiles.length}`);

const topical = [];
const topicKeys = new Set();
const ids = new Set();
const exactStatements = new Map();
const bySubject = new Map();

for (const filename of moduleFiles) {
  const doc = JSON.parse(await readFile(join(moduleDir, filename), "utf8"));
  const curriculum = doc.curriculum;
  const questions = doc.lesson?.questions ?? [];

  assert(curriculum?.topic_key, `${filename}: topic_key ausente`);
  assert(!topicKeys.has(curriculum.topic_key), `${filename}: topic_key duplicado ${curriculum.topic_key}`);
  topicKeys.add(curriculum.topic_key);
  assert(questions.length === curriculum.planned_questions,
    `${curriculum.topic_key}: esperado ${curriculum.planned_questions}; encontrado ${questions.length}`);

  if (!bySubject.has(curriculum.discipline)) {
    bySubject.set(curriculum.discipline, {
      questions: [],
      sequence: [],
      difficulty: { FACIL: 0, MEDIO: 0, DIFICIL: 0 },
      answers: { A: 0, B: 0, C: 0, D: 0, E: 0 },
      correct_length_ratios: [],
      length_flags: [],
    });
  }
  const subject = bySubject.get(curriculum.discipline);

  for (const question of questions) {
    validateQuestion(question, curriculum.topic_key);
    assert(!ids.has(question.id), `ID duplicado: ${question.id}`);
    ids.add(question.id);

    const exactStatement = exactText(question.statement);
    assert(!exactStatements.has(exactStatement),
      `enunciado duplicado: ${question.id} = ${exactStatements.get(exactStatement)}`);
    exactStatements.set(exactStatement, question.id);
    const normalized = normalize(question.statement);

    const opts = [...question.options].sort((a, b) => a.position - b.position);
    const correctIndex = opts.findIndex((option) => option.is_correct);

    subject.questions.push(question);
    subject.sequence.push(correctIndex);
    subject.difficulty[question.difficulty] += 1;
    subject.answers[LETTERS[correctIndex]] += 1;
    const correctLength = opts[correctIndex].body.length;
    const wrongMean = opts.reduce((sum, option, index) => sum + (index === correctIndex ? 0 : option.body.length), 0) / 4;
    const lengthRatio = correctLength / (wrongMean || 1);
    subject.correct_length_ratios.push(lengthRatio);
    if (lengthRatio > 1.25) subject.length_flags.push({ id: question.id, ratio: Number(lengthRatio.toFixed(3)) });

    topical.push({
      ...question,
      subject: curriculum.discipline,
      topic_key: curriculum.topic_key,
      filename,
      normalized,
      tokens: tokenSet(question.statement),
    });
  }
}

assert(topical.length === EXPECTED.topical_questions,
  `esperadas ${EXPECTED.topical_questions} questões tópicas; encontradas ${topical.length}`);

const subjectReport = {};
for (const [subjectName, data] of bySubject.entries()) {
  assert(data.questions.length === EXPECTED.by_subject[subjectName],
    `${subjectName}: esperado ${EXPECTED.by_subject[subjectName]}; encontrado ${data.questions.length}`);
  subjectReport[subjectName] = {
    questions: data.questions.length,
    difficulty: data.difficulty,
    answers: data.answers,
    sequence: auditSequence(data.sequence, subjectName),
    correct_length: {
      mean_ratio: Number((data.correct_length_ratios.reduce((sum, ratio) => sum + ratio, 0) / data.questions.length).toFixed(3)),
      over_125_count: data.length_flags.length,
      over_150_count: data.correct_length_ratios.filter((ratio) => ratio > 1.5).length,
      flagged_items: data.length_flags,
    },
  };
}

// 2. Calibração
let calibrationCount = 0;
const calibrationIds = new Set();
for (const filename of calibrationFiles) {
  const doc = JSON.parse(await readFile(join(courseDir, filename), "utf8"));
  for (const question of doc.questions ?? []) {
    validateQuestion(question, filename);
    assert(!ids.has(question.id), `calibração colide com ID tópico: ${question.id}`);
    assert(!calibrationIds.has(question.id), `ID duplicado na calibração: ${question.id}`);
    calibrationIds.add(question.id);
    calibrationCount += 1;
  }
}
assert(calibrationCount === EXPECTED.calibration_questions,
  `esperadas ${EXPECTED.calibration_questions} questões de calibração; encontradas ${calibrationCount}`);

// 3. Baseline versionado (não é produção real)
const mainManifests = (await readdir(contentDir))
  .filter((name) => /-trindade-pe-2026-v3\.json$/.test(name))
  .filter((name) => !name.startsWith("auxiliar-administrativo-"));

const challengeFiles = (await readdir(desafioDir))
  .filter((name) => name.endsWith(".json"));

const baseline = [];
for (const filename of mainManifests) {
  const doc = JSON.parse(await readFile(join(contentDir, filename), "utf8"));
  for (const question of extractQuestions(doc)) {
    baseline.push({
      filename,
      id: question.id,
      normalized: normalize(question.statement),
      tokens: tokenSet(question.statement),
    });
  }
}
for (const filename of challengeFiles) {
  const doc = JSON.parse(await readFile(join(desafioDir, filename), "utf8"));
  for (const question of extractQuestions(doc)) {
    baseline.push({
      filename: `desafio-simulado/${filename}`,
      id: question.id,
      normalized: normalize(question.statement),
      tokens: tokenSet(question.statement),
    });
  }
}

const exactBaseline = new Map();
for (const item of baseline) {
  if (!exactBaseline.has(item.normalized)) exactBaseline.set(item.normalized, []);
  exactBaseline.get(item.normalized).push(item);
}

const exactCollisions = [];
const lexicalCandidates = [];

for (const current of topical) {
  const exact = exactBaseline.get(current.normalized);
  if (exact?.length) {
    exactCollisions.push({
      current: current.id,
      sources: exact.map((item) => `${item.filename}:${item.id ?? "sem-id"}`),
    });
    continue;
  }

  // Pré-filtro simples: sem interseção mínima de tokens, Jaccard 0,55 é impossível.
  for (const old of baseline) {
    const minIntersection = Math.ceil(0.55 * Math.max(current.tokens.size, old.tokens.size));
    let intersection = 0;
    const [small, large] = current.tokens.size <= old.tokens.size
      ? [current.tokens, old.tokens]
      : [old.tokens, current.tokens];
    for (const token of small) {
      if (large.has(token)) intersection += 1;
      if (intersection >= minIntersection) break;
    }
    if (intersection < minIntersection) continue;

    const score = jaccardSets(current.tokens, old.tokens);
    if (score >= 0.55) {
      lexicalCandidates.push({
        current: current.id,
        source: old.filename,
        source_id: old.id ?? null,
        score: Number(score.toFixed(3)),
      });
    }
  }
}

console.log(JSON.stringify({
  status: exactCollisions.length ? "FAIL" : lexicalCandidates.length || Object.values(subjectReport).some((subject) => subject.correct_length.over_125_count / subject.questions > 0.5) ? "REVIEW" : "PASS",
  topic_files: moduleFiles.length,
  topical_questions: topical.length,
  calibration_questions: calibrationCount,
  subjects: subjectReport,
  baseline_questions: baseline.length,
  exact_collisions_with_versioned_baseline: exactCollisions.length,
  exact_collisions: exactCollisions,
  lexical_candidates_ge_055: lexicalCandidates.length,
  lexical_candidates: lexicalCandidates,
  production_baseline: "PENDENTE — esta auditoria NÃO substitui o export read-only do PostgreSQL real",
}, null, 2));
