#!/usr/bin/env node
// Gera content/medico-plantonista-exu-pe-2026-v3.json a partir do currículo e de
// content/medico-plantonista-exu/*.json (um arquivo de autoria por tópico).
//
// A questão é escrita sem posição (correta + 4 distratores); as posições A–E são
// atribuídas aqui, por disciplina, com embaralhamento restrito e semente fixa
// (docs/medico-plantonista-exu-2026-plano.md §6.4). As posições são recalculadas
// a cada build: depois da publicação, o manifesto publicado é congelado.
//
// O app do aluno não filtra review_status (só is_active): questão BLOQUEADA
// nunca entra no manifesto, e --require-complete (build de publicação) exige
// que todas as demais estejam VALIDADA.
//
// Uso:
//   node content/tools/build-medico-plantonista-exu-manifest.mjs [--dry-run]
//     [--require-complete] [--curriculum ARQ] [--out ARQ] [--seed TEXTO]

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

export const FORMATS = new Set(['padrao', 'multi_item', 'caso_clinico']);
export const DIFFICULTIES = new Set(['FACIL', 'MEDIO', 'DIFICIL']);
export const REVIEW = new Set(['PENDENTE', 'VALIDADA', 'BLOQUEADA']);
export const MIN_LESSON_CHARS = 4000;
const LETTER_REFERENCE = /\b(?:[Aa]lternativa|ALTERNATIVA|[Oo]p[çc][ãa]o|[Ll]etra|[Ii]tem)\s+\(?[A-E](?![\wÀ-ú])/;
const MULTI_ITEM = /(^|\n)\s*I[.)]\s[\s\S]*(^|\n)\s*II[.)]\s/;
const SCENARIO_FIELDS = ['age', 'sex', 'complaint', 'setting'];

export function fnv1a(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(values, rng) {
  const out = values.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const normalize = (text) => text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function sequenceMetrics(seq) {
  const n = seq.length;
  let streak = 0, run = 0, adjacent = 0;
  for (let i = 0; i < n; i++) {
    run = i > 0 && seq[i] === seq[i - 1] ? run + 1 : 1;
    if (i > 0 && seq[i] === seq[i - 1]) adjacent++;
    streak = Math.max(streak, run);
  }
  let perfect = 0, blocks = 0;
  for (let i = 0; i + 5 <= n; i += 5) {
    blocks++;
    if (new Set(seq.slice(i, i + 5)).size === 5) perfect++;
  }
  let maxLag = 0, periodic = false;
  for (let d = 2; d <= 8 && d < n; d++) {
    let same = 0;
    for (let i = d; i < n; i++) if (seq[i] === seq[i - d]) same++;
    maxLag = Math.max(maxLag, same / (n - d));
  }
  if (n >= 12) {
    for (let p = 2; p <= 5; p++) {
      let same = 0;
      for (let i = p; i < n; i++) if (seq[i] === seq[i - p]) same++;
      if (same / (n - p) >= 0.8) periodic = true;
    }
  }
  return { streak, adjacent: n > 1 ? adjacent / (n - 1) : 0, perfect: blocks ? perfect / blocks : 0, maxLag, periodic };
}

export function acceptable(seq) {
  const m = sequenceMetrics(seq);
  if (m.streak > 3 || m.periodic) return false;
  if (seq.length >= 20 && (m.adjacent < 0.14 || m.adjacent > 0.26)) return false;
  if (seq.length >= 20 && m.perfect > 0.15) return false;
  if (seq.length >= 30 && m.maxLag > 0.3) return false;
  return true;
}

// Sequência de letras 0–4 com cotas equilibradas (diferença máxima de 1 entre letras).
export function assignLetters(n, rng, maxAttempts = 50000) {
  const base = Math.floor(n / 5);
  const extra = shuffle([0, 1, 2, 3, 4], rng).slice(0, n % 5);
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const remaining = [0, 1, 2, 3, 4].map((l) => base + (extra.includes(l) ? 1 : 0));
    const seq = [];
    let failed = false;
    for (let i = 0; i < n; i++) {
      const blocked = i >= 3 && seq[i - 1] === seq[i - 2] && seq[i - 2] === seq[i - 3] ? seq[i - 1] : -1;
      const choices = [0, 1, 2, 3, 4].filter((l) => remaining[l] > 0 && l !== blocked);
      const total = choices.reduce((s, l) => s + remaining[l], 0);
      if (!total) { failed = true; break; }
      let pick = rng() * total;
      let letter = choices[choices.length - 1];
      for (const l of choices) { pick -= remaining[l]; if (pick < 0) { letter = l; break; } }
      seq.push(letter);
      remaining[letter]--;
    }
    if (!failed && acceptable(seq)) return seq;
  }
  throw new Error(`não foi possível gerar sequência de gabarito aceitável para ${n} questões`);
}

export function validateTopicFile(doc, topic, seenIds) {
  const errors = [];
  const where = (q, i) => `${topic.key} questão ${q?.id ?? i + 1}`;
  if (doc.topic_key !== topic.key) errors.push(`${topic.key}: topic_key "${doc.topic_key}" não corresponde ao currículo`);
  const lesson = doc.lesson ?? {};
  if (!lesson.title?.trim()) errors.push(`${topic.key}: aula sem título`);
  if ((lesson.content_markdown ?? '').length < MIN_LESSON_CHARS) errors.push(`${topic.key}: aula com ${(lesson.content_markdown ?? '').length} caracteres (mínimo ${MIN_LESSON_CHARS})`);
  if (!Array.isArray(doc.questions) || !doc.questions.length) errors.push(`${topic.key}: sem questões`);
  for (const [i, q] of (doc.questions ?? []).entries()) {
    const w = where(q, i);
    if (!q.id?.startsWith(`${topic.key}-`)) errors.push(`${w}: id deve começar com "${topic.key}-"`);
    else if (seenIds.has(q.id)) errors.push(`${w}: id duplicado`);
    else seenIds.add(q.id);
    if (!FORMATS.has(q.format)) errors.push(`${w}: format inválido`);
    if (!DIFFICULTIES.has(q.difficulty)) errors.push(`${w}: difficulty inválida`);
    if (!REVIEW.has(q.review_status)) errors.push(`${w}: review_status inválido`);
    for (const field of ['statement', 'correct', 'explanation', 'reference']) {
      if (typeof q[field] !== 'string' || !q[field].trim()) errors.push(`${w}: ${field} obrigatório`);
    }
    const distractors = Array.isArray(q.distractors) ? q.distractors : [];
    if (distractors.length !== 4) errors.push(`${w}: precisa de exatamente 4 distratores`);
    for (const d of distractors) {
      if (!d?.body?.trim() || !d?.error_type?.trim()) errors.push(`${w}: distrator precisa de body e error_type`);
    }
    const bodies = [q.correct ?? '', ...distractors.map((d) => d?.body ?? '')].map(normalize);
    if (new Set(bodies).size !== bodies.length) errors.push(`${w}: alternativas repetidas`);
    const texts = [q.explanation ?? '', q.correct ?? '', ...distractors.map((d) => d?.body ?? '')];
    if (texts.some((t) => LETTER_REFERENCE.test(t))) errors.push(`${w}: cita letra de alternativa`);
    if (q.format === 'caso_clinico' && !SCENARIO_FIELDS.every((k) => q.scenario?.[k] !== undefined && q.scenario[k] !== '')) {
      errors.push(`${w}: caso_clinico exige scenario com ${SCENARIO_FIELDS.join(', ')}`);
    }
    if (q.format === 'multi_item' && !MULTI_ITEM.test(q.statement ?? '')) errors.push(`${w}: multi_item exige itens I. e II. em linhas próprias`);
  }
  return errors;
}

export function buildManifest(curriculum, loadTopic, { seed, requireComplete = false }) {
  const errors = [];
  const missing = [];
  const seenIds = new Set();
  let blocked = 0;
  const subjects = [];
  for (const subject of curriculum.subjects) {
    const lessons = [];
    for (const topic of subject.topics) {
      const doc = loadTopic(topic);
      if (!doc) { missing.push(topic.key); continue; }
      const topicErrors = validateTopicFile(doc, topic, seenIds);
      errors.push(...topicErrors);
      if (topicErrors.length) continue;
      const kept = doc.questions.filter((q) => q.review_status !== 'BLOQUEADA');
      blocked += doc.questions.length - kept.length;
      if (requireComplete) {
        const pending = kept.filter((q) => q.review_status !== 'VALIDADA').map((q) => q.id);
        if (pending.length) errors.push(`${topic.key}: questões ainda não validadas: ${pending.join(', ')}`);
      }
      if (!kept.length) { missing.push(topic.key); continue; }
      lessons.push({ topic, doc: { ...doc, questions: kept } });
    }
    if (!lessons.length) continue;
    const questions = lessons.flatMap(({ topic, doc }) => doc.questions.map((q) => ({ topic, q })));
    const letters = assignLetters(questions.length, mulberry32(fnv1a(`${seed}|${subject.key}`)));
    const built = new Map(lessons.map(({ topic }) => [topic.key, []]));
    questions.forEach(({ topic, q }, i) => {
      const wrong = shuffle(q.distractors.map((d) => d.body), mulberry32(fnv1a(`${seed}|${q.id}`)));
      const bodies = [...wrong];
      bodies.splice(letters[i], 0, q.correct);
      built.get(topic.key).push({
        statement: q.statement,
        explanation: `${q.explanation.trim()}\n\nReferência: ${q.reference.trim()}`,
        source: { source_type: 'INEDITA_APROVA_VALIDADA' },
        difficulty: q.difficulty,
        review_status: q.review_status,
        topic_keys: [topic.key],
        options: bodies.map((body, p) => ({ body, is_correct: p === letters[i], position: p + 1 })),
      });
    });
    subjects.push({
      title: subject.title,
      position: subject.position,
      topics: subject.topics.map((t) => ({ key: t.key, title: t.title, position: t.position, priority: t.priority ?? 'OFICIAL' })),
      lessons: lessons.map(({ topic, doc }) => ({
        title: doc.lesson.title,
        position: topic.position,
        content_markdown: doc.lesson.content_markdown,
        topic_keys: [topic.key],
        questions: built.get(topic.key),
      })),
    });
  }
  if (requireComplete && missing.length) errors.push(`tópicos sem arquivo de autoria: ${missing.join(', ')}`);
  if (errors.length) {
    const err = new Error(`${errors.length} erro(s) de autoria:\n- ${errors.join('\n- ')}`);
    err.details = errors;
    throw err;
  }
  const manifest = {
    schema_version: 3,
    course: {
      title: curriculum.title,
      slug: curriculum.course_slug,
      description: 'Preparação para o cargo de Médico Plantonista do Concurso Público do Município de Exu (PE), Edital nº 001/2026, Instituto IGEDUC.',
      is_published: false,
      module_slug: curriculum.module_slug,
    },
    subjects,
  };
  return { manifest, missing, blocked };
}

export function summarize(manifest) {
  return manifest.subjects.map((s) => {
    const qs = s.lessons.flatMap((l) => l.questions);
    const letters = qs.map((q) => 'ABCDE'[q.options.findIndex((o) => o.is_correct)]);
    const counts = Object.fromEntries([...'ABCDE'].map((l) => [l, letters.filter((x) => x === l).length]));
    return { subject: s.title, lessons: s.lessons.length, questions: qs.length, answer_key: counts };
  });
}

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

function main() {
  const root = process.cwd();
  const curriculumPath = arg('--curriculum', path.join(root, 'content', 'medico-plantonista-exu-pe-2026-curriculum.json'));
  const out = arg('--out', path.join(root, 'content', 'medico-plantonista-exu-pe-2026-v3.json'));
  const seed = arg('--seed', 'medico-plantonista-exu-pe-2026-v1');
  const curriculum = JSON.parse(readFileSync(curriculumPath, 'utf8'));
  const loadTopic = (topic) => {
    const file = path.join(root, topic.authoring_file);
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  };
  const { manifest, missing, blocked } = buildManifest(curriculum, loadTopic, { seed, requireComplete: process.argv.includes('--require-complete') });
  const summary = summarize(manifest);
  console.log(JSON.stringify({ subjects: summary, missing_topics: missing.length, blocked_questions_excluded: blocked }, null, 2));
  if (!summary.length) {
    console.log('Nenhum tópico com arquivo de autoria; manifesto não gerado.');
    return;
  }
  if (!process.argv.includes('--dry-run')) {
    writeFileSync(out, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`Manifesto escrito em ${path.relative(root, out)}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    main();
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
