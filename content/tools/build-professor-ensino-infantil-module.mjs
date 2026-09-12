#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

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

function clone(value) {
  return structuredClone(value);
}

function buildProfessionalMarkdown(lesson) {
  const points = (lesson.core_points ?? []).map((item) => `- ${item}`).join("\n");
  const focus = (lesson.exam_focus ?? []).map((item) => `- ${item}`).join("\n");
  const traps = (lesson.common_traps ?? []).map((item) => `- ${item}`).join("\n");
  return [
    `# Aula ${String(lesson.topic_position).padStart(2, "0")} — ${lesson.title}`,
    "",
    "## Objetivo e visão geral",
    lesson.summary,
    "",
    "## Fundamentos para resolver questões",
    points,
    "",
    "## Como a banca pode cobrar",
    focus,
    "",
    "## Pegadinhas que devem ser rejeitadas",
    traps,
    "",
    "## Aplicação na Educação Infantil",
    "Ao analisar situações práticas, priorize os direitos da criança, o desenvolvimento integral, a indissociabilidade entre cuidar e educar, a participação ativa, as interações e brincadeiras, a segurança e a intencionalidade pedagógica. A resposta correta não deve depender de escolarização precoce, punição humilhante, segregação ou diagnóstico clínico improvisado pelo professor.",
    "",
    "## Regra de revisão",
    "Antes de responder, identifique o objetivo pedagógico, as necessidades concretas da criança ou do grupo, as barreiras existentes e a intervenção docente que amplia participação, aprendizagem, autonomia e proteção sem retirar protagonismo infantil.",
  ].join("\n");
}

function assertSharedSubject(curriculumSubject, sourceSubject) {
  assert(sourceSubject, `Disciplina compartilhada ausente: ${curriculumSubject.title}`);
  const sourceRoots = (sourceSubject.topics ?? []).filter((topic) => !topic.parent_key);
  assert(sourceRoots.length === curriculumSubject.topics.length, `${curriculumSubject.title}: quantidade de tópicos divergente`);
  for (const topic of curriculumSubject.topics) {
    const found = sourceRoots.find((candidate) => candidate.position === topic.position && normalize(candidate.title) === normalize(topic.title));
    assert(found, `${curriculumSubject.title}: tópico compartilhado divergente: ${topic.position} ${topic.title}`);
  }
}

export async function buildProfessorEnsinoInfantil({ root, contentDir }) {
  const curriculum = JSON.parse(await readFile(path.join(contentDir, "professor-ensino-infantil-trindade-pe-2026-curriculum.json"), "utf8"));
  const professionalBank = JSON.parse(await readFile(path.join(contentDir, "professor-ensino-infantil", "profissionais-bank.json"), "utf8"));
  const pedagogicalSupplement = JSON.parse(await readFile(path.join(contentDir, "professor-ensino-infantil", "pedagogicos-supplement.json"), "utf8"));
  const sharedManifest = JSON.parse(await readFile(path.join(contentDir, "professor-i-anos-iniciais-trindade-pe-2026-v3.json"), "utf8"));

  assert(curriculum.course_slug === "professor-ensino-infantil-trindade-pe-2026", "course_slug de Professor Infantil inválido");
  assert(curriculum.subjects?.length === 4, "Professor Infantil deve possuir quatro disciplinas");
  assert(professionalBank.lessons?.length === 20, "Banco profissional deve possuir 20 aulas");
  assert(pedagogicalSupplement.lessons?.length === 20, "Suplemento pedagógico deve possuir 20 aulas");

  const [ptCurr, legCurr, profCurr, pedCurr] = curriculum.subjects;
  assert(ptCurr.topics.length === 15, "Português deve possuir 15 tópicos");
  assert(legCurr.topics.length === 11, "Legislação deve possuir 11 tópicos");
  assert(profCurr.topics.length === 20, "Conhecimentos Profissionais deve possuir 20 tópicos");
  assert(pedCurr.topics.length === 20, "Conhecimentos Pedagógicos deve possuir 20 tópicos");

  const sharedByTitle = new Map((sharedManifest.subjects ?? []).map((subject) => [normalize(subject.title), subject]));
  const pt = clone(sharedByTitle.get(normalize("Língua Portuguesa")));
  const legislation = clone(sharedByTitle.get(normalize("Legislação para Professores")));
  const pedagogy = clone(sharedByTitle.get(normalize("Conhecimentos Pedagógicos")));
  assertSharedSubject(ptCurr, pt);
  assertSharedSubject(legCurr, legislation);
  assertSharedSubject(pedCurr, pedagogy);

  pt.position = 1;
  legislation.position = 2;
  pedagogy.position = 4;

  const supplementByPosition = new Map(pedagogicalSupplement.lessons.map((lesson) => [lesson.topic_position, lesson]));
  for (const lesson of pedagogy.lessons ?? []) {
    const rootTopic = (pedagogy.topics ?? []).find((topic) => topic.key === lesson.topic_keys?.[0]);
    assert(rootTopic, `Conhecimentos Pedagógicos: aula sem tópico-raiz ${lesson.title}`);
    const supplement = supplementByPosition.get(rootTopic.position);
    assert(supplement && normalize(supplement.title) === normalize(rootTopic.title), `Suplemento pedagógico ausente: ${rootTopic.title}`);
    lesson.content_markdown = `${lesson.content_markdown.trim()}\n\n${supplement.addendum_markdown.trim()}\n`;
  }

  const professionalByPosition = new Map(professionalBank.lessons.map((lesson) => [lesson.topic_position, lesson]));
  const professionalTopics = [];
  const professionalLessons = [];
  for (const topic of profCurr.topics) {
    const bankLesson = professionalByPosition.get(topic.position);
    assert(bankLesson && normalize(bankLesson.title) === normalize(topic.title), `Banco profissional divergente: ${topic.position} ${topic.title}`);
    const key = `edital-${String(topic.position).padStart(2, "0")}`;
    professionalTopics.push({ key, title: topic.title, position: topic.position });
    professionalLessons.push({
      title: `Aula ${String(topic.position).padStart(2, "0")} — ${topic.title}`,
      position: topic.position,
      content_markdown: buildProfessionalMarkdown(bankLesson),
      topic_keys: [key],
      questions: [],
    });
  }

  const professional = {
    title: "Conhecimentos Profissionais",
    position: 3,
    topics: professionalTopics,
    lessons: professionalLessons,
  };

  const manifest = {
    schema_version: 3,
    course: {
      title: curriculum.title,
      slug: curriculum.course_slug,
      description: "Curso conforme o Edital nº 001/2026 de Trindade/PE para Professor do Ensino Infantil (Creche e Educação Infantil), com teoria específica, questões autorais e questões de provas anteriores devidamente identificadas.",
      is_published: false,
      module_slug: "professor-ensino-infantil",
    },
    subjects: [pt, legislation, professional, pedagogy],
  };

  const lessons = manifest.subjects.flatMap((subject) => subject.lessons ?? []);
  const sharedQuestions = [pt, legislation, pedagogy].flatMap((subject) => subject.lessons ?? []).flatMap((lesson) => lesson.questions ?? []);
  assert(lessons.length === 66, `Professor Infantil: esperadas 66 aulas, encontradas ${lessons.length}`);
  assert(sharedQuestions.length > 0, "Professor Infantil: disciplinas compartilhadas ficaram sem questões");
  assert(professionalLessons.every((lesson) => lesson.content_markdown.length > 900), "Professor Infantil: teoria profissional insuficiente");
  assert(pedagogy.lessons.every((lesson) => lesson.content_markdown.includes("### Aprofundamento")), "Professor Infantil: suplemento pedagógico não aplicado integralmente");

  const output = path.join(contentDir, "professor-ensino-infantil-trindade-pe-2026-v3.json");
  await writeFile(output, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  return {
    course_slug: curriculum.course_slug,
    output: path.relative(root, output),
    status: "BUILT_ADD_ONLY",
    subjects: 4,
    lessons: 66,
    questions_before_authored_apply: sharedQuestions.length,
    professional_lessons_waiting_authored_questions: professionalLessons.length,
  };
}
