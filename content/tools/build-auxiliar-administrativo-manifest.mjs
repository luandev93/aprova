#!/usr/bin/env node

import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const courseDir = path.join(contentDir, "auxiliar-administrativo-trindade-2026");
const moduleDir = path.join(courseDir, "module-source");
const planPath = path.join(courseDir, "plan.json");

const args = process.argv.slice(2);
const validated = args.includes("--validated");

function argValue(name) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

const globalReportPath = argValue("--global-report");
const productionReportPath = argValue("--production-report");
const explicitOutput = argValue("--output");

const candidateOutput = path.join(contentDir, "auxiliar-administrativo-trindade-pe-2026-v3.candidate.json");
const releaseOutput = path.join(contentDir, "auxiliar-administrativo-trindade-pe-2026-v3.json");
const outputPath = explicitOutput
  ? path.resolve(root, explicitOutput)
  : validated ? releaseOutput : candidateOutput;

const SUBJECT_WEIGHTS = new Map([
  ["Língua Portuguesa", 20],
  ["Informática", 20],
  ["Conhecimentos Profissionais", 30],
  ["Direito Administrativo", 30],
]);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function sourceFor(question) {
  if (question.source && typeof question.source === "object") {
    return {
      ...question.source,
      source_type: question.source.source_type ?? question.source_type ?? "INEDITA_APROVA_VALIDADA",
    };
  }
  return {
    source_type: question.source_type ?? "INEDITA_APROVA_VALIDADA",
  };
}

async function requirePassingReports() {
  assert(globalReportPath, "--validated exige --global-report <json>");
  assert(productionReportPath, "--validated exige --production-report <json>");

  const globalReport = JSON.parse(await readFile(path.resolve(root, globalReportPath), "utf8"));
  const productionReport = JSON.parse(await readFile(path.resolve(root, productionReportPath), "utf8"));

  assert(globalReport.status === "PASS", `auditoria global local não está PASS: ${globalReport.status}`);
  assert(globalReport.topic_files === 59, "auditoria global não confirmou 59 tópicos");
  assert(globalReport.topical_questions === 1200, "auditoria global não confirmou 1200 questões tópicas");
  assert(globalReport.exact_collisions_with_versioned_baseline === 0, "há colisão exata no baseline versionado");
  assert(globalReport.lexical_candidates_ge_055 === 0, "há candidato lexical >= 0,55 no baseline versionado");

  assert(productionReport.status === "PASS", `auditoria contra produção não está PASS: ${productionReport.status}`);
  assert(productionReport.course_slug_collision === false, "slug do curso já existe em produção");
  assert(productionReport.exact_collisions === 0, "há colisão exata com questões de produção");
  assert(productionReport.lexical_candidates_ge_055 === 0, "há candidato lexical >= 0,55 contra produção");
  assert(productionReport.topical_questions === 1200, "auditoria de produção não confirmou as 1200 questões");
}

if (validated) await requirePassingReports();

const plan = JSON.parse(await readFile(planPath, "utf8"));
assert(plan.slug === "auxiliar-administrativo-trindade-pe-2026", "slug inesperado no plan.json");
assert(Array.isArray(plan.subjects) && plan.subjects.length === 4, "plan.json deve conter 4 disciplinas");

const sourceFiles = (await readdir(moduleDir)).filter((name) => name.endsWith(".json")).sort();
assert(sourceFiles.length === 59, `esperados 59 arquivos tópicos; encontrados ${sourceFiles.length}`);

const unitByTopic = new Map();
for (const filename of sourceFiles) {
  const unit = JSON.parse(await readFile(path.join(moduleDir, filename), "utf8"));
  const key = unit.curriculum?.topic_key;
  assert(key, `${filename}: topic_key ausente`);
  assert(!unitByTopic.has(key), `topic_key duplicado: ${key}`);
  unitByTopic.set(key, { filename, unit });
}

const subjects = [];
let totalLessons = 0;
let totalQuestions = 0;
let totalOptions = 0;
const ids = new Set();

for (let subjectIndex = 0; subjectIndex < plan.subjects.length; subjectIndex++) {
  const planSubject = plan.subjects[subjectIndex];
  const weight = SUBJECT_WEIGHTS.get(planSubject.title);
  assert(weight, `peso de prova não definido para ${planSubject.title}`);

  const topics = [];
  const lessons = [];

  for (let topicIndex = 0; topicIndex < planSubject.topics.length; topicIndex++) {
    const planTopic = planSubject.topics[topicIndex];
    const entry = unitByTopic.get(planTopic.key);
    assert(entry, `arquivo tópico ausente para ${planTopic.key}`);

    const { filename, unit } = entry;
    assert(
      normalize(unit.curriculum?.discipline) === normalize(planSubject.title),
      `${filename}: disciplina divergente`,
    );
    assert(
      normalize(unit.curriculum?.topic) === normalize(planTopic.official_title),
      `${filename}: título divergente de ${planTopic.key}`,
    );
    assert(unit.curriculum?.planned_questions === planTopic.planned_questions,
      `${planTopic.key}: meta divergente entre unidade e plan.json`);
    assert(unit.lesson?.content_markdown?.trim(), `${planTopic.key}: aula vazia`);
    assert(Array.isArray(unit.lesson?.questions), `${planTopic.key}: questions ausente`);
    assert(unit.lesson.questions.length === planTopic.planned_questions,
      `${planTopic.key}: esperado ${planTopic.planned_questions}; encontrado ${unit.lesson.questions.length}`);

    const topicPosition = topicIndex + 1;
    topics.push({
      key: planTopic.key,
      title: planTopic.official_title,
      position: topicPosition,
      priority: "OFICIAL",
    });

    const questions = unit.lesson.questions.map((question, questionIndex) => {
      assert(question.id, `${planTopic.key} questão ${questionIndex + 1}: id ausente`);
      assert(!ids.has(question.id), `id duplicado: ${question.id}`);
      ids.add(question.id);
      assert(question.statement?.trim(), `${question.id}: enunciado vazio`);
      assert(question.explanation?.trim(), `${question.id}: explicação vazia`);
      assert(["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty), `${question.id}: dificuldade inválida`);
      assert(Array.isArray(question.options) && question.options.length === 5, `${question.id}: devem existir 5 alternativas`);
      assert(question.options.filter((option) => option.is_correct).length === 1, `${question.id}: gabarito não é único`);
      assert(new Set(question.options.map((option) => option.position)).size === 5, `${question.id}: posições duplicadas`);

      totalQuestions++;
      totalOptions += 5;
      return {
        statement: question.statement,
        explanation: question.explanation,
        options: question.options
          .slice()
          .sort((a, b) => a.position - b.position)
          .map((option) => ({
            body: option.body,
            is_correct: Boolean(option.is_correct),
            position: option.position,
          })),
        source: sourceFor(question),
        difficulty: question.difficulty,
        review_status: validated ? "VALIDADA" : "PENDENTE",
        topic_keys: [planTopic.key],
      };
    });

    lessons.push({
      title: unit.lesson.title,
      position: topicPosition,
      content_markdown: unit.lesson.content_markdown,
      topic_keys: [planTopic.key],
      questions,
    });
    totalLessons++;
  }

  subjects.push({
    title: planSubject.title,
    position: subjectIndex + 1,
    exam_weight_percent: weight,
    topics,
    lessons,
  });
}

assert(totalLessons === 59, `esperadas 59 aulas; encontradas ${totalLessons}`);
assert(totalQuestions === 1200, `esperadas 1200 questões; encontradas ${totalQuestions}`);
assert(totalOptions === 6000, `esperadas 6000 alternativas; encontradas ${totalOptions}`);
assert(subjects.reduce((sum, subject) => sum + subject.exam_weight_percent, 0) === 100, "pesos não somam 100");

const expectedCounts = new Map([
  ["Língua Portuguesa", 240],
  ["Informática", 180],
  ["Conhecimentos Profissionais", 480],
  ["Direito Administrativo", 300],
]);
for (const subject of subjects) {
  const count = subject.lessons.reduce((sum, lesson) => sum + lesson.questions.length, 0);
  assert(count === expectedCounts.get(subject.title), `${subject.title}: quantidade inesperada ${count}`);
}

const manifest = {
  schema_version: 3,
  course: {
    title: plan.course,
    slug: plan.slug,
    description: "Curso completo de Auxiliar Administrativo para o Concurso Público de Trindade/PE 2026, organizado pela matriz oficial do Edital nº 001/2026.",
    is_published: false,
    module_slug: "auxiliar-administrativo",
  },
  subjects,
};

await writeFile(outputPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");

console.log(JSON.stringify({
  status: "PASS",
  mode: validated ? "RELEASE_VALIDATED" : "CANDIDATE_PENDING",
  output: path.relative(root, outputPath),
  course_slug: manifest.course.slug,
  module_slug: manifest.course.module_slug,
  published: manifest.course.is_published,
  review_status: validated ? "VALIDADA" : "PENDENTE",
  subjects: subjects.length,
  lessons: totalLessons,
  topics: subjects.reduce((sum, subject) => sum + subject.topics.length, 0),
  questions: totalQuestions,
  options: totalOptions,
  exam_weights: Object.fromEntries(subjects.map((subject) => [subject.title, subject.exam_weight_percent])),
}, null, 2));
