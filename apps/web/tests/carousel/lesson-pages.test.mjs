import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { JSDOM } from "jsdom";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const requireWeb = createRequire(path.join(webRoot, "package.json"));
const { createElement, act } = requireWeb("react");
const { createRoot } = requireWeb("react-dom/client");

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost" });
for (const name of ["window", "document", "HTMLElement", "Event", "MouseEvent", "Range", "Node"]) globalThis[name] = dom.window[name];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
dom.window.Element.prototype.scrollIntoView = function () { (globalThis.__scrolled ??= []).push(this.textContent.slice(0, 40)); };
dom.window.Range.prototype.getBoundingClientRect = () => ({ top: 200, bottom: 220, left: 100, right: 300, width: 200, height: 20 });

const bundle = await build({
  stdin: { contents: 'export {LessonReader} from "./src/components/lesson-reader"; export * as L from "./src/lib/lesson-pages";', resolveDir: webRoot, loader: "tsx" },
  absWorkingDir: webRoot, tsconfig: path.join(webRoot, "tsconfig.json"),
  bundle: true, platform: "node", format: "cjs", packages: "external", write: false,
});
const Module = (await import("node:module")).default;
const compiled = new Module(path.join(webRoot, "tests", "lp-bundle.cjs"));
compiled.filename = path.join(webRoot, "tests", "lp-bundle.cjs");
compiled.paths = Module._nodeModulePaths(webRoot);
compiled._compile(bundle.outputFiles[0].text, compiled.filename);
const { LessonReader, L } = compiled.exports;

let passed = 0;
async function test(name, run) { await run(); passed++; console.log(`PASS ${name}`); }

// Aula de mentira: 12 seções de ~2.400 caracteres.
const para = (n, i) => `Parágrafo ${n}.${i} ` + "palavra ".repeat(60);
function section(n, level = 3) {
  return [`${"#".repeat(level)} Seção ${n}`, ...Array.from({ length: 5 }, (_, i) => para(n, i))].join("\n\n");
}
const longLesson = ["### Título da aula", ...Array.from({ length: 12 }, (_, i) => section(i + 1))].join("\n\n");

// ---------- lógica pura ----------
await test("aula curta cabe numa página só", () => {
  const r = L.paginateLesson("### Só isto\n\nUm parágrafo curto.");
  assert.equal(r.pages.length, 1);
});

await test("aula longa vira várias páginas, cortadas nos títulos", () => {
  const r = L.paginateLesson(longLesson);
  assert.ok(r.pages.length >= 3 && r.pages.length <= 8, `páginas: ${r.pages.length}`);
  for (const page of r.pages.slice(1)) {
    assert.ok(/^#{1,6}\s/.test(page), "toda página (menos a 1ª) abre num título: " + page.slice(0, 30));
  }
  for (const page of r.pages) assert.ok(page.length <= L.PAGE_MAX + 3500, `página grande demais: ${page.length}`);
});

await test("nada se perde nem se duplica ao paginar", () => {
  const r = L.paginateLesson(longLesson);
  const norm = (s) => s.split(/\n\s*\n/).filter(Boolean);
  assert.deepEqual(norm(r.pages.join("\n\n")), norm(longLesson), "mesmos blocos, mesma ordem");
});

await test("determinístico: o mesmo texto dá as mesmas páginas", () => {
  assert.deepEqual(L.paginateLesson(longLesson), L.paginateLesson(longLesson));
});

await test("sem título, corta no tamanho máximo, entre parágrafos", () => {
  const body = Array.from({ length: 80 }, (_, i) => para(1, i)).join("\n\n");
  const r = L.paginateLesson(body);
  assert.ok(r.pages.length > 1, "dividiu mesmo sem títulos");
  for (const page of r.pages) assert.ok(!page.startsWith("\n") && page.length <= L.PAGE_MAX + 600);
});

await test("título nunca fica sozinho no fim de uma página", () => {
  const filler = Array.from({ length: 14 }, (_, i) => para(9, i)).join("\n\n"); // ~ passa do máximo
  const text = [filler, "### Título perdido", para(9, 99)].join("\n\n");
  const r = L.paginateLesson(text);
  for (const page of r.pages.slice(0, -1)) {
    const last = page.split(/\n\s*\n/).pop();
    assert.ok(!/^#{1,6}\s/.test(last), "página termina em título: " + last.slice(0, 30));
  }
});

await test("sumário aponta a página de cada seção", () => {
  const r = L.paginateLesson(longLesson);
  const entry = r.toc.find((e) => e.title === "Seção 9");
  assert.ok(entry, "seção no sumário");
  assert.ok(r.pages[entry.page].includes("### Seção 9"), "a página indicada tem a seção");
});

await test("página lembrada: limitada ao total atual; lixo ignorado", () => {
  assert.equal(L.resumePage(undefined, 10), 0);
  assert.equal(L.resumePage({ page: 4, total: 10 }, 10), 4);
  assert.equal(L.resumePage({ page: 40, total: 50 }, 10), 9, "o texto encolheu: vai para a última página");
  window.localStorage.setItem("r", JSON.stringify({ a: { page: 2, total: 9 }, b: { page: "x", total: 3 }, c: null, d: { page: -1, total: 4 } }));
  assert.deepEqual(L.loadReading("r"), { a: { page: 2, total: 9 } });
  window.localStorage.setItem("r", "{quebrado");
  assert.deepEqual(L.loadReading("r"), {});
});

// ---------- leitor ----------
let root, container;
async function mount(props) {
  if (root) await act(async () => root.unmount());
  container = document.createElement("div"); document.body.replaceChildren(container);
  root = createRoot(container);
  await act(async () => { root.render(createElement(LessonReader, props)); });
}
const click = (el) => act(async () => el.click());
const $ = (s) => container.querySelector(s);
const $$ = (s) => [...container.querySelectorAll(s)];
const btn = (label) => $$("button").find((b) => b.getAttribute("aria-label") === label);
const counter = () => $(".lr-count").textContent;
const shown = () => $$(".lr h3, .lr h4, .lr h5").map((h) => h.textContent);
const calls = [];
const base = { lessonId: "L1", title: "Título da aula", content: longLesson, onPage: (p, t) => calls.push([p, t]) };

await test("leitor: mostra a página 1, avança, volta e informa o total", async () => {
  await mount(base);
  const total = L.paginateLesson(longLesson, { title: "Título da aula" }).pages.length;
  assert.equal(counter(), `Página 1 de ${total}`);
  assert.ok(btn("Página anterior").disabled, "na primeira página não há anterior");
  assert.ok(shown().includes("Seção 1"), "mostra o começo da aula");
  assert.ok(!shown().includes("Seção 12"), "e só a primeira página");
  assert.ok(!container.textContent.includes("Título da aula"), "o título repetido da aula não aparece de novo");
  await click(btn("Próxima página"));
  assert.equal(counter(), `Página 2 de ${total}`);
  assert.deepEqual(calls.at(-1), [1, total], "avisa o pai qual página e o total");
  assert.ok(!btn("Página anterior").disabled);
  await click(btn("Página anterior"));
  assert.equal(counter(), `Página 1 de ${total}`);
  assert.ok(Number($(".lr-progress").getAttribute("aria-valuenow")) === 1, "barra de progresso");
});

await test("leitor: a última página desliga 'Próxima'", async () => {
  await mount(base);
  const total = L.paginateLesson(longLesson, { title: "Título da aula" }).pages.length;
  for (let i = 1; i < total; i++) await click(btn("Próxima página"));
  assert.equal(counter(), `Página ${total} de ${total}`);
  assert.ok(btn("Próxima página").disabled);
  assert.ok(shown().includes("Seção 12"), "chega ao fim da aula");
});

await test("leitor: o sumário leva à seção e rola até ela", async () => {
  await mount(base);
  globalThis.__scrolled = [];
  const select = $('select[aria-label="Ir para a seção"]');
  const index = [...select.options].findIndex((o) => o.textContent.startsWith("Seção 10"));
  assert.ok(index > 0, "seção 10 está no sumário");
  await act(async () => {
    Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set.call(select, select.options[index].value);
    select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  });
  assert.ok(shown().includes("Seção 10"), "mostra a página da seção");
  assert.ok(globalThis.__scrolled.some((t) => t.startsWith("Seção 10")), "rolou até o título da seção");
});

await test("leitor: abre na página em que o aluno parou e avisa", async () => {
  const total = L.paginateLesson(longLesson, { title: "Título da aula" }).pages.length;
  await mount({ ...base, readingPoint: { page: 2, total } });
  assert.equal(counter(), `Página 3 de ${total}`);
  assert.ok($(".lr-resume").textContent.includes(`página 3 de ${total}`), "avisa que está continuando");
  await click($$(".lr-resume button")[0]);
  assert.equal(counter(), `Página 1 de ${total}`, "'Voltar ao início' volta à página 1");
  assert.ok(!$(".lr-resume"), "o aviso some");
});

await test("leitor: aula curta não mostra barra de páginas", async () => {
  await mount({ ...base, content: "### Curta\n\nUm parágrafo só." });
  assert.ok(!$(".lr-nav"), "sem navegação");
  assert.ok(container.textContent.includes("Um parágrafo só."));
});

await test("leitor: marca-texto é por página (a marca não 'vaza' para outra página)", async () => {
  window.localStorage.clear();
  await mount({ ...base, highlightsKeyPrefix: "hl" });
  const textNode = container.querySelector(".lr p").firstChild;
  const range = document.createRange(); range.setStart(textNode, 0); range.setEnd(textNode, 14);
  const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
  await act(async () => { document.dispatchEvent(new window.Event("selectionchange")); await new Promise((r) => setTimeout(r, 90)); });
  const bar = document.querySelector(".hl-toolbar");
  assert.ok(bar, "barra de cores aparece");
  assert.equal(bar.parentElement, document.body, "a barra fica no <body>, fora da janela (senão aparece longe da seleção)");
  await act(async () => bar.querySelector(".hl-swatch--yellow").click());
  assert.ok(window.localStorage.getItem("hl:L1:p0"), "marca guardada na página 1");
  assert.equal(window.localStorage.getItem("hl:L1:p1"), null, "nada na página 2");
});

console.log(`${passed} page scenarios passed; no production service or database accessed.`);
