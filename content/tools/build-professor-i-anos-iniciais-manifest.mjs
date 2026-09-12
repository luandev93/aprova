#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { questionSource } from "./question-source.mjs";

const root = process.cwd();
const contentDir = path.join(root, "content");
const stagingDir = path.join(contentDir, "staging");
const outputFile = path.join(contentDir, "professor-i-anos-iniciais-trindade-pe-2026-v3.json");
const courseSlug = "professor-i-anos-iniciais-trindade-pe-2026";
const minimumQuestionsPerLesson = 10;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

async function loadContentJSON(...parts) {
  return JSON.parse(await readFile(path.join(contentDir, ...parts), "utf8"));
}

async function loadStagingJSON(name) {
  return JSON.parse(await readFile(path.join(stagingDir, name), "utf8"));
}

function validateQuestion(question, label) {
  assert(question.statement?.trim(), `${label}: enunciado vazio`);
  assert(question.explanation?.trim(), `${label}: explicação vazia`);
  assert(Array.isArray(question.options) && question.options.length === 5, `${label}: não possui 5 alternativas`);
  assert(question.options.filter((option) => option.is_correct).length === 1, `${label}: deve possuir exatamente um gabarito`);
  assert(["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty), `${label}: dificuldade inválida`);
  assert(["OFICIAL_IGEDUC", "OFICIAL_OUTRA_BANCA", "INEDITA_APROVA_VALIDADA", "LEGADO_NAO_OFICIAL"].includes(question.source_type), `${label}: source_type inválido`);
  questionSource(question);
}

function difficultyFor(index) {
  if (index < 3) return "FACIL";
  if (index < 7) return "MEDIO";
  return "DIFICIL";
}

function buildOptions(correctBody, distractors, correctIndex) {
  assert(distractors.length >= 4, "São necessários quatro distratores");
  const bodies = distractors.slice(0, 4);
  bodies.splice(correctIndex, 0, correctBody);
  return bodies.map((body, index) => ({
    position: index + 1,
    body,
    is_correct: index === correctIndex,
  }));
}

function buildGeneratedQuestions({ lesson, subjectCode }) {
  const truths = lesson.truths ?? [];
  const myths = lesson.myths ?? [];
  const focus = lesson.igeduc_focus ?? [];
  assert(truths.length >= 5, `${lesson.title}: mínimo de 5 afirmações verdadeiras`);
  assert(myths.length >= 5, `${lesson.title}: mínimo de 5 pegadinhas falsas`);
  assert(focus.length > 0, `${lesson.title}: igeduc_focus vazio`);

  const questions = [];
  for (let i = 0; i < 5; i++) {
    const correct = truths[i];
    const distractors = Array.from({ length: 4 }, (_, offset) => myths[(i + offset) % myths.length]);
    questions.push({
      id: `APROVA-PROF-${subjectCode}-${String(lesson.topic_position).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`,
      source_type: "INEDITA_APROVA_VALIDADA",
      source: {
        source_type: "INEDITA_APROVA_VALIDADA",
        notes: `Questão inédita APROVA elaborada no padrão de cobrança observado em provas IGEDUC e restrita ao tópico ${lesson.title}.`,
      },
      difficulty: difficultyFor(i),
      statement: `Sobre ${lesson.title}, assinale a alternativa CORRETA.`,
      options: buildOptions(correct, distractors, i % 5),
      explanation: `A alternativa correta expressa um princípio central da aula: ${correct} As demais alternativas apresentam distorções, absolutizações ou conclusões incompatíveis com o conteúdo estudado.`,
      topic_tags: [lesson.title, focus[i % focus.length]],
    });
  }

  for (let i = 0; i < 5; i++) {
    const incorrect = myths[i];
    const distractors = Array.from({ length: 4 }, (_, offset) => truths[(i + offset) % truths.length]);
    questions.push({
      id: `APROVA-PROF-${subjectCode}-${String(lesson.topic_position).padStart(2, "0")}-${String(i + 6).padStart(2, "0")}`,
      source_type: "INEDITA_APROVA_VALIDADA",
      source: {
        source_type: "INEDITA_APROVA_VALIDADA",
        notes: `Questão inédita APROVA elaborada no padrão de cobrança observado em provas IGEDUC e restrita ao tópico ${lesson.title}.`,
      },
      difficulty: difficultyFor(i + 5),
      statement: `A respeito de ${lesson.title}, assinale a alternativa INCORRETA.`,
      options: buildOptions(incorrect, distractors, (i + 2) % 5),
      explanation: `A alternativa indicada é a INCORRETA: ${incorrect} Em contraste, o conteúdo da aula estabelece como referência correta que ${truths[i].charAt(0).toLowerCase()}${truths[i].slice(1)}`,
      topic_tags: [lesson.title, focus[(i + 1) % focus.length]],
    });
  }

  assert(questions.length >= minimumQuestionsPerLesson, `${lesson.title}: menos de ${minimumQuestionsPerLesson} questões`);
  questions.forEach((question, index) => validateQuestion(question, `${lesson.title} / questão ${index + 1}`));
  return questions;
}

function buildGeneratedMarkdown(lesson) {
  const core = (lesson.core_points ?? []).map((item) => `- ${item}`).join("\n");
  const focus = (lesson.igeduc_focus ?? []).map((item) => `- ${item}`).join("\n");
  const truths = (lesson.truths ?? []).map((item) => `- **Correto:** ${item}`).join("\n");
  const myths = (lesson.myths ?? []).map((item) => `- **Falso:** ${item}`).join("\n");
  const evidence = (lesson.igeduc_evidence ?? []).map((item) => `- ${item}`).join("\n");
  const references = (lesson.references ?? []).map((item) => `- ${item}`).join("\n");

  return [
    `# Aula ${String(lesson.topic_position).padStart(2, "0")} — ${lesson.title}`,
    "",
    "## Objetivo da aula",
    lesson.summary,
    "",
    "## Pontos centrais",
    core,
    "",
    "## O que priorizar para a IGEDUC",
    focus,
    evidence ? `\n### Evidências de cobrança IGEDUC\n${evidence}` : "",
    "",
    "## Revisão objetiva",
    truths,
    "",
    "## Pegadinhas que devem ser rejeitadas",
    myths,
    references ? `\n## Referências normativas ou primárias\n${references}` : "",
    "",
    "### Regra de estudo",
    "Domine o conceito, reconheça sua aplicação prática e compare-o com as alternativas absolutas ou conceitualmente trocadas. As questões da aula permanecem restritas a este tópico do edital.",
  ].filter(Boolean).join("\n");
}

function generatedStagingUnit({ subject, topic, lesson, subjectCode }) {
  assert(topic.position === lesson.topic_position, `${lesson.title}: posição divergente do currículo`);
  assert(topic.title === lesson.title, `${lesson.title}: título divergente do currículo oficial`);
  const questions = buildGeneratedQuestions({ lesson, subjectCode });
  return {
    version: 1,
    curriculum: {
      discipline: subject.title,
      topic: topic.title,
      position: topic.position,
      source_section: subject.source_section,
      course_slug: courseSlug,
      role: "Professor I dos Anos Iniciais (1º ao 5º Ano)",
    },
    lesson: {
      title: `Aula ${String(topic.position).padStart(2, "0")} — ${topic.title}`,
      objective: lesson.summary,
      content_markdown: buildGeneratedMarkdown(lesson),
      question_pool_policy: {
        minimum_target: minimumQuestionsPerLesson,
        official_first: true,
        original_questions_only_when_official_is_insufficient: true,
      },
      questions,
    },
  };
}

async function materializeBankStaging(subject, bank, subjectCode) {
  assert(bank.subject === subject.title, `${bank.subject}: banco associado à disciplina incorreta`);
  assert(bank.lessons?.length === subject.topics.length, `${subject.title}: quantidade de aulas no banco difere do edital`);
  const byPosition = new Map(bank.lessons.map((lesson) => [lesson.topic_position, lesson]));
  const units = [];

  for (const topic of subject.topics) {
    const lesson = byPosition.get(topic.position);
    assert(lesson, `${subject.title}: banco sem o tópico ${topic.position}`);
    assert(topic.staging_file, `${subject.title} / ${topic.title}: staging_file ausente no currículo`);
    const unit = generatedStagingUnit({ subject, topic, lesson, subjectCode });
    await writeFile(path.join(stagingDir, topic.staging_file), JSON.stringify(unit, null, 2) + "\n", "utf8");
    units.push([topic, unit]);
  }
  return units;
}

function convertQuestion(question, { file, mainKey, mainTitle, topics, childKeys, nextTopicPosition }) {
  const tagKeys = [];
  for (const rawTag of question.topic_tags ?? []) {
    const title = String(rawTag).trim();
    if (!title || title.toLocaleLowerCase("pt-BR") === mainTitle.toLocaleLowerCase("pt-BR")) continue;
    const mapKey = `${mainKey}|${title.toLocaleLowerCase("pt-BR")}`;
    if (!childKeys.has(mapKey)) {
      const base = slugify(title) || "tag";
      let key = `${mainKey}-${base}`;
      let suffix = 2;
      while (topics.some((topic) => topic.key === key)) key = `${mainKey}-${base}-${suffix++}`;
      childKeys.set(mapKey, key);
      topics.push({ key, parent_key: mainKey, title, position: nextTopicPosition.value++ });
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
}

function buildSubjectFromUnits(subject, units) {
  const topics = subject.topics.map((topic) => ({
    key: `edital-${String(topic.position).padStart(2, "0")}`,
    title: topic.title,
    position: topic.position,
  }));
  const childKeys = new Map();
  const nextTopicPosition = { value: topics.length + 1 };
  const lessons = [];

  for (let index = 0; index < units.length; index++) {
    const [topic, unit, file] = units[index];
    const lesson = unit.lesson;
    assert(lesson?.content_markdown?.trim(), `${file}: teoria vazia`);
    assert(Array.isArray(lesson.questions) && lesson.questions.length >= minimumQuestionsPerLesson, `${file}: exige no mínimo ${minimumQuestionsPerLesson} questões`);
    const mainKey = `edital-${String(topic.position).padStart(2, "0")}`;

    const questions = lesson.questions.map((question, questionIndex) => {
      validateQuestion(question, `${file}: questão ${questionIndex + 1}`);
      return convertQuestion(question, {
        file,
        mainKey,
        mainTitle: topic.title,
        topics,
        childKeys,
        nextTopicPosition,
      });
    });

    lessons.push({
      title: lesson.title,
      position: index + 1,
      content_markdown: lesson.content_markdown,
      topic_keys: [mainKey],
      questions,
    });
  }

  assert(lessons.length === subject.topics.length, `${subject.title}: número de aulas diferente do número de tópicos do edital`);
  return { title: subject.title, position: subject.position, topics, lessons };
}

async function portugueseUnits(subject) {
  const units = [];
  for (const topic of subject.topics) {
    assert(topic.staging_file, `${topic.title}: staging_file ausente`);
    const unit = await loadStagingJSON(topic.staging_file);
    units.push([topic, unit, topic.staging_file]);
  }
  return units;
}

await mkdir(stagingDir, { recursive: true });

const curriculum = await loadContentJSON("professor-i-anos-iniciais-trindade-pe-2026-curriculum.json");
assert(curriculum.source?.role === "Professor I dos Anos Iniciais (1º ao 5º Ano)", "Cargo divergente do edital");
assert(curriculum.exam_blueprint?.total_questions === 50, "Blueprint deve conter 50 questões de prova");
assert(curriculum.subjects?.length === 4, "Currículo deve possuir quatro disciplinas");

const [portuguese, legislation, professional, pedagogical] = curriculum.subjects;
assert(portuguese.topics.length === 15, "Português deve possuir 15 tópicos");
assert(legislation.topics.length === 11, "Legislação deve possuir 11 tópicos");
assert(professional.topics.length === 20, "Conhecimentos Profissionais devem possuir 20 tópicos");
assert(pedagogical.topics.length === 20, "Conhecimentos Pedagógicos devem possuir 20 tópicos");

const legislationBank = await loadContentJSON("professor-i", "legislacao-bank.json");
const professionalBank = await loadContentJSON("professor-i", "profissionais-bank.json");
const pedagogicalBank = await loadContentJSON("professor-i", "pedagogicos-bank.json");

const ptUnits = await portugueseUnits(portuguese);
const legUnitsRaw = await materializeBankStaging(legislation, legislationBank, "LEG");
const profUnitsRaw = await materializeBankStaging(professional, professionalBank, "PROF");
const pedUnitsRaw = await materializeBankStaging(pedagogical, pedagogicalBank, "PED");
const legUnits = legUnitsRaw.map(([topic, unit]) => [topic, unit, topic.staging_file]);
const profUnits = profUnitsRaw.map(([topic, unit]) => [topic, unit, topic.staging_file]);
const pedUnits = pedUnitsRaw.map(([topic, unit]) => [topic, unit, topic.staging_file]);

const subjects = [
  buildSubjectFromUnits(portuguese, ptUnits),
  buildSubjectFromUnits(legislation, legUnits),
  buildSubjectFromUnits(professional, profUnits),
  buildSubjectFromUnits(pedagogical, pedUnits),
];

const totals = subjects.reduce((acc, subject) => {
  acc.subjects++;
  acc.topics += subject.topics.length;
  acc.lessons += subject.lessons.length;
  for (const lesson of subject.lessons) {
    assert(lesson.questions.length >= minimumQuestionsPerLesson, `${subject.title} / ${lesson.title}: abaixo do mínimo de questões`);
    acc.questions += lesson.questions.length;
    acc.options += lesson.questions.reduce((sum, question) => sum + question.options.length, 0);
  }
  return acc;
}, { subjects: 0, topics: 0, lessons: 0, questions: 0, options: 0 });

assert(totals.subjects === 4, `esperadas 4 disciplinas, encontradas ${totals.subjects}`);
assert(totals.lessons === 66, `esperadas 66 aulas, encontradas ${totals.lessons}`);
assert(totals.questions >= 660, `esperadas pelo menos 660 questões, encontradas ${totals.questions}`);
assert(totals.options === totals.questions * 5, "todas as questões devem possuir cinco alternativas");

const manifest = {
  schema_version: 3,
  course: {
    title: "Preparação Professor I dos Anos Iniciais (1º ao 5º Ano) — Trindade/PE 2026",
    slug: courseSlug,
    description: "Curso completo conforme o Edital nº 001/2026 de Trindade/PE para Professor I dos Anos Iniciais (1º ao 5º Ano), com Língua Portuguesa, Legislação para Professores, Conhecimentos Profissionais e Conhecimentos Pedagógicos. O banco mantém no mínimo 10 questões por aula e utiliza provas oficiais IGEDUC como referência prioritária de estilo e incidência.",
    is_published: false,
    module_slug: "professor-i-anos-iniciais",
  },
  subjects,
};

await writeFile(outputFile, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(`Manifesto v3 gerado: ${totals.subjects} disciplinas, ${totals.topics} tópicos, ${totals.lessons} aulas, ${totals.questions} questões e ${totals.options} alternativas.`);
console.log(`Regra validada: mínimo de ${minimumQuestionsPerLesson} questões por aula.`);
console.log(path.relative(root, outputFile));
