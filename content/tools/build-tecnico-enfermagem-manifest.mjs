#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { questionSource } from "./question-source.mjs";

const root = process.cwd();
const stagingDir = path.join(root, "content", "staging");
const curriculumFile = path.join(root, "content", "tecnico-enfermagem-trindade-pe-2026-curriculum.json");
const outputFile = path.join(root, "content", "tecnico-enfermagem-trindade-pe-2026-v3.json");

function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function resolveStagingFile(stagingFile) {
  return stagingFile.startsWith("content/") ? path.join(root, stagingFile) : path.join(stagingDir, stagingFile);
}

async function loadJSON(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

async function buildSubject(subject) {
  const topics = subject.topics.map((topic) => ({
    key: `edital-${String(topic.position).padStart(2, "0")}`,
    title: topic.title,
    position: topic.position,
  }));
  const childKeys = new Map();
  let nextTopicPosition = topics.length + 1;
  const lessons = [];

  for (const topic of subject.topics) {
    assert(topic.staging_file, `${subject.title} tópico ${topic.position} (${topic.title}): sem staging_file`);
    const file = resolveStagingFile(topic.staging_file);
    const unit = await loadJSON(file);
    assert(unit.lesson?.content_markdown?.trim(), `${topic.staging_file}: teoria vazia`);
    assert(Array.isArray(unit.lesson?.questions) && unit.lesson.questions.length > 0, `${topic.staging_file}: sem questões`);
    const mainKey = `edital-${String(topic.position).padStart(2, "0")}`;

    const questions = unit.lesson.questions.map((question, questionIndex) => {
      assert(question.options?.length === 5, `${topic.staging_file}: questão ${questionIndex + 1} não possui 5 alternativas`);
      assert(question.options.filter((option) => option.is_correct).length === 1, `${topic.staging_file}: questão ${questionIndex + 1} sem gabarito único`);
      assert(["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty), `${topic.staging_file}: dificuldade inválida`);
      assert(["OFICIAL_IGEDUC", "OFICIAL_OUTRA_BANCA", "INEDITA_APROVA_VALIDADA", "LEGADO_NAO_OFICIAL"].includes(question.source_type), `${topic.staging_file}: fonte inválida`);

      const tagKeys = [];
      for (const rawTag of question.topic_tags ?? []) {
        const title = String(rawTag).trim();
        if (!title) continue;
        const mapKey = `${mainKey}|${title.toLocaleLowerCase("pt-BR")}`;
        if (!childKeys.has(mapKey)) {
          const base = slugify(title) || "tag";
          let key = `${mainKey}-${base}`;
          let suffix = 2;
          while (topics.some((existing) => existing.key === key)) key = `${mainKey}-${base}-${suffix++}`;
          childKeys.set(mapKey, key);
          topics.push({ key, parent_key: mainKey, title, position: nextTopicPosition++ });
        }
        tagKeys.push(childKeys.get(mapKey));
      }

      return {
        statement: question.statement,
        explanation: question.explanation,
        options: question.options,
        source: questionSource(question),
        difficulty: question.difficulty,
        review_status: "VALIDADA",
        topic_keys: [mainKey, ...new Set(tagKeys)],
      };
    });

    lessons.push({
      title: unit.lesson.title,
      position: topic.position,
      content_markdown: unit.lesson.content_markdown,
      topic_keys: [mainKey],
      questions,
    });
  }

  return { title: subject.title, position: subject.position, topics, lessons };
}

const curriculum = await loadJSON(curriculumFile);
assert(curriculum.status?.startsWith("EDITORIAL_COMPLETE"), `status inesperado no curriculum: ${curriculum.status}`);

const subjects = [];
for (const subject of curriculum.subjects) subjects.push(await buildSubject(subject));

const totals = subjects.reduce((acc, subject) => {
  acc.subjects++;
  acc.topics += subject.topics.length;
  acc.lessons += subject.lessons.length;
  for (const lesson of subject.lessons) {
    acc.questions += lesson.questions.length;
    acc.options += lesson.questions.reduce((sum, question) => sum + question.options.length, 0);
  }
  return acc;
}, { subjects: 0, topics: 0, lessons: 0, questions: 0, options: 0 });

assert(totals.subjects === 4, `esperadas 4 disciplinas, encontradas ${totals.subjects}`);
assert(totals.lessons === 59, `esperadas 59 aulas, encontradas ${totals.lessons}`);
assert(totals.questions === 590, `esperadas 590 questões, encontradas ${totals.questions}`);
assert(totals.options === 2950, `esperadas 2950 alternativas, encontradas ${totals.options}`);

const manifest = {
  schema_version: 3,
  course: {
    title: "Preparação Técnico de Enfermagem — Trindade/PE 2026",
    slug: "tecnico-enfermagem-trindade-pe-2026",
    description: "Curso completo conforme o Edital nº 001/2026 de Trindade/PE para o cargo de Técnico de Enfermagem, com Língua Portuguesa, Informática, Conhecimentos Profissionais de Técnico de Enfermagem e Saúde Pública.",
    is_published: false,
    module_slug: "tecnico-enfermagem",
  },
  subjects,
};

await writeFile(outputFile, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(`Manifesto v3 gerado: ${totals.subjects} disciplinas, ${totals.topics} tópicos, ${totals.lessons} aulas, ${totals.questions} questões e ${totals.options} alternativas.`);
console.log(path.relative(root, outputFile));
