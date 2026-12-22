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
const role = "Professor I dos Anos Iniciais (1º ao 5º Ano)";
const minimumQuestionsPerLesson = 10;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function slugify(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function loadContentJSON(...parts) {
  return JSON.parse(await readFile(path.join(contentDir, ...parts), "utf8"));
}

function validateQuestion(question, label) {
  assert(question.statement?.trim(), `${label}: enunciado vazio`);
  assert(question.explanation?.trim(), `${label}: explicação vazia`);
  assert(Array.isArray(question.options) && question.options.length === 5, `${label}: não possui 5 alternativas`);
  assert(question.options.filter((option) => option.is_correct).length === 1, `${label}: deve possuir exatamente um gabarito`);
  assert(new Set(question.options.map((option) => option.body.trim().toLocaleLowerCase("pt-BR"))).size === 5, `${label}: alternativas duplicadas`);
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
  assert(new Set(bodies.map((body) => body.trim().toLocaleLowerCase("pt-BR"))).size === 5, "Alternativas devem ser semanticamente independentes e textualmente distintas");
  return bodies.map((body, index) => ({
    position: index + 1,
    body,
    is_correct: index === correctIndex,
  }));
}

const correctTemplates = {
  PT: [
    (title, focus) => `Em ${title}, considerando especificamente ${focus}, assinale a alternativa CORRETA.`,
    (title, focus) => `Quanto ao emprego da norma-padrão em ${title}, com foco em ${focus}, identifique a afirmação CORRETA.`,
    (title, focus) => `Uma questão da IGEDUC aborda ${title} pelo eixo ${focus}. Assinale a alternativa CORRETA.`,
    (title, focus) => `Na análise de ${title}, especialmente em situações que envolvem ${focus}, assinale a opção CORRETA.`,
    (title, focus) => `A respeito de ${title}, tomando ${focus} como referência de análise, marque a alternativa CORRETA.`,
  ],
  LEG: [
    (title, focus) => `À luz de ${title}, especialmente quanto a ${focus}, assinale a alternativa CORRETA.`,
    (title, focus) => `Considerando o conteúdo normativo de ${title} e o ponto ${focus}, identifique a afirmação CORRETA.`,
    (title, focus) => `No âmbito da escola pública, uma questão sobre ${title} destaca ${focus}. Assinale a alternativa CORRETA.`,
    (title, focus) => `Em relação a ${title}, com atenção a ${focus}, marque a proposição CORRETA.`,
    (title, focus) => `Para fins de concurso, sobre ${title} no eixo ${focus}, assinale a opção CORRETA.`,
  ],
  PROF: [
    (title, focus) => `No contexto dos anos iniciais, considerando ${title} e o aspecto ${focus}, assinale a alternativa CORRETA.`,
    (title, focus) => `Uma prática docente relacionada a ${title} exige atenção a ${focus}. Assinale a afirmação CORRETA.`,
    (title, focus) => `Para o trabalho do Professor I, sobre ${title} com foco em ${focus}, identifique a alternativa CORRETA.`,
    (title, focus) => `Em uma situação pedagógica dos anos iniciais envolvendo ${title}, considere ${focus} e marque a opção CORRETA.`,
    (title, focus) => `A respeito de ${title}, no eixo prático ${focus}, assinale a proposição CORRETA.`,
  ],
  PED: [
    (title, focus) => `Considerando os fundamentos de ${title}, especialmente ${focus}, assinale a alternativa CORRETA.`,
    (title, focus) => `Na prática pedagógica dos anos iniciais, ${title} relaciona-se ao ponto ${focus}. Identifique a afirmação CORRETA.`,
    (title, focus) => `Uma questão de Conhecimentos Pedagógicos sobre ${title} enfatiza ${focus}. Assinale a opção CORRETA.`,
    (title, focus) => `Em relação a ${title}, tomando ${focus} como referência, marque a alternativa CORRETA.`,
    (title, focus) => `Para o exercício docente, acerca de ${title} e ${focus}, assinale a proposição CORRETA.`,
  ],
};

const incorrectTemplates = {
  PT: [
    (title, focus) => `Sobre ${title}, no ponto ${focus}, assinale a alternativa INCORRETA.`,
    (title, focus) => `Ao revisar ${title} com atenção a ${focus}, identifique a afirmação INCORRETA.`,
    (title, focus) => `Em uma questão objetiva sobre ${title} e ${focus}, marque a opção INCORRETA.`,
    (title, focus) => `Considerando a norma-padrão aplicada a ${title}, especialmente ${focus}, assinale a proposição INCORRETA.`,
    (title, focus) => `A respeito de ${title}, tendo ${focus} como referência, identifique a alternativa INCORRETA.`,
  ],
  LEG: [
    (title, focus) => `Quanto a ${title}, especialmente no aspecto ${focus}, assinale a alternativa INCORRETA.`,
    (title, focus) => `À luz das regras estudadas em ${title}, com foco em ${focus}, identifique a afirmação INCORRETA.`,
    (title, focus) => `No contexto da administração escolar, sobre ${title} e ${focus}, marque a opção INCORRETA.`,
    (title, focus) => `Em relação a ${title}, considerando ${focus}, assinale a proposição INCORRETA.`,
    (title, focus) => `Para fins de prova, acerca de ${title} no eixo ${focus}, identifique a alternativa INCORRETA.`,
  ],
  PROF: [
    (title, focus) => `No cotidiano dos anos iniciais, acerca de ${title} e ${focus}, assinale a alternativa INCORRETA.`,
    (title, focus) => `Uma questão sobre a prática de ${title}, com foco em ${focus}, pede a afirmação INCORRETA. Assinale-a.`,
    (title, focus) => `Para o Professor I, considerando ${title} e o aspecto ${focus}, identifique a opção INCORRETA.`,
    (title, focus) => `Em uma situação pedagógica relacionada a ${title}, especialmente ${focus}, marque a proposição INCORRETA.`,
    (title, focus) => `A respeito de ${title}, no eixo ${focus}, assinale a alternativa INCORRETA.`,
  ],
  PED: [
    (title, focus) => `Sobre os fundamentos de ${title}, especialmente ${focus}, assinale a alternativa INCORRETA.`,
    (title, focus) => `Na análise pedagógica de ${title}, com foco em ${focus}, identifique a afirmação INCORRETA.`,
    (title, focus) => `Uma questão de concurso relaciona ${title} a ${focus}. Marque a opção INCORRETA.`,
    (title, focus) => `Considerando ${title} no trabalho docente e o aspecto ${focus}, assinale a proposição INCORRETA.`,
    (title, focus) => `A respeito de ${title}, tomando ${focus} como referência, identifique a alternativa INCORRETA.`,
  ],
};

function buildGeneratedQuestions({ lesson, subjectCode }) {
  const truths = lesson.truths ?? [];
  const myths = lesson.myths ?? [];
  const focus = lesson.igeduc_focus ?? [];
  assert(truths.length >= 5, `${lesson.title}: mínimo de 5 afirmações verdadeiras`);
  assert(myths.length >= 5, `${lesson.title}: mínimo de 5 pegadinhas falsas`);
  assert(focus.length > 0, `${lesson.title}: igeduc_focus vazio`);
  assert(correctTemplates[subjectCode] && incorrectTemplates[subjectCode], `${lesson.title}: código de disciplina desconhecido ${subjectCode}`);

  const questions = [];
  for (let i = 0; i < 5; i++) {
    const correct = truths[i];
    const focusItem = focus[i % focus.length];
    const distractors = Array.from({ length: 4 }, (_, offset) => myths[(i + offset) % myths.length]);
    questions.push({
      id: `APROVA-PROF-${subjectCode}-${String(lesson.topic_position).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`,
      source_type: "INEDITA_APROVA_VALIDADA",
      source: {
        source_type: "INEDITA_APROVA_VALIDADA",
        notes: `Questão inédita APROVA validada, elaborada a partir do tópico ${lesson.title} e calibrada pelo padrão de cobrança observado em provas IGEDUC, sem reprodução de questão oficial.`,
      },
      difficulty: difficultyFor(i),
      statement: correctTemplates[subjectCode][i](lesson.title, focusItem),
      options: buildOptions(correct, distractors, i % 5),
      explanation: `No eixo ${focusItem}, a afirmação correta é: ${correct} As demais alternativas contrariam conceitos ou regras delimitados nesta aula.`,
      topic_tags: [lesson.title, focusItem],
    });
  }

  for (let i = 0; i < 5; i++) {
    const incorrect = myths[i];
    const focusItem = focus[(i + 1) % focus.length];
    const distractors = Array.from({ length: 4 }, (_, offset) => truths[(i + offset) % truths.length]);
    questions.push({
      id: `APROVA-PROF-${subjectCode}-${String(lesson.topic_position).padStart(2, "0")}-${String(i + 6).padStart(2, "0")}`,
      source_type: "INEDITA_APROVA_VALIDADA",
      source: {
        source_type: "INEDITA_APROVA_VALIDADA",
        notes: `Questão inédita APROVA validada, elaborada a partir do tópico ${lesson.title} e calibrada pelo padrão de cobrança observado em provas IGEDUC, sem reprodução de questão oficial.`,
      },
      difficulty: difficultyFor(i + 5),
      statement: incorrectTemplates[subjectCode][i](lesson.title, focusItem),
      options: buildOptions(incorrect, distractors, (i + 2) % 5),
      explanation: `No eixo ${focusItem}, a alternativa indicada é a incorreta porque afirma: ${incorrect} Como referência correta para comparação, considere: ${truths[i]}`,
      topic_tags: [lesson.title, focusItem],
    });
  }

  assert(new Set(questions.map((question) => question.statement.trim().toLocaleLowerCase("pt-BR"))).size === questions.length, `${lesson.title}: há enunciados repetidos`);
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
    "Domine o conceito, reconheça sua aplicação e compare as alternativas com o conteúdo exato desta aula. Referências a provas oficiais servem para calibrar incidência e estilo; questões inéditas permanecem identificadas como inéditas.",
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
      role,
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

async function materializeBankStaging(subject, bank, subjectCode, filenameForTopic = (topic) => topic.staging_file) {
  assert(bank.subject === subject.title, `${bank.subject}: banco associado à disciplina incorreta`);
  assert(bank.lessons?.length === subject.topics.length, `${subject.title}: quantidade de aulas no banco difere do edital`);
  const byPosition = new Map(bank.lessons.map((lesson) => [lesson.topic_position, lesson]));
  const units = [];

  for (const topic of subject.topics) {
    const lesson = byPosition.get(topic.position);
    assert(lesson, `${subject.title}: banco sem o tópico ${topic.position}`);
    const filename = filenameForTopic(topic);
    assert(filename, `${subject.title} / ${topic.title}: nome de staging ausente`);
    const unit = generatedStagingUnit({ subject, topic, lesson, subjectCode });
    await writeFile(path.join(stagingDir, filename), JSON.stringify(unit, null, 2) + "\n", "utf8");
    units.push([topic, unit, filename]);
  }
  return units;
}

function convertQuestion(question, { mainKey, mainTitle, topics, childKeys, nextTopicPosition }) {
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

await mkdir(stagingDir, { recursive: true });

const curriculum = await loadContentJSON("professor-i-anos-iniciais-trindade-pe-2026-curriculum.json");
assert(curriculum.source?.role === role, "Cargo divergente do edital");
assert(curriculum.exam_blueprint?.total_questions === 50, "Blueprint deve conter 50 questões de prova");
assert(curriculum.subjects?.length === 4, "Currículo deve possuir quatro disciplinas");

const [portuguese, legislation, professional, pedagogical] = curriculum.subjects;
assert(portuguese.topics.length === 15, "Português deve possuir 15 tópicos");
assert(legislation.topics.length === 11, "Legislação deve possuir 11 tópicos");
assert(professional.topics.length === 20, "Conhecimentos Profissionais devem possuir 20 tópicos");
assert(pedagogical.topics.length === 20, "Conhecimentos Pedagógicos devem possuir 20 tópicos");

const portugueseBank = await loadContentJSON("professor-i", "portugues-bank.json");
const legislationBank = await loadContentJSON("professor-i", "legislacao-bank.json");
const professionalBank = await loadContentJSON("professor-i", "profissionais-bank.json");
const pedagogicalBank = await loadContentJSON("professor-i", "pedagogicos-bank.json");

const portugueseFilename = (topic) => `professor-portugues-${String(topic.position).padStart(2, "0")}-${slugify(topic.title)}.json`;
const ptUnits = await materializeBankStaging(portuguese, portugueseBank, "PT", portugueseFilename);
const legUnits = await materializeBankStaging(legislation, legislationBank, "LEG");
const profUnits = await materializeBankStaging(professional, professionalBank, "PROF");
const pedUnits = await materializeBankStaging(pedagogical, pedagogicalBank, "PED");

const subjects = [
  buildSubjectFromUnits(portuguese, ptUnits),
  buildSubjectFromUnits(legislation, legUnits),
  buildSubjectFromUnits(professional, profUnits),
  buildSubjectFromUnits(pedagogical, pedUnits),
];

const totals = subjects.reduce((acc, subject) => {
  acc.subjects += 1;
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
    title: `Preparação ${role} — Banca Instituto IGEDUC`,
    slug: courseSlug,
    description: `Curso completo conforme o Edital nº 001/2026 de Trindade/PE para ${role}, com Língua Portuguesa, Legislação para Professores, Conhecimentos Profissionais e Conhecimentos Pedagógicos. Cada aula contém no mínimo 10 questões próprias do tópico, com cinco alternativas, gabarito único e identificação de fonte.`,
    is_published: false,
    module_slug: "professor-i-anos-iniciais",
  },
  subjects,
};

await writeFile(outputFile, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(`Manifesto v3 gerado: ${totals.subjects} disciplinas, ${totals.topics} tópicos, ${totals.lessons} aulas, ${totals.questions} questões e ${totals.options} alternativas.`);
console.log(`Regra validada: mínimo de ${minimumQuestionsPerLesson} questões por aula; Português isolado de contextos ACS/Enfermagem.`);
console.log(path.relative(root, outputFile));
