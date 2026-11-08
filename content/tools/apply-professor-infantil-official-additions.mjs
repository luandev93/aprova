#!/usr/bin/env node

import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const sourceDir = path.join(contentDir, "professor-infantil");
const courseSlug = "professor-ensino-infantil-trindade-pe-2026";
const manifestPath = path.join(contentDir, `${courseSlug}-v3.json`);
const marker = "[PROVA_ANTERIOR_IGEDUC]";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function normalize(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
function cleanPDFNoise(value) {
  return String(value ?? "")
    .replace(/\s+PROFESSOR DA EDUCAÇÃO INFANTIL\s*-?\s*\d+\s+\d+/gi, " ")
    .replace(/\s+AVALIAÇÃO EDUCACIONAL\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}
function optionLetterToIndex(letter) {
  const i = "ABCDE".indexOf(String(letter).trim().toUpperCase());
  assert(i >= 0, `gabarito inválido: ${letter}`);
  return i;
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

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
assert(manifest.course?.slug === courseSlug, `manifesto inesperado: ${manifest.course?.slug}`);

// Idempotência: o builder recria a base, mas a remoção garante segurança se o
// aplicador for executado novamente sobre o mesmo manifesto.
let removed = 0;
for (const subject of manifest.subjects ?? []) {
  for (const lesson of subject.lessons ?? []) {
    const before = lesson.questions?.length ?? 0;
    lesson.questions = (lesson.questions ?? []).filter((q) => !String(q.source?.notes ?? "").includes(marker));
    removed += before - lesson.questions.length;
  }
}

const files = (await readdir(sourceDir))
  .filter((name) => /^terra-nova-pe-2026-q\d+-q\d+\.json$/.test(name))
  .sort();
assert(files.length === 3, `esperados 3 lotes Terra Nova; encontrados ${files.length}`);

const ids = new Set();
const statements = new Set();
let inserted = 0;
const bySubject = {};
const byTopic = {};

for (const file of files) {
  const payload = JSON.parse(await readFile(path.join(sourceDir, file), "utf8"));
  assert(payload.course_slug === courseSlug, `${file}: course_slug divergente`);
  const s = payload.source ?? {};
  assert(s.board === "IGEDUC", `${file}: banca deve ser IGEDUC`);
  assert(s.answer_key_status === "DEFINITIVO", `${file}: gabarito deve ser definitivo`);
  assert(/^https:\/\//.test(s.source_url ?? ""), `${file}: source_url inválida`);
  assert(/^https:\/\//.test(s.answer_key_url ?? ""), `${file}: answer_key_url inválida`);

  for (const raw of payload.questions ?? []) {
    assert(raw.id && !ids.has(raw.id), `${file}: ID duplicado ${raw.id}`);
    ids.add(raw.id);
    const statement = cleanPDFNoise(raw.statement);
    const statementKey = normalize(statement);
    assert(statementKey && !statements.has(statementKey), `${file}: enunciado duplicado ${raw.id}`);
    statements.add(statementKey);
    assert(Array.isArray(raw.options) && raw.options.length === 5, `${raw.id}: exige cinco alternativas`);
    const optionBodies = raw.options.map(cleanPDFNoise);
    assert(optionBodies.every(Boolean), `${raw.id}: alternativa vazia`);
    assert(new Set(optionBodies.map(normalize)).size === 5, `${raw.id}: alternativas duplicadas`);
    const correctIndex = optionLetterToIndex(raw.definitive_answer);

    const subject = (manifest.subjects ?? []).find((x) => normalize(x.title) === normalize(raw.subject_title));
    assert(subject, `${raw.id}: disciplina não encontrada: ${raw.subject_title}`);
    const topic = (subject.topics ?? []).find((x) => x.key === raw.topic_key);
    assert(topic, `${raw.id}: topic_key inexistente: ${raw.topic_key}`);
    assert(normalize(topic.title) === normalize(raw.topic_title), `${raw.id}: tópico divergente | manifest=${topic.title} | source=${raw.topic_title}`);
    const lessons = (subject.lessons ?? []).filter((lesson) => normalize(rootTopic(subject, lesson.topic_keys?.[0])?.title) === normalize(topic.title));
    assert(lessons.length === 1, `${raw.id}: esperado exatamente 1 aula para ${topic.title}; encontradas ${lessons.length}`);
    const lesson = lessons[0];

    // Trava de suficiência: a aula precisa conter o tópico explicitamente e ter
    // teoria substancial antes da entrada da questão oficial.
    assert((lesson.content_markdown ?? "").length >= 900, `${raw.id}: teoria da aula insuficiente`);
    assert(normalize(lesson.content_markdown).includes(normalize(topic.title)), `${raw.id}: aula não explicita o tópico oficial`);

    const correctBody = optionBodies[correctIndex];
    const question = {
      id: raw.id,
      statement,
      explanation: `Gabarito definitivo IGEDUC: alternativa ${raw.definitive_answer}. A resposta correta é: ${correctBody}`,
      options: optionBodies.map((body, index) => ({ position:index + 1, body, is_correct:index === correctIndex })),
      source: {
        source_type: "OFICIAL_IGEDUC",
        board: s.board,
        exam_title: s.exam_title,
        organization: s.organization,
        role: s.role,
        exam_year: s.exam_year,
        question_ref: raw.question_ref,
        source_url: s.source_url,
        definitive_answer: raw.definitive_answer,
        notes: `${marker} [REPRODUCAO_EXATA] ${s.notes} Gabarito oficial: ${s.answer_key_url}`,
      },
      difficulty: "DIFICIL",
      review_status: "VALIDADA",
      topic_keys: [raw.topic_key],
    };
    assert(question.options.filter((o) => o.is_correct).length === 1, `${raw.id}: gabarito não único`);
    lesson.questions.push(question);
    inserted += 1;
    bySubject[subject.title] = (bySubject[subject.title] ?? 0) + 1;
    byTopic[`${subject.title} :: ${topic.title}`] = (byTopic[`${subject.title} :: ${topic.title}`] ?? 0) + 1;
  }
}

assert(inserted === 30, `esperadas 30 questões oficiais de Terra Nova; inseridas ${inserted}`);
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(JSON.stringify({
  status: "PASS",
  course_slug: courseSlug,
  source: "IGEDUC — Terra Nova/PE 2026 — Professor da Educação Infantil",
  removed_previous_managed: removed,
  inserted_official_questions: inserted,
  by_subject: bySubject,
  topics_touched: Object.keys(byTopic).length,
}, null, 2));
