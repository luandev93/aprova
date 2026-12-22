#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { questionSource } from "./question-source.mjs";

const root = process.cwd();
const stagingDir = path.join(root, "content", "staging");
const outputFile = path.join(root, "content", "enfermeiro-trindade-pe-2026-v3.json");

const portugueseUnits = [
  [1, "portugues-02-interpretacao-textos.json"],
  [1, "portugues-03-coerencia-textual.json"],
  [1, "portugues-04-coesao-textual.json"],
  [1, "portugues-13-tipos-generos-textuais.json"],
  [1, "enfermeiro-portugues-01-interpretacao-analise-textual.json"],
  [2, "enfermeiro-portugues-02-redacao-oficial.json"],
  [3, "portugues-05-concordancia-nominal.json"],
  [3, "portugues-06-concordancia-verbal.json"],
  [3, "portugues-07-emprego-crase.json"],
  [3, "portugues-09-pontuacao.json"],
  [3, "portugues-10-regencia-nominal.json"],
  [3, "portugues-11-regencia-verbal.json"],
];

const healthSlugs = [
  "atencao-primaria-saude",
  "determinantes-sociais-saude",
  "epidemiologia-basica",
  "educacao-em-saude",
  "humanizacao-atendimento-saude",
  "modelos-atencao-saude",
  "participacao-controle-social-saude",
  "politicas-publicas-saude",
  "prevencao-promocao-saude",
  "programas-saude-publica",
  "rede-atencao-saude",
  "sistema-unico-saude-sus",
  "vigilancia-ambiental-saude",
  "vigilancia-epidemiologica",
  "vigilancia-sanitaria",
];

function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function loadJSON(name) {
  return JSON.parse(await readFile(path.join(stagingDir, name), "utf8"));
}

function namesFromCurriculum(subject, prefix) {
  return subject.topics.map((topic) => [
    topic.position,
    topic.staging_file ?? `${prefix}${String(topic.position).padStart(2, "0")}-${healthSlugs[topic.position - 1]}.json`,
  ]);
}

async function buildSubject(spec) {
  const topics = spec.topicTitles.map((title, index) => ({
    key: `edital-${String(index + 1).padStart(2, "0")}`,
    title,
    position: index + 1,
  }));
  const childKeys = new Map();
  let nextTopicPosition = topics.length + 1;
  const lessons = [];

  for (const [lessonIndex, [topicPosition, file]] of spec.units.entries()) {
    const unit = await loadJSON(file);
    assert(unit.lesson?.content_markdown?.trim(), `${file}: teoria vazia`);
    assert(Array.isArray(unit.lesson?.questions) && unit.lesson.questions.length > 0, `${file}: sem questões`);
    const mainKey = `edital-${String(topicPosition).padStart(2, "0")}`;

    const questions = unit.lesson.questions.map((question, questionIndex) => {
      assert(question.options?.length === 5, `${file}: questão ${questionIndex + 1} não possui 5 alternativas`);
      assert(question.options.filter((option) => option.is_correct).length === 1, `${file}: questão ${questionIndex + 1} sem gabarito único`);
      assert(["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty), `${file}: dificuldade inválida`);
      assert(["OFICIAL_IGEDUC", "OFICIAL_OUTRA_BANCA", "INEDITA_APROVA_VALIDADA", "LEGADO_NAO_OFICIAL"].includes(question.source_type), `${file}: fonte inválida`);

      const tagKeys = [];
      for (const rawTag of question.topic_tags ?? []) {
        const title = String(rawTag).trim();
        if (!title) continue;
        const mapKey = `${mainKey}|${title.toLocaleLowerCase("pt-BR")}`;
        if (!childKeys.has(mapKey)) {
          const base = slugify(title) || "tag";
          let key = `${mainKey}-${base}`;
          let suffix = 2;
          while (topics.some((topic) => topic.key === key)) key = `${mainKey}-${base}-${suffix++}`;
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
      position: lessonIndex + 1,
      content_markdown: unit.lesson.content_markdown,
      topic_keys: [mainKey],
      questions,
    });
  }

  return { title: spec.title, position: spec.position, topics, lessons };
}

const curriculum = await loadJSON("../enfermeiro-trindade-pe-2026-curriculum.json");
const [portuguese, legislation, professional, publicHealth] = curriculum.subjects;
const specs = [
  {
    title: portuguese.title,
    position: portuguese.position,
    topicTitles: portuguese.topics.map((topic) => topic.title),
    units: portugueseUnits,
  },
  {
    title: legislation.title,
    position: legislation.position,
    topicTitles: legislation.topics.map((topic) => topic.title),
    units: namesFromCurriculum(legislation, ""),
  },
  {
    title: professional.title,
    position: professional.position,
    topicTitles: professional.topics.map((topic) => topic.title),
    units: namesFromCurriculum(professional, ""),
  },
  {
    title: publicHealth.title,
    position: publicHealth.position,
    topicTitles: publicHealth.topics.map((topic) => topic.title),
    units: namesFromCurriculum(publicHealth, "saude-publica-"),
  },
];

const subjects = [];
for (const spec of specs) subjects.push(await buildSubject(spec));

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
assert(totals.lessons === 57, `esperadas 57 aulas, encontradas ${totals.lessons}`);
// Piso, não igualdade: a política de conteúdo é aditiva, então o risco a
// barrar é perda. Crescer acima do piso é esperado quando camadas novas de
// questões entram no staging compartilhado.
assert(totals.questions >= 574, `esperadas ao menos 574 questões, encontradas ${totals.questions}`);
assert(totals.options === totals.questions * 5, `esperadas ${totals.questions * 5} alternativas, encontradas ${totals.options}`);

const manifest = {
  schema_version: 3,
  course: {
    title: "Preparação Enfermeiro — Banca Instituto IGEDUC",
    slug: "enfermeiro-trindade-pe-2026",
    description: "Curso completo conforme o Edital nº 001/2026 de Trindade/PE para os cargos de Enfermeiro da Atenção Básica, Atenção Primária à Saúde e Plantonista, com Língua Portuguesa, Legislação em Saúde, Conhecimentos Profissionais de Enfermagem e Saúde Pública.",
    is_published: false,
    module_slug: "enfermeiro",
  },
  subjects,
};

await writeFile(outputFile, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(`Manifesto v3 gerado: ${totals.subjects} disciplinas, ${totals.topics} tópicos, ${totals.lessons} aulas, ${totals.questions} questões e ${totals.options} alternativas.`);
console.log(path.relative(root, outputFile));
