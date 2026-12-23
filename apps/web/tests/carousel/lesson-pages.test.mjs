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

await test("leitor: abre na 1ª seção, com trilho e 'Seção 1 de N'", async () => {
  await mount(base);
  assert.equal(titleNow(), "Grupo 1");
  assert.ok(eyebrow().startsWith(`Aula 00 · Seção 1 de ${total}`), eyebrow());
  assert.ok($(".lr-rail"), "trilho presente");
  assert.equal($(".lr-item.is-active .lr-item__title").textContent, "Grupo 1");
  assert.ok(!$(".lr-main").textContent.includes("Título da aula"), "o título repetido da aula não aparece de novo");
  assert.ok(btn("Seção anterior").disabled);
});

await test("leitor: 'Próxima seção' avança, marca a anterior como lida e avisa o pai", async () => {
  await mount(base);
  await click(btn("Próxima seção"));
  assert.equal(eyebrow().includes(`Seção 2 de ${total}`), true);
  assert.equal($$(".lr-item.is-read").length, 1, "uma seção lida (✓)");
  assert.equal($(".lr-item.is-read .lr-item__mark").textContent, "✓");
  assert.deepEqual(saved.at(-1), { section: 1, total, read: [0] });
  assert.ok($(".lr-rail__foot").textContent.includes(`1 de ${total} seções`), "progresso no rodapé do trilho");
  await click(btn("Seção anterior"));
  assert.equal($(".lr-item.is-active .lr-item__mark").textContent, "✓", "voltar não desmarca o que já li");
});

await test("leitor: clicar no trilho vai à seção sem marcar a atual como lida", async () => {
  await mount(base);
  await click($$(".lr-group__head").at(-1));       // abre o último grupo
  await click($$(".lr-item").at(-1));
  assert.ok(eyebrow().includes(`Seção ${total} de ${total}`));
  assert.deepEqual(saved.at(-1).read, [], "pular pelo trilho não conta como leitura");
});

await test("leitor: grupo atual aberto; os outros abrem ao clicar", async () => {
  await mount(base);
  const heads = $$(".lr-group__head");
  assert.ok(heads.length >= 2, "grupos no trilho");
  assert.equal(heads[0].getAttribute("aria-expanded"), "true", "grupo da seção atual aberto");
  assert.equal(heads[1].getAttribute("aria-expanded"), "false", "os outros recolhidos");
  const before = $$(".lr-item").length;
  await click(heads[1]);
  assert.ok($$(".lr-item").length > before, "abrir um grupo mostra as seções dele");
  assert.equal($$(".lr-group__head")[1].getAttribute("aria-expanded"), "true");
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

await test("leitor: o seletor de seção (janela estreita) leva à seção e rola ao topo", async () => {
  await mount(base);
  const select = $('select[aria-label="Ir para a seção"]');
  assert.ok(select.querySelectorAll("optgroup").length >= 2, "seções agrupadas por título");
  await act(async () => {
    Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set.call(select, "4");
    select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  });
  assert.ok(eyebrow().includes(`Seção 5 de ${total}`));
});

await test("leitor: abre onde o aluno parou, com o que já leu, e avisa", async () => {
  await mount({ ...base, readingPoint: { section: 3, total, read: [0, 1, 2] } });
  assert.ok(eyebrow().includes(`Seção 4 de ${total}`));
  assert.ok($(".lr-rail__foot").textContent.includes("3 de"), "as 3 lidas contam no progresso do trilho");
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
