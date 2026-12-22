import assert from "node:assert/strict";
import Module, { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { JSDOM } from "jsdom";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const requireWeb = createRequire(path.join(webRoot, "package.json"));
const { createElement, act } = requireWeb("react");
const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost" });
for (const name of ["window", "document", "HTMLElement", "Event", "MouseEvent"]) globalThis[name] = dom.window[name];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = requireWeb("react-dom/client");

const mocks = {
  "next/link": 'export default function Link({children}) { return children; }',
  "@/components/auth-provider": 'const user = {uid:"test-student"}; export function useAuth() {return {user,loading:false};}',
  "@/components/app-shell": 'export function AppShell({children}) {return children;}',
  "@/components/loading-screen": 'export function LoadingScreen() {return null;}',
  "@/components/lesson-markdown": 'export function LessonMarkdown() {return null;}',
  "@/components/confirm-dialog": 'import {createElement} from "react"; export function ConfirmDialog(p) {return p.open ? createElement("button", {onClick:p.onConfirm}, p.confirmLabel) : null;}',
  "@/lib/api": 'export function apiFetch(path,init) {return globalThis.__carouselTestApi(path,init);}',
};
const bundle = await build({
  stdin: {
    contents: 'export {default as CoursePage} from "./src/app/courses/[courseId]/page"; export {default as SubjectPage} from "./src/app/materias/[subjectId]/page"; export {QuestionCarousel} from "./src/components/question-carousel";',
    resolveDir: webRoot, loader: "tsx",
  },
  absWorkingDir: webRoot, tsconfig: path.join(webRoot, "tsconfig.json"),
  bundle: true, platform: "node", format: "cjs", packages: "external", write: false,
  plugins: [{ name: "isolated-api-and-shell", setup(b) {
    b.onResolve({filter: /^(next\/link|@\/components\/(auth-provider|app-shell|loading-screen|lesson-markdown|confirm-dialog)|@\/lib\/api)$/}, ({path}) => ({path,namespace:"mock"}));
    b.onLoad({filter: /.*/, namespace:"mock"}, ({path}) => ({contents:mocks[path],loader:"js",resolveDir:webRoot}));
  }}],
});
const compiled = new Module(path.join(webRoot, "tests", "carousel-bundle.cjs"));
compiled.filename = path.join(webRoot, "tests", "carousel-bundle.cjs");
compiled.paths = Module._nodeModulePaths(webRoot);
compiled._compile(bundle.outputFiles[0].text, compiled.filename);
const { CoursePage, SubjectPage } = compiled.exports;

const question = (id) => ({id,statement:`Questão ${id}`,source:{type:"OFICIAL_OUTRA_BANCA",board:null,organization:"BANCA",exam_title:null,exam_year:2020,question_ref:null},answer:null,options:[1,2,3,4,5].map(position=>({id:`${id}-${position}`,position,body:`Alternativa ${position}`}))});
const lesson = (id, title, questions) => ({id,title,position:1,content_markdown:"Texto antigo da aula",completed:false,questions});
let course, posts, completes;
function resetFixture() {
  course = {id:"course-1",title:"Preparação ACS",slug:"acs",description:"",official_topics:59,teaching_method:"QUESTOES_PRIMEIRO",subjects:[
    {id:"subject-1",title:"Língua Portuguesa",position:1,lessons:[lesson("l-crase","Emprego da crase",[question("q1"),question("q2")]),lesson("l-orto","Ortografia oficial",[question("q3")])]},
    {id:"subject-2",title:"Informática",position:2,lessons:[lesson("l-win","Sistema operacional Windows",[question("q4")])]},
  ]};
  posts=[]; completes=[];
}
globalThis.__carouselTestApi = async (url, init) => {
  const method = init?.method ?? "GET";
  if (method === "POST" && url.endsWith("/answer")) {
    const id = url.split("/").at(-2); const position = JSON.parse(init.body).option_position; posts.push([id,position]);
    const answer = {correct:position===2,selected_position:position,correct_option_position:2,explanation:"Regra explicada."};
    course.subjects.flatMap(s=>s.lessons).flatMap(l=>l.questions).find(q=>q.id===id).answer=answer;
    return Response.json(answer);
  }
  if (url.endsWith("/complete")) { completes.push([method,url.split("/").at(-2)]); return Response.json({completed:method==="PUT"}); }
  if (url.startsWith("/api/student/subjects/")) {const subject=course.subjects.find(s=>s.id===url.split("/").at(-1)); return Response.json({...subject,course_id:course.id,teaching_method:course.teaching_method});}
  if (url === "/api/courses/course-1") return Response.json(course);
  throw new Error(`Unexpected endpoint: ${method} ${url}`);
};
let root, container;
async function mount(Page, props) {
  if (root) await act(async()=>root.unmount());
  container=document.createElement("div"); document.body.replaceChildren(container);
  root=createRoot(container);
  await act(async()=>{root.render(createElement(Page,props)); await new Promise(r=>setTimeout(r,0));});
}
const settle = () => act(async()=>{await new Promise(r=>setTimeout(r,0));});
const buttons = () => [...container.querySelectorAll("button")];
const byText = (text) => buttons().find(b=>b.textContent.includes(text));
const radios = () => [...container.querySelectorAll('input[type="radio"]')];
async function click(element) {assert.ok(element,"Control must exist"); await act(async()=>element.click());}
async function answer(position) {await click(radios()[position-1]); await click(buttons().find(b=>b.textContent.trim()==="Responder")); await settle();}
let passed=0;
async function test(name, run) {resetFixture();await run();passed++;console.log(`PASS ${name}`);}

await test("Curso: abas → lista de assuntos na trilha → carrossel direto, sem aula nem selo de edital",async()=>{
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  const text = container.textContent;
  assert.ok(!text.includes("mapeados"), "sem selo de edital");
  assert.ok(text.includes("Cada questão resolvida é um passo a mais rumo à sua vaga."), "frase de incentivo no lugar da descrição");
  assert.ok(text.includes("Escolha o assunto"));
  assert.equal(radios().length, 0, "nenhuma questão antes de escolher o assunto");
  const items=[...container.querySelectorAll(".topic-picker__item")].map(b=>b.textContent);
  assert.ok(items[0].includes("Ortografia oficial") && items[1].includes("Emprego da crase"), "ordem da trilha");
  assert.ok(!text.includes("Concluir"), "sem botão de concluir");
  await click(byText("Emprego da crase"));
  assert.ok(container.textContent.includes("Questão q1"));
  assert.ok(!container.textContent.includes("Texto antigo da aula"), "sem aula antes das questões");
  assert.ok(!container.textContent.includes("Questões da aula"));
  await click(byText("Assuntos de Língua Portuguesa"));
  await click([...container.querySelectorAll('[role="tab"]')][1]);
  assert.ok(container.textContent.includes("Sistema operacional Windows") && radios().length===0);
});

await test("Curso: assunto conclui sozinho ao responder todas as questões",async()=>{
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  await click(byText("Emprego da crase"));
  await answer(2); assert.equal(completes.length,0,"falta uma questão");
  await click(buttons().find(b=>b.textContent.trim()==="Próxima")); await answer(1);
  assert.deepEqual(completes,[["PUT","l-crase"]]);
  assert.ok([...container.querySelectorAll('[role="tab"]')][0].textContent.includes("1/2"));
});

await test("Matéria: mesma lista de assuntos e conclusão automática",async()=>{
  await mount(SubjectPage,{params:Promise.resolve({subjectId:"subject-1"})});
  assert.ok(container.textContent.includes("Escolha o assunto") && radios().length===0);
  assert.ok(!container.textContent.includes("Concluir"));
  await click(byText("Ortografia oficial")); await answer(2);
  assert.deepEqual(completes,[["PUT","l-orto"]]);
});

await test("Curso com muitas disciplinas troca a barra horizontal por cards",async()=>{
  course = {
    ...course,
    teaching_method: "AULA_PRIMEIRO",
    subjects: Array.from({length: 7}, (_, i) => ({
      id: `subject-${i + 1}`,
      title: `Disciplina ${i + 1}`,
      position: i + 1,
      lessons: [lesson(`l-card-${i + 1}`, `Aula ${i + 1}`, [question(`q-card-${i + 1}`)])],
    })),
  };
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  assert.equal(container.querySelectorAll(".subject-cards").length, 1, "cards presentes");
  assert.equal(container.querySelectorAll(".subject-tabs").length, 0, "sem barra horizontal");
  assert.equal(container.querySelectorAll(".subject-card").length, 7, "uma disciplina por card");
  const wins = () => [...document.querySelectorAll(".fw-window")];
  assert.equal(wins().length, 0, "página começa só com os cards");
  assert.equal(container.querySelectorAll(".panel").length, 0, "sem aula inline na página de cards");
  await click(container.querySelectorAll(".subject-card")[6]);
  assert.equal(wins().length, 1, "clique abre a janela da disciplina");
  assert.ok(wins()[0].textContent.includes("Aula 7"), "janela mostra o conteúdo da disciplina");
  assert.equal(wins()[0].getAttribute("role"), "dialog");
  assert.equal(container.querySelectorAll(".subject-card.is-active").length, 1, "card da janela aberta destacado");
  assert.ok(container.querySelectorAll('[role="tab"]').length === 7, "cards seguem acessíveis como abas");

  // Várias janelas ao mesmo tempo, em cascata, sem fechar a anterior.
  await click(container.querySelectorAll(".subject-card")[0]);
  assert.equal(wins().length, 2, "segunda disciplina abre sem fechar a primeira");
  assert.equal(container.querySelectorAll(".subject-card.is-active").length, 2, "os dois cards ficam destacados");
  assert.notEqual(wins()[0].style.getPropertyValue("--fw-x"), wins()[1].style.getPropertyValue("--fw-x"), "janelas abrem em cascata");
  assert.ok(wins()[1].classList.contains("is-top"), "a última aberta fica na frente");
  assert.equal(document.querySelectorAll(".fw-chip:not(.fw-chip--home)").length, 2, "barra de tarefas lista as janelas");

  // Clicar no card de uma disciplina já aberta só traz a janela para a frente.
  await click(container.querySelectorAll(".subject-card")[6]);
  assert.equal(wins().length, 2, "não duplica janela");
  assert.ok(wins().find((w) => w.getAttribute("aria-label") === "Disciplina 7").classList.contains("is-top"), "janela existente vai para a frente");

  // Minimizar esconde a janela e mantém o atalho; o atalho a restaura.
  await click(document.querySelector('[aria-label="Minimizar Disciplina 7"]'));
  assert.ok(wins().find((w) => w.getAttribute("aria-label") === "Disciplina 7").classList.contains("is-min"), "janela minimizada");
  assert.equal(document.querySelectorAll(".fw-chip:not(.fw-chip--home)").length, 2, "atalho continua na barra");
  await click([...document.querySelectorAll(".fw-chip")].find((c) => c.textContent.includes("Disciplina 7")));
  assert.ok(!wins().find((w) => w.getAttribute("aria-label") === "Disciplina 7").classList.contains("is-min"), "atalho restaura a janela");

  // "Disciplinas" minimiza tudo; clicar num card restaura a janela já aberta.
  await click(document.querySelector(".fw-chip--home"));
  assert.equal(wins().filter((w) => !w.classList.contains("is-min")).length, 0, "mostrar disciplinas minimiza todas as janelas");
  await click(container.querySelectorAll(".subject-card")[6]);
  assert.ok(!wins().find((w) => w.getAttribute("aria-label") === "Disciplina 7").classList.contains("is-min"), "card restaura a janela minimizada");
  assert.ok(wins().find((w) => w.getAttribute("aria-label") === "Disciplina 7").classList.contains("is-top"), "e a coloca na frente");

  // Maximizar e fechar.
  await click(document.querySelector('[aria-label="Maximizar Disciplina 7"]'));
  assert.ok(wins().find((w) => w.getAttribute("aria-label") === "Disciplina 7").classList.contains("is-max"), "janela maximizada");
  await click(document.querySelector('[aria-label="Fechar Disciplina 7"]'));
  assert.equal(wins().length, 1, "fechar remove só aquela janela");

  // Esc fecha a janela da frente (a restante estava minimizada; o card a traz de volta).
  await click(container.querySelectorAll(".subject-card")[0]);
  await act(async () => { window.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape" })); });
  assert.equal(wins().length, 0, "Esc fecha a janela da frente");
  assert.equal(document.querySelectorAll(".fw-taskbar").length, 0, "sem janelas, sem barra de tarefas");
});

await test("Aula conclui sozinha ao responder todas as questões",async()=>{
  course = {
    ...course,
    teaching_method: "AULA_PRIMEIRO",
    subjects: [{
      id: "subject-auto",
      title: "Disciplina Auto",
      position: 1,
      lessons: [lesson("l-auto", "Aula Auto", [question("q-auto")])],
    }],
  };
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  await answer(2);
  await settle();
  assert.ok(completes.some(([method,id]) => method === "PUT" && id === "l-auto"), "aula concluída ao responder todas as questões");
});

console.log(`${passed} topic-study scenarios passed; no production service or database accessed.`);
