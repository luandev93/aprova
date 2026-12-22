#!/usr/bin/env node

import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { questionSource } from "./question-source.mjs";

const root = process.cwd();
const stagingDir = path.join(root, "content", "staging");
const outputFile = path.join(root, "content", "acs-trindade-pe-2026-v3.json");

const groups = [
  { prefix: "portugues-", title: "Língua Portuguesa", position: 1 },
  { prefix: "informatica-", title: "Informática", position: 2 },
  { prefix: "acs-profissionais-", title: "Conhecimentos Profissionais — Agente Comunitário de Saúde", position: 3 },
  { prefix: "saude-publica-", title: "Saúde Pública", position: 4 },
];

// Explicit núcleo of Língua Portuguesa per the edital's general section
// II.F (page 50) applicable to ACS — the only 9 topics expressly named
// there. Any other portugues-* staging file (regência nominal, regência
// verbal, significação de palavras, tipos e gêneros textuais, emprego e
// colocação de pronomes) is real, reusable content, but is NOT part of the
// edital's expressed core: build-acs-manifest tags it COMPLEMENTAR instead
// of dropping it, so it stays studyable without inflating official coverage
// or taking a slot in the weighted simulado's 10 official Português
// questions (see selectRandomQuestionIDs's officialOnly filter).
const OFFICIAL_PORTUGUES_TOPICS = new Set([
  "Acentuação gráfica",
  "Análise e interpretação de textos",
  "Coerência textual",
  "Coesão textual",
  "Concordância nominal",
  "Concordância verbal",
  "Emprego da crase",
  "Ortografia oficial",
  "Pontuação",
]);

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
    const fullPath = path.join(stagingDir, name);
    const parsed = JSON.parse(await readFile(fullPath, "utf8"));
    assert(parsed.curriculum?.discipline === group.title, `${name}: disciplina inesperada`);
    assert(Number.isInteger(parsed.curriculum?.position), `${name}: posição curricular inválida`);
    assert(parsed.lesson?.content_markdown?.trim(), `${name}: teoria vazia`);
    assert(Array.isArray(parsed.lesson?.questions) && parsed.lesson.questions.length > 0, `${name}: sem questões`);
    return { name, ...parsed };
  }));

  units.sort((a, b) => a.curriculum.position - b.curriculum.position);
  assert(units.length > 0, `${group.title}: nenhum arquivo encontrado`);
  assert(new Set(units.map((unit) => unit.curriculum.position)).size === units.length, `${group.title}: posições duplicadas`);

  const topics = [];
  const lessons = [];
  let nextTopicPosition = units.length + 1;

  for (const unit of units) {
    const mainKey = `edital-${String(unit.curriculum.position).padStart(2, "0")}`;
    const unitPriority = group.title === "Língua Portuguesa" && !OFFICIAL_PORTUGUES_TOPICS.has(unit.curriculum.topic)
      ? "COMPLEMENTAR"
      : "OFICIAL";
    topics.push({
      key: mainKey,
      title: unit.curriculum.topic,
      position: unit.curriculum.position,
      priority: unitPriority,
    });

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
          topics.push({
            key,
            parent_key: mainKey,
            title,
            position: nextTopicPosition++,
            priority: unitPriority,
          });
        }
      }
    }

    const questions = unit.lesson.questions.map((question, index) => {
      assert(question.options?.length === 5, `${unit.name}: questão ${index + 1} não possui 5 alternativas`);
      assert(question.options.filter((option) => option.is_correct).length === 1, `${unit.name}: questão ${index + 1} sem gabarito único`);
      assert(["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty), `${unit.name}: dificuldade inválida`);
      const tagKeys = (question.topic_tags ?? [])
        .map((tag) => tagKeyByTitle.get(String(tag).trim()))
        .filter(Boolean);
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
      position: unit.curriculum.position,
      content_markdown: unit.lesson.content_markdown,
      topic_keys: [mainKey],
      questions,
    });
  }

  return {
    title: group.title,
    position: group.position,
    topics,
    lessons,
  };
}

const files = await readdir(stagingDir);
const subjects = [];
for (const group of groups) subjects.push(await loadGroup(group, files));

const totals = subjects.reduce(
  (acc, subject) => {
    acc.subjects += 1;
    acc.topics += subject.topics.length;
    acc.lessons += subject.lessons.length;
    for (const lesson of subject.lessons) {
      acc.questions += lesson.questions.length;
      acc.options += lesson.questions.reduce((sum, question) => sum + question.options.length, 0);
    }
    return acc;
  },
  { subjects: 0, topics: 0, lessons: 0, questions: 0, options: 0 },
);

assert(totals.subjects === 4, `esperadas 4 disciplinas, encontradas ${totals.subjects}`);
assert(totals.lessons === 64, `esperadas 64 aulas, encontradas ${totals.lessons}`);
// Piso, não igualdade: a política de conteúdo é aditiva, então o risco a
// barrar é perda. Crescer acima do piso é esperado quando camadas novas de
// questões entram no staging compartilhado.
assert(totals.questions >= 651, `esperadas ao menos 651 questões, encontradas ${totals.questions}`);
assert(totals.options === totals.questions * 5, `esperadas ${totals.questions * 5} alternativas, encontradas ${totals.options}`);

// Locks the Língua Portuguesa núcleo classification against regressions:
// exactly the 9 topics of edital II.F are OFICIAL, the other 5 reusable
// lessons (regência nominal/verbal, significação de palavras, tipos e
// gêneros textuais, uso e colocação dos pronomes) stay COMPLEMENTAR.
const portugues = subjects.find((subject) => subject.title === "Língua Portuguesa");
const portuguesLessonTopics = portugues.topics.filter((topic) => !topic.parent_key);
const oficiais = portuguesLessonTopics.filter((topic) => topic.priority === "OFICIAL");
const complementares = portuguesLessonTopics.filter((topic) => topic.priority === "COMPLEMENTAR");
assert(oficiais.length === 9, `Língua Portuguesa: esperados 9 tópicos oficiais (edital II.F), encontrados ${oficiais.length}`);
assert(complementares.length === 5, `Língua Portuguesa: esperados 5 tópicos complementares, encontrados ${complementares.length}`);
assert(
  oficiais.every((topic) => OFFICIAL_PORTUGUES_TOPICS.has(topic.title)),
  "Língua Portuguesa: um tópico marcado OFICIAL não está na lista explícita do edital II.F",
);

const manifest = {
  schema_version: 3,
  course: {
    title: "Preparação ACS — Banca Instituto IGEDUC",
    slug: "acs-trindade-pe-2026",
    description: "Curso completo conforme o Edital nº 001/2026 de Trindade/PE, com Português, Informática, Conhecimentos Profissionais de ACS e Saúde Pública.",
    is_published: false,
    module_slug: "acs",
  },
  subjects,
};

await writeFile(outputFile, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(
  `Manifesto v3 gerado: ${totals.subjects} disciplinas, ${totals.topics} tópicos, ${totals.lessons} aulas, ${totals.questions} questões e ${totals.options} alternativas.`,
);
console.log(
  `Língua Portuguesa: ${oficiais.length} tópicos oficiais (edital II.F) + ${complementares.length} complementares (fora do simulado ponderado).`,
);
console.log(path.relative(root, outputFile));
