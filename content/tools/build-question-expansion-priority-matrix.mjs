#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const baselinePath = path.join(contentDir, "question-expansion-baseline.json");
const outputPath = path.join(contentDir, "question-expansion-priority-matrix.json");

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

function evidenceCount(topic) {
  const candidates = [topic.official_igeduc_evidence, topic.igeduc_evidence, topic.evidence];
  for (const value of candidates) {
    if (Array.isArray(value)) return value.length;
  }
  return 0;
}

function topicTier(topic) {
  const evidence = evidenceCount(topic);
  if (evidence >= 3) return "A";
  if (evidence >= 1) return "B";
  return "C";
}

function topicWeight(topic) {
  const evidence = evidenceCount(topic);
  const subtopics = Array.isArray(topic.subtopics) ? topic.subtopics.length : 0;
  const tierBoost = evidence >= 3 ? 8 : evidence >= 1 ? 4 : 1;
  const evidenceBoost = evidence * 3;
  const breadthBoost = Math.min(4, Math.ceil(subtopics / 3));
  return tierBoost + evidenceBoost + breadthBoost;
}

function apportion(total, entries, weightOf) {
  assert(Number.isInteger(total) && total >= 0, `Total inválido para rateio: ${total}`);
  assert(entries.length > 0, "Rateio exige ao menos uma entrada");
  const weights = entries.map((entry) => Math.max(0, Number(weightOf(entry)) || 0));
  const sum = weights.reduce((a, b) => a + b, 0);
  assert(sum > 0, "Soma dos pesos deve ser positiva");
  const raw = weights.map((weight) => (total * weight) / sum);
  const allocation = raw.map(Math.floor);
  const remaining = total - allocation.reduce((a, b) => a + b, 0);
  const order = raw
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (let i = 0; i < remaining; i++) allocation[order[i % order.length].index] += 1;
  return allocation;
}

function apportionTopics(total, topics) {
  assert(topics.length > 0, "Disciplina sem tópicos oficiais no currículo");
  const allocation = new Array(topics.length).fill(0);
  if (total >= topics.length) {
    allocation.fill(1);
    total -= topics.length;
  }
  if (total > 0) {
    const extra = apportion(total, topics, topicWeight);
    for (let i = 0; i < allocation.length; i++) allocation[i] += extra[i];
  }
  return allocation;
}

function normalizeBlueprint(curriculum) {
  if (Array.isArray(curriculum.exam_blueprint)) return curriculum.exam_blueprint;
  if (Array.isArray(curriculum.exam_blueprint?.subjects)) return curriculum.exam_blueprint.subjects;
  if (Array.isArray(curriculum.subjects)) {
    return curriculum.subjects.map((subject) => ({
      subject: subject.title,
      question_count: subject.exam_question_count,
      weight_percent: subject.exam_question_count && curriculum.source?.exam_questions
        ? (subject.exam_question_count / curriculum.source.exam_questions) * 100
        : null,
    }));
  }
  throw new Error(`${curriculum.course_slug ?? curriculum.title}: distribuição da prova não reconhecida`);
}

function officialTopics(subject) {
  return (subject.topics ?? []).filter((topic) => String(topic.priority ?? "OFICIAL").toUpperCase() !== "COMPLEMENTAR");
}

const baseline = JSON.parse(await readFile(baselinePath, "utf8"));
assert(baseline.policy?.expansion_minimum_percent === 30, "Baseline deve exigir +30%");

const matrixModules = [];
for (const frozen of baseline.modules) {
  const curriculumPath = path.join(contentDir, `${frozen.course_slug}-curriculum.json`);
  const curriculum = JSON.parse(await readFile(curriculumPath, "utf8"));
  const blueprint = normalizeBlueprint(curriculum);
  const subjects = curriculum.subjects ?? [];
  assert(subjects.length > 0, `${frozen.course_slug}: currículo sem disciplinas`);

  const blueprintBySubject = new Map(blueprint.map((item) => [normalize(item.subject ?? item.title), item]));
  const subjectInputs = frozen.subjects.map((baselineSubject) => {
    const key = normalize(baselineSubject.title);
    const curriculumSubject = subjects.find((subject) => normalize(subject.title) === key);
    assert(curriculumSubject, `${frozen.course_slug}: disciplina da baseline não encontrada no currículo: ${baselineSubject.title}`);
    const bp = blueprintBySubject.get(key);
    const weight = Number(bp?.weight_percent ?? 0) || Number(bp?.question_count ?? curriculumSubject.exam_question_count ?? 0);
    assert(weight > 0, `${frozen.course_slug}/${baselineSubject.title}: peso da prova ausente`);
    return { baselineSubject, curriculumSubject, bp, weight };
  });

  const subjectAllocations = apportion(frozen.minimum_additions_30pct, subjectInputs, (entry) => entry.weight);
  const subjectPlans = subjectInputs.map((entry, index) => {
    const topics = officialTopics(entry.curriculumSubject);
    assert(topics.length > 0, `${frozen.course_slug}/${entry.baselineSubject.title}: sem tópicos oficiais`);
    const quota = subjectAllocations[index];
    const topicAllocations = apportionTopics(quota, topics);
    const topicPlans = topics.map((topic, topicIndex) => ({
      position: topic.position,
      title: topic.title,
      priority_tier: topicTier(topic),
      igeduc_evidence_count: evidenceCount(topic),
      subtopics_count: Array.isArray(topic.subtopics) ? topic.subtopics.length : 0,
      priority_score: topicWeight(topic),
      new_hard_questions: topicAllocations[topicIndex],
    }));
    assert(topicPlans.reduce((sum, topic) => sum + topic.new_hard_questions, 0) === quota, `${frozen.course_slug}/${entry.baselineSubject.title}: cota de tópicos inconsistente`);
    return {
      title: entry.baselineSubject.title,
      exam_weight_percent: Number(entry.bp?.weight_percent ?? 0) || null,
      baseline_questions: entry.baselineSubject.questions,
      new_hard_questions: quota,
      projected_questions: entry.baselineSubject.questions + quota,
      official_topics_count: topics.length,
      topics: topicPlans,
    };
  });

  assert(subjectPlans.reduce((sum, subject) => sum + subject.new_hard_questions, 0) === frozen.minimum_additions_30pct, `${frozen.course_slug}: soma das cotas não atinge a meta`);

  matrixModules.push({
    course_slug: frozen.course_slug,
    course_title: frozen.course_title,
    baseline_questions: frozen.baseline_questions,
    minimum_new_hard_questions: frozen.minimum_additions_30pct,
    target_questions: frozen.target_questions,
    subjects: subjectPlans,
  });
}

const output = {
  version: 1,
  policy: {
    additive_only: true,
    minimum_growth_percent: 30,
    new_questions_difficulty: "DIFICIL",
    source_default: "INEDITA_APROVA_VALIDADA",
    official_edital_only: true,
    exclude_complementary_topics: true,
    priority_basis: [
      "peso da disciplina no edital",
      "evidência de recorrência IGEDUC registrada no currículo",
      "amplitude de subtemas do tópico",
      "cobertura mínima de cada tópico oficial",
    ],
    tier_definition: {
      A: "3 ou mais evidências IGEDUC registradas",
      B: "1 ou 2 evidências IGEDUC registradas",
      C: "sem evidência direta registrada; permanece dentro do edital e recebe cobertura mínima",
    },
  },
  modules: matrixModules,
};

await writeFile(outputPath, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(JSON.stringify({
  path: path.relative(root, outputPath),
  modules: matrixModules.map((module) => ({
    course_slug: module.course_slug,
    baseline_questions: module.baseline_questions,
    new_hard_questions: module.minimum_new_hard_questions,
    target_questions: module.target_questions,
    subject_quotas: module.subjects.map((subject) => ({ title: subject.title, new_hard_questions: subject.new_hard_questions, official_topics: subject.official_topics_count })),
  })),
}, null, 2));
