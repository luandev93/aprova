#!/usr/bin/env node

import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const stagingDir = path.join(root, "content", "staging");
const outputFile = path.join(root, "content", "agente-endemias-trindade-pe-2026-v3.json");

const groups = [
  { prefix: "portugues-", title: "Língua Portuguesa", position: 1, expectedLessons: 14 },
  { prefix: "informatica-", title: "Informática", position: 2, expectedLessons: 15 },
  {
    prefix: "ace-profissionais-",
    title: "Conhecimentos Profissionais — Agente de Combate às Endemias",
    position: 3,
    expectedLessons: 20,
  },
  { prefix: "saude-publica-", title: "Saúde Pública", position: 4, expectedLessons: 15 },
];

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function loadGroup(group, files) {
  const selected = files.filter((name) => name.startsWith(group.prefix) && name.endsWith(".json"));
  const units = await Promise.all(selected.map(async (name) => {
    const parsed = JSON.parse(await readFile(path.join(stagingDir, name), "utf8"));
    assert(parsed.curriculum?.discipline === group.title, `${name}: disciplina inesperada`);
    assert(Number.isInteger(parsed.curriculum?.position), `${name}: posição curricular inválida`);
    assert(parsed.lesson?.content_markdown?.trim(), `${name}: teoria vazia`);
    assert(Array.isArray(parsed.lesson?.questions) && parsed.lesson.questions.length > 0, `${name}: sem questões`);
    return { name, ...parsed };
  }));

  units.sort((a, b) => a.curriculum.position - b.curriculum.position);
  assert(units.length === group.expectedLessons, `${group.title}: esperadas ${group.expectedLessons} aulas, encontradas ${units.length}`);
  assert(new Set(units.map((unit) => unit.curriculum.position)).size === units.length, `${group.title}: posições duplicadas`);
  units.forEach((unit, index) => assert(unit.curriculum.position === index + 1, `${unit.name}: sequência curricular descontínua`));

  const topics = [];
  const lessons = [];
  let nextTopicPosition = units.length + 1;

  for (const unit of units) {
    const mainKey = `edital-${String(unit.curriculum.position).padStart(2, "0")}`;
    topics.push({ key: mainKey, title: unit.curriculum.topic, position: unit.curriculum.position });

    const tagKeyByTitle = new Map();
    for (const question of unit.lesson.questions) {
      for (const tag of question.topic_tags ?? []) {
        const title = String(tag).trim();
        if (!title || title.toLocaleLowerCase("pt-BR") === unit.curriculum.topic.toLocaleLowerCase("pt-BR")) continue;
        if (!tagKeyByTitle.has(title)) {
          const base = slugify(title) || "tag";
          let key = `${mainKey}-${base}`;
          let suffix = 2;
          while (topics.some((topic) => topic.key === key)) key = `${mainKey}-${base}-${suffix++}`;
          tagKeyByTitle.set(title, key);
          topics.push({ key, parent_key: mainKey, title, position: nextTopicPosition++ });
        }
      }
    }

    const questions = unit.lesson.questions.map((question, index) => {
      assert(question.options?.length === 5, `${unit.name}: questão ${index + 1} não possui 5 alternativas`);
      assert(question.options.filter((option) => option.is_correct).length === 1, `${unit.name}: questão ${index + 1} sem gabarito único`);
      assert(["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty), `${unit.name}: dificuldade inválida`);
      assert(question.explanation?.trim(), `${unit.name}: questão ${index + 1} sem explicação`);
      const tagKeys = (question.topic_tags ?? [])
        .map((tag) => tagKeyByTitle.get(String(tag).trim()))
        .filter(Boolean);
      return {
        statement: question.statement,
        explanation: question.explanation,
        options: question.options,
        source: { source_type: question.source_type },
        difficulty: question.difficulty,
        review_status: "VALIDADA",
        topic_keys: [mainKey, ...new Set(tagKeys)],
      };
    });

    lessons.push({
      title: unit.lesson.title,
      position: unit.curriculum.position,
      content_markdown: unit.lesson.content_markdown,
      topic_keys: [mainKey],
      questions,
    });
  }

  return { title: group.title, position: group.position, topics, lessons };
}

const files = await readdir(stagingDir);
const subjects = [];
for (const group of groups) subjects.push(await loadGroup(group, files));

const totals = subjects.reduce((acc, subject) => {
  acc.subjects += 1;
  acc.topics += subject.topics.length;
  acc.lessons += subject.lessons.length;
  for (const lesson of subject.lessons) {
    acc.questions += lesson.questions.length;
    acc.options += lesson.questions.reduce((sum, question) => sum + question.options.length, 0);
  }
  return acc;
}, { subjects: 0, topics: 0, lessons: 0, questions: 0, options: 0 });

assert(totals.subjects === 4, `esperadas 4 disciplinas, encontradas ${totals.subjects}`);
assert(totals.lessons === 64, `esperadas 64 aulas, encontradas ${totals.lessons}`);
assert(totals.questions === 640, `esperadas 640 questões, encontradas ${totals.questions}`);
assert(totals.options === 3200, `esperadas 3200 alternativas, encontradas ${totals.options}`);

const manifest = {
  schema_version: 3,
  course: {
    title: "Preparação Agente de Combate às Endemias — Trindade-PE 2026",
    slug: "agente-endemias-trindade-pe-2026",
    description: "Curso completo conforme o Edital nº 001/2026 de Trindade/PE, com Português, Informática, Conhecimentos Profissionais de ACE e Saúde Pública.",
    is_published: false,
    module_slug: "ace",
  },
  subjects,
};

await writeFile(outputFile, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(
  `Manifesto v3 de ACE gerado: ${totals.subjects} disciplinas, ${totals.topics} tópicos, ${totals.lessons} aulas, ${totals.questions} questões e ${totals.options} alternativas.`,
);
console.log(path.relative(root, outputFile));
