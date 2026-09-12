#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const baseline = JSON.parse(await readFile(path.join(contentDir, "question-expansion-baseline.json"), "utf8"));
const outputPath = path.join(contentDir, "question-expansion-authoring-progress.json");
const expansionMarker = "[EXPANSAO_DIFICIL_30]";
const authoredMarker = "[AUTORIA_CURADA]";

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function hasMarker(question, marker) {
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

const modules = [];
let totalExpansion = 0;
let totalAuthored = 0;

for (const frozen of baseline.modules) {
  const manifest = JSON.parse(await readFile(path.join(contentDir, frozen.manifest), "utf8"));
  const subjects = [];
  let moduleExpansion = 0;
  let moduleAuthored = 0;

  for (const subject of manifest.subjects ?? []) {
    const topicMap = new Map();
    let subjectExpansion = 0;
    let subjectAuthored = 0;

    for (const lesson of subject.lessons ?? []) {
      for (const question of lesson.questions ?? []) {
        if (!hasMarker(question, expansionMarker)) continue;
        subjectExpansion += 1;
        moduleExpansion += 1;
        totalExpansion += 1;

        const authored = hasMarker(question, authoredMarker);
        if (authored) {
          subjectAuthored += 1;
          moduleAuthored += 1;
          totalAuthored += 1;
        }

        const root = rootTopic(subject, question.topic_keys?.[0]);
        const title = root?.title ?? "Tópico não resolvido";
        const key = normalize(title);
        if (!topicMap.has(key)) topicMap.set(key, { title, expansion_questions: 0, authored_questions: 0, remaining_synthetic: 0 });
        const stats = topicMap.get(key);
        stats.expansion_questions += 1;
        if (authored) stats.authored_questions += 1;
      }
    }

    for (const stats of topicMap.values()) {
      stats.remaining_synthetic = stats.expansion_questions - stats.authored_questions;
    }

    if (subjectExpansion > 0) {
      subjects.push({
        title: subject.title,
        expansion_questions: subjectExpansion,
        authored_questions: subjectAuthored,
        remaining_synthetic: subjectExpansion - subjectAuthored,
        completion_percent: Number(((subjectAuthored / subjectExpansion) * 100).toFixed(2)),
        topics: [...topicMap.values()],
      });
    }
  }

  modules.push({
    course_slug: frozen.course_slug,
    course_title: frozen.course_title,
    expansion_questions: moduleExpansion,
    authored_questions: moduleAuthored,
    remaining_synthetic: moduleExpansion - moduleAuthored,
    completion_percent: moduleExpansion ? Number(((moduleAuthored / moduleExpansion) * 100).toFixed(2)) : 0,
    subjects,
  });
}

const report = {
  version: 1,
  status: totalAuthored === totalExpansion ? "COMPLETE" : "IN_PROGRESS",
  markers: { expansion: expansionMarker, authored: authoredMarker },
  totals: {
    expansion_questions: totalExpansion,
    authored_questions: totalAuthored,
    remaining_synthetic: totalExpansion - totalAuthored,
    completion_percent: totalExpansion ? Number(((totalAuthored / totalExpansion) * 100).toFixed(2)) : 0,
  },
  modules,
};

await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify({ status: report.status, totals: report.totals, modules: modules.map(({ course_slug, expansion_questions, authored_questions, remaining_synthetic, completion_percent }) => ({ course_slug, expansion_questions, authored_questions, remaining_synthetic, completion_percent })) }, null, 2));
