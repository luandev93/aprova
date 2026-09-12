#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const baseline = JSON.parse(await readFile(path.join(contentDir, "question-expansion-baseline.json"), "utf8"));
const matrix = JSON.parse(await readFile(path.join(contentDir, "question-expansion-priority-matrix.json"), "utf8"));
const outputPath = path.join(contentDir, "question-expansion-quality-report.json");
const marker = "[EXPANSAO_DIFICIL_30]";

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

function isExpansion(question) {
  return String(question.source?.notes ?? "").includes(marker);
}

function percentile(values, p) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil(sorted.length * p) - 1);
  return sorted[index];
}

function average(values) {
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
}

function rootTopic(subject, key) {
  const byKey = new Map((subject.topics ?? []).map((topic) => [topic.key, topic]));
  let current = byKey.get(key);
  const seen = new Set();
  while (current?.parent_key) {
    assert(!seen.has(current.key), `${subject.title}: ciclo em topic_keys`);
    seen.add(current.key);
    current = byKey.get(current.parent_key);
  }
  return current ?? null;
}

function classifyFormat(statement) {
  if (/sequ[eê]ncia correta/i.test(statement) && /\bV\b.*\bF\b|verdadeiras? \(V\)/is.test(statement)) return "VF_SEQUENCE";
  if (/assinale o conjunto correto/i.test(statement)) return "ASSOCIATION_SET";
  if (/est[aã]o adequadamente relacionadas apenas/i.test(statement)) return "ASSOCIATION_ONLY";
  if (/identifique quais rela[cç][oõ]es est[aã]o corretas/i.test(statement)) return "ASSOCIATION_IDENTIFY";
  if (/quest[aã]o integradora|julgue as associa[cç][oõ]es/i.test(statement)) return "INTEGRATIVE_ASSOCIATION";
  return "OTHER";
}

function romanAssociationLines(statement) {
  return String(statement)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^(I|II|III|IV)\.\s/.test(line));
}

function optionPosition(question) {
  const index = (question.options ?? []).findIndex((option) => option.is_correct);
  return index >= 0 ? index + 1 : null;
}

const matrixBySlug = new Map(matrix.modules.map((module) => [module.course_slug, module]));
const modules = [];
const globalWarnings = [];
let globalNew = 0;
let globalLong = 0;

for (const frozen of baseline.modules) {
  const manifest = JSON.parse(await readFile(path.join(contentDir, frozen.manifest), "utf8"));
  const plan = matrixBySlug.get(frozen.course_slug);
  assert(plan, `${frozen.course_slug}: matriz ausente`);

  const newItems = [];
  for (const subject of manifest.subjects ?? []) {
    for (const lesson of subject.lessons ?? []) {
      for (const question of lesson.questions ?? []) {
        if (!isExpansion(question)) continue;
        const root = rootTopic(subject, question.topic_keys?.[0]);
        newItems.push({ subject, lesson, question, root });
      }
    }
  }

  assert(newItems.length >= frozen.minimum_additions_30pct, `${frozen.course_slug}: expansão abaixo da meta`);
  globalNew += newItems.length;

  const statementLengths = newItems.map(({ question }) => String(question.statement).length);
  const explanationLengths = newItems.map(({ question }) => String(question.explanation).length);
  const formatCounts = {};
  const correctPositionCounts = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  const tierCounts = { A: 0, B: 0, C: 0, UNKNOWN: 0 };
  const subjectCounts = {};
  const longExamples = [];
  const warnings = [];

  const planSubjectByName = new Map(plan.subjects.map((subject) => [normalize(subject.title), subject]));

  for (const { subject, lesson, question, root } of newItems) {
    assert(question.difficulty === "DIFICIL", `${frozen.course_slug}: expansão contém questão não difícil`);
    assert(question.source?.source_type === "INEDITA_APROVA_VALIDADA", `${frozen.course_slug}: expansão autoral com source_type inesperado`);
    assert(Array.isArray(question.options) && question.options.length === 5, `${frozen.course_slug}: expansão sem 5 alternativas`);
    assert(question.options.filter((option) => option.is_correct).length === 1, `${frozen.course_slug}: expansão sem gabarito único`);
    assert(question.explanation?.trim(), `${frozen.course_slug}: expansão sem explicação`);
    assert(root?.title, `${frozen.course_slug}: expansão sem tópico-raiz válido`);

    const lines = romanAssociationLines(question.statement);
    assert(lines.length === 4, `${frozen.course_slug}/${lesson.title}: questão de expansão deve integrar exatamente 4 microitens`);
    assert(new Set(lines.map(normalize)).size === 4, `${frozen.course_slug}/${lesson.title}: microitens repetidos na mesma questão`);

    const format = classifyFormat(question.statement);
    formatCounts[format] = (formatCounts[format] ?? 0) + 1;
    assert(format !== "OTHER", `${frozen.course_slug}: formato de expansão não reconhecido`);

    const position = optionPosition(question);
    assert(position, `${frozen.course_slug}: gabarito ausente`);
    correctPositionCounts[String.fromCharCode(64 + position)] += 1;

    const subjectKey = normalize(subject.title);
    subjectCounts[subject.title] = (subjectCounts[subject.title] ?? 0) + 1;
    const planSubject = planSubjectByName.get(subjectKey);
    const topicPlan = planSubject?.topics?.find((topic) => normalize(topic.title) === normalize(root.title));
    const tier = topicPlan?.priority_tier ?? "UNKNOWN";
    tierCounts[tier] = (tierCounts[tier] ?? 0) + 1;

    const length = String(question.statement).length;
    if (length > 2500) {
      globalLong += 1;
      if (longExamples.length < 5) longExamples.push({ subject: subject.title, lesson: lesson.title, chars: length, preview: String(question.statement).slice(0, 180) });
    }
  }

  for (const subjectPlan of plan.subjects) {
    const actual = subjectCounts[subjectPlan.title] ?? 0;
    assert(actual >= subjectPlan.new_hard_questions, `${frozen.course_slug}/${subjectPlan.title}: ${actual} novas; matriz exige ${subjectPlan.new_hard_questions}`);
  }

  const dominantFormat = Object.entries(formatCounts).sort((a, b) => b[1] - a[1])[0] ?? ["NONE", 0];
  const dominantShare = newItems.length ? dominantFormat[1] / newItems.length : 0;
  if (dominantShare > 0.60) warnings.push(`Formato ${dominantFormat[0]} representa ${Math.round(dominantShare * 100)}% das novas questões.`);
  const longCount = statementLengths.filter((length) => length > 2500).length;
  if (longCount > 0) warnings.push(`${longCount} questão(ões) têm enunciado acima de 2.500 caracteres; revisar legibilidade em tela pequena.`);
  if (Math.max(...statementLengths) > 8000) warnings.push(`Há enunciado acima de 8.000 caracteres; prioridade alta de revisão editorial.`);

  const positionValues = Object.values(correctPositionCounts);
  const maxPosition = Math.max(...positionValues);
  const minPosition = Math.min(...positionValues);
  if (maxPosition - minPosition > Math.ceil(newItems.length * 0.12)) warnings.push("Distribuição de gabaritos A–E apresenta desequilíbrio superior ao limite editorial de 12% do lote.");

  modules.push({
    course_slug: frozen.course_slug,
    course_title: frozen.course_title,
    baseline_questions: frozen.baseline_questions,
    new_hard_questions: newItems.length,
    final_questions: frozen.baseline_questions + newItems.length,
    growth_percent: Number(((newItems.length / frozen.baseline_questions) * 100).toFixed(2)),
    target_minimum_new: frozen.minimum_additions_30pct,
    structural_status: "PASS",
    statement_length: {
      average_chars: average(statementLengths),
      p95_chars: percentile(statementLengths, 0.95),
      max_chars: Math.max(...statementLengths),
      above_2500_chars: longCount,
    },
    explanation_length: {
      average_chars: average(explanationLengths),
      p95_chars: percentile(explanationLengths, 0.95),
      max_chars: Math.max(...explanationLengths),
    },
    formats: formatCounts,
    correct_option_distribution: correctPositionCounts,
    priority_tier_distribution: tierCounts,
    by_subject: subjectCounts,
    warnings,
    long_statement_examples: longExamples,
  });
}

if (globalLong > 0) globalWarnings.push(`${globalLong} de ${globalNew} questões novas excedem 2.500 caracteres; são válidas estruturalmente, mas merecem revisão de legibilidade.`);

const report = {
  version: 1,
  scope: "Expansão aditiva de questões difíceis >=30%",
  marker,
  status: globalWarnings.length ? "PASS_WITH_EDITORIAL_WARNINGS" : "PASS",
  invariants: {
    all_new_questions_difficult: true,
    all_new_questions_original_aprova: true,
    exactly_five_options: true,
    exactly_one_correct_option: true,
    exactly_four_distinct_microitems_per_expansion_question: true,
    official_edital_topic_mapping_required: true,
    baseline_preservation_validated_elsewhere: true,
  },
  totals: {
    modules: modules.length,
    new_hard_questions: globalNew,
    long_statements_above_2500: globalLong,
  },
  global_warnings: globalWarnings,
  modules,
};

await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify({
  status: report.status,
  totals: report.totals,
  modules: modules.map((module) => ({
    course_slug: module.course_slug,
    growth_percent: module.growth_percent,
    new_hard_questions: module.new_hard_questions,
    p95_statement_chars: module.statement_length.p95_chars,
    long_statements: module.statement_length.above_2500_chars,
    warnings: module.warnings.length,
  })),
  global_warnings: report.global_warnings,
}, null, 2));
