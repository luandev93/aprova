#!/usr/bin/env node

import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const baselinePath = path.join(contentDir, "question-expansion-baseline.json");
const requiredNewModules = [
  "agente-endemias-trindade-pe-2026",
  "farmaceutico-trindade-pe-2026",
  "tecnico-enfermagem-trindade-pe-2026",
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort((a, b) => a.localeCompare(b)).map((key) => [key, stable(value[key])]));
  }
  return value;
}

function sha256(value) {
  return createHash("sha256").update(JSON.stringify(stable(value))).digest("hex");
}

function sourceType(question) {
  return question.source_type ?? question.source?.source_type ?? "UNKNOWN";
}

function inc(obj, key, amount = 1) {
  obj[key] = (obj[key] ?? 0) + amount;
}

// Ordenado pelo corpo e sem a posição: ver content/tools/rebalance-answer-key.mjs.
function normalizeOptionsForFingerprint(options) {
  return [...options]
    .map((option) => ({ body: option.body, is_correct: option.is_correct }))
    .sort((a, b) => a.body.localeCompare(b.body));
}

function questionFingerprint(question) {
  return sha256({
    id: question.id ?? null,
    statement: question.statement,
    options: normalizeOptionsForFingerprint(question.options),
    explanation: question.explanation,
    difficulty: question.difficulty,
    source_type: sourceType(question),
    source: question.source ?? null,
    topic_keys: question.topic_keys ?? null,
  });
}

async function inspectManifest(courseSlug) {
  const fileName = `${courseSlug}-v3.json`;
  const manifest = JSON.parse(await readFile(path.join(contentDir, fileName), "utf8"));
  assert(manifest.schema_version === 3, `${fileName}: schema_version deve ser 3`);
  assert(manifest.course?.slug === courseSlug, `${fileName}: course.slug divergente`);
  assert(Array.isArray(manifest.subjects) && manifest.subjects.length > 0, `${fileName}: subjects ausente`);

  const subjects = [];
  const allQuestions = [];
  let lessonCount = 0;
  for (const subject of manifest.subjects) {
    const lessons = subject.lessons ?? [];
    lessonCount += lessons.length;
    const questions = lessons.flatMap((lesson) => lesson.questions ?? []);
    allQuestions.push(...questions);
    const byDifficulty = {};
    const bySourceType = {};
    for (const question of questions) {
      inc(byDifficulty, question.difficulty ?? "UNKNOWN");
      inc(bySourceType, sourceType(question));
    }
    subjects.push({
      title: subject.title,
      lessons: lessons.length,
      questions: questions.length,
      by_difficulty: byDifficulty,
      by_source_type: bySourceType,
    });
  }

  assert(allQuestions.length > 0, `${fileName}: banco de questões vazio`);
  const byDifficulty = {};
  const bySourceType = {};
  const fingerprints = [];
  for (const question of allQuestions) {
    inc(byDifficulty, question.difficulty ?? "UNKNOWN");
    inc(bySourceType, sourceType(question));
    fingerprints.push(questionFingerprint(question));
  }
  fingerprints.sort();

  const baselineQuestions = allQuestions.length;
  const minimumAdditions = Math.ceil(baselineQuestions * 0.30);
  return {
    manifest: fileName,
    course_slug: courseSlug,
    course_title: manifest.course.title,
    subjects_count: manifest.subjects.length,
    lessons_count: lessonCount,
    baseline_questions: baselineQuestions,
    minimum_additions_30pct: minimumAdditions,
    target_questions: baselineQuestions + minimumAdditions,
    by_difficulty: byDifficulty,
    by_source_type: bySourceType,
    subjects,
    baseline_question_fingerprints: fingerprints,
  };
}

const baseline = JSON.parse(await readFile(baselinePath, "utf8"));
assert(baseline.version === 1, "Baseline com versão inválida");
assert(baseline.policy?.expansion_minimum_percent === 30, "Baseline deve exigir +30%");
assert(baseline.policy?.additive_only === true, "Baseline deve permanecer aditiva");

const existingSlugs = new Set((baseline.modules ?? []).map((module) => module.course_slug));
const added = [];
for (const courseSlug of requiredNewModules) {
  if (existingSlugs.has(courseSlug)) continue;
  const module = await inspectManifest(courseSlug);
  baseline.modules.push(module);
  existingSlugs.add(courseSlug);
  added.push(module);
}

for (const courseSlug of requiredNewModules) {
  assert(existingSlugs.has(courseSlug), `Módulo não congelado na baseline: ${courseSlug}`);
}

baseline.detected_modules = baseline.modules.length;
if (added.length > 0) {
  await writeFile(baselinePath, JSON.stringify(baseline, null, 2) + "\n", "utf8");
}

console.log(JSON.stringify({
  status: "PASS",
  added_modules: added.map((module) => ({
    course_slug: module.course_slug,
    baseline_questions: module.baseline_questions,
    minimum_additions_30pct: module.minimum_additions_30pct,
    target_questions: module.target_questions,
  })),
  total_modules: baseline.modules.length,
}, null, 2));
