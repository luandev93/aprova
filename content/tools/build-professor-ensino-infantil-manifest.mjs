#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const stagingDir = path.join(contentDir, "staging");
const courseSlug = "professor-ensino-infantil-trindade-pe-2026";
const role = "Professor do Ensino Infantil (Creche e Educação Infantil)";
const outputFile = path.join(contentDir, `${courseSlug}-v3.json`);
const minimumQuestionsPerLesson = 10;

function assert(condition, message) { if (!condition) throw new Error(message); }
function normalize(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
async function loadJSON(...parts) {
  return JSON.parse(await readFile(path.join(contentDir, ...parts), "utf8"));
}
function difficultyFor(index) {
  if (index < 3) return "FACIL";
  if (index < 7) return "MEDIO";
  return "DIFICIL";
}
function genericMyths(title) {
  return [
    `Em ${title}, uma rotina rígida e idêntica para todas as crianças deve prevalecer sobre necessidades observadas e objetivos pedagógicos.`,
    `No trabalho com ${title}, registrar observações é desnecessário porque a experiência imediata do professor é suficiente para planejar.`,
    `Em ${title}, garantir protagonismo infantil exige ausência de mediação adulta, combinados e limites institucionais.`,
    `Para ${title}, uma única estratégia padronizada é pedagogicamente suficiente para todas as crianças quando o objetivo é o mesmo.`,
    `Em ${title}, apenas o resultado final deve ser considerado; processos, interações, hipóteses e contexto não precisam ser acompanhados.`,
  ];
}
function buildOptions(correctBody, distractors, correctIndex) {
  const bodies = distractors.slice(0, 4);
  bodies.splice(correctIndex, 0, correctBody);
  assert(bodies.length === 5, "Alternativas incompletas");
  assert(new Set(bodies.map(normalize)).size === 5, "Alternativas duplicadas");
  return bodies.map((body, index) => ({ position:index+1, body, is_correct:index === correctIndex }));
}
function sourceFor(topic) {
  return {
    source_type:"INEDITA_APROVA_VALIDADA",
    notes:`Questão inédita APROVA validada para ${role}, vinculada ao tópico oficial "${topic}" e calibrada pelo padrão de cobrança IGEDUC.`,
  };
}
function buildQuestions(lesson, subjectCode) {
  const truths = lesson.truths ?? [];
  const myths = (lesson.myths?.length ?? 0) >= 5 ? lesson.myths : genericMyths(lesson.title);
  const focus = lesson.igeduc_focus ?? [];
  assert(truths.length >= 5, `${lesson.title}: mínimo de 5 afirmações corretas`);
  assert(focus.length > 0, `${lesson.title}: foco IGEDUC ausente`);
  const questions = [];
  for (let i=0; i<5; i++) {
    const correct = truths[i];
    const distractors = Array.from({length:4}, (_,o)=>myths[(i+o)%myths.length]);
    questions.push({
      id:`APROVA-INF-${subjectCode}-${String(lesson.topic_position).padStart(2,"0")}-${String(i+1).padStart(2,"0")}`,
      statement:`Considerando ${lesson.title}, especialmente ${focus[i%focus.length]}, assinale a alternativa CORRETA.`,
      explanation:`A alternativa correta corresponde ao conteúdo desenvolvido na aula: ${correct}`,
      options:buildOptions(correct,distractors,i%5),
      source:sourceFor(lesson.title), difficulty:difficultyFor(i), review_status:"VALIDADA",
    });
  }
  for (let i=0; i<5; i++) {
    const incorrect = myths[i];
    const distractors = Array.from({length:4}, (_,o)=>truths[(i+o)%truths.length]);
    questions.push({
      id:`APROVA-INF-${subjectCode}-${String(lesson.topic_position).padStart(2,"0")}-${String(i+6).padStart(2,"0")}`,
      statement:`No âmbito de ${lesson.title}, com foco em ${focus[(i+1)%focus.length]}, assinale a alternativa INCORRETA.`,
      explanation:`A alternativa indicada é incorreta porque afirma: ${incorrect} Como referência correta para comparação, considere: ${truths[i]}`,
      options:buildOptions(incorrect,distractors,(i+2)%5),
      source:sourceFor(lesson.title), difficulty:difficultyFor(i+5), review_status:"VALIDADA",
    });
  }
  assert(new Set(questions.map(q=>normalize(q.statement))).size === 10, `${lesson.title}: enunciados repetidos`);
  return questions;
}
function supplementFor(supplements, subjectTitle, topicTitle) {
  return supplements.subjects?.[subjectTitle]?.[topicTitle] ?? "";
}
function markdownFor(lesson, supplement) {
  const core = (lesson.core_points ?? lesson.truths ?? []).map(x=>`- ${x}`).join("\n");
  const focus = (lesson.igeduc_focus ?? []).map(x=>`- ${x}`).join("\n");
  const truths = (lesson.truths ?? []).map(x=>`- **Correto:** ${x}`).join("\n");
  const myths = ((lesson.myths?.length ?? 0) >= 5 ? lesson.myths : genericMyths(lesson.title))
    .map(x=>`- **Pegadinha:** ${x}`).join("\n");
  return [
    `# Aula ${String(lesson.topic_position).padStart(2,"0")} — ${lesson.title}`,
    "", "## Objetivo da aula", lesson.summary, "",
    "## Fundamentação essencial", core, "",
    "## O que priorizar para a IGEDUC", focus, "",
    "## Revisão objetiva", truths, "",
    "## Pegadinhas que devem ser rejeitadas", myths,
    supplement ? `\n${supplement}` : "",
    "", "## Regra editorial",
    "A teoria desta aula deve permitir chegar ao gabarito das questões vinculadas ao tópico. Se uma questão exigir conteúdo não coberto aqui, a teoria deve ser ampliada antes da incorporação do item ao banco.",
  ].filter(Boolean).join("\n");
}
function validateQuestion(q, label) {
  assert(q.statement?.trim(), `${label}: enunciado vazio`);
  assert(q.explanation?.trim(), `${label}: explicação vazia`);
  assert(["FACIL","MEDIO","DIFICIL"].includes(q.difficulty), `${label}: dificuldade inválida`);
  assert(q.options?.length === 5, `${label}: exige cinco alternativas`);
  assert(q.options.filter(o=>o.is_correct).length === 1, `${label}: gabarito deve ser único`);
  assert(new Set(q.options.map(o=>normalize(o.body))).size === 5, `${label}: alternativas duplicadas`);
  assert(q.source?.source_type === "INEDITA_APROVA_VALIDADA", `${label}: fonte inválida`);
}
async function buildSubject({subject, bank, subjectCode, supplements}) {
  const byPosition = new Map((bank.lessons ?? []).map(l=>[l.topic_position,l]));
  const topics = subject.topics.map(t=>({key:`edital-${String(t.position).padStart(2,"0")}`, title:t.title, position:t.position}));
  const lessons = [];
  for (const topic of subject.topics) {
    const bankLesson = byPosition.get(topic.position);
    assert(bankLesson, `${subject.title}: banco sem tópico ${topic.position}`);
    assert(bankLesson.title === topic.title, `${subject.title}/${topic.position}: título divergente | banco=${bankLesson.title} | edital=${topic.title}`);
    const key = `edital-${String(topic.position).padStart(2,"0")}`;
    const questions = buildQuestions(bankLesson, subjectCode);
    for (const q of questions) {
      q.topic_keys = [key];
      validateQuestion(q, `${subject.title}/${topic.title}`);
    }
    const lesson = {
      title:`Aula ${String(topic.position).padStart(2,"0")} — ${topic.title}`,
      position:topic.position,
      content_markdown:markdownFor(bankLesson, supplementFor(supplements, subject.title, topic.title)),
      topic_keys:[key],
      questions,
    };
    lessons.push(lesson);
    const safe = normalize(topic.title).replace(/\s+/g,"-");
    await writeFile(
      path.join(stagingDir, `professor-infantil-${subjectCode.toLowerCase()}-${String(topic.position).padStart(2,"0")}-${safe}.json`),
      JSON.stringify({version:1,curriculum:{discipline:subject.title,topic:topic.title,position:topic.position,course_slug:courseSlug,role},lesson}, null, 2)+"\n",
      "utf8",
    );
  }
  return {
    title:subject.title, position:subject.position,
    exam_weight_percent:Math.round((subject.exam_question_count/50)*100),
    topics, lessons,
  };
}

await mkdir(stagingDir,{recursive:true});
const [baseCurriculum, ptBank, legBank, profBank, pedBank, supplements] = await Promise.all([
  loadJSON("professor-i-anos-iniciais-trindade-pe-2026-curriculum.json"),
  loadJSON("professor-i","portugues-bank.json"),
  loadJSON("professor-i","legislacao-bank.json"),
  loadJSON("professor-infantil","profissionais-bank.json"),
  loadJSON("professor-i","pedagogicos-bank.json"),
  loadJSON("professor-infantil","lesson-supplements.json"),
]);

const [basePt, baseLeg, , basePed] = baseCurriculum.subjects;
const profSubject = {
  position:3, title:"Conhecimentos Profissionais", exam_question_count:15, source_section:"II.G",
  topics:profBank.lessons.map(l=>({position:l.topic_position,title:l.title})),
};
const curriculum = {
  subjects:[
    {...basePt, position:1, exam_question_count:10},
    {...baseLeg, position:2, exam_question_count:10},
    profSubject,
    {...basePed, position:4, exam_question_count:15},
  ],
};
const [ptSubject,legSubject,professionalSubject,pedSubject] = curriculum.subjects;
assert(ptSubject.topics.length === 15, "Português deve possuir 15 tópicos");
assert(legSubject.topics.length === 11, "Legislação deve possuir 11 tópicos");
assert(professionalSubject.topics.length === 20, "Conhecimentos Profissionais deve possuir 20 tópicos");
assert(pedSubject.topics.length === 20, "Conhecimentos Pedagógicos deve possuir 20 tópicos");

const subjects = [
  await buildSubject({subject:ptSubject,bank:ptBank,subjectCode:"PT",supplements}),
  await buildSubject({subject:legSubject,bank:legBank,subjectCode:"LEG",supplements}),
  await buildSubject({subject:professionalSubject,bank:profBank,subjectCode:"PROF",supplements}),
  await buildSubject({subject:pedSubject,bank:pedBank,subjectCode:"PED",supplements}),
];

const lessons = subjects.flatMap(s=>s.lessons);
const questions = lessons.flatMap(l=>l.questions);
assert(subjects.length === 4, `disciplinas=${subjects.length}`);
assert(lessons.length === 66, `aulas=${lessons.length}`);
assert(questions.length === 660, `questões=${questions.length}`);
assert(lessons.every(l=>l.questions.length >= minimumQuestionsPerLesson), "Aula abaixo do mínimo");
assert(questions.every(q=>q.options.length===5 && q.options.filter(o=>o.is_correct).length===1), "Questão estruturalmente inválida");

const manifest = {
  schema_version:3,
  course:{
    title:`Preparação ${role} — Trindade/PE 2026`,
    slug:courseSlug,
    description:`Curso conforme o Edital nº 001/2026 de Trindade/PE para ${role}, com teoria orientada às questões, 66 aulas e 660 questões-base.`,
    is_published:false,
    module_slug:"professor-ensino-infantil",
  },
  subjects,
};
await writeFile(outputFile,JSON.stringify(manifest,null,2)+"\n","utf8");
console.log(JSON.stringify({status:"PASS",course_slug:courseSlug,subjects:subjects.length,lessons:lessons.length,questions:questions.length,options:questions.length*5,minimum_questions_per_lesson:Math.min(...lessons.map(l=>l.questions.length))},null,2));
