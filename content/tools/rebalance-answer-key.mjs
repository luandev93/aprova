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

// Nenhuma letra pode aparecer mais de MAX_STREAK vezes seguidas no gabarito de uma
// disciplina, na ordem em que o aluno encontra as questões (aula a aula). Cota
// balanceada por si só não garante isso: um embaralhamento puro de um vetor
// balanceado ainda produz sequências como "A,A,A,A,A" com frequência não desprezível.
const MAX_STREAK = 3;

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

// Monta um vetor de alvos [0..4] balanceado (quotas iguais +-1), sem letra repetindo
// mais de MAX_STREAK vezes seguidas. Estratégia gulosa clássica: em cada posição,
// escolhe entre as letras ainda disponíveis (excluindo a última usada, se ela já
// completou a sequência máxima) aquela com maior cota restante — isso garante que a
// solução sempre existe dado que as cotas ficam próximas de n/5 — com empates
// desfeitos pelo rng para não produzir um padrão previsível tipo "A,B,C,D,E,A,B,C...".
function buildTargets(n, seed) {
  const rng = mulberry32(seed);
  const base = Math.floor(n / 5);
  const remainder = n % 5;
  const letterOrder = shuffle([0, 1, 2, 3, 4], rng);
  const counts = [base, base, base, base, base];
  for (let i = 0; i < remainder; i++) counts[letterOrder[i]] += 1;

  const targets = [];
  let lastLetter = -1;
  let streak = 0;
  for (let pos = 0; pos < n; pos++) {
    let candidates = [0, 1, 2, 3, 4].filter((letter) => {
      if (counts[letter] <= 0) return false;
      if (letter === lastLetter && streak >= MAX_STREAK) return false;
      return true;
    });
    if (candidates.length === 0) {
      // Defensivo: só ocorre se uma letra sozinha tivesse mais da metade das
      // questões restantes, o que não acontece com cotas de ~n/5. Preferimos
      // continuar (permitindo a sequência) a travar a geração do manifesto.
      candidates = [0, 1, 2, 3, 4].filter((letter) => counts[letter] > 0);
    }
    const maxCount = Math.max(...candidates.map((letter) => counts[letter]));
    const top = candidates.filter((letter) => counts[letter] === maxCount);
    const choice = top[Math.floor(rng() * top.length)];
    targets.push(choice);
    counts[choice] -= 1;
    if (choice === lastLetter) {
      streak += 1;
    } else {
      lastLetter = choice;
      streak = 1;
    }
  }
  return targets;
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

function longestStreak(questions) {
  let longest = 0;
  let current = 0;
  let last = -1;
  for (const q of questions) {
    const opts = [...q.options].sort((a, b) => a.position - b.position);
    const idx = opts.findIndex((o) => o.is_correct);
    if (idx < 0) continue;
    if (idx === last) current += 1;
    else {
      last = idx;
      current = 1;
    }
    if (current > longest) longest = current;
  }
  return longest;
}

// Questões cujo enunciado ou explicação cita uma letra específica ("a alternativa A é
// a única correta") não podem ser reordenadas sem reescrever o texto — ficam de fora.
// Letra em maiúscula é exigida de propósito: "alternativa A" é referência de fato, mas
// "em qual alternativa a concordância..." usa "a" como artigo, não como rótulo A-E.
const LETTER_REFERENCE = /\b[Aa]lternativa\s+[A-E]\b|\b[Oo]p[çc][ãa]o\s+[A-E]\b|\b[Ll]etra\s+[A-E]\b|\bitem\s+[A-E]\)/;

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
    const streakBefore = longestStreak(refs);
    const seed = fnv1a(`${courseSlug}::${subject.title}`);
    const targets = buildTargets(refs.length, seed);

    refs.forEach((question, i) => {
      const questionRng = mulberry32(fnv1a(question.statement ?? String(i)));
      rearrange(question, targets[i], questionRng);
    });

    const after = letterDistribution(refs);
    const streakAfter = longestStreak(refs);
    courseReport.subjects.push({
      subject: subject.title,
      n: refs.length,
      before: Object.fromEntries(LETTERS.map((L, i) => [L, before[i]])),
      after: Object.fromEntries(LETTERS.map((L, i) => [L, after[i]])),
      max_streak_before: streakBefore,
      max_streak_after: streakAfter,
    });
  }

  report.push(courseReport);
  if (!dryRun) {
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  }
}

console.log(JSON.stringify({ dry_run: dryRun, report }, null, 2));
