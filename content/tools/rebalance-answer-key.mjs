#!/usr/bin/env node
// Corrige o vício de posição do gabarito nos manifestos finais (content/*-v3.json).
//
// Não reescreve enunciado, explicação nem corpo de alternativa: apenas reordena as 5
// alternativas de cada questão (campo "position" e ordem no array "options"), mantendo
// o texto e o "is_correct" grudados no corpo que já tinham. Isso não remove, substitui
// nem rebaixa questão nenhuma — só corrige a ordem de exibição, dentro da regra
// estritamente aditiva do projeto (ver docs/content-authoring-handoff.md, seção 1).
//
// Determinístico: a mesma entrada sempre produz a mesma saída (seed derivado do
// course_slug/disciplina para o alvo de distribuição, e do enunciado para a ordem das
// alternativas erradas), então rodar de novo sem mudar conteúdo não gera diff.
//
// Uso:
//   node content/tools/rebalance-answer-key.mjs            # aplica e grava os 6 manifestos
//   node content/tools/rebalance-answer-key.mjs --dry-run   # só relata, não grava

import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const dryRun = process.argv.includes("--dry-run");
const LETTERS = ["A", "B", "C", "D", "E"];

// Questões cujo enunciado ou explicação cita uma letra específica ("a alternativa A é
// a única correta") não podem ser reordenadas sem reescrever o texto — ficam de fora.
// Letra em maiúscula é exigida de propósito: "alternativa A" é referência de fato, mas
// "em qual alternativa a concordância..." usa "a" como artigo, não como rótulo A-E.
const LETTER_REFERENCE = /\b[Aa]lternativa\s+[A-E]\b|\b[Oo]p[çc][ãa]o\s+[A-E]\b|\b[Ll]etra\s+[A-E]\b|\bitem\s+[A-E]\)/;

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

function shuffle(array, rng) {
  const copy = array.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Monta um vetor de alvos [0..4] balanceado (quotas iguais +-1) e embaralhado, para que
// o gabarito não fique concentrado numa letra nem em sequência previsível (A,B,C,D,E,...).
function buildTargets(n, seed) {
  const rng = mulberry32(seed);
  const base = Math.floor(n / 5);
  const remainder = n % 5;
  const letterOrder = shuffle([0, 1, 2, 3, 4], rng);
  const counts = [base, base, base, base, base];
  for (let i = 0; i < remainder; i++) counts[letterOrder[i]] += 1;
  const targets = [];
  for (let letterIdx = 0; letterIdx < 5; letterIdx++) {
    for (let i = 0; i < counts[letterIdx]; i++) targets.push(letterIdx);
  }
  return shuffle(targets, rng);
}

function letterDistribution(questions) {
  const counts = [0, 0, 0, 0, 0];
  for (const q of questions) {
    const opts = [...q.options].sort((a, b) => a.position - b.position);
    const idx = opts.findIndex((o) => o.is_correct);
    if (idx >= 0) counts[idx] += 1;
  }
  return counts;
}

function isEligible(question) {
  const text = `${question.statement ?? ""} ${question.explanation ?? ""}`;
  return !LETTER_REFERENCE.test(text);
}

function rearrange(question, targetIdx, rng) {
  const opts = [...question.options].sort((a, b) => a.position - b.position);
  const correctPos = opts.findIndex((o) => o.is_correct);
  if (correctPos < 0) return; // defensivo; travas de schema já exigem gabarito único
  const correct = opts[correctPos];
  const rest = shuffle(
    opts.filter((_, i) => i !== correctPos),
    rng,
  );
  const arranged = new Array(5);
  arranged[targetIdx] = correct;
  let restIdx = 0;
  for (let i = 0; i < 5; i++) {
    if (i === targetIdx) continue;
    arranged[i] = rest[restIdx++];
  }
  question.options = arranged.map((option, i) => ({ ...option, position: i + 1 }));
}

const files = (await readdir(contentDir))
  .filter((file) => file.endsWith("-trindade-pe-2026-v3.json"))
  .sort();

const report = [];

for (const file of files) {
  const manifestPath = path.join(contentDir, file);
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const courseSlug = manifest.course?.slug ?? file;
  const courseReport = { course_slug: courseSlug, subjects: [], skipped: [] };

  for (const subject of manifest.subjects ?? []) {
    const refs = [];
    for (const lesson of subject.lessons ?? []) {
      for (const question of lesson.questions ?? []) {
        if (isEligible(question)) refs.push(question);
        else courseReport.skipped.push({ subject: subject.title, statement: question.statement.slice(0, 80) });
      }
    }
    if (refs.length === 0) continue;

    const before = letterDistribution(refs);
    const seed = fnv1a(`${courseSlug}::${subject.title}`);
    const targets = buildTargets(refs.length, seed);

    refs.forEach((question, i) => {
      const questionRng = mulberry32(fnv1a(question.statement ?? String(i)));
      rearrange(question, targets[i], questionRng);
    });

    const after = letterDistribution(refs);
    courseReport.subjects.push({
      subject: subject.title,
      n: refs.length,
      before: Object.fromEntries(LETTERS.map((L, i) => [L, before[i]])),
      after: Object.fromEntries(LETTERS.map((L, i) => [L, after[i]])),
    });
  }

  report.push(courseReport);
  if (!dryRun) {
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  }
}

console.log(JSON.stringify({ dry_run: dryRun, report }, null, 2));
