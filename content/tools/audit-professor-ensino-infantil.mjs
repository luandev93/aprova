#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const manifest = JSON.parse(await readFile(path.join(contentDir, "professor-ensino-infantil-trindade-pe-2026-v3.json"), "utf8"));
const curriculum = JSON.parse(await readFile(path.join(contentDir, "professor-ensino-infantil-trindade-pe-2026-curriculum.json"), "utf8"));
const professionalBank = JSON.parse(await readFile(path.join(contentDir, "professor-ensino-infantil", "profissionais-bank.json"), "utf8"));
const pedagogicalSupplement = JSON.parse(await readFile(path.join(contentDir, "professor-ensino-infantil", "pedagogicos-supplement.json"), "utf8"));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function norm(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

function rootTopic(subject, key) {
  const map = new Map((subject.topics ?? []).map((topic) => [topic.key, topic]));
  let current = map.get(key);
  const seen = new Set();
  while (current?.parent_key) {
    assert(!seen.has(current.key), `${subject.title}: ciclo em tópicos`);
    seen.add(current.key);
    current = map.get(current.parent_key);
  }
  return current;
}

assert(manifest.schema_version === 3, "schema_version inválido");
assert(manifest.course?.slug === curriculum.course_slug, "course.slug divergente");
assert(manifest.course?.module_slug === "professor-ensino-infantil", "module_slug inválido");
assert(manifest.subjects?.length === 4, "esperadas quatro disciplinas");
assert(manifest.subjects.reduce((sum, s) => sum + (s.lessons?.length ?? 0), 0) === 66, "esperadas 66 aulas");

const expectedCounts = new Map([["Língua Portuguesa",15],["Legislação para Professores",11],["Conhecimentos Profissionais",20],["Conhecimentos Pedagógicos",20]]);
const ids = new Set();
const statements = new Set();
const positions = { A: 0, B: 0, C: 0, D: 0, E: 0 };
let totalQuestions = 0;
let curatedQuestions = 0;
let officialQuestions = 0;

for (const subject of manifest.subjects) {
  const roots = (subject.topics ?? []).filter((topic) => !topic.parent_key);
  assert(roots.length === expectedCounts.get(subject.title), `${subject.title}: quantidade de tópicos oficiais divergente`);
  assert((subject.lessons ?? []).length === expectedCounts.get(subject.title), `${subject.title}: quantidade de aulas divergente`);
  for (const lesson of subject.lessons ?? []) {
    assert(lesson.content_markdown?.trim(), `${subject.title}/${lesson.title}: teoria vazia`);
    assert((lesson.questions ?? []).length >= 10, `${subject.title}/${lesson.title}: menos de 10 questões`);
    for (const question of lesson.questions ?? []) {
      totalQuestions += 1;
      assert(question.statement?.trim(), `${lesson.title}: enunciado vazio`);
      assert(question.explanation?.trim(), `${lesson.title}: explicação vazia`);
      assert(Array.isArray(question.options) && question.options.length === 5, `${lesson.title}: questão sem 5 alternativas`);
      assert(question.options.filter((option) => option.is_correct).length === 1, `${lesson.title}: gabarito não único`);
      assert(new Set(question.options.map((option) => norm(option.body))).size === 5, `${lesson.title}: alternativas duplicadas`);
      const statementKey = norm(question.statement);
      assert(!statements.has(statementKey), `enunciado duplicado: ${question.statement}`);
      statements.add(statementKey);
      if (question.id) {
        assert(!ids.has(question.id), `id duplicado: ${question.id}`);
        ids.add(question.id);
      }
      const notes = String(question.source?.notes ?? "");
      if (notes.includes("[AUTORIA_CURADA:prof-infantil-")) {
        curatedQuestions += 1;
        assert(question.difficulty === "DIFICIL", `${lesson.title}: questão curada não DIFICIL`);
        const correct = question.options.find((option) => option.is_correct);
        positions[String.fromCharCode(64 + Number(correct.position))] += 1;
      }
      if (question.source?.source_type?.startsWith("OFICIAL_")) officialQuestions += 1;
      const root = rootTopic(subject, question.topic_keys?.[0]);
      assert(root, `${lesson.title}: questão sem tópico-raiz válido`);
    }
  }
}

const professional = manifest.subjects.find((subject) => subject.title === "Conhecimentos Profissionais");
for (const bankLesson of professionalBank.lessons) {
  const lesson = professional.lessons.find((candidate) => candidate.position === bankLesson.topic_position);
  assert(lesson, `aula profissional ausente: ${bankLesson.title}`);
  const theory = norm(lesson.content_markdown);
  for (const point of bankLesson.core_points) assert(theory.includes(norm(point)), `${bankLesson.title}: teoria não contém ponto necessário: ${point}`);
  const curated = (lesson.questions ?? []).filter((q) => String(q.source?.notes ?? "").includes(`[AUTORIA_CURADA:prof-infantil-prof-${String(bankLesson.topic_position).padStart(2,"0")}]`));
  assert(curated.length === 10, `${bankLesson.title}: esperadas 10 questões profissionais curadas, encontradas ${curated.length}`);
  const allowedCorrect = bankLesson.core_points.map(norm);
  for (const question of curated) {
    const correct = norm(question.options.find((option) => option.is_correct)?.body);
    assert(allowedCorrect.some((point) => correct.startsWith(point)), `${bankLesson.title}: gabarito não está apoiado diretamente na teoria`);
  }
}

const pedagogy = manifest.subjects.find((subject) => subject.title === "Conhecimentos Pedagógicos");
for (const supplement of pedagogicalSupplement.lessons) {
  const lesson = pedagogy.lessons.find((candidate) => candidate.position === supplement.topic_position);
  assert(lesson, `aula pedagógica ausente: ${supplement.title}`);
  assert(norm(lesson.content_markdown).includes(norm(supplement.addendum_markdown)), `${supplement.title}: aprofundamento não materializado`);
}

assert(curatedQuestions >= 200, `esperadas pelo menos 200 questões curadas, encontradas ${curatedQuestions}`);
const curatedTotal = Object.values(positions).reduce((a,b) => a+b,0);
for (const [letter, count] of Object.entries(positions)) {
  assert(curatedTotal === 0 || count / curatedTotal <= 0.30, `gabarito ${letter} excede 30% da camada curada`);
}

console.log(JSON.stringify({
  status: "PASS",
  course_slug: manifest.course.slug,
  subjects: manifest.subjects.length,
  lessons: 66,
  questions: totalQuestions,
  curated_questions: curatedQuestions,
  official_questions: officialQuestions,
  correct_option_distribution_curated: positions,
  lesson_theory_support: "PASS"
}, null, 2));
