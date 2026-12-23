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
// O React decide ao ser carregado se há suporte a eventos de digitação: precisa vir depois do DOM simulado.
const { createElement, act, Suspense } = requireWeb("react");
const { createRoot } = requireWeb("react-dom/client");
dom.window.Element.prototype.scrollIntoView = function () { (globalThis.__scrolled ??= []).push(1); };

const mk = (i) => ({ id: `q${i}`, key: `sefaz-pe:01:01:1:${i}:${i}`, statement: `Enunciado ${i}`, source: { type: "OFICIAL_OUTRA_BANCA", board: "FGV", organization: "TRT", year: 2022, ref: null },
  options: [{ id: `q${i}-1`, body: "Primeira", position: 1 }, { id: `q${i}-2`, body: "Segunda", position: 2 }], answer: null,
  subject: { id: "s1", title: "Direito Penal" }, lesson: { id: "l1", title: "Aula 03 — Culpabilidade", position: 3 } });
const ALL = Array.from({ length: 25 }, (_, i) => mk(i + 1));
const calls = []; const posts = []; let failNext = false;
globalThis.__carouselTestApi = async (url, init) => {
  const method = init?.method ?? "GET";
  if (method === "POST" && url.endsWith("/answer")) {
    const position = JSON.parse(init.body).option_position; posts.push([url.split("/").at(-2), position]);
    return Response.json({ correct: position === 2, selected_position: position, correct_option_position: 2, explanation: "Porque a segunda." });
  }
  if (url === "/api/courses/course-1") return Response.json({ id: "course-1", title: "Preparação SEFAZ PE", slug: "x", description: "", official_topics: 0, subjects: [
    { id: "s1", title: "Direito Penal", position: 1, lessons: [{ id: "l1", title: "Aula 03 — Culpabilidade", position: 1, content_markdown: "", completed: false, questions: [] }, { id: "l2", title: "Aula 04 — Penas", position: 2, content_markdown: "", completed: false, questions: [] }] },
    { id: "s2", title: "Português", position: 2, lessons: [{ id: "l3", title: "Aula 01 — Crase", position: 1, content_markdown: "", completed: false, questions: [] }] }] });
  if (url.startsWith("/api/courses/course-1/question-bank?")) {
    const params = new URL("http://x" + url).searchParams; calls.push(Object.fromEntries(params));
    if (failNext) { failNext = false; return Response.json({ error: "falhou de propósito" }, { status: 500 }); }
    const limit = Number(params.get("limit")), offset = Number(params.get("offset"));
    let rows = ALL;
    if (params.get("status") === "unanswered") rows = ALL.filter((q) => !q.answer);
    if (params.get("q") === "nada") rows = [];
    return Response.json({ total: rows.length, items: rows.slice(offset, offset + limit), facets: { boards: [{ name: "FGV", count: 20 }, { name: "FCC", count: 5 }], years: [{ year: 2022, count: 15 }, { year: 2019, count: 10 }] } });
  }
  throw new Error("rota inesperada: " + url);
};
const mocks = {
  "@/components/auth-provider": 'const user = {uid:"test-student"}; export function useAuth() {return {user,loading:false};}',
  "@/components/app-shell": 'import {createElement} from "react"; export function AppShell(p) {return createElement("div", null, p.children);}',
  "@/components/loading-screen": "export function LoadingScreen() {return null;}",
  "@/lib/api": "export function apiFetch(path,init){return globalThis.__carouselTestApi(path,init);}",
  "@/lib/audio-feedback": "export function playFeedbackSound(){}",
  "next/link": 'import {createElement} from "react"; export default function Link(p) {return createElement("a", {href:p.href, className:p.className}, p.children);}',
};
const bundle = await build({
  stdin: { contents: 'export {default as BankPage} from "./src/app/courses/[courseId]/banco/page";', resolveDir: webRoot, loader: "tsx" },
  absWorkingDir: webRoot, tsconfig: path.join(webRoot, "tsconfig.json"), bundle: true, platform: "node", format: "cjs", packages: "external", write: false,
  plugins: [{ name: "isolated", setup(b) {
    b.onResolve({ filter: /^(next\/link|@\/components\/(auth-provider|app-shell|loading-screen)|@\/lib\/(api|audio-feedback))$/ }, ({ path }) => ({ path, namespace: "mock" }));
    b.onLoad({ filter: /.*/, namespace: "mock" }, ({ path }) => ({ contents: mocks[path], loader: "js", resolveDir: webRoot }));
  } }],
});
const Module = (await import("node:module")).default;
const compiled = new Module(path.join(webRoot, "tests", "bank-bundle.cjs"));
compiled.filename = path.join(webRoot, "tests", "bank-bundle.cjs");
compiled.paths = Module._nodeModulePaths(webRoot);
compiled._compile(bundle.outputFiles[0].text, compiled.filename);
const { BankPage } = compiled.exports;

let root, container, passed = 0;
const sleep = (ms) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
async function mount() {
  if (root) await act(async () => root.unmount());
  calls.length = 0; posts.length = 0; failNext = false;
  container = document.createElement("div"); document.body.replaceChildren(container); root = createRoot(container);
  await act(async () => { root.render(createElement(Suspense, { fallback: null }, createElement(BankPage, { params: Promise.resolve({ courseId: "course-1" }) }))); await new Promise((r) => setTimeout(r, 0)); });
  await sleep(10);
}
async function test(name, run) { await run(); passed++; console.log(`PASS ${name}`); }
const $ = (s) => container.querySelector(s); const $$ = (s) => [...container.querySelectorAll(s)];
const setSelect = (el, value) => act(async () => { Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set.call(el, value); el.dispatchEvent(new dom.window.Event("change", { bubbles: true })); });
const select = (label) => $$(".bank__filters label").find((l) => l.querySelector("span").textContent === label).querySelector("select");
const click = (el) => act(async () => el.click());

await test("abre com 10 questões, total, banca/ano do servidor e o contexto de cada uma", async () => {
  await mount();
  assert.deepEqual(calls[0], { limit: "10", offset: "0" }, "primeira consulta: sem filtros, 10 por página");
  assert.equal($$(".bank__list .iq").length, 10);
  assert.ok($(".bank__bar").textContent.includes("1–10 de 25 questões"), $(".bank__bar").textContent);
  assert.ok($(".iq__context").textContent.includes("Direito Penal") && $(".iq__context").textContent.includes("Culpabilidade"), "mostra disciplina › aula");
  assert.ok(!$(".iq__context").textContent.includes("Aula 03"), 'sem o prefixo "Aula 03 —"');
  assert.deepEqual([...select("Banca").options].map((o) => o.textContent), ["Todas", "FGV (20)", "FCC (5)"]);
  assert.deepEqual([...select("Disciplina").options].map((o) => o.textContent), ["Todas", "Direito Penal", "Português"]);
  assert.ok(select("Aula").disabled, "aula só depois de escolher a disciplina");
  assert.ok($(".bank__back").getAttribute("href") === "/courses/course-1");
  assert.ok(!$(".iq__result"), "nenhum gabarito antes de responder");
});

await test("paginação: próxima/anterior pedem o offset certo e sobem ao topo", async () => {
  await mount();
  globalThis.__scrolled = [];
  await click($$(".bank__pager button").find((b) => b.textContent.includes("Próxima")));
  await sleep(10);
  assert.deepEqual(calls.at(-1), { limit: "10", offset: "10" });
  assert.ok($(".bank__bar").textContent.includes("11–20 de 25"));
  assert.ok($(".bank__pager").textContent.includes("Página 2 de 3"));
  assert.ok(globalThis.__scrolled.length > 0, "voltou ao topo da lista");
  await click($$(".bank__pager button").find((b) => b.textContent.includes("Próxima"))); await sleep(10);
  assert.ok($(".bank__bar").textContent.includes("21–25 de 25"));
  assert.ok($$(".bank__pager button").find((b) => b.textContent.includes("Próxima")).disabled, "última página");
  await click($$(".bank__pager button").find((b) => b.textContent.includes("Anterior"))); await sleep(10);
  assert.deepEqual(calls.at(-1), { limit: "10", offset: "10" });
});

await test("filtros vão para a consulta e voltam à primeira página", async () => {
  await mount();
  await click($$(".bank__pager button").find((b) => b.textContent.includes("Próxima"))); await sleep(10);
  await setSelect(select("Disciplina"), "s1"); await sleep(10);
  assert.deepEqual(calls.at(-1), { subject: "s1", limit: "10", offset: "0" }, "mudar o filtro volta ao offset 0");
  assert.ok(!select("Aula").disabled);
  assert.deepEqual([...select("Aula").options].map((o) => o.textContent), ["Todas as aulas", "Culpabilidade", "Penas"]);
  await setSelect(select("Aula"), "l2"); await sleep(10);
  await setSelect(select("Banca"), "FGV"); await sleep(10);
  await setSelect(select("Ano"), "2022"); await sleep(10);
  await setSelect(select("Situação"), "unanswered"); await sleep(10);
  assert.deepEqual(calls.at(-1), { subject: "s1", lesson: "l2", board: "FGV", year: "2022", status: "unanswered", limit: "10", offset: "0" });
  await setSelect(select("Disciplina"), "s2"); await sleep(10);
  assert.equal(select("Aula").value, "", "trocar de disciplina limpa a aula");
  assert.ok(!("lesson" in calls.at(-1)));
});

await test("busca por texto espera parar de digitar e não dispara a cada letra", async () => {
  await mount();
  const input = $('input[type="search"]'); const before = calls.length;
  const type = (v) => act(async () => { Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set.call(input, v); input.dispatchEvent(new dom.window.Event("input", { bubbles: true })); });
  await type("lic"); await sleep(100); await type("licit"); await sleep(100); await type("licitação");
  assert.equal(calls.length, before, "nenhuma consulta enquanto digita");
  await sleep(500);
  assert.equal(calls.length, before + 1, "uma só consulta depois da pausa");
  assert.equal(calls.at(-1).q, "licitação");
});

await test("limpar filtros volta ao estado inicial; sem resultado mostra aviso", async () => {
  await mount();
  await setSelect(select("Situação"), "unanswered"); await sleep(10);
  assert.ok($$(".bank__bar button").some((b) => b.textContent === "Limpar filtros"));
  const input = $('input[type="search"]');
  await act(async () => { Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set.call(input, "nada"); input.dispatchEvent(new dom.window.Event("input", { bubbles: true })); });
  await sleep(500);
  assert.ok($(".sw-empty").textContent.includes("Nenhuma questão com esses filtros"), "aviso de lista vazia");
  await click($$(".bank__bar button").find((b) => b.textContent === "Limpar filtros")); await sleep(10);
  assert.deepEqual(calls.at(-1), { limit: "10", offset: "0" });
  assert.equal($$(".bank__list .iq").length, 10);
  assert.ok(!$$(".bank__bar button").length, "sem filtros, sem botão de limpar");
});

await test("responder um cartão: envia a escolha, mostra gabarito e comentário e mantém a resposta", async () => {
  await mount();
  const card = $$(".bank__list .iq")[1];
  await click(card.querySelectorAll("input[type=radio]")[0]);
  await click([...card.querySelectorAll("button")].find((b) => b.textContent.includes("Ver gabarito e comentário"))); await sleep(10);
  assert.deepEqual(posts.at(-1), ["q2", 1]);
  const after = $$(".bank__list .iq")[1];
  assert.equal(after.querySelector(".iq__result strong").textContent, "Você errou.");
  assert.ok(after.querySelector(".iq__comment").textContent.includes("Porque a segunda"));
  assert.ok($$(".bank__list .iq")[0].querySelector(".iq__result") === null, "as outras continuam fechadas");
});

await test("erro da API: mostra aviso e 'Tentar de novo' refaz a consulta", async () => {
  await mount();
  failNext = true;
  await setSelect(select("Situação"), "unanswered"); await sleep(10);
  assert.ok($('[role="alert"]').textContent.includes("Tentar de novo"), "aviso de erro com botão");
  const before = calls.length;
  await click($('[role="alert"] button')); await sleep(10);
  assert.equal(calls.length, before + 1, "refez a consulta");
  assert.ok(!$('[role="alert"]'), "erro some quando a consulta volta");
  assert.equal($$(".bank__list .iq").length, 10);
});

console.log(`${passed} question-bank scenarios passed; no production service or database accessed.`);
