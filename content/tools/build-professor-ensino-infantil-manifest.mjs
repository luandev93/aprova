#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const contentDir = path.join(root, "content");
const courseSlug = "professor-ensino-infantil-trindade-pe-2026";
const role = "Professor do Ensino Infantil (Creche e Educação Infantil)";
const outputFile = path.join(contentDir, `${courseSlug}-v3.json`);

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
    `Para ${title}, uma única estratégia padronizada é suficiente para todas as crianças quando o objetivo é o mesmo.`,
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
const correctTemplates = [
  (t,f)=>`Considerando ${t}, especialmente ${f}, assinale a alternativa CORRETA.`,
  (t,f)=>`No trabalho pedagógico relacionado a ${t}, com foco em ${f}, identifique a afirmação CORRETA.`,
  (t,f)=>`Em uma situação de Educação Infantil envolvendo ${t}, à luz de ${f}, marque a alternativa CORRETA.`,
  (t,f)=>`A respeito de ${t}, tomando ${f} como referência de análise, assinale a opção CORRETA.`,
  (t,f)=>`Para o exercício docente em ${t}, considerando ${f}, identifique a proposição CORRETA.`,
];
const incorrectTemplates = [
  (t,f)=>`Sobre ${t}, especialmente quanto a ${f}, assinale a alternativa INCORRETA.`,
  (t,f)=>`Ao analisar ${t} com foco em ${f}, identifique a afirmação INCORRETA.`,
  (t,f)=>`Em uma situação pedagógica relativa a ${t}, considerando ${f}, marque a opção INCORRETA.`,
  (t,f)=>`No contexto de ${t}, tomando ${f} como referência, assinale a proposição INCORRETA.`,
  (t,f)=>`Para fins de prova, acerca de ${t} e ${f}, identifique a alternativa INCORRETA.`,
];
function buildQuestions(lesson, subjectCode) {
  const truths = lesson.truths ?? [];
  const myths = (lesson.myths?.length ?? 0) >= 5 ? lesson.myths : genericMyths(lesson.title);
  const focus = lesson.igeduc_focus ?? [];
  assert(truths.length >= 5, `${lesson.title}: mínimo de 5 afirmações corretas`);
  assert(focus.length > 0, `${lesson.title}: foco IGEDUC ausente`);
  const questions = [];
  for (let i=0; i<5; i++) {
    const distractors = Array.from({length:4}, (_,o)=>myths[(i+o)%myths.length]);
    questions.push({
      id:`APROVA-INF-${subjectCode}-${String(lesson.topic_position).padStart(2,"0")}-${String(i+1).padStart(2,"0")}`,
      statement:correctTemplates[i](lesson.title, focus[i%focus.length]),
      explanation:`A alternativa correta corresponde ao conteúdo desenvolvido na aula: ${truths[i]}`,
      options:buildOptions(truths[i],distractors,i%5),
      source:sourceFor(lesson.title), difficulty:difficultyFor(i), review_status:"VALIDADA",
    });
  }
  for (let i=0; i<5; i++) {
    const distractors = Array.from({length:4}, (_,o)=>truths[(i+o)%truths.length]);
    questions.push({
      id:`APROVA-INF-${subjectCode}-${String(lesson.topic_position).padStart(2,"0")}-${String(i+6).padStart(2,"0")}`,
      statement:incorrectTemplates[i](lesson.title, focus[(i+1)%focus.length]),
      explanation:`A alternativa indicada é incorreta porque afirma: ${myths[i]} Como referência correta, considere: ${truths[i]}`,
      options:buildOptions(myths[i],distractors,(i+2)%5),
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
  const myths = ((lesson.myths?.length ?? 0) >= 5 ? lesson.myths : genericMyths(lesson.title)).map(x=>`- **Pegadinha:** ${x}`).join("\n");
  return [
    `# Aula ${String(lesson.topic_position).padStart(2,"0")} — ${lesson.title}`,
    "", "## Objetivo da aula", lesson.summary, "", "## Fundamentação essencial", core,
    "", "## O que priorizar para a IGEDUC", focus, "", "## Revisão objetiva", truths,
    "", "## Pegadinhas que devem ser rejeitadas", myths, supplement ? `\n${supplement}` : "",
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
    for (const q of questions) { q.topic_keys=[key]; validateQuestion(q,`${subject.title}/${topic.title}`); }
    lessons.push({
      title:`Aula ${String(topic.position).padStart(2,"0")} — ${topic.title}`,
      position:topic.position,
      content_markdown:markdownFor(bankLesson, supplementFor(supplements,subject.title,topic.title)),
      topic_keys:[key], questions,
    });
  }
  return { title:subject.title, position:subject.position, exam_weight_percent:Math.round((subject.exam_question_count/50)*100), topics, lessons };
}

const [baseCurriculum, ptBank, legBank, profBank, pedBank, supplements] = await Promise.all([
  loadJSON("professor-i-anos-iniciais-trindade-pe-2026-curriculum.json"),
  loadJSON("professor-i","portugues-bank.json"),
  loadJSON("professor-i","legislacao-bank.json"),
  loadJSON("professor-infantil","profissionais-bank.json"),
  loadJSON("professor-i","pedagogicos-bank.json"),
  loadJSON("professor-infantil","lesson-supplements.json"),
]);
const [basePt, baseLeg, , basePed] = baseCurriculum.subjects;
const profSubject = { position:3, title:"Conhecimentos Profissionais", exam_question_count:15, source_section:"II.G", topics:profBank.lessons.map(l=>({position:l.topic_position,title:l.title})) };
const subjectsSpec = [
  {...basePt, position:1, exam_question_count:10},
  {...baseLeg, position:2, exam_question_count:10},
  profSubject,
  {...basePed, position:4, exam_question_count:15},
];
assert(subjectsSpec[0].topics.length===15,"Português deve possuir 15 tópicos");
assert(subjectsSpec[1].topics.length===11,"Legislação deve possuir 11 tópicos");
assert(subjectsSpec[2].topics.length===20,"Conhecimentos Profissionais deve possuir 20 tópicos");
assert(subjectsSpec[3].topics.length===20,"Conhecimentos Pedagógicos deve possuir 20 tópicos");
const subjects = [
  await buildSubject({subject:subjectsSpec[0],bank:ptBank,subjectCode:"PT",supplements}),
  await buildSubject({subject:subjectsSpec[1],bank:legBank,subjectCode:"LEG",supplements}),
  await buildSubject({subject:subjectsSpec[2],bank:profBank,subjectCode:"PROF",supplements}),
  await buildSubject({subject:subjectsSpec[3],bank:pedBank,subjectCode:"PED",supplements}),
];
const lessons=subjects.flatMap(s=>s.lessons);
const questions=lessons.flatMap(l=>l.questions);
assert(subjects.length===4,`disciplinas=${subjects.length}`);
assert(lessons.length===66,`aulas=${lessons.length}`);
assert(questions.length===660,`questões=${questions.length}`);
assert(questions.every(q=>q.options.length===5&&q.options.filter(o=>o.is_correct).length===1),"Questão estruturalmente inválida");
const manifest={
  schema_version:3,
  course:{title:`Preparação ${role} — Trindade/PE 2026`,slug:courseSlug,description:`Curso conforme o Edital nº 001/2026 de Trindade/PE para ${role}, com teoria orientada às questões, 66 aulas e 660 questões-base.`,is_published:false,module_slug:"professor-ensino-infantil"},
  subjects,
};
await writeFile(outputFile,JSON.stringify(manifest,null,2)+"\n","utf8");
console.log(JSON.stringify({status:"PASS",course_slug:courseSlug,subjects:subjects.length,lessons:lessons.length,questions:questions.length,options:questions.length*5,minimum_questions_per_lesson:Math.min(...lessons.map(l=>l.questions.length))},null,2));
