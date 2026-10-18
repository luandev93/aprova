#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const baseline = JSON.parse(await readFile(path.join(contentDir, "question-expansion-baseline.json"), "utf8"));
const outputPath = path.join(contentDir, "question-expansion-integrity-report.json");
const marker = "[EXPANSAO_DIFICIL_30]";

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

function rootTopic(subject, key) {
  const byKey = new Map((subject.topics ?? []).map((topic) => [topic.key, topic]));
  let current = byKey.get(key);
  const seen = new Set();
  while (current?.parent_key) {
    if (seen.has(current.key)) return null;
    seen.add(current.key);
    current = byKey.get(current.parent_key);
  }
  return current ?? null;
}

function stemFamily(statement, topicTitle) {
  const firstBlock = String(statement ?? "").split(/\n\s*\n/)[0];
  let value = normalize(firstBlock);
  const topic = normalize(topicTitle);
  if (topic) value = value.split(topic).join("{topic}");
  return value.replace(/\b(i|ii|iii|iv)\b/g, "{roman}").trim();
}

function publicMetaHits(question) {
  const text = normalize(`${question.statement ?? ""} ${question.explanation ?? ""}`);
  const rules = [
    ["padrao de cobranca", "padrão de cobrança"],
    ["bateria dificil", "bateria difícil"],
    ["questao integradora", "questão integradora"],
    ["microitem", "microitem"],
    ["expansao dificil", "expansão difícil"],
    ["gabarito validado", "gabarito validado"],
    ["questao e de sintese", "questão é de síntese"],
  ];
  return rules.filter(([needle]) => text.includes(needle)).map(([, label]) => label);
}

const modules = [];
const globalFailures = [];

for (const frozen of baseline.modules) {
  const manifest = JSON.parse(await readFile(path.join(contentDir, frozen.manifest), "utf8"));
  const failures = [];
  const stemCounts = new Map();
  const statementSeen = new Map();
  let expansionCount = 0;
  let directStatementReuse = 0;
  let copiedAnswerFragments = 0;
  let publicMetaLanguage = 0;
  let duplicateStatements = 0;

  for (const subject of manifest.subjects ?? []) {
    for (const lesson of subject.lessons ?? []) {
      const baseQuestions = (lesson.questions ?? []).filter((question) => !isExpansion(question));
      const baseStatements = baseQuestions
        .map((question) => normalize(question.statement))
        .filter((statement) => statement.length >= 40);
      const baseOptionBodies = baseQuestions
        .flatMap((question) => question.options ?? [])
        .map((option) => normalize(option.body))
        .filter((body) => body.length >= 24);

      for (const question of lesson.questions ?? []) {
        if (!isExpansion(question)) continue;
        expansionCount += 1;

        const statement = normalize(question.statement);
        const previous = statementSeen.get(statement) ?? 0;
        if (previous > 0) duplicateStatements += 1;
        statementSeen.set(statement, previous + 1);

        const reusedStatements = baseStatements.filter((base) => statement.includes(base));
        if (reusedStatements.length) {
          directStatementReuse += 1;
          failures.push({
            type: "BASE_STATEMENT_REUSE",
            subject: subject.title,
            lesson: lesson.title,
            count: reusedStatements.length,
            preview: String(question.statement ?? "").slice(0, 220),
          });
        }

        const reusedOptions = new Set(baseOptionBodies.filter((body) => statement.includes(body)));
        if (reusedOptions.size >= 2) {
          copiedAnswerFragments += 1;
          failures.push({
            type: "BASE_OPTION_TEXT_REUSE",
            subject: subject.title,
            lesson: lesson.title,
            count: reusedOptions.size,
            preview: String(question.statement ?? "").slice(0, 220),
          });
        }

        const metaHits = publicMetaHits(question);
        if (metaHits.length) {
          publicMetaLanguage += 1;
          failures.push({
            type: "PUBLIC_META_LANGUAGE",
            subject: subject.title,
            lesson: lesson.title,
            hits: metaHits,
            preview: String(question.statement ?? "").slice(0, 220),
          });
        }

        const root = rootTopic(subject, question.topic_keys?.[0]);
        const family = stemFamily(question.statement, root?.title ?? "");
        stemCounts.set(family, (stemCounts.get(family) ?? 0) + 1);
      }
    }
  }

  const stemFamilies = [...stemCounts.entries()].sort((a, b) => b[1] - a[1]);
  const dominantStem = stemFamilies[0] ?? ["", 0];
  const dominantStemShare = expansionCount ? dominantStem[1] / expansionCount : 0;
  const minimumStemFamilies = Math.min(12, Math.max(6, Math.ceil(expansionCount / 40)));

  if (duplicateStatements > 0) {
    failures.push({ type: "DUPLICATE_EXPANSION_STATEMENTS", count: duplicateStatements });
  }
  if (stemFamilies.length < minimumStemFamilies) {
    failures.push({
      type: "INSUFFICIENT_STEM_DIVERSITY",
      observed: stemFamilies.length,
      required: minimumStemFamilies,
    });
  }
  if (dominantStemShare > 0.15) {
    failures.push({
      type: "DOMINANT_STEM_FAMILY",
      family: dominantStem[0],
      count: dominantStem[1],
      share_percent: Number((dominantStemShare * 100).toFixed(2)),
      limit_percent: 15,
    });
  }

  const summary = {
    course_slug: frozen.course_slug,
    expansion_questions: expansionCount,
    direct_statement_reuse_questions: directStatementReuse,
    copied_answer_fragment_questions: copiedAnswerFragments,
    public_meta_language_questions: publicMetaLanguage,
    duplicate_expansion_statements: duplicateStatements,
    distinct_stem_families: stemFamilies.length,
    minimum_stem_families: minimumStemFamilies,
    dominant_stem_share_percent: Number((dominantStemShare * 100).toFixed(2)),
    status: failures.length ? "FAIL" : "PASS",
    failures: failures.slice(0, 40),
  };

  modules.push(summary);
  if (failures.length) globalFailures.push(`${frozen.course_slug}: ${failures.length} falha(s) de integridade editorial`);
}

const report = {
  version: 1,
  scope: "Integridade editorial da expansão difícil >=30%",
  marker,
  status: globalFailures.length ? "FAIL" : "PASS",
  invariants: {
    no_baseline_statement_copy: true,
    no_multi_fragment_answer_copy_into_statement: true,
    no_public_generation_meta_language: true,
    no_duplicate_expansion_statement: true,
    minimum_stem_diversity: true,
    dominant_stem_family_at_most_15_percent: true,
  },
  modules,
  failures: globalFailures,
};

await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify({
  status: report.status,
  modules: modules.map((module) => ({
    course_slug: module.course_slug,
    status: module.status,
    expansion_questions: module.expansion_questions,
    direct_statement_reuse_questions: module.direct_statement_reuse_questions,
    copied_answer_fragment_questions: module.copied_answer_fragment_questions,
    public_meta_language_questions: module.public_meta_language_questions,
    distinct_stem_families: module.distinct_stem_families,
    dominant_stem_share_percent: module.dominant_stem_share_percent,
  })),
}, null, 2));

if (report.status !== "PASS") {
  throw new Error(`Integridade editorial reprovada: ${globalFailures.join("; ")}`);
}
