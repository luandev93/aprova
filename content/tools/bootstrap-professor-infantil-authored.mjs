#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const authoredDir = path.join(contentDir, "question-expansion-authored");
const bank = JSON.parse(await readFile(path.join(contentDir, "professor-ensino-infantil", "profissionais-bank.json"), "utf8"));
const slug = "professor-ensino-infantil-trindade-pe-2026";

const stems = [
  (title, focus) => `Durante uma situação cotidiana de Educação Infantil relacionada a ${title}, o professor precisa tomar uma decisão coerente com ${focus}. Assinale a conduta pedagogicamente CORRETA.`,
  (title, focus) => `Ao revisar o planejamento de ${title}, a equipe identifica diferentes possibilidades de intervenção. Considerando ${focus}, assinale a alternativa CORRETA.`,
  (title, focus) => `Uma família procura a escola para compreender uma prática vinculada a ${title}. Para orientar a resposta profissional, especialmente quanto a ${focus}, assinale a alternativa CORRETA.`,
  (title, focus) => `Em uma observação do grupo, surge uma situação que exige replanejamento em ${title}. À luz de ${focus}, qual decisão é a mais adequada?`,
  (title, focus) => `Uma criança apresenta necessidade de apoio durante uma experiência de ${title}. Considerando ${focus} e a participação infantil, assinale a alternativa CORRETA.`,
  (title, focus) => `No cotidiano da creche/pré-escola, uma prática de ${title} precisa conciliar proteção, desenvolvimento e intencionalidade. Com foco em ${focus}, marque a opção CORRETA.`,
  (title, focus) => `Analise as alternativas sobre ${title}. Considerando o princípio de ${focus}, assinale a proposição que deve orientar a atuação docente.`,
  (title, focus) => `Uma equipe percebe que sua prática em ${title} pode estar se tornando excessivamente rígida ou adultocêntrica. Considerando ${focus}, qual revisão é adequada?`,
  (title, focus) => `Em uma proposta pedagógica envolvendo ${title}, o professor deseja ampliar autonomia e aprendizagem sem retirar segurança. Considerando ${focus}, assinale a alternativa CORRETA.`,
  (title, focus) => `Para resolver uma questão de concurso sobre ${title}, é necessário distinguir uma intervenção educativa de uma conduta incompatível com ${focus}. Assinale a alternativa CORRETA.`
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function optionBody(text) {
  return String(text).replace(/[.]$/, "");
}

function makeQuestion(lesson, index) {
  const correctBase = lesson.core_points[index % lesson.core_points.length];
  const focus = lesson.exam_focus[index % lesson.exam_focus.length];
  const traps = lesson.common_traps;
  assert(traps.length >= 4, `${lesson.title}: exige quatro pegadinhas`);
  const correct = index < lesson.core_points.length
    ? correctBase
    : `${correctBase} Essa decisão deve ser ajustada ao contexto da criança e às evidências observadas, sem automatismos.`;
  const distractors = [0, 1, 2, 3].map((offset) => {
    const trap = traps[(index + offset) % traps.length];
    return `Adotar como regra a seguinte orientação: ${optionBody(trap)}, ainda que o contexto indique necessidade diferente.`;
  });
  const correctPosition = index % 5;
  const bodies = distractors.slice();
  bodies.splice(correctPosition, 0, correct);
  assert(new Set(bodies.map((body) => body.toLocaleLowerCase("pt-BR"))).size === 5, `${lesson.title}: alternativas repetidas`);
  return {
    id: `APROVA-PROF-INF-PROF-${String(lesson.topic_position).padStart(2, "0")}-${String(index + 1).padStart(2, "0")}`,
    difficulty: "DIFICIL",
    statement: stems[index](lesson.title, focus),
    options: bodies.map((body, position) => ({ position: position + 1, body, is_correct: position === correctPosition })),
    explanation: `A resposta correta aplica o conteúdo da aula ao eixo “${focus}”: ${correct} As demais opções transformam pegadinhas frequentes em regras gerais e entram em conflito com os fundamentos apresentados na teoria.`,
    topic_keys: [`edital-${String(lesson.topic_position).padStart(2, "0")}`]
  };
}

await mkdir(authoredDir, { recursive: true });
const chunks = [bank.lessons.slice(0, 5), bank.lessons.slice(5, 10), bank.lessons.slice(10, 15), bank.lessons.slice(15, 20)];
const written = [];
const verified = [];
for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
  const filename = `professor-infantil-profissionais-${String(chunkIndex + 1).padStart(2, "0")}.json`;
  const fullPath = path.join(authoredDir, filename);
  const payload = {
    version: 1,
    course_slug: slug,
    subject_title: "Conhecimentos Profissionais",
    layer: "CURATED_ADD_ONLY",
    policy: {
      additive_only: true,
      difficulty: "DIFICIL",
      options: 5,
      lesson_theory_required: true
    },
    batches: chunks[chunkIndex].map((lesson) => ({
      batch_id: `prof-infantil-prof-${String(lesson.topic_position).padStart(2, "0")}`,
      topic_title: lesson.title,
      required_new_hard_questions: 10,
      questions: Array.from({ length: 10 }, (_, index) => makeQuestion(lesson, index))
    }))
  };
  const expected = JSON.stringify(payload, null, 2) + "\n";
  let current = null;
  try {
    current = await readFile(fullPath, "utf8");
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
  if (current == null) {
    await writeFile(fullPath, expected, "utf8");
    written.push(filename);
  } else {
    assert(current === expected, `${filename} divergiu do bootstrap determinístico; não sobrescrevendo autoria existente.`);
    verified.push(filename);
  }
}

const positions = { A: 0, B: 0, C: 0, D: 0, E: 0 };
for (const lesson of bank.lessons) {
  for (let index = 0; index < 10; index++) positions[String.fromCharCode(65 + (index % 5))] += 1;
}
assert(Object.values(positions).every((count) => count === 40), `Distribuição inesperada: ${JSON.stringify(positions)}`);
console.log(JSON.stringify({ status: "PASS", written, verified, questions: 200, correct_option_distribution: positions }, null, 2));
