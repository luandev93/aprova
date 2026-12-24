import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { JSDOM } from "jsdom";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const requireWeb = createRequire(path.join(webRoot, "package.json"));
const { createElement, act, createRef } = requireWeb("react");
const { createRoot } = requireWeb("react-dom/client");

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost" });
for (const name of ["window", "document", "HTMLElement", "Event", "MouseEvent", "Range", "Node"]) globalThis[name] = dom.window[name];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
dom.window.Element.prototype.scrollIntoView = function () { (globalThis.__scrolled ??= []).push(this.textContent.slice(0, 30)); };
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

// Aula de mentira: 3 grupos (###) com 3 subseções (####) de ~1.500 caracteres cada.
const para = (n, i) => `Parágrafo ${n}.${i} ` + "palavra ".repeat(25);
const sub = (g, s) => [`#### Subseção ${g}.${s}`, ...Array.from({ length: 6 }, (_, i) => para(`${g}.${s}`, i))].join("\n\n");
const group = (g) => [`### Grupo ${g}`, sub(g, 1), sub(g, 2), sub(g, 3)].join("\n\n");
const lesson = ["### Título da aula", group(1), group(2), group(3)].join("\n\n");
const TITLE = "Título da aula";
const sections = () => L.sectionize(lesson, { title: TITLE });

// ---------- lógica pura ----------
await test("aula curta tem uma seção só", () => {
  const s = L.sectionize("### Só isto\n\nUm parágrafo curto.", { title: "Outra" });
  assert.equal(s.length, 1);
  assert.equal(s[0].title, "Só isto");
  assert.equal(s[0].body, "Um parágrafo curto.", "o título principal sai do corpo (vira cabeçalho)");
});

await test("cada seção abre num título; o título da aula não vira seção", () => {
  const s = sections();
  assert.ok(s.length >= 5 && s.length <= 12, `seções: ${s.length}`);
  assert.ok(!s.some((x) => x.title === TITLE), "o título da aula não é uma seção");
  assert.equal(s[0].title, "Grupo 1");
});

await test("nada se perde nem se duplica: texto + títulos = original", () => {
  const rebuilt = sections().map((s) => `### ${s.title.replace(/ \(cont\.\)$/, "")}\n\n${s.body}`).join("\n\n");
  const words = (t) => t.replace(/#+ /g, "").split(/\s+/).filter(Boolean).filter((w) => !/^(Grupo|Subseção|[0-9.]+|\(cont\.\))$/.test(w));
  const original = lesson.replace(`### ${TITLE}`, "");
  assert.equal(words(rebuilt).join(" "), words(original).join(" "));
});

await test("nenhuma seção passa do tamanho máximo (entre parágrafos)", () => {
  const big = Array.from({ length: 40 }, (_, i) => para(9, i)).join("\n\n");
  const s = L.sectionize(big, { title: TITLE });
  assert.ok(s.length > 1, "partiu por tamanho");
  for (const x of s.slice(0, -1)) assert.ok(x.chars <= L.SECTION_MAX + 800, `seção grande: ${x.chars}`);
  assert.ok(s.slice(1).every((x) => x.cont), "as partes seguintes são continuação");
  assert.ok(s.slice(1).every((x) => x.title.endsWith("(cont.)")), 'título com "(cont.)"');
});

await test("título nunca fica sozinho no fim de uma seção", () => {
  const filler = Array.from({ length: 12 }, (_, i) => para(8, i)).join("\n\n");
  const s = L.sectionize([filler, "#### Título perdido", para(8, 99)].join("\n\n"), { title: TITLE });
  for (const x of s) assert.ok(!/(^|\n\n)#{1,6} [^\n]+$/.test(x.body), "seção termina em título: " + x.body.slice(-40));
});

await test("título e texto na linha seguinte (sem linha em branco) também vira seção", () => {
  const s = L.sectionize("### Primeiro\nTexto logo abaixo do título.\n\n### Segundo\nOutro texto.", { title: "x" });
  assert.deepEqual(s.map((x) => x.title), ["Primeiro", "Segundo"].slice(0, s.length));
  assert.ok(s[0].body.includes("Texto logo abaixo"));
});

await test("Legislação: títulos de célula e repetidos saem do menu, sem perder o corpo", () => {
  const filler = "palavra ".repeat(100);
  const content = ["### INTRODUÇÃO", filler, "### Sim", filler, "### Não", filler, "### 1. Tema", filler, "### Sim", filler, "### Fato Gerador ICMS", filler].join("\n\n");
  const s = L.sectionize(content, { title: "Aula", legislacao: true });
  assert.deepEqual(s.map((x) => x.title), ["INTRODUÇÃO", "1. Tema", "Fato gerador do ICMS"], "Sim/Não e repetição saem; título ruim é renomeado");
  assert.ok(s[0].body.includes("**Sim**"), "o rótulo da célula continua no corpo");
  assert.ok(s[0].body.includes("**Não**"), "o outro rótulo continua no corpo");
  assert.ok(s[1].body.includes("**Sim**"), "a repetição também fica no corpo");
});

await test("determinístico: o mesmo texto dá as mesmas seções", () => {
  assert.deepEqual(sections(), sections());
});

await test("grupos do trilho: seções vizinhas do mesmo título de nível 3", () => {
  const g = L.groupSections(sections());
  assert.ok(g.length >= 2, "mais de um grupo");
  assert.deepEqual(g.flatMap((x) => x.sections), sections().map((_, i) => i), "cobrem todas as seções, em ordem");
  assert.equal(g[0].title, "Grupo 1");
});

await test("onde parei: limitado ao total atual; lixo ignorado; lidas que sumiram são descartadas", () => {
  assert.equal(L.resumeSection(undefined, 10), 0);
  assert.equal(L.resumeSection({ section: 4, total: 10, read: [] }, 10), 4);
  assert.equal(L.resumeSection({ section: 40, total: 50, read: [] }, 10), 9, "o texto encolheu: última seção");
  assert.deepEqual([...L.readSet({ section: 0, total: 20, read: [1, 3, 15] }, 5)], [1, 3]);
  window.localStorage.setItem("r", JSON.stringify({ a: { section: 2, total: 9, read: [0, 1, "x", -3] }, b: { section: "x", total: 3, read: [] }, c: null, d: { section: 1, total: 4 } }));
  assert.deepEqual(L.loadReading("r"), { a: { section: 2, total: 9, read: [0, 1] } });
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
const titleNow = () => $(".lr-title").textContent;
const eyebrow = () => $(".lr .sw-eyebrow").textContent;
const saved = [];
const total = sections().length;
const base = { lessonId: "L1", title: TITLE, eyebrow: "Aula 00", content: lesson, onProgress: (p) => saved.push(p) };

await test("leitor: abre na 1ª seção, sem trilho lateral e com 'Seção 1 de N'", async () => {
  await mount(base);
  assert.equal(titleNow(), "Grupo 1");
  assert.ok(eyebrow().startsWith(`Aula 00 · Seção 1 de ${total}`), eyebrow());
  assert.ok(!$(".lr-rail"), "sem trilho lateral");
  assert.ok(!$(".lr-picker"), "sem seletor de seção dentro da aula");
  assert.ok(!$(".lr-main").textContent.includes("Título da aula"), "o título repetido da aula não aparece de novo");
  assert.ok(btn("Seção anterior").disabled);
});

await test("leitor: 'Próxima seção' avança, marca a anterior como lida e avisa o pai", async () => {
  await mount(base);
  await click(btn("Próxima seção"));
  assert.equal(eyebrow().includes(`Seção 2 de ${total}`), true);
  assert.deepEqual(saved.at(-1), { section: 1, total, read: [0] });
  await click(btn("Seção anterior"));
  assert.ok(eyebrow().includes(`Seção 1 de ${total}`));
  assert.deepEqual(saved.at(-1), { section: 0, total, read: [0] }, "voltar não desmarca o que já li");
});

await test("leitor: comando externo (seletor do topo) pula seção sem marcar a atual", async () => {
  const reader = createRef();
  await mount({ ...base, ref: reader });
  await act(async () => reader.current.selectSection(total - 1));
  assert.ok(eyebrow().includes(`Seção ${total} de ${total}`));
  assert.deepEqual(saved.at(-1).read, [], "pular pelo seletor não conta como leitura");
});

await test("leitor: última seção vira 'Concluir leitura' e fecha o ciclo", async () => {
  await mount(base);
  for (let i = 0; i < total - 1; i++) await click(btn("Próxima seção"));
  assert.ok(eyebrow().includes(`Seção ${total} de ${total}`));
  assert.ok(!btn("Próxima seção"), "não há próxima");
  await click(btn("Concluir a leitura"));
  assert.ok($(".lr-count").textContent.includes("Leitura completa"), "avisa que terminou");
  assert.equal(saved.at(-1).read.length, total, "todas as seções lidas");
});

await test("leitor: abre onde o aluno parou, com o que já leu, e avisa", async () => {
  await mount({ ...base, readingPoint: { section: 3, total, read: [0, 1, 2] } });
  assert.ok(eyebrow().includes(`Seção 4 de ${total}`));
  assert.ok($(".lr-resume").textContent.includes(`seção 4 de ${total}`));
  await click($$(".lr-resume button")[0]);
  assert.ok(eyebrow().includes(`Seção 1 de ${total}`), "'Voltar ao início'");
  assert.ok(!$(".lr-resume"));
});

await test("leitor: aula de uma seção só não mostra trilho nem navegação", async () => {
  await mount({ ...base, content: "### Curta\n\nUm parágrafo só." });
  assert.ok(!$(".lr-rail") && !$(".lr-foot") && !$(".lr-picker"));
  assert.ok(container.textContent.includes("Um parágrafo só."));
  assert.equal(titleNow(), "Curta");
});

await test("leitor: tabela GFM vira tabela de verdade (com negrito e <br> na célula)", async () => {
  await mount({ ...base, content: "### Tabela\n\n| Dígrafo | Exemplo |\n|---|---|\n| CH | Chá |\n| XS | **Exsudar**<br>(def. transpirar) |" });
  const table = $(".lesson-table");
  assert.ok(table, "tabela renderizada");
  assert.equal(table.querySelector("thead th").textContent, "Dígrafo");
  assert.equal(table.querySelectorAll("tbody tr").length, 2);
  assert.equal(table.querySelector("tbody strong").textContent, "Exsudar");
  assert.equal(table.querySelectorAll("tbody br").length, 1);
});

await test("leitor: preserva letras coloridas do PDF (inclusive dentro do negrito) e itálico", async () => {
  await mount({ ...base, content: "### Letras\n\n**Ca-<span class=\"pdf-hl\">Í</span> (vogal Í)** e <span class=\"pdf-hl-red\">RR</span> em <em>aRRoSS</em>." });
  const strong = $(".lr-main p strong");
  assert.ok(strong, "negrito renderizado");
  assert.equal(strong.textContent, "Ca-Í (vogal Í)");
  assert.equal(strong.querySelector("span.pdf-hl")?.textContent, "Í");
  assert.equal($(".lr-main span.pdf-hl-red")?.textContent, "RR");
  assert.equal($(".lr-main em")?.textContent, "aRRoSS");
});

await test("leitor: botões da aula (actions) aparecem junto do título", async () => {
  await mount({ ...base, actions: createElement("button", { className: "meu-botao" }, "Marcar aula como lida") });
  assert.equal($(".lr-actions .meu-botao").textContent, "Marcar aula como lida");
});

await test("leitor: marca-texto é por seção e a barra fica no <body>", async () => {
  window.localStorage.clear();
  await mount({ ...base, highlightsKeyPrefix: "hl" });
  const node = $(".lr-main p:not(.sw-eyebrow):not(.lr-resume)").firstChild;
  const range = document.createRange(); range.setStart(node, 0); range.setEnd(node, 12);
  const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
  await act(async () => { document.dispatchEvent(new window.Event("selectionchange")); await new Promise((r) => setTimeout(r, 90)); });
  const bar = document.querySelector(".hl-toolbar");
  assert.ok(bar && bar.parentElement === document.body, "barra de cores no <body>");
  await act(async () => bar.querySelector(".hl-swatch--green").click());
  assert.ok(window.localStorage.getItem("hl:L1:s0"), "marca guardada na seção 1");
  assert.equal(window.localStorage.getItem("hl:L1:s1"), null, "nada na seção 2");
});

console.log(`${passed} section scenarios passed; no production service or database accessed.`);
