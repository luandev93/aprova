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
const { CoursePage, SubjectPage, QuestionCarousel } = compiled.exports;

const result = (position) => ({correct:position===2,selected_position:position,correct_option_position:2,explanation:"Explicação confirmada pelo servidor."});
const question = (id) => ({id,statement:`Questão ${id}`,source:null,answer:null,options:[1,2,3,4,5].map(position=>({id:`${id}-${position}`,position,body:`Alternativa ${position}`}))});
const lesson = (id, questions) => ({id,title:`Aula ${id}`,position:1,content_markdown:"",completed:false,questions});
let course, posts, deletes, failNext, delayed;
function resetFixture() {
  course = {id:"course-1",title:"Curso",slug:"curso",description:"",official_topics:0,subjects:[
    {id:"subject-1",title:"Informática",position:1,lessons:[lesson("lesson-1",[question("q1"),question("q2")])]},
    {id:"subject-2",title:"Português",position:2,lessons:[lesson("lesson-2",[question("q3")])]},
  ]};
  posts = []; deletes = []; failNext = false; delayed = null;
}
globalThis.__carouselTestApi = async (url, init) => {
  const method = init?.method ?? "GET";
  if (method === "POST" && url.endsWith("/answer")) {
    const id = url.split("/").at(-2);
    const position = JSON.parse(init.body).option_position;
    posts.push([id,position]);
    if (failNext) {failNext=false; return Response.json({error:"record answer"},{status:500});}
    if (delayed) await delayed.promise;
    const answer = result(position);
    course.subjects.flatMap(s=>s.lessons).flatMap(l=>l.questions).find(q=>q.id===id).answer=answer;
    return Response.json(answer);
  }
  if (method === "DELETE" && url.endsWith("/answers")) {
    const id=url.split("/").at(-2); deletes.push(id);
    course.subjects.flatMap(s=>s.lessons).find(l=>l.id===id).questions.forEach(q=>q.answer=null);
    return Response.json({attempts_deleted:1});
  }
  if (url.startsWith("/api/student/subjects/")) {
    const subject=course.subjects.find(s=>s.id===url.split("/").at(-1));
    return Response.json({...subject,course_id:course.id});
  }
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
async function mountCourse() {await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});}
async function mountSubject() {await mount(SubjectPage,{params:Promise.resolve({subjectId:"subject-1"})});}
const buttons = () => [...container.querySelectorAll("button")];
const button = (text) => buttons().find(b=>b.textContent.trim()===text);
const checkboxes = () => [...container.querySelectorAll('input[type="checkbox"]')];
const radios = () => [...container.querySelectorAll('input[type="radio"]')];
async function click(element) {assert.ok(element,"Control must exist"); await act(async()=>element.click());}
async function answer(position) {await click(radios()[position-1]); await click(button("Responder"));}
function assertSaved(position, correct) {
  assert.equal(radios()[position-1]?.checked,true,"Selected alternative must be restored");
  assert.ok(radios().every(r=>r.disabled),"Confirmed answers must remain locked");
  assert.ok(container.textContent.includes(correct?"Você acertou.":"Você errou."));
}
let passed=0;
async function test(name, run) {resetFixture();await run();passed++;console.log(`PASS ${name}`);}

await test("Cursos: salvar, fechar/reabrir, filtrar e trocar disciplina",async()=>{
  await mountCourse(); await answer(2); assertSaved(2,true);
  await click(container.querySelector('[aria-expanded="true"]'));
  await click(container.querySelector('[aria-expanded="false"]'));
  assert.ok(container.textContent.includes("Questão q2"));
  await click(checkboxes()[1]); assertSaved(2,true);
  await click([...container.querySelectorAll('[role="tab"]')][1]);
  assert.ok(container.textContent.includes("Questão q3"));
  await click([...container.querySelectorAll('[role="tab"]')][0]); assertSaved(2,true);
  await click(button("Próxima")); assert.ok(radios().every(r=>!r.checked&&!r.disabled));
  await answer(1); assertSaved(1,false);
  assert.equal(posts.length,2); assert.equal(deletes.length,0);
});

await test("Cursos: recarregar consulta respostas da API e conserva acerto/erro",async()=>{
  await mountCourse(); await click(checkboxes()[1]); await answer(2);
  await click(button("Próxima")); await answer(1);
  await mountCourse(); await click(checkboxes()[1]); assertSaved(2,true);
  await click(button("Próxima")); assertSaved(1,false);
  assert.equal(posts.length,2,"Remount must not resubmit existing answers");
});

await test("Matérias: filtro e recarga restauram resposta confirmada",async()=>{
  await mountSubject(); await answer(1); assertSaved(1,false);
  await click(checkboxes()[0]); assertSaved(1,false);
  await click(checkboxes()[0]); assert.ok(container.textContent.includes("Questão q2"));
  await mountSubject(); await click(checkboxes()[0]); assertSaved(1,false);
  assert.equal(posts.length,1); assert.equal(deletes.length,0);
});

await test("Falha de envio: não inventa progresso e permite nova tentativa",async()=>{
  await mountCourse(); failNext=true; await answer(2);
  assert.equal(course.subjects[0].lessons[0].questions[0].answer,null);
  assert.equal(radios()[1].checked,true); assert.equal(radios()[1].disabled,false);
  assert.ok(button("Responder")); assert.ok(container.querySelector(".notice"));
  await click(button("Responder")); assertSaved(2,true);
  assert.equal(posts.length,2); assert.equal(deletes.length,0);
});

await test("Envio lento: impede duplicação e navegação interna durante o envio",async()=>{
  await mountCourse(); let resolve; delayed={promise:new Promise(r=>resolve=r)};
  await click(radios()[1]); await click(button("Responder"));
  assert.equal(button("Enviando...").disabled,true); assert.equal(button("Próxima").disabled,true);
  await click(button("Enviando...")); assert.equal(posts.length,1);
  await act(async()=>resolve()); assertSaved(2,true);
});

await test("Envio lento: fechar e reabrir antes do retorno hidrata a confirmação tardia",async()=>{
  await mountCourse(); await click(checkboxes()[1]);
  let resolve; delayed={promise:new Promise(r=>resolve=r)};
  await click(radios()[1]); await click(button("Responder"));
  await click(container.querySelector('[aria-expanded="true"]'));
  await click(container.querySelector('[aria-expanded="false"]'));
  await act(async()=>resolve()); assertSaved(2,true);
  assert.equal(posts.length,1);
});

await test("Reset explícito: limpa apenas a aula escolhida após confirmação",async()=>{
  course.subjects[1].lessons[0].questions[0].answer=result(2);
  await mountCourse(); await click(checkboxes()[1]); await answer(2);
  await click(button("Resetar questões")); assert.equal(deletes.length,0);
  await click(buttons().filter(b=>b.textContent.trim()==="Resetar questões").at(-1));
  assert.deepEqual(deletes,["lesson-1"]);
  assert.ok(radios().every(r=>!r.checked&&!r.disabled));
  assert.deepEqual(course.subjects[1].lessons[0].questions[0].answer,result(2));
});

await test("Simulado tradicional: restaura seleção sem revelar gabarito",async()=>{
  await mount(QuestionCarousel,{questions:[question("exam-q")],initialAnswers:[{question_id:"exam-q",selected_position:3}],onAnswer:async()=>{throw new Error("Must not submit")}});
  assert.equal(radios()[2].checked,true); assert.ok(radios().every(r=>r.disabled));
  assert.ok(!container.textContent.includes("Você acertou.")&&!container.textContent.includes("Explicação confirmada"));
});

await test("Simulado imediato: mantém correção de resposta restaurada",async()=>{
  await mount(QuestionCarousel,{questions:[question("exam-q")],initialAnswers:[{question_id:"exam-q",...result(1)}],onAnswer:async()=>{throw new Error("Must not submit")}});
  assertSaved(1,false);
});

await test("Aula toda respondida: mostra vazio sem mutações",async()=>{
  course.subjects[0].lessons[0].questions.forEach(q=>q.answer=result(2));
  await mountCourse(); assert.ok(container.textContent.includes("Todas as questões desta aula já foram respondidas."));
  assert.equal(radios().length,0); assert.equal(posts.length,0); assert.equal(deletes.length,0);
});

await act(async()=>root.unmount());
dom.window.close();
console.log(`${passed} regression scenarios passed; no production service or database accessed.`);
