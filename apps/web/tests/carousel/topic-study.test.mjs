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
  "@/components/lesson-markdown": 'import {createElement, Fragment} from "react"; export function LessonMarkdown(p) {return createElement(Fragment, null, String(p.content || "").split("\\n").map((l, i) => { const m = /^\\[\\[questao:(\\S+?)\\]\\]$/.exec(l.trim()); return m && p.renderQuestion ? createElement("div", {key: i}, p.renderQuestion(m[1])) : null; }));}',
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
let course, posts, completes, lessonFetches, failLesson, serverReading, serverHighlights, readingPuts, highlightPuts;
function resetFixture() {
  course = {id:"course-1",title:"Preparação ACS",slug:"acs",description:"",official_topics:59,teaching_method:"QUESTOES_PRIMEIRO",subjects:[
    {id:"subject-1",title:"Língua Portuguesa",position:1,lessons:[lesson("l-crase","Emprego da crase",[question("q1"),question("q2")]),lesson("l-orto","Ortografia oficial",[question("q3")])]},
    {id:"subject-2",title:"Informática",position:2,lessons:[lesson("l-win","Sistema operacional Windows",[question("q4")])]},
  ]};
  posts=[]; completes=[]; lessonFetches=[]; failLesson=null; serverReading={}; serverHighlights={}; readingPuts=[]; highlightPuts=[];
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
  // Estado de estudo na conta (onde parou e marcações).
  if (url === "/api/courses/course-1/study-state") return Response.json({reading: serverReading});
  const hlGet = url.match(/^\/api\/courses\/course-1\/lessons\/([^/]+)\/highlights$/);
  if (hlGet && method === "GET") return Response.json({sections: serverHighlights[hlGet[1]] ?? {}});
  const hlPut = url.match(/^\/api\/courses\/course-1\/lessons\/([^/]+)\/highlights\/(\d+)$/);
  if (hlPut && method === "PUT") { highlightPuts.push([hlPut[1], Number(hlPut[2]), JSON.parse(init.body).items]); return Response.json({ok:true}); }
  const rdPut = url.match(/^\/api\/courses\/course-1\/lessons\/([^/]+)\/reading$/);
  if (rdPut && method === "PUT") { readingPuts.push([rdPut[1], JSON.parse(init.body)]); return Response.json({ok:true}); }
  const lessonUrl = url.match(/^\/api\/courses\/course-1\/lessons\/(.+)$/);
  if (lessonUrl) {
    lessonFetches.push(lessonUrl[1]);
    if (failLesson === lessonUrl[1]) return Response.json({error:"falha de teste"},{status:500});
    const found = course.subjects.flatMap(s=>s.lessons).find(l=>l.id===lessonUrl[1]);
    return Response.json({...found,question_count:found.questions.length,answered_count:found.questions.filter(q=>q.answer).length});
  }
  if (url === "/api/courses/course-1" && course.lazy) {
    return Response.json({...course,subjects:course.subjects.map(s=>({...s,lessons:s.lessons.map(l=>({...l,content_markdown:"",questions:[],question_count:l.questions.length,answered_count:l.questions.filter(q=>q.answer).length}))}))});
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
const settle = () => act(async()=>{await new Promise(r=>setTimeout(r,0));});
const buttons = () => [...container.querySelectorAll("button")];
const byText = (text) => buttons().find(b=>b.textContent.includes(text));
const radios = () => [...container.querySelectorAll('input[type="radio"]')];
async function click(element) {assert.ok(element,"Control must exist"); await act(async()=>element.click());}
async function setSelect(element, value) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set.call(element, value);
    element.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  });
}
async function answer(position) {await click(radios()[position-1]); await click(buttons().find(b=>["Responder","Ver gabarito e comentário"].includes(b.textContent.trim()))); await settle();}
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

await test("Curso com muitas disciplinas abre o ambiente de estudo: barra de seleção e 2 janelas",async()=>{
  window.localStorage.clear();
  course = {
    ...course,
    title: "Preparação SEFAZ PE",
    description: "Descrição que não deve aparecer",
    official_topics: 321,
    teaching_method: "AULA_PRIMEIRO",
    subjects: Array.from({length: 7}, (_, i) => ({
      id: `subject-${i + 1}`,
      title: `Disciplina ${i + 1}`,
      position: i + 1,
      lessons: [
        lesson(`l-${i + 1}-a`, `Aula 0${i} — Tema ${i + 1}A`, [question(`q-${i + 1}-a1`), question(`q-${i + 1}-a2`)]),
        lesson(`l-${i + 1}-b`, `Aula 0${i + 1} — Tema ${i + 1}B`, [question(`q-${i + 1}-b1`)]),
      ],
    })),
  };
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  const $ = (selector) => container.querySelector(selector);
  const $$ = (selector) => [...container.querySelectorAll(selector)];
  assert.equal($$(".subject-cards, .subject-tabs, .fw-window").length, 0, "sem cards nem barra horizontal de disciplinas");
  assert.equal($$(".sw-win").length, 2, "duas janelas: aula e questões");
  assert.ok($(".sw-picker"), "barra de seleção de disciplina e aula no topo");
  assert.ok(!container.textContent.includes("tópicos mapeados"), "sem o selo de tópicos mapeados");
  assert.ok(!container.textContent.includes("Descrição que não deve aparecer"), "sem a descrição do curso");
  assert.equal($(".sw").getAttribute("lang"), "pt-BR", "idioma definido para hifenizar o texto justificado");
  assert.ok($(".sw-win--lesson .sw-lesson-view") && $(".sw-win--questions .sw-questions"));

  // Janela de conteúdo: seletor de disciplina e lista de aulas.
  const select = $('select[aria-label="Disciplina"]');
  const aulas = () => $('select[aria-label="Aula"]');
  assert.equal(select.options.length, 7, "todas as disciplinas no seletor");
  assert.equal(aulas().options.length, 2, "aulas da disciplina escolhida");
  assert.equal(aulas().value, "l-1-a", "primeira aula selecionada");
  assert.ok(aulas().options[aulas().selectedIndex].textContent.includes("Tema 1A"), "aula selecionada no seletor");
  assert.ok($(".sw-lesson-view h1").textContent.includes("Tema 1A"), "aula aberta na janela central");
  assert.ok($(".sw-lesson-view .sw-eyebrow").textContent.includes("Aula 00"), "número da aula acima do título");
  assert.ok(!$(".sw-crumbs"), "sem linha de migalhas: a altura vai para a leitura");
  assert.ok($(".sw-picker .sw-reset"), "'Restaurar janelas' fica na barra de seleção");

  // Janela de questões acompanha a aula; botão com o rótulo do desenho.
  assert.ok($(".sw-win--questions").textContent.includes("Questões da aula"), "título da janela de questões");
  assert.equal($$(".sw-questions input[type=radio]").length, 5, "questão da aula atual no carrossel");
  assert.ok($$(".sw-questions button").some((b) => b.textContent.includes("Ver gabarito e comentário")), "botão 'Ver gabarito e comentário'");

  // Trocar a aula e a disciplina atualiza as janelas sem sair da página.
  await setSelect(aulas(), "l-1-b");
  assert.ok($(".sw-lesson-view h1").textContent.includes("Tema 1B"), "aula trocada");
  assert.ok(buttons().find((b) => b.getAttribute("aria-label") === "Próxima aula").disabled, "última aula: sem próxima");
  await click(buttons().find((b) => b.getAttribute("aria-label") === "Aula anterior"));
  assert.equal(aulas().value, "l-1-a", "seta volta uma aula");
  await click(buttons().find((b) => b.getAttribute("aria-label") === "Próxima aula"));
  assert.equal(aulas().value, "l-1-b", "seta avança uma aula");
  assert.ok($(".sw-win--questions").textContent.includes("0/1 respondidas"), "contador acompanha a aula");
  await setSelect(select, "subject-7");
  assert.equal(aulas().value, "l-7-a", "disciplina nova abre a primeira aula");

  // Arrastar pelo título move a janela; soltar encerra o gesto.
  const canvas = $(".sw-canvas");
  canvas.getBoundingClientRect = () => ({ width: 1000, height: 600, left: 0, top: 0, right: 1000, bottom: 600, x: 0, y: 0 });
  const fire = (target, type, x, y) => act(async () => { target.dispatchEvent(new dom.window.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y })); });
  const win = $(".sw-win--lesson");
  assert.equal(win.style.getPropertyValue("--l"), "0%", "a aula começa na esquerda");
  assert.equal($(".sw-win--questions").style.getPropertyValue("--l"), "59.5%", "as questões ocupam o resto da largura");
  const bar = win.querySelector(".sw-win__bar");
  await fire(bar, "pointerdown", 400, 20);
  await fire(bar, "pointermove", 500, 80);
  await fire(bar, "pointerup", 500, 80);
  assert.ok(Math.abs(parseFloat(win.style.getPropertyValue("--l")) - 10) < 1e-6, "arrastar move a janela para a direita (+100px de 1000)");
  assert.equal(parseFloat(win.style.getPropertyValue("--t")), 0, "janela de altura total não sai do quadro na vertical");
  assert.ok(win.classList.contains("is-top"), "janela arrastada vai para a frente");

  // Redimensionar pela alça do canto inferior direito (encolhe: +100px de largura, -60px de altura).
  const grip = win.querySelector(".sw-resize--se");
  await fire(grip, "pointerdown", 700, 500);
  await fire(grip, "pointermove", 800, 440);
  await fire(grip, "pointerup", 800, 440);
  assert.ok(Math.abs(parseFloat(win.style.getPropertyValue("--w")) - 68.5) < 1e-6, "largura +100px (58,5% → 68,5%)");
  assert.ok(Math.abs(parseFloat(win.style.getPropertyValue("--h")) - 90) < 1e-6, "altura -60px (100% → 90%)");
  // Agora que sobra espaço, ela pode descer dentro do quadro.
  await fire(bar, "pointerdown", 400, 20);
  await fire(bar, "pointermove", 400, 380);
  await fire(bar, "pointerup", 400, 380);
  assert.ok(Math.abs(parseFloat(win.style.getPropertyValue("--t")) - 10) < 1e-6, "desce até o limite do quadro (100% - 90%)");

  // O layout fica salvo por aluno e volta ao recarregar.
  const saved = JSON.parse(window.localStorage.getItem("aprova:workspace-layout:v2:course-1:test-student"));
  assert.ok(Math.abs(saved.lesson.x - 0.1) < 1e-9, "layout salvo no navegador");
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  assert.ok(Math.abs(parseFloat($(".sw-win--lesson").style.getPropertyValue("--l")) - 10) < 1e-6, "posição lembrada ao reabrir");

  // Maximizar e restaurar; "Restaurar janelas" volta ao desenho original.
  await click($('[aria-label="Maximizar janela Aula"]'));
  assert.ok($(".sw-win--lesson").classList.contains("is-max"), "janela maximizada");
  assert.ok($(".sw-win--questions").classList.contains("is-behind"), "a outra janela recua");
  await click($('[aria-label="Restaurar janela Aula"]'));
  await click($$("button").find((b) => b.textContent.includes("Restaurar janelas")));
  assert.equal($(".sw-win--lesson").style.getPropertyValue("--l"), "0%", "layout restaurado");

  // Abas (espaço estreito) alternam a janela visível.
  assert.equal($$(".sw-tab").length, 2, "abas Aula e Questões");
  await click($$(".sw-tab")[1]);
  assert.ok($(".sw-win--questions").classList.contains("is-shown"), "aba Questões mostra a janela de questões");
});

await test("Curso grande em modo lazy: o índice vem leve e cada aula é buscada ao abrir",async()=>{
  window.localStorage.clear();
  course = {
    ...course, lazy: true, teaching_method: "AULA_PRIMEIRO",
    subjects: Array.from({length: 7}, (_, i) => ({
      id: `subject-${i + 1}`, title: `Disciplina ${i + 1}`, position: i + 1,
      lessons: [
        lesson(`lz-${i + 1}-a`, `Aula 0${i} — Tema ${i + 1}A`, [question(`lzq-${i + 1}-a1`), question(`lzq-${i + 1}-a2`)]),
        lesson(`lz-${i + 1}-b`, `Aula 0${i + 1} — Tema ${i + 1}B`, [question(`lzq-${i + 1}-b1`)]),
      ],
    })),
  };
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  await settle();
  // O índice mostra as contagens sem ter baixado nenhuma questão.
  const opts = () => [...container.querySelector('select[aria-label="Aula"]').options].map((o) => o.textContent);
  assert.ok(opts()[0].includes("2 questões"), "contagem vem do índice");
  assert.ok(opts()[1].includes("1 questão"), "contagem de 1 questão");
  // A primeira aula é buscada sozinha e suas questões aparecem.
  assert.deepEqual(lessonFetches, ["lz-1-a"], "só a aula aberta é buscada");
  assert.equal(container.querySelectorAll(".sw-questions input[type=radio]").length, 5, "questões da aula carregada");
  // Trocar de aula busca a nova; voltar para a já carregada não busca de novo.
  await setSelect(container.querySelector('select[aria-label="Aula"]'), "lz-1-b");
  await settle();
  assert.deepEqual(lessonFetches, ["lz-1-a", "lz-1-b"], "segunda aula buscada ao abrir");
  await setSelect(container.querySelector('select[aria-label="Aula"]'), "lz-1-a");
  await settle();
  assert.deepEqual(lessonFetches, ["lz-1-a", "lz-1-b"], "aula já carregada não é buscada de novo");
  assert.equal(container.querySelectorAll(".sw-questions input[type=radio]").length, 5, "questões voltam sem nova busca");
  // Responder todas as questões conclui a aula, também no modo lazy.
  await answer(2);
  await click(buttons().find((b) => b.textContent.trim() === "Próxima"));
  await answer(2);
  await settle();
  assert.ok(completes.some(([method,id]) => method === "PUT" && id === "lz-1-a"), "aula lazy concluída ao responder tudo");
  // Falha ao carregar: mensagem, tentar de novo e recuperação.
  failLesson = "lz-2-a";
  await setSelect(container.querySelector('select[aria-label="Disciplina"]'), "subject-2");
  await settle();
  assert.ok(container.textContent.includes("Não consegui carregar esta aula"), "mostra a falha");
  failLesson = null;
  await click(buttons().find((b) => b.textContent.includes("Tentar de novo")));
  await settle();
  assert.ok(!container.textContent.includes("Não consegui carregar esta aula"), "falha some após tentar de novo");
  assert.equal(container.querySelectorAll(".sw-questions input[type=radio]").length, 5, "aula carregada após a nova tentativa");
});

await test("Aula conclui sozinha ao responder todas as questões (curso grande, 3 janelas)",async()=>{
  course = {
    ...course,
    teaching_method: "AULA_PRIMEIRO",
    subjects: Array.from({length: 7}, (_, i) => ({
      id: `subject-${i + 1}`, title: `Disciplina ${i + 1}`, position: i + 1,
      lessons: [lesson(i === 0 ? "l-auto" : `l-x-${i}`, `Aula 0${i} — Tema`, [question(i === 0 ? "q-auto" : `q-x-${i}`)])],
    })),
  };
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  await answer(2);
  await settle();
  assert.ok(completes.some(([method,id]) => method === "PUT" && id === "l-auto"), "aula concluída ao responder todas as questões");
});

await test("Curso de aula-primeiro comum continua com conclusão manual e não reescreve o progresso",async()=>{
  course = {
    ...course,
    teaching_method: "AULA_PRIMEIRO",
    subjects: [{
      id: "subject-man", title: "Disciplina", position: 1,
      lessons: [
        lesson("l-nova", "Aula nova", [question("q-nova")]),
        {...lesson("l-feita", "Aula feita à mão", [question("q-feita")]), completed: true},
      ],
    }],
  };
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  await settle();
  assert.deepEqual(completes, [], "ao abrir, nenhuma aula é concluída nem desmarcada automaticamente");
  const manual = buttons().filter((b) => /Concluída|Concluir aula/.test(b.textContent));
  assert.ok(manual.length >= 1, "botão manual de conclusão segue disponível mesmo com questões");
  assert.ok(!buttons().some((b) => b.textContent.includes("Marcar aula como lida")), "sem o texto da conclusão automática");
  await answer(2);
  await settle();
  assert.deepEqual(completes, [], "responder todas as questões não conclui sozinho neste tipo de curso");
});

await test("Questões no meio do texto viram cartões e não se repetem na janela de questões; a aula conclui ao responder todas",async()=>{
  window.localStorage.clear();
  const withKey = (id, key) => ({...question(id), key});
  const body = "### Parte\n\nTexto da parte.\n\n[[questao:k-texto-1]]\n\n[[questao:k-texto-2]]";
  course = {...course, title:"Preparação SEFAZ PE", official_topics:321, teaching_method:"AULA_PRIMEIRO",
    subjects: Array.from({length:7},(_, i)=>({id:`subject-${i+1}`,title:`Disciplina ${i+1}`,position:i+1,lessons:[
      {...lesson(`l-${i+1}-a`,`Aula 0${i} — Tema ${i+1}A`,[withKey(`q-${i+1}-t1`,"k-texto-1"),withKey(`q-${i+1}-t2`,"k-texto-2"),withKey(`q-${i+1}-l1`,"k-lista-1")]),content_markdown:body},
    ]}))};
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  const $ = (s) => container.querySelector(s); const $$ = (s) => [...container.querySelectorAll(s)];
  assert.equal($$(".sw-win--lesson .iq").length, 2, "as duas questões do texto aparecem como cartões, na aula");
  assert.equal($$(".sw-win--questions .sw-questions__body input[type=radio]").length, 5, "a janela de questões mostra só a questão que NÃO está no texto (uma questão, 5 alternativas)");
  assert.ok($(".sw-win--questions").textContent.includes("0/3 respondidas"), "o contador soma as 3 questões da aula");
  assert.ok(!$(".sw-win--lesson").textContent.includes("[[questao"), "o marcador nunca aparece cru");
  assert.ok(!$(".sw-win--lesson .iq__result"), "gabarito e comentário escondidos antes de responder");
  // responde o 1º cartão
  const card1 = $$(".sw-win--lesson .iq")[0];
  await click(card1.querySelectorAll("input[type=radio]")[1]);
  await click([...card1.querySelectorAll("button")].find(b=>b.textContent.includes("Ver gabarito e comentário")));
  await settle();
  assert.ok($$(".sw-win--lesson .iq")[0].querySelector(".iq__result .iq__comment"), "gabarito e comentário aparecem depois de confirmar");
  assert.deepEqual(posts.at(-1), ["q-1-t1", 2]);
  assert.equal(completes.length, 0, "ainda faltam 2");
  const card2 = $$(".sw-win--lesson .iq")[1];
  await click(card2.querySelectorAll("input[type=radio]")[1]);
  await click([...card2.querySelectorAll("button")].find(b=>b.textContent.includes("Ver gabarito e comentário")));
  await settle();
  assert.equal(completes.length, 0, "falta a da janela de questões");
  assert.ok($(".sw-win--questions").textContent.includes("2/3 respondidas"));
  // responde a da janela de questões: conclui a aula
  await click($$(".sw-win--questions .sw-questions__body input[type=radio]")[1]);
  await click([...$$(".sw-win--questions button")].find(b=>b.textContent.includes("Ver gabarito e comentário")));
  await settle();
  assert.deepEqual(completes, [["PUT","l-1-a"]], "a aula conclui sozinha quando as 3 foram respondidas");
});

await test("Conta: 'onde parei' e marcações vêm da conta, e o que mudar sobe para ela",async()=>{
  window.localStorage.clear();
  const filler = (n) => `Parágrafo ${n}. ` + "palavra ".repeat(120);
  const body = ["### Parte A", filler(1), "### Parte B", filler(2), "### Parte C", filler(3)].join("\n\n");
  course = {...course, title:"Preparação SEFAZ PE", official_topics:321, teaching_method:"AULA_PRIMEIRO",
    subjects: Array.from({length:7},(_, i)=>({id:`subject-${i+1}`,title:`Disciplina ${i+1}`,position:i+1,lessons:[
      {...lesson(`l-${i+1}-a`,`Aula 0${i} — Tema ${i+1}A`,[question(`q-${i+1}-a1`)]),content_markdown:body}]}))};
  serverReading = {"l-1-a": {section: 2, total: 3, read: [0, 1], updated_at: "2026-12-23T10:00:00Z"}};
  serverHighlights = {"l-1-a": {"2": [{id:"h-conta-1", color:"yellow", quote:"palavra palavra", prefix:"", suffix:"", start:0}]}};
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  await settle(); await settle();
  const $ = (s) => container.querySelector(s);
  assert.ok($(".lr .sw-eyebrow").textContent.includes("Seção 3 de 3"), "abre na seção em que parou, vinda da conta: " + $(".lr .sw-eyebrow")?.textContent);
  assert.ok($(".lr-resume").textContent.includes("seção 3 de 3"), "avisa que está continuando");
  const secSelect = $('select[aria-label="Ir para a seção"]');
  assert.ok(secSelect && secSelect.closest(".sw-picker"), "seletor de seção no menu superior, ao lado de Aula");
  assert.equal(secSelect.value, "2", "abre na seção salva");
  assert.ok([...secSelect.options].some((option) => option.textContent.includes("✓ 2. Parte B")), "as lidas da conta aparecem no seletor");
  assert.ok($(".hl-bar").textContent.includes("1 marcação"), "a marcação guardada na conta aparece");
  assert.equal(JSON.parse(window.localStorage.getItem("aprova:reading:v3:course-1:test-student"))["l-1-a"].section, 2, "cópia no navegador");
  // concluir a leitura sobe para a conta, depois do pequeno atraso
  await click(buttons().find(b=>b.getAttribute("aria-label")==="Concluir a leitura"));
  assert.equal(readingPuts.length, 0, "ainda no atraso (junta vários toques)");
  await act(async()=>{await new Promise(r=>setTimeout(r,800));});
  assert.deepEqual(readingPuts.at(-1), ["l-1-a", {section:2, total:3, read:[0,1,2]}], "enviou a seção atual e as lidas");
});

await test("Seção no topo: lista suspensa navega a aula sem trilho lateral", async () => {
  const filler = (n) => `Parágrafo ${n}. ` + "palavra ".repeat(120);
  const body = ["### Parte A", filler(1), "### Parte B", filler(2), "### Parte C", filler(3)].join("\n\n");
  course = {...course, title:"Preparação SEFAZ PE", official_topics:321, teaching_method:"AULA_PRIMEIRO",
    subjects: Array.from({length:7},(_, i)=>({id:`subject-${i+1}`, title:i===0?"Legislação Tributária":`Disciplina ${i+1}`, position:i+1, lessons:[
      {...lesson(`l-${i+1}-a`,`Aula 0${i} — Tema ${i+1}`,[question(`q-${i+1}`)]), content_markdown:i===0?body:"Texto curto."}]}))};
  window.localStorage.clear();
  serverReading = {};
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  await settle(); await settle();
  const $ = (s) => container.querySelector(s);
  assert.ok(!$(".lr-rail"), "sem menu lateral de seções");
  const select = $('select[aria-label="Ir para a seção"]');
  assert.ok(select, "seletor de seção no topo");
  assert.equal(select.value, "0");
  await setSelect(select, "1");
  assert.ok($(".lr .sw-eyebrow").textContent.includes("Seção 2 de 3"), "o seletor do topo controla o leitor");
});

await test("Conta: o que só existe neste navegador sobe para a conta na primeira abertura",async()=>{
  window.localStorage.clear();
  const filler = (n) => `Parágrafo ${n}. ` + "palavra ".repeat(120);
  const body = ["### Parte A", filler(1), "### Parte B", filler(2)].join("\n\n");
  course = {...course, title:"Preparação SEFAZ PE", official_topics:321, teaching_method:"AULA_PRIMEIRO",
    subjects: Array.from({length:7},(_, i)=>({id:`subject-${i+1}`,title:`Disciplina ${i+1}`,position:i+1,lessons:[
      {...lesson(`l-${i+1}-a`,`Aula 0${i} — Tema ${i+1}A`,[question(`q-${i+1}-a1`)]),content_markdown:body}]}))};
  window.localStorage.setItem("aprova:reading:v3:course-1:test-student", JSON.stringify({"l-1-a": {section: 1, total: 2, read: [0]}}));
  serverReading = {};
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  await settle(); await settle();
  await act(async()=>{await new Promise(r=>setTimeout(r,50));});
  assert.deepEqual(readingPuts.at(-1), ["l-1-a", {section:1, total:2, read:[0]}], "o progresso local subiu para a conta");
});

await test("Conta: resposta inesperada da API (corpo vazio) não derruba a sala de estudo",async()=>{
  window.localStorage.clear();
  const orig=globalThis.__carouselTestApi;
  globalThis.__carouselTestApi = async (url, init) => (url.includes("/study-state") || url.includes("/highlights")) ? Response.json({}) : orig(url, init);
  course = {...course, title:"Preparação SEFAZ PE", official_topics:321, teaching_method:"AULA_PRIMEIRO",
    subjects: Array.from({length:7},(_, i)=>({id:`subject-${i+1}`,title:`Disciplina ${i+1}`,position:i+1,lessons:[lesson(`l-${i+1}-a`,`Aula 0${i} — Tema ${i+1}A`,[question(`q-${i+1}-a1`)])]}))};
  try {
    await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
    await settle(); await settle();
    assert.ok(container.querySelector(".lr-title"), "a aula continua na tela");
    assert.ok(container.querySelector(".sw-win--questions"), "e a janela de questões também");
  } finally { globalThis.__carouselTestApi = orig; }
});

await test("SEFAZ PE: disciplinas ordenadas pelo peso do último edital", async () => {
  window.localStorage.clear();
  const titles = ["Português","Auditoria Fiscal","Direito Constitucional","Legislação Tributária II","Contabilidade de Custos","Direito Tributário","Tecnologia da Informação","Legislação Tributária I","Direito Administrativo"];
  course = {...course, title:"Preparação SEFAZ PE", slug:"sefaz-pe-auditor-fiscal-2026", official_topics:321, teaching_method:"AULA_PRIMEIRO",
    subjects: titles.map((title,i)=>({id:`s-${i}`,title,position:i+1,lessons:[lesson(`l-${i}`,`Aula 0${i} — Tema`,[question(`q-${i}`)])]}))};
  await mount(CoursePage,{params:Promise.resolve({courseId:"course-1"})});
  await settle(); await settle();
  const select = container.querySelector('select[aria-label="Disciplina"]');
  const labels = [...select.options].map((option) => option.textContent);
  assert.deepEqual(labels.slice(0, 6), ["Legislação Tributária I","Legislação Tributária II","Direito Tributário","Auditoria Fiscal","Português","Direito Constitucional"], labels);
});

console.log(`${passed} topic-study scenarios passed; no production service or database accessed.`);
