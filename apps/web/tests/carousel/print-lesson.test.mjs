import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { JSDOM } from "jsdom";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const requireWeb = createRequire(path.join(webRoot, "package.json"));
const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost" });
for (const name of ["window", "document", "HTMLElement", "Event", "MouseEvent", "Range", "Node"]) globalThis[name] = dom.window[name];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createElement, act } = requireWeb("react");
const { createRoot } = requireWeb("react-dom/client");
dom.window.Element.prototype.scrollIntoView = function () {};
dom.window.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
const prints = [];
dom.window.print = () => { prints.push(1); };

const keyCalls = []; let keyMode = "ok";
globalThis.__carouselTestApi = async (url, init) => {
  if (url.endsWith("/answer-key")) {
    keyCalls.push([url, JSON.parse(init.body).keys]);
    if (keyMode === "fail") return Response.json({ error: "boom" }, { status: 500 });
    return Response.json({ items: JSON.parse(init.body).keys.map((k, i) => ({ key: k, correct_option_position: i === 0 ? 2 : 1, explanation: i === 0 ? "**Regra** da primeira." : "> **Gabarito sugerido por inteligência artificial.**\n\nSegunda explicada." })) });
  }
  if (url.startsWith("/api/courses/c1/study-state")) return Response.json({ reading: {} });
  if (/\/highlights$/.test(url)) return Response.json({ sections: {} });
  return Response.json({});
};
const mocks = { "@/lib/api": "export function apiFetch(path,init){return globalThis.__carouselTestApi(path,init);}", "@/lib/audio-feedback": "export function playFeedbackSound(){}" };
const bundle = await build({
  stdin: { contents: 'export {PrintableLesson, compactPrintContent} from "./src/components/printable-lesson"; export {StudyWorkspace} from "./src/components/study-workspace";', resolveDir: webRoot, loader: "tsx" },
  absWorkingDir: webRoot, tsconfig: path.join(webRoot, "tsconfig.json"), bundle: true, platform: "node", format: "cjs", packages: "external", write: false,
  plugins: [{ name: "isolated", setup(b) {
    b.onResolve({ filter: /^(next\/link|@\/lib\/(api|audio-feedback))$/ }, ({ path }) => ({ path, namespace: "mock" }));
    b.onLoad({ filter: /.*/, namespace: "mock" }, ({ path }) => ({ contents: path === "next/link" ? 'import {createElement} from "react"; export default function Link(p){return createElement("a",{href:p.href,className:p.className},p.children);}' : mocks[path], loader: "js", resolveDir: webRoot }));
  } }],
});
const Module = (await import("node:module")).default;
const compiled = new Module(path.join(webRoot, "tests", "print-bundle.cjs"));
compiled.filename = path.join(webRoot, "tests", "print-bundle.cjs");
compiled.paths = Module._nodeModulePaths(webRoot);
compiled._compile(bundle.outputFiles[0].text, compiled.filename);
const { PrintableLesson, StudyWorkspace, compactPrintContent } = compiled.exports;

let passed = 0, root, container;
async function test(name, run) { await run(); passed++; console.log(`PASS ${name}`); }
async function mount(el) {
  if (root) await act(async () => root.unmount());
  container = document.createElement("div"); document.body.replaceChildren(container); root = createRoot(container);
  await act(async () => { root.render(el); await new Promise((r) => setTimeout(r, 0)); });
}
const sleep = (ms) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const q = (id, key, body = ["Primeira", "Segunda", "Terceira"]) => ({ id, key, statement: `Enunciado ${id}`, source: { type: "OFICIAL_OUTRA_BANCA", board: "FGV", organization: "TRT", year: 2022, ref: null }, options: body.map((b, i) => ({ id: `${id}-${i + 1}`, body: b, position: i + 1 })), answer: null });
const LESSON = ["### Parte 1", "Texto da parte 1.", "[[questao:k1]]", "### Parte 2", "Texto da parte 2.", "[[questao:k2]]", "### Parte 3", "Texto final da aula.", "[[questao:k1]]"].join("\n\n");
const QUESTIONS = [q("q1", "k1"), q("q2", "k2", ["Certo", "Errado"]), q("q3", "k3")];

await test("impressão: título, TODAS as seções, questões numeradas e sem resposta no meio", async () => {
  const key = new Map([["k1", { key: "k1", correct_option_position: 2, explanation: "**Regra** da primeira." }], ["k2", { key: "k2", correct_option_position: 1, explanation: "Segunda explicada." }]]);
  await mount(createElement(PrintableLesson, { discipline: "Direito Penal", tag: "Aula 03", title: "Culpabilidade", content: LESSON, questions: QUESTIONS, answerKey: key }));
  const root_ = $(".print-root");
  assert.ok(root_ && root_.getAttribute("lang") === "pt-BR");
  assert.ok($(".print-head h1", root_).textContent === "Culpabilidade" && $(".print-head__eyebrow", root_).textContent.includes("Direito Penal"));
  const text = root_.textContent;
  for (const t of ["Texto da parte 1.", "Texto da parte 2.", "Texto final da aula."]) assert.ok(text.includes(t), "falta: " + t);
  const body = $$(".pq", root_);
  assert.equal(body.length, 3, "k1 (2x) e k2 aparecem no texto");
  assert.deepEqual(body.map((s) => $(".pq__tag", s).textContent.split("·")[0].trim()), ["Questão 1", "Questão 2", "Questão 1"], "numeração por ordem de aparição; a repetida mantém o número");
  assert.ok($(".pq__ce", body[1]), "Certo/Errado vira ( ) Certo ( ) Errado");
  assert.equal($$("li", body[0]).length, 3, "alternativas da múltipla escolha");
  assert.ok(!$(".pq__key, .is-correct", root_), "nenhuma resposta dentro das questões");
});

await test("impressão: gabarito comentado SEPARADO, no fim, na ordem das questões", async () => {
  const key = new Map([["k1", { key: "k1", correct_option_position: 2, explanation: "**Regra** da primeira." }], ["k2", { key: "k2", correct_option_position: 1, explanation: "> **Gabarito sugerido por inteligência artificial.**\n\nSegunda explicada." }]]);
  await mount(createElement(PrintableLesson, { discipline: "D", title: "T", content: LESSON, questions: QUESTIONS, answerKey: key }));
  const sec = $(".print-key");
  assert.ok(sec && sec.querySelector("h2").textContent === "Gabarito comentado");
  assert.equal(sec.parentElement, $(".print-root"), "dentro da área de impressão");
  assert.ok($(".print-root").lastElementChild === sec, "é a ÚLTIMA parte do papel");
  const heads = $$(".print-key__head", sec).map((h) => h.textContent.replace(/\s+/g, " ").trim());
  assert.deepEqual(heads, ["Questão 1 — B) Segunda", "Questão 2 — Certo"], "letra + texto da certa; Certo/Errado só a palavra; uma vez cada");
  assert.ok(sec.textContent.includes("Regra da primeira"), "comentário em negrito renderizado");
  assert.ok($("blockquote", sec), "o aviso de IA aparece como citação, não como '> **'");
  assert.ok(!sec.textContent.includes("> **"));
  assert.ok(sec.textContent.includes("Tente resolver as 2 questões antes"), "orientação para tentar antes");
  // nada do gabarito vazou para fora da seção
  assert.ok(!$(".print-root").textContent.slice(0, $(".print-root").textContent.indexOf("Gabarito comentado")).includes("Regra da primeira"));
});

await test("impressão: sem gabarito (falha da API) avisa no papel em vez de omitir", async () => {
  await mount(createElement(PrintableLesson, { discipline: "D", title: "T", content: LESSON, questions: QUESTIONS, answerKey: "indisponivel" }));
  assert.ok($(".print-key__error").textContent.includes("Não foi possível carregar o gabarito comentado"));
  assert.equal($$(".print-key__item").length, 0);
});

await test("impressão: aula sem questões não tem seção de gabarito", async () => {
  await mount(createElement(PrintableLesson, { discipline: "D", title: "T", content: "### A\n\nSó teoria.", questions: [], answerKey: new Map() }));
  assert.ok(!$(".print-key") && $(".print-root").textContent.includes("Só teoria."));
});

// ---------- botão na janela da aula ----------
const lesson = (id, content, questions) => ({ id, title: "Aula 03 — Culpabilidade", position: 1, content_markdown: content, completed: false, questions });
const subjects = [{ id: "s1", title: "Direito Penal", position: 1, lessons: [lesson("l1", LESSON, QUESTIONS)] }];
const props = (over = {}) => ({ courseId: "c1", subjects, subjectId: "s1", lessonId: "l1", completedIds: new Set(), hideAnswered: false, resetVersions: {}, onSelectSubject: () => {}, onSelectLesson: () => {}, onHideAnsweredChange: () => {}, onAnswerSaved: () => {}, onComplete: () => {}, onRequestReset: () => {}, ...over });

await test("botão: discreto, na barra da janela da aula, com nome acessível", async () => {
  prints.length = 0; keyCalls.length = 0;
  await mount(createElement(StudyWorkspace, props()));
  const btn = $(".sw-win--lesson .sw-win__bar .sw-win__print");
  assert.ok(btn && btn.getAttribute("aria-label") === "Imprimir a aula inteira");
  assert.ok(!$(".sw-win--questions .sw-win__print"), "só na janela da aula");
  assert.ok(!$(".print-root"), "a área de impressão não existe antes de pedir");
});

await test("botão: busca o gabarito das questões do texto, abre o diálogo UMA vez e limpa depois", async () => {
  prints.length = 0; keyCalls.length = 0; keyMode = "ok";
  await mount(createElement(StudyWorkspace, props()));
  await act(async () => { $(".sw-win__print").click(); });
  await sleep(300);
  assert.equal(keyCalls.length, 1, "uma busca");
  assert.ok(keyCalls[0][0].endsWith("/api/courses/c1/lessons/l1/answer-key"));
  assert.deepEqual(keyCalls[0][1], ["k1", "k2"], "só as chaves citadas no texto, sem repetir");
  assert.equal(prints.length, 1, "window.print() chamado uma vez");
  const pr = $("body > .print-root");
  assert.ok(pr, "a área de impressão fica no body, fora da janela");
  assert.ok(pr.textContent.includes("Texto final da aula.") && pr.textContent.includes("Gabarito comentado"));
  assert.equal($$(".print-key__item", pr).length, 2);
  await act(async () => { window.dispatchEvent(new window.Event("afterprint")); });
  assert.ok(!$("body > .print-root"), "some depois de imprimir");
  assert.ok(!$(".sw-win__print").disabled, "botão volta a funcionar");
});

await test("botão: se o gabarito falhar, imprime assim mesmo, com o aviso", async () => {
  prints.length = 0; keyCalls.length = 0; keyMode = "fail";
  await mount(createElement(StudyWorkspace, props()));
  await act(async () => { $(".sw-win__print").click(); });
  await sleep(300);
  assert.equal(prints.length, 1);
  assert.ok($("body > .print-root .print-key__error"));
  keyMode = "ok";
});

await test("botão: aula sem questões no texto não pede gabarito; aula ainda carregando não imprime", async () => {
  prints.length = 0; keyCalls.length = 0;
  await mount(createElement(StudyWorkspace, props({ subjects: [{ id: "s1", title: "D", position: 1, lessons: [lesson("l1", "### A\n\nSó teoria.", [])] }] })));
  await act(async () => { $(".sw-win__print").click(); });
  await sleep(300);
  assert.equal(keyCalls.length, 0, "nenhuma chamada à API");
  assert.equal(prints.length, 1);
  await act(async () => { window.dispatchEvent(new window.Event("afterprint")); });
  await mount(createElement(StudyWorkspace, props({ lazy: true, loadedLessonIds: new Set() })));
  assert.ok($(".sw-win__print").disabled, "lazy e ainda não carregou: botão desligado");
});

await test("impressão: parágrafos seguidos de uma palavra viram uma linha", async () => {
  const input = "### Título\n\nU-RU-GUAI\n\nI-GUAIS\n\nSA-GUÃO\n\n[[questao:k1]]\n\nTexto normal.";
  assert.equal(compactPrintContent(input), "### Título\n\nU-RU-GUAI · I-GUAIS · SA-GUÃO\n\n[[questao:k1]]\n\nTexto normal.");
  assert.equal(compactPrintContent("Comentários:\n\nTexto normal."), "Comentários: Texto normal.", "rótulo com dois-pontos é juntado ao texto");
  assert.equal(compactPrintContent("Oxítonas\n\nTexto normal."), "Oxítonas\n\nTexto normal.", "palavra isolada que não é rótulo fica separada");
  assert.equal(compactPrintContent("Um.\n\n- item"), "Um.\n\n- item");
  assert.equal(compactPrintContent("Contabilidade de\n\nCustos\n\nApuração do custo Controle Informações para\n\ndecisão"), "Contabilidade de Custos\n\nApuração do custo Controle Informações para decisão");
  assert.equal(compactPrintContent("Isto termina em de\n\nUm parágrafo normal com muitas palavras."), "Isto termina em de Um parágrafo normal com muitas palavras.", "junta frase quebrada em preposição, mesmo com parágrafo longo");
  assert.equal(compactPrintContent("A denominação de\n\na) analítica.\n\nb) integralizada."), "A denominação de\n\na) analítica.\n\nb) integralizada.", "não engole alternativa");
  assert.equal(compactPrintContent("Contabilidade\n\nde Custos"), "Contabilidade de Custos");
});

await test("impressão: tabela do material sai como tabela de verdade", async () => {
  await mount(createElement(PrintableLesson, { discipline: "Português", tag: "Aula 00", title: "Ortografia", content: "### Dígrafos\n\n| Dígrafo | Exemplo |\n|---|---|\n| CH | Chá |", questions: [], answerKey: new Map() }));
  const table = $(".print-root .lesson-table");
  assert.ok(table, "tabela no papel");
  assert.equal(table.querySelector("thead th").textContent, "Dígrafo");
  assert.equal(table.querySelector("tbody td").textContent, "CH");
});

await test("impressão: letras coloridas do PDF continuam destacadas no papel", async () => {
  await mount(createElement(PrintableLesson, { discipline: "Português", tag: "Aula 00", title: "Ortografia", content: "### Letras\n\nA <span class=\"pdf-hl\">Ch</span>uva e **Ca-<span class=\"pdf-hl\">Í</span>**.", questions: [], answerKey: new Map() }));
  const root_ = $(".print-root");
  assert.equal(root_.querySelector("span.pdf-hl").textContent, "Ch");
  assert.equal(root_.querySelector("strong span.pdf-hl").textContent, "Í");
});

await test("rodapé da impressão: seção e página no canto direito", async () => {
  await mount(createElement(PrintableLesson, { discipline: "Direito Penal", tag: "Aula 03", title: "Culpabilidade", content: "### A\n\nTexto.", questions: [], answerKey: new Map() }));
  const style = $(".print-root style");
  assert.ok(style, "tem o style do rodapé");
  assert.ok(style.textContent.includes('"Direito Penal · Aula 03 · Culpabilidade"'), "seção no rodapé");
  assert.ok(style.textContent.includes("Página "), "numeração no rodapé");
  assert.ok(style.textContent.includes("text-align:right"), "no canto direito");
});

console.log(`${passed} print scenarios passed; no production service or database accessed.`);
