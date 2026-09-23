#!/usr/bin/env node
// Trava de regressão para o vício de gabarito corrigido por rebalance-answer-key.mjs.
//
// Falha se, em qualquer disciplina de qualquer curso, uma letra concentrar mais que
// MAX_LETTER_SHARE das questões — o sintoma que motivou a correção (chegou a 100% em
// disciplinas inteiras) — ou se alguma letra se repetir mais de MAX_STREAK vezes
// seguidas na ordem em que o aluno encontra as questões (aula a aula): concentração
// percentual sozinha não pega isso, porque um embaralhamento balanceado ainda pode
// produzir sequências longas por acaso. Também mede o comprimento médio da alternativa
// correta contra as erradas: essa pista de vício continua sem correção automática
// (corrigi-la exigiria reescrever o texto das alternativas erradas, vedado pela
// política aditiva para questões existentes — ver docs/content-authoring-handoff.md,
// seção 1 e 11), por isso só gera aviso, nunca falha o build.
//
// Uso:
//   node content/tools/audit-answer-key-balance.mjs

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const LETTERS = ["A", "B", "C", "D", "E"];
const MAX_LETTER_SHARE = 0.3; // alvo teórico é 20%; tolerância antes de acusar vício
const MAX_STREAK = 5; // salvaguarda extrema; repetições curtas são naturais em sequência aleatória
const LENGTH_BIAS_WARNING_RATIO = 1.3; // correta 30% mais longa em média já é pista de vício
const MIN_ADJACENT_REPEAT_RATE = 0.08;
const MAX_ADJACENT_REPEAT_RATE = 0.35;
const MAX_PERFECT_FIVE_RATE = 0.25;
const MAX_LAG_MATCH_RATE = 0.42;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const files = (await readdir(contentDir))
  .filter((file) => file.endsWith("-trindade-pe-2026-v3.json"))
  .sort();

const failures = [];
const warnings = [];
const report = [];

for (const file of files) {
  const manifest = JSON.parse(await readFile(path.join(contentDir, file), "utf8"));
  const courseSlug = manifest.course?.slug ?? file;
  const subjectsReport = [];

  for (const subject of manifest.subjects ?? []) {
    const counts = [0, 0, 0, 0, 0];
    let correctLenSum = 0;
    let wrongLenSum = 0;
    let wrongCount = 0;
    let n = 0;
    let maxStreak = 0;
    let currentStreak = 0;
    let currentLetter = -1;
    let adjacentRepeats = 0;
    const sequence = [];

    for (const lesson of subject.lessons ?? []) {
      for (const question of lesson.questions ?? []) {
        const opts = [...question.options].sort((a, b) => a.position - b.position);
        const correctIdx = opts.findIndex((o) => o.is_correct);
        if (correctIdx < 0) continue;
        counts[correctIdx] += 1;
        n += 1;
        opts.forEach((option, i) => {
          if (i === correctIdx) correctLenSum += option.body.length;
          else {
            wrongLenSum += option.body.length;
            wrongCount += 1;
          }
        });

        sequence.push(correctIdx);
        if (correctIdx === currentLetter) {
          currentStreak += 1;
          if (n > 1) adjacentRepeats += 1;
        } else {
          currentLetter = correctIdx;
          currentStreak = 1;
        }
        if (currentStreak > maxStreak) maxStreak = currentStreak;
      }
    }
    if (n === 0) continue;

    const maxShare = Math.max(...counts) / n;
    const avgCorrectLen = correctLenSum / n;
    const avgWrongLen = wrongLenSum / wrongCount;
    const lengthRatio = avgWrongLen > 0 ? avgCorrectLen / avgWrongLen : 1;
    const adjacentRepeatRate = n > 1 ? adjacentRepeats / (n - 1) : 0;

    const lagMatchRates = {};
    for (let lag = 2; lag <= Math.min(8, n - 1); lag++) {
      let same = 0;
      let pairs = 0;
      for (let i = lag; i < sequence.length; i++) {
        pairs += 1;
        if (sequence[i] === sequence[i - lag]) same += 1;
      }
      lagMatchRates[lag] = pairs ? same / pairs : 0;
    }

    let fiveBlocks = 0;
    let perfectFiveBlocks = 0;
    for (let i = 0; i + 5 <= sequence.length; i += 5) {
      fiveBlocks += 1;
      const blockCounts = [0, 0, 0, 0, 0];
      for (let j = i; j < i + 5; j++) blockCounts[sequence[j]] += 1;
      if (blockCounts.every((count) => count === 1)) perfectFiveBlocks += 1;
    }
    const perfectFiveRate = fiveBlocks ? perfectFiveBlocks / fiveBlocks : 0;

    const transitions = Array.from({ length: 5 }, () => Array(5).fill(0));
    for (let i = 1; i < sequence.length; i++) {
      transitions[sequence[i - 1]][sequence[i]] += 1;
    }
    const transitionKinds = transitions.flat().filter((count) => count > 0).length;

    subjectsReport.push({
      subject: subject.title,
      n,
      distribution: Object.fromEntries(LETTERS.map((L, i) => [L, counts[i]])),
      max_letter_share: Number(maxShare.toFixed(3)),
      max_streak: maxStreak,
      adjacent_repeat_rate: Number(adjacentRepeatRate.toFixed(3)),
      lag_match_rates: Object.fromEntries(Object.entries(lagMatchRates).map(([lag, rate]) => [lag, Number(rate.toFixed(3))])),
      perfect_five_block_rate: Number(perfectFiveRate.toFixed(3)),
      transition_kinds: transitionKinds,
      avg_correct_length: Number(avgCorrectLen.toFixed(1)),
      avg_wrong_length: Number(avgWrongLen.toFixed(1)),
      length_ratio: Number(lengthRatio.toFixed(2)),
    });

    if (maxShare > MAX_LETTER_SHARE) {
      failures.push(`${courseSlug}/${subject.title}: letra concentra ${(maxShare * 100).toFixed(0)}% do gabarito (limite ${MAX_LETTER_SHARE * 100}%)`);
    }
    if (maxStreak > MAX_STREAK) {
      failures.push(`${courseSlug}/${subject.title}: mesma letra se repete ${maxStreak}x seguidas no gabarito (limite ${MAX_STREAK}x)`);
    }
    if (n >= 30 && (adjacentRepeatRate < MIN_ADJACENT_REPEAT_RATE || adjacentRepeatRate > MAX_ADJACENT_REPEAT_RATE)) {
      failures.push(`${courseSlug}/${subject.title}: repetição adjacente ${(adjacentRepeatRate * 100).toFixed(1)}% fora da faixa aleatória ampla ${(MIN_ADJACENT_REPEAT_RATE * 100).toFixed(0)}%–${(MAX_ADJACENT_REPEAT_RATE * 100).toFixed(0)}%`);
    }
    if (n >= 30 && perfectFiveRate > MAX_PERFECT_FIVE_RATE) {
      failures.push(`${courseSlug}/${subject.title}: ${(perfectFiveRate * 100).toFixed(1)}% dos blocos de 5 têm exatamente A/B/C/D/E uma vez — padrão excessivo`);
    }
    if (n >= 30) {
      for (const [lag, rate] of Object.entries(lagMatchRates)) {
        if (rate > MAX_LAG_MATCH_RATE) {
          failures.push(`${courseSlug}/${subject.title}: coincidência em lag ${lag} = ${(rate * 100).toFixed(1)}% — possível periodicidade`);
        }
      }
    }
    if (n >= 80 && transitionKinds < 20) {
      failures.push(`${courseSlug}/${subject.title}: somente ${transitionKinds}/25 transições entre letras aparecem — possível padrão de sequência`);
    }
    if (lengthRatio > LENGTH_BIAS_WARNING_RATIO) {
      warnings.push(`${courseSlug}/${subject.title}: alternativa correta em média ${lengthRatio.toFixed(2)}x mais longa que as erradas`);
    }
  }

  report.push({ course_slug: courseSlug, subjects: subjectsReport });
}

console.log(JSON.stringify({ status: failures.length === 0 ? "PASS" : "FAIL", failures, warnings, report }, null, 2));
assert(failures.length === 0, `${failures.length} disciplina(s) com gabarito viciado além da tolerância`);
