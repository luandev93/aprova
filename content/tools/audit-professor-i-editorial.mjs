#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const manifestPath = path.join(root, "content", "professor-i-anos-iniciais-trindade-pe-2026-v3.json");
const reportPath = path.join(root, "content", "professor-i", "editorial-audit-report.json");
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));

const failures = [];
const warnings = [];
const normalizedGlobalStatements = new Map();

const expectedSubjects = [
  "Língua Portuguesa",
  "Legislação para Professores",
  "Conhecimentos Profissionais",
  "Conhecimentos Pedagógicos",
];

const forbiddenQuestionContext = [
  /\bagente comunit[aá]rio\b/i,
  /\bacs\b/i,
  /\benfermeir[oa]s?\b/i,
  /\bp[aã]o de a[cç][uú]car\b/i,
  /\bsalgueiro\b/i,
  /\bterezinha\b/i,
  /\bvisita domiciliar\b/i,
  /\bcampanha vacinal\b/i,
  /\bunidade b[aá]sica de sa[uú]de\b/i,
];

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[“”"'`´]/g, "")
    .trim();
}

function fail(message) {
  failures.push(message);
}

function warn(message) {
  warnings.push(message);
}

if (manifest.schema_version !== 3) fail(`schema_version=${manifest.schema_version}; esperado 3`);
if (manifest.course?.slug !== "professor-i-anos-iniciais-trindade-pe-2026") fail("slug do curso divergente");
if (!manifest.course?.title?.includes("Professor I dos Anos Iniciais (1º ao 5º Ano)")) fail("cargo não aparece de forma fiel no título do curso");
if (manifest.course?.is_published !== false) fail("curso deve permanecer não publicado durante auditoria");
if (manifest.subjects?.length !== 4) fail(`disciplinas=${manifest.subjects?.length}; esperado 4`);

const actualSubjects = (manifest.subjects ?? []).map((subject) => subject.title);
for (const title of expectedSubjects) {
  if (!actualSubjects.includes(title)) fail(`disciplina ausente: ${title}`);
}

const stats = {
  subjects: 0,
  lessons: 0,
  questions: 0,
  options: 0,
  minimumQuestionsPerLesson: Infinity,
  sourceTypes: {},
  difficulties: {},
  correctPositions: { A: 0, B: 0, C: 0, D: 0, E: 0 },
  perSubject: {},
};

for (const subject of manifest.subjects ?? []) {
  stats.subjects += 1;
  stats.perSubject[subject.title] = { lessons: 0, questions: 0 };

  for (const lesson of subject.lessons ?? []) {
    stats.lessons += 1;
    stats.perSubject[subject.title].lessons += 1;
    const questions = lesson.questions ?? [];
    stats.minimumQuestionsPerLesson = Math.min(stats.minimumQuestionsPerLesson, questions.length);
    if (questions.length < 10) fail(`${subject.title} / ${lesson.title}: apenas ${questions.length} questões`);

    const lessonStatements = new Set();
    const lessonCorrectPositions = [0, 0, 0, 0, 0];
    const lessonDifficulties = new Set();

    for (let qi = 0; qi < questions.length; qi++) {
      const q = questions[qi];
      const label = `${subject.title} / ${lesson.title} / Q${qi + 1}`;
      stats.questions += 1;
      stats.perSubject[subject.title].questions += 1;

      const normalizedStatement = normalize(q.statement);
      if (!normalizedStatement) fail(`${label}: enunciado vazio`);
      if (lessonStatements.has(normalizedStatement)) fail(`${label}: enunciado duplicado dentro da aula`);
      lessonStatements.add(normalizedStatement);

      if (normalizedGlobalStatements.has(normalizedStatement)) {
        const first = normalizedGlobalStatements.get(normalizedStatement);
        fail(`${label}: enunciado duplicado globalmente; primeira ocorrência em ${first}`);
      } else {
        normalizedGlobalStatements.set(normalizedStatement, label);
      }

      const questionText = [q.statement, q.explanation, ...(q.options ?? []).map((o) => o.body)].join(" ");
      for (const pattern of forbiddenQuestionContext) {
        if (pattern.test(questionText)) fail(`${label}: contexto de outro cargo/município detectado (${pattern})`);
      }

      if (!Array.isArray(q.options) || q.options.length !== 5) {
        fail(`${label}: deve possuir exatamente 5 alternativas`);
        continue;
      }

      stats.options += q.options.length;
      const optionBodies = q.options.map((o) => normalize(o.body));
      if (new Set(optionBodies).size !== 5) fail(`${label}: alternativas repetidas na mesma questão`);

      const correct = q.options.filter((o) => o.is_correct);
      if (correct.length !== 1) fail(`${label}: deve possuir exatamente um gabarito`);
      if (correct.length === 1) {
        const pos = Number(correct[0].position) - 1;
        if (pos < 0 || pos > 4) fail(`${label}: posição de gabarito inválida`);
        else {
          lessonCorrectPositions[pos] += 1;
          stats.correctPositions[String.fromCharCode(65 + pos)] += 1;
        }
      }

      if (!q.explanation?.trim()) fail(`${label}: explicação vazia`);
      if (!q.difficulty || !["FACIL", "MEDIO", "DIFICIL"].includes(q.difficulty)) fail(`${label}: dificuldade inválida`);
      else {
        lessonDifficulties.add(q.difficulty);
        stats.difficulties[q.difficulty] = (stats.difficulties[q.difficulty] ?? 0) + 1;
      }

      const sourceType = q.source?.source_type;
      stats.sourceTypes[sourceType ?? "AUSENTE"] = (stats.sourceTypes[sourceType ?? "AUSENTE"] ?? 0) + 1;
      if (!sourceType) fail(`${label}: source.source_type ausente`);

      if (sourceType === "INEDITA_APROVA_VALIDADA") {
        if (!/in[eé]dita/i.test(q.source?.notes ?? "")) fail(`${label}: questão inédita sem nota editorial explícita`);
        for (const officialField of ["exam_title", "question_ref", "source_url", "definitive_answer"]) {
          if (q.source?.[officialField]) fail(`${label}: inédita não pode simular metadado oficial ${officialField}`);
        }
      } else if (["OFICIAL_IGEDUC", "OFICIAL_OUTRA_BANCA"].includes(sourceType)) {
        for (const required of ["board", "exam_title", "organization", "question_ref", "source_url", "exam_year"]) {
          if (!q.source?.[required]) fail(`${label}: fonte oficial incompleta; falta ${required}`);
        }
        if (/anulad/i.test(JSON.stringify(q.source))) fail(`${label}: questão anulada não pode compor banco avaliativo`);
      } else {
        fail(`${label}: source_type não permitido na versão final (${sourceType})`);
      }

      const mainTopicKey = lesson.topic_keys?.[0];
      if (!mainTopicKey || !(q.topic_keys ?? []).includes(mainTopicKey)) fail(`${label}: questão sem vínculo com o tópico principal da aula`);
    }

    if (questions.length === 10) {
      const max = Math.max(...lessonCorrectPositions);
      const min = Math.min(...lessonCorrectPositions);
      if (max - min > 1) fail(`${subject.title} / ${lesson.title}: distribuição de gabaritos desequilibrada ${lessonCorrectPositions.join("/")}`);
    } else {
      const max = Math.max(...lessonCorrectPositions);
      const min = Math.min(...lessonCorrectPositions);
      if (max - min > 2) warn(`${subject.title} / ${lesson.title}: distribuição de gabaritos merece revisão ${lessonCorrectPositions.join("/")}`);
    }

    if (lessonDifficulties.size < 3) warn(`${subject.title} / ${lesson.title}: não utiliza os três níveis de dificuldade`);
  }
}

if (stats.lessons !== 66) fail(`aulas=${stats.lessons}; esperado 66`);
if (stats.questions < 660) fail(`questões=${stats.questions}; mínimo 660`);
if (stats.options !== stats.questions * 5) fail(`alternativas=${stats.options}; esperado ${stats.questions * 5}`);
if (stats.minimumQuestionsPerLesson < 10) fail(`mínimo por aula=${stats.minimumQuestionsPerLesson}`);

const report = {
  audited_at: new Date().toISOString(),
  course: manifest.course?.title,
  status: failures.length === 0 ? "APPROVED" : "FAILED",
  rules: {
    exact_role: "Professor I dos Anos Iniciais (1º ao 5º Ano)",
    minimum_questions_per_lesson: 10,
    options_per_question: 5,
    unique_answer_per_question: true,
    no_cross_role_context: true,
    no_annulled_question_in_scoring: true,
    original_questions_not_mislabeled_official: true,
    unique_stems_within_and_across_lessons: true,
  },
  stats,
  failures,
  warnings,
};

await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify(report, null, 2));

if (failures.length) {
  console.error(`Auditoria editorial reprovada com ${failures.length} falha(s).`);
  process.exit(1);
}

console.log(`Auditoria editorial aprovada: ${stats.lessons} aulas, ${stats.questions} questões, mínimo ${stats.minimumQuestionsPerLesson} por aula.`);
