#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const baseline = JSON.parse(await readFile(path.join(contentDir, "question-expansion-baseline.json"), "utf8"));
const matrix = JSON.parse(await readFile(path.join(contentDir, "question-expansion-priority-matrix.json"), "utf8"));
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

function rootTopic(subject, key) {
  const byKey = new Map((subject.topics ?? []).map((topic) => [topic.key, topic]));
  let current = byKey.get(key);
  const seen = new Set();
  while (current?.parent_key) {
    assert(!seen.has(current.key), `${subject.title}: ciclo de tópico detectado`);
    seen.add(current.key);
    current = byKey.get(current.parent_key);
  }
  return current ?? null;
}

function correctOption(question) {
  return question.options?.find((option) => option.is_correct) ?? null;
}

function rankedBaseQuestions(lesson) {
  const rank = { DIFICIL: 0, MEDIO: 1, FACIL: 2 };
  const candidates = (lesson.questions ?? [])
    .filter((question) => !isExpansion(question))
    .filter((question) => question.statement?.trim())
    .filter((question) => Array.isArray(question.options) && question.options.length === 5)
    .filter((question) => correctOption(question));
  candidates.sort((a, b) => (rank[a.difficulty] ?? 9) - (rank[b.difficulty] ?? 9));
  assert(candidates.length >= 4, `${lesson.title}: são necessárias ao menos 4 questões-base válidas`);
  return candidates;
}

function associationFrom(question, shouldBeCorrect, salt) {
  const correct = correctOption(question);
  const wrong = question.options.filter((option) => !option.is_correct);
  assert(correct && wrong.length === 4, "Questão-base inválida para síntese");
  const selected = shouldBeCorrect ? correct : wrong[salt % wrong.length];
  return {
    prompt: String(question.statement).trim(),
    selected: String(selected.body).trim(),
    correct: shouldBeCorrect,
    actual: String(correct.body).trim(),
  };
}

function associationText(item) {
  return `${item.prompt} → ${item.selected}`;
}

function indicesFromMask(mask) {
  return mask.map((value, index) => (value ? index + 1 : null)).filter(Boolean);
}

function comboText(indices) {
  if (indices.length === 1) return `apenas ${roman(indices[0])}.`;
  if (indices.length === 2) return `${roman(indices[0])} e ${roman(indices[1])}.`;
  const head = indices.slice(0, -1).map(roman).join(", ");
  return `${head} e ${roman(indices.at(-1))}.`;
}

function roman(index) {
  return ["", "I", "II", "III", "IV"][index];
}

function allMasks() {
  const out = [];
  for (let n = 1; n < 15; n++) out.push([0, 1, 2, 3].map((bit) => Boolean(n & (1 << bit))));
  return out;
}

function hamming(a, b) {
  return a.reduce((sum, value, index) => sum + Number(value !== b[index]), 0);
}

function placeCorrect(correctBody, distractorBodies, correctPosition) {
  const bodies = [...distractorBodies.slice(0, 4)];
  bodies.splice(correctPosition - 1, 0, correctBody);
  assert(bodies.length === 5 && new Set(bodies).size === 5, "Alternativas sintéticas duplicadas");
  return bodies.map((body, index) => ({ position: index + 1, body, is_correct: index + 1 === correctPosition }));
}

const masks = [
  [true, false, true, false],
  [true, true, false, true],
  [false, true, true, false],
  [true, false, false, true],
  [false, true, false, true],
  [true, true, true, false],
  [false, true, true, true],
  [true, false, true, true],
];

const stemTemplates = [
  (topic) => `Em uma revisão avançada de ${topic}, analise as quatro associações entre comando e resposta. Estão adequadamente relacionadas apenas:`,
  (topic) => `Considerando ${topic} e o padrão de cobrança por discriminação entre alternativas próximas, avalie as associações I a IV. Assinale o conjunto CORRETO:`,
  (topic) => `No tópico ${topic}, cada item abaixo relaciona um comando a uma possível resposta. Identifique quais relações estão corretas:`,
  (topic) => `Para resolver uma questão integradora sobre ${topic}, julgue as associações I, II, III e IV e assinale a alternativa adequada:`,
];

const sequenceTemplates = [
  (topic) => `Sobre ${topic}, julgue as associações I a IV como verdadeiras (V) quando a resposta indicada atende corretamente ao comando e falsas (F) quando não atende. A sequência correta é:`,
  (topic) => `Em uma bateria difícil de ${topic}, classifique cada associação entre comando e resposta como V ou F. Assinale a sequência correta:`,
];

function buildCombinationQuestion({ lesson, topicTitle, sequence }) {
  const base = rankedBaseQuestions(lesson);
  const mask = masks[sequence % masks.length];
  const selected = [];
  const used = new Set();
  for (let i = 0; i < 4; i++) {
    let index = (sequence * 3 + i * 2) % base.length;
    while (used.has(index)) index = (index + 1) % base.length;
    used.add(index);
    selected.push(associationFrom(base[index], mask[i], sequence + i));
  }

  const lines = selected.map((item, index) => `${roman(index + 1)}. ${associationText(item)}`).join("\n");
  const useSequence = sequence % 3 === 1;
  let options;
  let statement;

  if (useSequence) {
    statement = `${sequenceTemplates[sequence % sequenceTemplates.length](topicTitle)}\n\n${lines}`;
    const correctBody = mask.map((value) => (value ? "V" : "F")).join(" – ");
    const distractorMasks = [
      mask.map((value, i) => (i === 0 ? !value : value)),
      mask.map((value, i) => (i === 1 ? !value : value)),
      mask.map((value, i) => (i === 2 ? !value : value)),
      mask.map((value, i) => (i === 3 ? !value : value)),
    ];
    const distractors = distractorMasks.map((candidate) => candidate.map((value) => (value ? "V" : "F")).join(" – "));
    options = placeCorrect(correctBody, distractors, (sequence % 5) + 1);
  } else {
    statement = `${stemTemplates[sequence % stemTemplates.length](topicTitle)}\n\n${lines}`;
    const correctIndices = indicesFromMask(mask);
    const correctBody = comboText(correctIndices);
    const candidates = allMasks()
      .filter((candidate) => candidate.some((value, index) => value !== mask[index]))
      .sort((a, b) => hamming(a, mask) - hamming(b, mask) || indicesFromMask(a).length - indicesFromMask(b).length)
      .map(indicesFromMask)
      .map(comboText)
      .filter((body, index, arr) => body !== correctBody && arr.indexOf(body) === index);
    options = placeCorrect(correctBody, candidates, (sequence % 5) + 1);
  }

  const explanationLines = selected.map((item, index) => {
    const label = `${roman(index + 1)} — ${item.correct ? "CORRETA" : "INCORRETA"}`;
    if (item.correct) return `${label}: para “${item.prompt}”, a resposta indicada coincide com o gabarito validado: “${item.actual}”.`;
    return `${label}: a resposta indicada não atende ao comando. O gabarito validado para esse microitem é “${item.actual}”.`;
  });

  return {
    statement,
    explanation: `${explanationLines.join(" ")} A questão é de síntese: exige acertar simultaneamente quatro relações do mesmo tópico, elevando o nível de discriminação sem sair do conteúdo da aula.`,
    options,
    source: {
      source_type: "INEDITA_APROVA_VALIDADA",
      notes: `${marker} Questão inédita APROVA de alta dificuldade, construída por síntese de microitens já validados da própria aula e alocada conforme peso do edital e incidência IGEDUC registrada no currículo. Não reproduz questão oficial.`,
    },
    difficulty: "DIFICIL",
    review_status: "VALIDADA",
    topic_keys: [...new Set(lesson.topic_keys ?? [])],
  };
}

const matrixBySlug = new Map(matrix.modules.map((module) => [module.course_slug, module]));
const reports = [];

for (const frozen of baseline.modules) {
  const plan = matrixBySlug.get(frozen.course_slug);
  assert(plan, `${frozen.course_slug}: plano ausente`);
  const manifestPath = path.join(contentDir, frozen.manifest);
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  let added = 0;

  for (const subjectPlan of plan.subjects) {
    const subject = manifest.subjects.find((entry) => normalize(entry.title) === normalize(subjectPlan.title));
    assert(subject, `${frozen.course_slug}: disciplina não encontrada: ${subjectPlan.title}`);

    for (const topicPlan of subjectPlan.topics) {
      const targetTitle = normalize(topicPlan.title);
      const candidateLessons = (subject.lessons ?? []).filter((lesson) => {
        const root = rootTopic(subject, lesson.topic_keys?.[0]);
        return normalize(root?.title) === targetTitle;
      });
      assert(candidateLessons.length > 0, `${frozen.course_slug}/${subject.title}/${topicPlan.title}: nenhuma aula vinculada ao tópico oficial`);

      const existingForTopic = candidateLessons
        .flatMap((lesson) => lesson.questions ?? [])
        .filter(isExpansion).length;
      const deficit = Math.max(0, topicPlan.new_hard_questions - existingForTopic);

      for (let i = 0; i < deficit; i++) {
        const lesson = candidateLessons[(existingForTopic + i) % candidateLessons.length];
        const perLessonExisting = (lesson.questions ?? []).filter(isExpansion).length;
        const question = buildCombinationQuestion({
          lesson,
          topicTitle: topicPlan.title,
          sequence: perLessonExisting + i + topicPlan.position * 7,
        });
        lesson.questions.push(question);
        added += 1;
      }
    }
  }

  const finalQuestions = manifest.subjects.flatMap((subject) => subject.lessons.flatMap((lesson) => lesson.questions ?? []));
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  reports.push({
    course_slug: frozen.course_slug,
    added_now: added,
    final_questions: finalQuestions.length,
    target_questions: frozen.target_questions,
  });
}

console.log(JSON.stringify({ marker, reports }, null, 2));
