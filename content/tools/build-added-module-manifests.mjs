#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");

const configs = [
  {
    courseSlug: "agente-endemias-trindade-pe-2026",
    curriculum: "agente-endemias-trindade-pe-2026-curriculum.json",
    sourceDir: path.join(contentDir, "module-source", "ace"),
    output: "agente-endemias-trindade-pe-2026-v3.json",
    // O módulo criado pela migration 000017 e já existente em produção é
    // "agente-endemias". Gerar "ace" aqui faz a importação falhar com
    // "module slug does not exist".
    moduleSlug: "agente-endemias",
  },
  {
    courseSlug: "farmaceutico-trindade-pe-2026",
    curriculum: "farmaceutico-trindade-pe-2026-curriculum.json",
    sourceDir: path.join(contentDir, "module-source", "farmaceutico"),
    output: "farmaceutico-trindade-pe-2026-v3.json",
    moduleSlug: "farmaceutico",
  },
  {
    courseSlug: "tecnico-enfermagem-trindade-pe-2026",
    curriculum: "tecnico-enfermagem-trindade-pe-2026-curriculum.json",
    sourceDir: path.join(contentDir, "module-source", "tecnico-enfermagem"),
    output: "tecnico-enfermagem-trindade-pe-2026-v3.json",
    moduleSlug: "tecnico-enfermagem",
  },
  {
    courseSlug: "guarda-civil-municipal-trindade-pe-2026",
    curriculum: "guarda-civil-municipal-trindade-pe-2026-curriculum.json",
    sourceDir: path.join(contentDir, "module-source", "guarda-civil-municipal"),
    output: "guarda-civil-municipal-trindade-pe-2026-v3.json",
    moduleSlug: "guarda-civil-municipal",
  },
];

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

function slugify(value) {
  return normalize(value).replace(/\s+/g, "-") || "tag";
}

function sourceFor(question) {
  if (question.source && typeof question.source === "object") {
    return {
      ...question.source,
      source_type: question.source.source_type ?? question.source_type ?? "INEDITA_APROVA_VALIDADA",
    };
  }
  return { source_type: question.source_type ?? "INEDITA_APROVA_VALIDADA" };
}

async function frozenSlugs() {
  try {
    const baseline = JSON.parse(await readFile(path.join(contentDir, "question-expansion-baseline.json"), "utf8"));
    return new Set((baseline.modules ?? []).map((module) => module.course_slug));
  } catch (error) {
    if (error?.code === "ENOENT") return new Set();
    throw error;
  }
}

async function validateFrozenManifest(config) {
  const manifest = JSON.parse(await readFile(path.join(contentDir, config.output), "utf8"));
  assert(manifest.schema_version === 3, `${config.output}: schema_version inválido`);
  assert(manifest.course?.slug === config.courseSlug, `${config.output}: course.slug divergente`);
  return {
    course_slug: config.courseSlug,
    output: config.output,
    status: "PRESERVED_FROZEN_BASELINE",
    subjects: manifest.subjects?.length ?? 0,
    lessons: (manifest.subjects ?? []).reduce((sum, subject) => sum + (subject.lessons?.length ?? 0), 0),
    questions: (manifest.subjects ?? []).reduce((sum, subject) => sum + (subject.lessons ?? []).reduce((subtotal, lesson) => subtotal + (lesson.questions?.length ?? 0), 0), 0),
  };
}

async function buildModule(config) {
  const curriculum = JSON.parse(await readFile(path.join(contentDir, config.curriculum), "utf8"));
  assert(curriculum.course_slug === config.courseSlug, `${config.curriculum}: course_slug inesperado`);
  assert(Array.isArray(curriculum.subjects) && curriculum.subjects.length > 0, `${config.courseSlug}: currículo sem disciplinas`);

  const subjects = [];
  const seenSourceFiles = new Set();
  let totalLessons = 0;
  let totalQuestions = 0;
  let totalOptions = 0;

  for (const curriculumSubject of [...curriculum.subjects].sort((a, b) => a.position - b.position)) {
    const topics = [];
    const lessons = [];
    const units = [];

    for (const curriculumTopic of [...(curriculumSubject.topics ?? [])].sort((a, b) => a.position - b.position)) {
      assert(curriculumTopic.staging_file, `${config.courseSlug}/${curriculumSubject.title}/${curriculumTopic.title}: staging_file ausente`);
      const basename = path.basename(curriculumTopic.staging_file);
      const sourcePath = path.join(config.sourceDir, basename);
      assert(!seenSourceFiles.has(sourcePath), `${config.courseSlug}: staging reutilizado duas vezes: ${basename}`);
      seenSourceFiles.add(sourcePath);
      const unit = JSON.parse(await readFile(sourcePath, "utf8"));

      assert(
        normalize(unit.curriculum?.discipline) === normalize(curriculumSubject.title),
        `${config.courseSlug}/${basename}: disciplina divergente (${unit.curriculum?.discipline})`,
      );
      assert(
        normalize(unit.curriculum?.topic) === normalize(curriculumTopic.title),
        `${config.courseSlug}/${basename}: tópico divergente (${unit.curriculum?.topic})`,
      );
      assert(unit.lesson?.content_markdown?.trim(), `${config.courseSlug}/${basename}: teoria vazia`);
      assert(Array.isArray(unit.lesson?.questions) && unit.lesson.questions.length > 0, `${config.courseSlug}/${basename}: sem questões`);
      units.push({ curriculumTopic, basename, unit });
    }

    assert(units.length === (curriculumSubject.topics ?? []).length, `${config.courseSlug}/${curriculumSubject.title}: cobertura incompleta`);

    for (const { curriculumTopic, basename, unit } of units) {
      const mainKey = `edital-${String(curriculumTopic.position).padStart(2, "0")}`;
      topics.push({ key: mainKey, title: curriculumTopic.title, position: curriculumTopic.position });

      const tagKeyByTitle = new Map();
      let childPosition = 1;
      for (const question of unit.lesson.questions) {
        for (const rawTag of question.topic_tags ?? []) {
          const title = String(rawTag).trim();
          if (!title || normalize(title) === normalize(curriculumTopic.title)) continue;
          if (tagKeyByTitle.has(title)) continue;
          const base = `${mainKey}-${slugify(title)}`;
          let key = base;
          let suffix = 2;
          while (topics.some((topic) => topic.key === key)) key = `${base}-${suffix++}`;
          tagKeyByTitle.set(title, key);
          topics.push({
            key,
            parent_key: mainKey,
            title,
            position: 1000 + curriculumTopic.position * 100 + childPosition++,
          });
        }
      }

      const questions = unit.lesson.questions.map((question, index) => {
        assert(question.statement?.trim(), `${config.courseSlug}/${basename}: questão ${index + 1} sem enunciado`);
        assert(question.explanation?.trim(), `${config.courseSlug}/${basename}: questão ${index + 1} sem explicação`);
        assert(Array.isArray(question.options) && question.options.length === 5, `${config.courseSlug}/${basename}: questão ${index + 1} não possui 5 alternativas`);
        assert(question.options.filter((option) => option.is_correct).length === 1, `${config.courseSlug}/${basename}: questão ${index + 1} sem gabarito único`);
        assert(["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty), `${config.courseSlug}/${basename}: questão ${index + 1} com dificuldade inválida`);

        const tagKeys = [...new Set((question.topic_tags ?? [])
          .map((tag) => tagKeyByTitle.get(String(tag).trim()))
          .filter(Boolean))];
        totalQuestions += 1;
        totalOptions += question.options.length;
        return {
          statement: question.statement,
          explanation: question.explanation,
          options: question.options,
          source: sourceFor(question),
          difficulty: question.difficulty,
          review_status: "VALIDADA",
          topic_keys: [mainKey, ...tagKeys],
        };
      });

      lessons.push({
        title: unit.lesson.title,
        position: curriculumTopic.position,
        content_markdown: unit.lesson.content_markdown,
        topic_keys: [mainKey],
        questions,
      });
      totalLessons += 1;
    }

    subjects.push({
      title: curriculumSubject.title,
      position: curriculumSubject.position,
      topics,
      lessons,
    });
  }

  assert(totalLessons === curriculum.subjects.reduce((sum, subject) => sum + (subject.topics?.length ?? 0), 0), `${config.courseSlug}: total de aulas não cobre o currículo`);
  assert(totalQuestions > 0 && totalOptions === totalQuestions * 5, `${config.courseSlug}: banco de questões inválido`);

  const manifest = {
    schema_version: 3,
    course: {
      title: curriculum.title,
      slug: config.courseSlug,
      description: "Curso completo conforme o Edital nº 001/2026 de Trindade/PE. Conteúdo congelado para auditoria e expansão aditiva de questões difíceis.",
      is_published: false,
      module_slug: config.moduleSlug,
    },
    subjects,
  };

  const outputPath = path.join(contentDir, config.output);
  await writeFile(outputPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  return {
    course_slug: config.courseSlug,
    output: config.output,
    status: "BUILT_FOR_BASELINE_FREEZE",
    subjects: subjects.length,
    lessons: totalLessons,
    questions: totalQuestions,
    options: totalOptions,
  };
}

const frozen = await frozenSlugs();
const reports = [];
for (const config of configs) {
  if (frozen.has(config.courseSlug)) reports.push(await validateFrozenManifest(config));
  else reports.push(await buildModule(config));
}
console.log(JSON.stringify({ status: "PASS", modules: reports }, null, 2));
