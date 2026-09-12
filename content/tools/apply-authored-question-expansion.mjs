#!/usr/bin/env node

import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const authoredDir = path.join(contentDir, "question-expansion-authored");
const baseline = JSON.parse(await readFile(path.join(contentDir, "question-expansion-baseline.json"), "utf8"));
const marker = "[EXPANSAO_DIFICIL_30]";
const authoredMarker = "[AUTORIA_CURADA]";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function normalizeOptionBody(value) {
  return String(value ?? "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/\s+/g, " ")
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
    assert(!seen.has(current.key), `${subject.title}: ciclo em tópicos`);
    seen.add(current.key);
    current = byKey.get(current.parent_key);
  }
  return current ?? null;
}

function optionBodyAudit(question) {
  const bodies = (question.options ?? []).map((option) => normalizeOptionBody(option.body));
  return {
    bodies,
    valid: bodies.length === 5 && bodies.every(Boolean) && new Set(bodies).size === 5,
  };
}

const moduleBySlug = new Map(baseline.modules.map((module) => [module.course_slug, module]));
let files = [];
try {
  files = (await readdir(authoredDir)).filter((file) => file.endsWith(".json")).sort();
} catch (error) {
  if (error?.code !== "ENOENT") throw error;
}

const grouped = new Map();
for (const file of files) {
  const payload = JSON.parse(await readFile(path.join(authoredDir, file), "utf8"));
  assert(payload.course_slug, `${file}: course_slug ausente`);
  assert(moduleBySlug.has(payload.course_slug), `${file}: módulo desconhecido ${payload.course_slug}`);
  if (!grouped.has(payload.course_slug)) grouped.set(payload.course_slug, []);
  grouped.get(payload.course_slug).push({ file, payload });
}

const reports = [];
for (const [courseSlug, entries] of grouped) {
  const frozen = moduleBySlug.get(courseSlug);
  const manifestPath = path.join(contentDir, frozen.manifest);
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  let removedSynthetic = 0;
  let insertedAuthored = 0;
  const touchedTopics = new Set();

  for (const { file, payload } of entries) {
    const subject = (manifest.subjects ?? []).find((entry) => normalize(entry.title) === normalize(payload.subject_title));
    assert(subject, `${file}: disciplina não encontrada: ${payload.subject_title}`);

    for (const batch of payload.batches ?? []) {
      const topicKey = `${normalize(subject.title)}::${normalize(batch.topic_title)}`;
      assert(!touchedTopics.has(topicKey), `${file}: tópico duplicado em lotes autorais: ${batch.topic_title}`);
      touchedTopics.add(topicKey);
      assert(Array.isArray(batch.questions), `${file}/${batch.topic_title}: questions ausente`);
      assert(batch.questions.length === batch.required_new_hard_questions, `${file}/${batch.topic_title}: ${batch.questions.length} questões; cota ${batch.required_new_hard_questions}`);

      const targetLessons = (subject.lessons ?? []).filter((lesson) => {
        const root = rootTopic(subject, lesson.topic_keys?.[0]);
        return normalize(root?.title) === normalize(batch.topic_title);
      });
      assert(targetLessons.length > 0, `${file}/${batch.topic_title}: nenhuma aula vinculada ao tópico`);

      for (const lesson of targetLessons) {
        const kept = [];
        for (const question of lesson.questions ?? []) {
          const qRoot = rootTopic(subject, question.topic_keys?.[0]);
          if (isExpansion(question) && normalize(qRoot?.title) === normalize(batch.topic_title)) removedSynthetic += 1;
          else kept.push(question);
        }
        lesson.questions = kept;
      }

      let targetLesson = batch.lesson_title
        ? targetLessons.find((lesson) => normalize(lesson.title) === normalize(batch.lesson_title))
        : targetLessons[0];
      if (!targetLesson && targetLessons.length === 1) targetLesson = targetLessons[0];
      assert(targetLesson, `${file}/${batch.topic_title}: aula alvo não encontrada: ${batch.lesson_title}`);

      for (const raw of batch.questions) {
        const question = structuredClone(raw);
        assert(question.statement?.trim(), `${file}/${batch.topic_title}: enunciado vazio`);
        assert(question.explanation?.trim(), `${file}/${batch.topic_title}: explicação vazia`);
        assert(question.difficulty === "DIFICIL", `${file}/${batch.topic_title}: questão não DIFICIL`);
        const optionAudit = optionBodyAudit(question);
        assert(optionAudit.valid, `${file}/${batch.topic_title}: alternativas inválidas ou duplicadas | enunciado=${JSON.stringify(question.statement)} | normalizadas=${JSON.stringify(optionAudit.bodies)}`);
        assert(question.options.filter((option) => option.is_correct).length === 1, `${file}/${batch.topic_title}: gabarito deve ser único | enunciado=${JSON.stringify(question.statement)}`);
        assert(Array.isArray(question.topic_keys) && question.topic_keys.length > 0, `${file}/${batch.topic_title}: topic_keys ausente`);
        const qRoot = rootTopic(subject, question.topic_keys[0]);
        assert(normalize(qRoot?.title) === normalize(batch.topic_title), `${file}/${batch.topic_title}: topic_keys apontam para ${qRoot?.title ?? "tópico inexistente"}`);

        question.source = {
          source_type: "INEDITA_APROVA_VALIDADA",
          notes: `${marker} ${authoredMarker} Questão autoral APROVA, redigida especificamente para o tópico oficial e submetida às travas de integridade editorial da expansão.`,
        };
        question.review_status = "VALIDADA";
        targetLesson.questions.push(question);
        insertedAuthored += 1;
      }
    }
  }

  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  reports.push({
    course_slug: courseSlug,
    authored_files: entries.length,
    topics_replaced: touchedTopics.size,
    removed_expansion_questions: removedSynthetic,
    inserted_authored_questions: insertedAuthored,
  });
}

console.log(JSON.stringify({ authored_files: files.length, reports }, null, 2));
