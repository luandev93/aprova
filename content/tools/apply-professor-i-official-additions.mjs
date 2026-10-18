#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const manifestPath = path.join(root, "content", "professor-i-anos-iniciais-trindade-pe-2026-v3.json");
const additionsPath = path.join(root, "content", "professor-i", "official-questions-additive.json");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function normalizeRef(value) {
  return String(value ?? "").trim().toUpperCase();
}

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const additions = JSON.parse(await readFile(additionsPath, "utf8"));

assert(manifest.schema_version === 3, "Manifesto deve estar no schema v3");
assert(manifest.course?.slug === additions.course_slug, "Banco aditivo pertence a outro curso");
assert(additions.mode === "ADDITIVE_ONLY", "Banco oficial deve operar em modo ADDITIVE_ONLY");
assert(additions.policy?.preserve_existing_questions === true, "Política deve preservar questões existentes");
assert(additions.policy?.never_replace_or_remove_existing === true, "Política deve proibir substituição/remoção");

const baselineQuestions = manifest.subjects.flatMap((subject) => subject.lessons.flatMap((lesson) => lesson.questions));
const baselineCount = baselineQuestions.length;
assert(baselineCount >= additions.baseline_minimum_questions, `Base caiu para ${baselineCount}; mínimo esperado ${additions.baseline_minimum_questions}`);

const existingOfficialRefs = new Set();
for (const question of baselineQuestions) {
  const ref = normalizeRef(question.source?.question_ref);
  if (ref) existingOfficialRefs.add(ref);
}

let added = 0;
for (let index = 0; index < (additions.questions ?? []).length; index++) {
  const item = additions.questions[index];
  const label = `adição oficial ${index + 1}`;
  const subject = manifest.subjects.find((entry) => entry.title === item.subject);
  assert(subject, `${label}: disciplina inexistente (${item.subject})`);

  const lesson = subject.lessons.find((entry) => entry.position === item.topic_position);
  assert(lesson, `${label}: aula/tópico ${item.topic_position} inexistente em ${item.subject}`);

  const q = item.question;
  assert(q?.statement?.trim(), `${label}: enunciado vazio`);
  assert(q?.explanation?.trim(), `${label}: explicação vazia`);
  assert(Array.isArray(q.options) && q.options.length === 5, `${label}: exige exatamente 5 alternativas`);
  assert(q.options.filter((option) => option.is_correct).length === 1, `${label}: exige exatamente um gabarito`);
  assert(["FACIL", "MEDIO", "DIFICIL"].includes(q.difficulty), `${label}: dificuldade inválida`);

  const source = q.source ?? {};
  assert(["OFICIAL_IGEDUC", "OFICIAL_OUTRA_BANCA"].includes(source.source_type), `${label}: somente questão oficial pode entrar neste banco`);
  for (const required of ["board", "exam_title", "organization", "exam_year", "question_ref", "source_url"]) {
    assert(source[required], `${label}: fonte oficial incompleta; falta ${required}`);
  }
  if (source.source_type === "OFICIAL_IGEDUC") {
    assert(String(source.board).trim().toUpperCase() === "IGEDUC", `${label}: OFICIAL_IGEDUC exige board=IGEDUC`);
  }
  assert(!/anulad/i.test(JSON.stringify(source)), `${label}: questão anulada não pode ser adicionada`);

  const ref = normalizeRef(source.question_ref);
  assert(ref, `${label}: question_ref vazio`);
  assert(!existingOfficialRefs.has(ref), `${label}: referência oficial duplicada (${ref})`);

  const expectedAnswer = String(source.definitive_answer ?? "").trim().toUpperCase();
  if (expectedAnswer) {
    const correctIndex = q.options.findIndex((option) => option.is_correct);
    const actualAnswer = String.fromCharCode(65 + correctIndex);
    assert(expectedAnswer === actualAnswer, `${label}: gabarito ${actualAnswer} diverge do definitivo ${expectedAnswer}`);
  }

  const mainTopicKey = lesson.topic_keys?.[0];
  assert(mainTopicKey, `${label}: aula sem tópico principal`);

  lesson.questions.push({
    statement: q.statement,
    explanation: q.explanation,
    options: q.options,
    source,
    difficulty: q.difficulty,
    review_status: "VALIDADA",
    topic_keys: [mainTopicKey],
  });

  existingOfficialRefs.add(ref);
  added += 1;
}

const finalQuestions = manifest.subjects.flatMap((subject) => subject.lessons.flatMap((lesson) => lesson.questions));
assert(finalQuestions.length === baselineCount + added, "Modo aditivo violado: contagem final não corresponde à base + adições");
assert(finalQuestions.length >= baselineCount, "Modo aditivo violado: houve redução de questões");

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(JSON.stringify({
  mode: additions.mode,
  baselineQuestions: baselineCount,
  officialQuestionsAdded: added,
  finalQuestions: finalQuestions.length,
  preservedBaseline: finalQuestions.length >= baselineCount,
}, null, 2));
