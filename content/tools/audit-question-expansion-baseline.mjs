#!/usr/bin/env node

import { createHash } from "node:crypto";
import { readdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const baselinePath = path.join(contentDir, "question-expansion-baseline.json");
const mode = process.argv.includes("--write") ? "write" : "verify";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort((a, b) => a.localeCompare(b))
        .map((key) => [key, stable(value[key])]),
    );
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

// A posição das alternativas (campo "position") é deliberadamente mutável desde
// content/tools/rebalance-answer-key.mjs — corrige o vício de gabarito concentrado
// numa letra. O fingerprint por isso ordena as alternativas pelo corpo e descarta a
// posição: duas questões com o mesmo texto/gabarito em ordens diferentes são a mesma
// questão para efeito de baseline. Ver docs/content-authoring-handoff.md, seção 8.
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

async function discoverManifests() {
  const entries = await readdir(contentDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith("-v3.json"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

async function inspectManifest(fileName) {
  const fullPath = path.join(contentDir, fileName);
  const manifest = JSON.parse(await readFile(fullPath, "utf8"));
  assert(manifest.schema_version === 3, `${fileName}: schema_version deve ser 3`);
  assert(manifest.course?.slug, `${fileName}: course.slug ausente`);
  assert(Array.isArray(manifest.subjects), `${fileName}: subjects ausente`);

  const subjects = [];
  const allQuestions = [];
  let lessonCount = 0;

  for (const subject of manifest.subjects) {
    const lessons = subject.lessons ?? [];
    lessonCount += lessons.length;
    const subjectQuestions = lessons.flatMap((lesson) => lesson.questions ?? []);
    allQuestions.push(...subjectQuestions);

    const byDifficulty = {};
    const bySourceType = {};
    for (const question of subjectQuestions) {
      inc(byDifficulty, question.difficulty ?? "UNKNOWN");
      inc(bySourceType, sourceType(question));
    }

    subjects.push({
      title: subject.title,
      lessons: lessons.length,
      questions: subjectQuestions.length,
      by_difficulty: byDifficulty,
      by_source_type: bySourceType,
    });
  }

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
  const targetQuestions = baselineQuestions + minimumAdditions;

  return {
    manifest: fileName,
    course_slug: manifest.course.slug,
    course_title: manifest.course.title,
    subjects_count: manifest.subjects.length,
    lessons_count: lessonCount,
    baseline_questions: baselineQuestions,
    minimum_additions_30pct: minimumAdditions,
    target_questions: targetQuestions,
    by_difficulty: byDifficulty,
    by_source_type: bySourceType,
    subjects,
    baseline_question_fingerprints: fingerprints,
  };
}

const manifests = await discoverManifests();
assert(manifests.length > 0, "Nenhum manifest *-v3.json encontrado em content/");
const modules = [];
for (const fileName of manifests) modules.push(await inspectManifest(fileName));

if (mode === "write") {
  try {
    await access(baselinePath);
    throw new Error("Baseline já existe. Não sobrescreva a linha de base congelada.");
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }

  const baseline = {
    version: 1,
    policy: {
      expansion_minimum_percent: 30,
      additive_only: true,
      new_questions_required_difficulty: "DIFICIL",
      preserve_existing_questions: true,
    },
    detected_modules: modules.length,
    modules,
  };
  await writeFile(baselinePath, JSON.stringify(baseline, null, 2) + "\n", "utf8");
  console.log(JSON.stringify({
    action: "baseline_written",
    path: path.relative(root, baselinePath),
    detected_modules: modules.length,
    modules: modules.map((m) => ({
      course_slug: m.course_slug,
      baseline_questions: m.baseline_questions,
      minimum_additions_30pct: m.minimum_additions_30pct,
      target_questions: m.target_questions,
    })),
  }, null, 2));
  process.exit(0);
}

const baseline = JSON.parse(await readFile(baselinePath, "utf8"));
assert(baseline.version === 1, "Baseline com versão inválida");
assert(baseline.policy?.additive_only === true, "Baseline deve exigir modo aditivo");
assert(baseline.policy?.new_questions_required_difficulty === "DIFICIL", "Baseline deve exigir novas questões DIFICIL");

const currentBySlug = new Map(modules.map((module) => [module.course_slug, module]));
for (const frozen of baseline.modules ?? []) {
  const current = currentBySlug.get(frozen.course_slug);
  assert(current, `Módulo baseline ausente no conteúdo atual: ${frozen.course_slug}`);
  assert(current.baseline_questions >= frozen.baseline_questions, `${frozen.course_slug}: houve redução do total de questões`);

  const currentFingerprints = new Set(current.baseline_question_fingerprints);
  const missing = frozen.baseline_question_fingerprints.filter((fingerprint) => !currentFingerprints.has(fingerprint));
  assert(missing.length === 0, `${frozen.course_slug}: ${missing.length} questão(ões) da baseline foram removidas ou alteradas`);
}

console.log(JSON.stringify({
  action: "baseline_verified",
  detected_modules: baseline.modules.length,
  modules: baseline.modules.map((frozen) => {
    const current = currentBySlug.get(frozen.course_slug);
    return {
      course_slug: frozen.course_slug,
      baseline_questions: frozen.baseline_questions,
      current_questions: current.baseline_questions,
      target_questions: frozen.target_questions,
      remaining_to_target: Math.max(0, frozen.target_questions - current.baseline_questions),
    };
  }),
}, null, 2));
