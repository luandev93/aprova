#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const outputDir = path.join(contentDir, "question-expansion-authoring-context");
const baseline = JSON.parse(await readFile(path.join(contentDir, "question-expansion-baseline.json"), "utf8"));
const matrix = JSON.parse(await readFile(path.join(contentDir, "question-expansion-priority-matrix.json"), "utf8"));
const marker = "[EXPANSAO_DIFICIL_30]";

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function isExpansion(question) {
  return String(question.source?.notes ?? "").includes(marker);
}

function rootTopic(subject, key) {
  const byKey = new Map((subject.topics ?? []).map((topic) => [topic.key, topic]));
  let current = byKey.get(key);
  const seen = new Set();
  while (current?.parent_key) {
    if (seen.has(current.key)) return null;
    seen.add(current.key);
    current = byKey.get(current.parent_key);
  }
  return current ?? null;
}

function correctOption(question) {
  return (question.options ?? []).find((option) => option.is_correct) ?? null;
}

function sampleQuestions(lessons, limit = 4) {
  const rank = { DIFICIL: 0, MEDIO: 1, FACIL: 2 };
  const all = lessons
    .flatMap((lesson) => (lesson.questions ?? []).map((question) => ({ lesson, question })))
    .filter(({ question }) => !isExpansion(question))
    .filter(({ question }) => question.statement?.trim())
    .filter(({ question }) => correctOption(question))
    .sort((a, b) => (rank[a.question.difficulty] ?? 9) - (rank[b.question.difficulty] ?? 9));

  const selected = [];
  const seen = new Set();
  for (const entry of all) {
    const fingerprint = normalize(entry.question.statement);
    if (!fingerprint || seen.has(fingerprint)) continue;
    seen.add(fingerprint);
    selected.push({
      lesson_title: entry.lesson.title,
      difficulty: entry.question.difficulty,
      statement: entry.question.statement,
      correct_answer: correctOption(entry.question)?.body ?? null,
      explanation: entry.question.explanation ?? null,
      topic_keys: entry.question.topic_keys ?? entry.lesson.topic_keys ?? [],
    });
    if (selected.length >= limit) break;
  }
  return selected;
}

await mkdir(outputDir, { recursive: true });
const matrixBySlug = new Map(matrix.modules.map((module) => [module.course_slug, module]));
const summary = [];

for (const frozen of baseline.modules) {
  const plan = matrixBySlug.get(frozen.course_slug);
  if (!plan) throw new Error(`${frozen.course_slug}: matriz ausente`);
  const manifest = JSON.parse(await readFile(path.join(contentDir, frozen.manifest), "utf8"));
  const subjects = [];

  for (const subjectPlan of plan.subjects) {
    const subject = (manifest.subjects ?? []).find((entry) => normalize(entry.title) === normalize(subjectPlan.title));
    if (!subject) throw new Error(`${frozen.course_slug}: disciplina ausente: ${subjectPlan.title}`);

    const topics = [];
    for (const topicPlan of subjectPlan.topics) {
      const lessons = (subject.lessons ?? []).filter((lesson) => {
        const root = rootTopic(subject, lesson.topic_keys?.[0]);
        return normalize(root?.title) === normalize(topicPlan.title);
      });
      if (!lessons.length) throw new Error(`${frozen.course_slug}/${subject.title}/${topicPlan.title}: nenhuma aula correspondente`);

      topics.push({
        title: topicPlan.title,
        priority_tier: topicPlan.priority_tier,
        igeduc_evidence_count: topicPlan.igeduc_evidence_count,
        required_new_hard_questions: topicPlan.new_hard_questions,
        lessons: lessons.map((lesson) => ({ title: lesson.title, topic_keys: lesson.topic_keys ?? [] })),
        baseline_samples: sampleQuestions(lessons, 4),
      });
    }

    subjects.push({
      title: subjectPlan.title,
      exam_weight_percent: subjectPlan.exam_weight_percent,
      required_new_hard_questions: subjectPlan.new_hard_questions,
      topics,
    });
  }

  const output = {
    version: 1,
    purpose: "Contexto editorial para autoria humana/model-assisted das questões difíceis; exclui qualquer questão marcada como expansão sintética.",
    course_slug: frozen.course_slug,
    course_title: frozen.course_title,
    baseline_questions: frozen.baseline_questions,
    required_new_hard_questions: frozen.minimum_additions_30pct,
    target_questions: frozen.target_questions,
    rules: {
      new_questions_must_be_original: true,
      difficulty: "DIFICIL",
      options: 5,
      one_correct_answer: true,
      must_stay_inside_official_edital: true,
      do_not_copy_baseline_statement: true,
      do_not_copy_baseline_option_sets: true,
      source_type_default: "INEDITA_APROVA_VALIDADA",
    },
    subjects,
  };

  const fileName = `${frozen.course_slug}.json`;
  await writeFile(path.join(outputDir, fileName), JSON.stringify(output, null, 2) + "\n", "utf8");
  summary.push({
    course_slug: frozen.course_slug,
    file: `content/question-expansion-authoring-context/${fileName}`,
    subjects: subjects.length,
    topics: subjects.reduce((sum, subject) => sum + subject.topics.length, 0),
    required_new_hard_questions: frozen.minimum_additions_30pct,
  });
}

console.log(JSON.stringify({ generated: summary }, null, 2));
