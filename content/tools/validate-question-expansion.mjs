#!/usr/bin/env node

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const baseline = JSON.parse(await readFile(path.join(contentDir, "question-expansion-baseline.json"), "utf8"));
const matrix = JSON.parse(await readFile(path.join(contentDir, "question-expansion-priority-matrix.json"), "utf8"));
const requireFinal = process.argv.includes("--final");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])]));
  }
  return value;
}

function sha256(value) {
  return createHash("sha256").update(JSON.stringify(stable(value))).digest("hex");
}

function sourceType(question) {
  return question.source_type ?? question.source?.source_type ?? "UNKNOWN";
}

// Marcador gravado por apply-authored-question-expansion.mjs. Distingue as
// questões da expansão de 30% de outras camadas aditivas de conteúdo: só a
// expansão é obrigada a ser DIFICIL e só ela conta para as cotas de 30%.
const EXPANSION_MARKER = "[EXPANSAO_DIFICIL_30]";

function isExpansionQuestion(question) {
  return String(question.source?.notes ?? "").includes(EXPANSION_MARKER);
}

// A posição das alternativas (campo "position") é deliberadamente mutável desde
// content/tools/rebalance-answer-key.mjs — corrige o vício de gabarito concentrado
// numa letra. O fingerprint por isso ordena as alternativas pelo corpo e descarta a
// posição: duas questões com o mesmo texto/gabarito em ordens diferentes são a mesma
// questão para efeito de baseline. Ver docs/content-authoring-handoff.md, seção 8.
function normalizeOptionsForFingerprint(options) {
  return [...options]
    .map((option) => ({ body: option.body, is_correct: option.is_correct }))
    .sort((a, b) => a.body.localeCompare(b.body));
}

function questionFingerprint(question) {
  return sha256({
    id: question.id ?? null,
    statement: question.statement,
    options: normalizeOptionsForFingerprint(question.options),
    explanation: question.explanation,
    difficulty: question.difficulty,
    source_type: sourceType(question),
    source: question.source ?? null,
    topic_keys: question.topic_keys ?? null,
  });
}

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function officialCurriculumTopics(curriculum, subjectTitle) {
  const subject = (curriculum.subjects ?? []).find((item) => normalize(item.title) === normalize(subjectTitle));
  assert(subject, `${curriculum.course_slug}: disciplina ausente no currículo: ${subjectTitle}`);
  return new Set(
    (subject.topics ?? [])
      .filter((topic) => String(topic.priority ?? "OFICIAL").toUpperCase() !== "COMPLEMENTAR")
      .map((topic) => normalize(topic.title)),
  );
}

function resolveRootTopicTitle(subject, key) {
  const byKey = new Map((subject.topics ?? []).map((topic) => [topic.key, topic]));
  let current = byKey.get(key);
  const seen = new Set();
  while (current?.parent_key) {
    assert(!seen.has(current.key), `Ciclo em topic_keys na disciplina ${subject.title}`);
    seen.add(current.key);
    current = byKey.get(current.parent_key);
  }
  return current?.title ?? null;
}

const matrixBySlug = new Map(matrix.modules.map((module) => [module.course_slug, module]));
const summaries = [];

for (const frozen of baseline.modules) {
  const manifest = JSON.parse(await readFile(path.join(contentDir, frozen.manifest), "utf8"));
  const curriculum = JSON.parse(await readFile(path.join(contentDir, `${frozen.course_slug}-curriculum.json`), "utf8"));
  const plan = matrixBySlug.get(frozen.course_slug);
  assert(plan, `${frozen.course_slug}: módulo ausente na matriz`);

  const frozenFingerprints = new Set(frozen.baseline_question_fingerprints);
  const currentQuestions = [];
  const subjectOfQuestion = new Map();

  for (const subject of manifest.subjects ?? []) {
    for (const lesson of subject.lessons ?? []) {
      for (const question of lesson.questions ?? []) {
        currentQuestions.push(question);
        subjectOfQuestion.set(question, subject);
      }
    }
  }

  const currentFingerprints = new Set(currentQuestions.map(questionFingerprint));
  const missingBaseline = frozen.baseline_question_fingerprints.filter((fingerprint) => !currentFingerprints.has(fingerprint));
  assert(missingBaseline.length === 0, `${frozen.course_slug}: ${missingBaseline.length} questão(ões) da baseline foram removidas ou alteradas`);

  const baselineQuestions = currentQuestions.filter((question) => frozenFingerprints.has(questionFingerprint(question)));
  const newQuestions = currentQuestions.filter((question) => !frozenFingerprints.has(questionFingerprint(question)));

  const baselineStatements = new Set(baselineQuestions.map((question) => normalize(question.statement)).filter(Boolean));
  const newStatements = new Set();
  const newIDs = new Set();

  for (const question of newQuestions) {
    if (question.id) {
      assert(!newIDs.has(question.id), `${frozen.course_slug}: ID duplicado entre questões novas ${question.id}`);
      newIDs.add(question.id);
    }

    const statementKey = normalize(question.statement);
    assert(statementKey, `${frozen.course_slug}: nova questão com enunciado vazio`);
    assert(!baselineStatements.has(statementKey), `${frozen.course_slug}: nova questão duplica enunciado da baseline: ${question.statement}`);
    assert(!newStatements.has(statementKey), `${frozen.course_slug}: enunciado duplicado entre questões novas: ${question.statement}`);
    newStatements.add(statementKey);

    if (isExpansionQuestion(question)) {
      assert(question.difficulty === "DIFICIL", `${frozen.course_slug}: questão da expansão não é DIFICIL: ${question.id ?? question.statement}`);
    } else {
      assert(["FACIL", "MEDIO", "DIFICIL"].includes(question.difficulty), `${frozen.course_slug}: dificuldade inválida em questão nova (${question.difficulty}): ${question.id ?? question.statement}`);
    }
    assert(question.explanation?.trim(), `${frozen.course_slug}: nova questão sem explicação`);
    assert(Array.isArray(question.options) && question.options.length === 5, `${frozen.course_slug}: nova questão sem 5 alternativas`);
    assert(question.options.filter((option) => option.is_correct).length === 1, `${frozen.course_slug}: nova questão sem gabarito único`);
    const st = sourceType(question);
    assert(["INEDITA_APROVA_VALIDADA", "OFICIAL_IGEDUC", "OFICIAL_OUTRA_BANCA"].includes(st), `${frozen.course_slug}: source_type inválido em questão nova (${st})`);

    const subject = subjectOfQuestion.get(question);
    const officialTitles = officialCurriculumTopics(curriculum, subject.title);
    assert(Array.isArray(question.topic_keys) && question.topic_keys.length > 0, `${frozen.course_slug}: nova questão sem topic_keys`);
    const resolvedTitles = question.topic_keys.map((key) => resolveRootTopicTitle(subject, key)).filter(Boolean);
    assert(resolvedTitles.some((title) => officialTitles.has(normalize(title))), `${frozen.course_slug}: nova questão fora dos tópicos oficiais do edital: ${question.id ?? question.statement}`);
  }

  const subjectProgress = [];
  for (const subjectPlan of plan.subjects) {
    const manifestSubject = (manifest.subjects ?? []).find((subject) => normalize(subject.title) === normalize(subjectPlan.title));
    assert(manifestSubject, `${frozen.course_slug}: disciplina planejada ausente no manifest: ${subjectPlan.title}`);
    const questions = (manifestSubject.lessons ?? []).flatMap((lesson) => lesson.questions ?? []);
    const added = questions.filter((question) => !frozenFingerprints.has(questionFingerprint(question)));
    const newCount = added.filter(isExpansionQuestion).length;
    const otherCount = added.length - newCount;
    if (requireFinal) assert(newCount >= subjectPlan.new_hard_questions, `${frozen.course_slug}/${subjectPlan.title}: ${newCount} novas da expansão; meta ${subjectPlan.new_hard_questions}`);
    subjectProgress.push({
      title: subjectPlan.title,
      new_hard_questions: newCount,
      target_new_hard_questions: subjectPlan.new_hard_questions,
      other_added_questions: otherCount,
    });
  }

  const expansionQuestions = newQuestions.filter(isExpansionQuestion);
  const otherAdditions = newQuestions.filter((question) => !isExpansionQuestion(question));

  if (requireFinal) {
    assert(currentQuestions.length >= frozen.target_questions, `${frozen.course_slug}: ${currentQuestions.length} questões; meta ${frozen.target_questions}`);
    assert(expansionQuestions.length >= frozen.minimum_additions_30pct, `${frozen.course_slug}: apenas ${expansionQuestions.length} novas da expansão; meta ${frozen.minimum_additions_30pct}`);
  }

  summaries.push({
    course_slug: frozen.course_slug,
    baseline_questions: frozen.baseline_questions,
    current_questions: currentQuestions.length,
    new_hard_questions: expansionQuestions.length,
    minimum_new_hard_questions: frozen.minimum_additions_30pct,
    other_added_questions: otherAdditions.length,
    target_questions: frozen.target_questions,
    remaining: Math.max(0, frozen.minimum_additions_30pct - expansionQuestions.length),
    subjects: subjectProgress,
  });
}

console.log(JSON.stringify({ mode: requireFinal ? "final" : "progress", modules: summaries }, null, 2));
