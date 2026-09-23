#!/usr/bin/env node
// Randomiza a ordem das alternativas dos rascunhos de Auxiliar Administrativo
// sem alterar enunciado, explicação, dificuldade, IDs nem o corpo das alternativas.
//
// Objetivos:
// - remover sequências humanamente montadas no gabarito;
// - preservar a distribuição A-E já auditada de cada arquivo;
// - permitir repetições naturais (AA/BBB podem ocorrer);
// - rejeitar apenas padrões estatisticamente muito óbvios;
// - manter execução reproduzível por seed para auditoria.
//
// Uso:
//   node content/tools/randomize-auxiliar-module-source-answer-order.mjs --seed <valor>
//   node content/tools/randomize-auxiliar-module-source-answer-order.mjs --seed <valor> --dry-run

import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const sourceDir = path.join(root, "content", "auxiliar-administrativo-trindade-2026", "module-source");
const dryRun = process.argv.includes("--dry-run");
const seedArgIndex = process.argv.indexOf("--seed");
if (seedArgIndex < 0 || !process.argv[seedArgIndex + 1]) {
  throw new Error("Informe --seed <valor> para manter a randomização auditável e reproduzível.");
}
const seedText = process.argv[seedArgIndex + 1];
const LETTERS = ["A", "B", "C", "D", "E"];
const LETTER_REFERENCE = /\b(?:alternativa|Alternativa|opção|Opção|letra|Letra)\s+[A-E]\b|\b(?:item|Item)\s+[A-E]\)/;

function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(values, rng) {
  const out = values.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function sequenceStats(seq) {
  let longest = 0;
  let current = 0;
  let last = -1;
  let adjacent = 0;
  for (let i = 0; i < seq.length; i++) {
    if (seq[i] === last) {
      current += 1;
      if (i > 0) adjacent += 1;
    } else {
      last = seq[i];
      current = 1;
    }
    longest = Math.max(longest, current);
  }

  const lag = {};
  for (let d = 2; d <= Math.min(8, seq.length - 1); d++) {
    let same = 0;
    let n = 0;
    for (let i = d; i < seq.length; i++) {
      n += 1;
      if (seq[i] === seq[i - d]) same += 1;
    }
    lag[d] = n ? same / n : 0;
  }

  let blocks = 0;
  let perfect = 0;
  for (let i = 0; i + 5 <= seq.length; i += 5) {
    blocks += 1;
    const counts = [0, 0, 0, 0, 0];
    for (let j = i; j < i + 5; j++) counts[seq[j]] += 1;
    if (counts.every((count) => count === 1)) perfect += 1;
  }

  return {
    longest_streak: longest,
    adjacent_repeat_rate: seq.length > 1 ? adjacent / (seq.length - 1) : 0,
    lag_match_rates: lag,
    perfect_five_rate: blocks ? perfect / blocks : 0,
  };
}

function acceptable(seq) {
  const stats = sequenceStats(seq);
  if (stats.longest_streak > 5) return false;

  // Faixas deliberadamente largas: removem ciclos/alternância artificial sem
  // "embelezar" demais o acaso. Repetições curtas continuam permitidas.
  if (seq.length >= 18) {
    if (stats.adjacent_repeat_rate < 0.05 || stats.adjacent_repeat_rate > 0.45) return false;
    if (stats.perfect_five_rate > 0.40) return false;
    for (const rate of Object.values(stats.lag_match_rates)) {
      if (rate > 0.55) return false;
    }
  }
  return true;
}

function questionHasLetterReference(question) {
  const text = [
    question.statement ?? "",
    question.explanation ?? "",
    ...(question.options ?? []).map((option) => option.body ?? ""),
  ].join(" ");
  return LETTER_REFERENCE.test(text);
}

function currentCorrectIndex(question) {
  const options = [...question.options].sort((a, b) => a.position - b.position);
  return options.findIndex((option) => option.is_correct);
}

function rearrange(question, target, rng) {
  const original = [...question.options].sort((a, b) => a.position - b.position);
  const correct = original.find((option) => option.is_correct);
  const wrong = shuffle(original.filter((option) => !option.is_correct), rng);
  const arranged = new Array(5);
  arranged[target] = correct;
  let wrongIndex = 0;
  for (let i = 0; i < 5; i++) {
    if (i === target) continue;
    arranged[i] = wrong[wrongIndex++];
  }
  question.options = arranged.map((option, index) => ({
    ...option,
    position: index + 1,
    label: LETTERS[index],
  }));
}

function multisetBodies(question) {
  return question.options.map((option) => option.body).slice().sort();
}

const files = (await readdir(sourceDir))
  .filter((file) => file.endsWith(".json"))
  .sort();

const report = [];

for (const file of files) {
  const filePath = path.join(sourceDir, file);
  const doc = JSON.parse(await readFile(filePath, "utf8"));
  const questions = doc.lesson?.questions ?? [];
  if (questions.length === 0) continue;

  const before = questions.map(currentCorrectIndex);
  const eligibleIndexes = [];
  const fixedIndexes = [];
  for (let i = 0; i < questions.length; i++) {
    if (questionHasLetterReference(questions[i])) fixedIndexes.push(i);
    else eligibleIndexes.push(i);
  }

  const pool = eligibleIndexes.map((index) => before[index]);
  let targets = pool.slice();
  for (let attempt = 0; attempt < 2000; attempt++) {
    const rng = mulberry32(fnv1a(`${seedText}|${file}|targets|${attempt}`));
    const candidate = shuffle(pool, rng);
    if (acceptable(candidate) && candidate.some((value, index) => value !== pool[index])) {
      targets = candidate;
      break;
    }
  }

  const invariants = questions.map((question) => ({
    correct_body: question.options.find((option) => option.is_correct)?.body,
    bodies: multisetBodies(question),
  }));

  eligibleIndexes.forEach((questionIndex, eligiblePosition) => {
    const question = questions[questionIndex];
    rearrange(
      question,
      targets[eligiblePosition],
      mulberry32(fnv1a(`${seedText}|${file}|${question.id}|options`)),
    );
  });

  questions.forEach((question, index) => {
    const correct = question.options.filter((option) => option.is_correct);
    if (question.options.length !== 5 || correct.length !== 1) {
      throw new Error(`${file}/${question.id}: estrutura inválida após randomização`);
    }
    if (correct[0].body !== invariants[index].correct_body) {
      throw new Error(`${file}/${question.id}: corpo da alternativa correta mudou`);
    }
    const afterBodies = multisetBodies(question);
    if (JSON.stringify(afterBodies) !== JSON.stringify(invariants[index].bodies)) {
      throw new Error(`${file}/${question.id}: conjunto de alternativas mudou`);
    }
  });

  const after = questions.map(currentCorrectIndex);
  const beforeCounts = [0, 0, 0, 0, 0];
  const afterCounts = [0, 0, 0, 0, 0];
  before.forEach((value) => beforeCounts[value] += 1);
  after.forEach((value) => afterCounts[value] += 1);
  if (JSON.stringify(beforeCounts) !== JSON.stringify(afterCounts)) {
    throw new Error(`${file}: distribuição A-E mudou`);
  }

  report.push({
    file,
    questions: questions.length,
    fixed_due_to_letter_reference: fixedIndexes.length,
    distribution: Object.fromEntries(LETTERS.map((letter, i) => [letter, afterCounts[i]])),
    before: sequenceStats(before),
    after: sequenceStats(after),
  });

  if (!dryRun) {
    await writeFile(filePath, JSON.stringify(doc, null, 2) + "\n", "utf8");
  }
}

console.log(JSON.stringify({ dry_run: dryRun, seed: seedText, report }, null, 2));
