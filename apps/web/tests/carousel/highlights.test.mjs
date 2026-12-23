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
dom.window.Range.prototype.getBoundingClientRect = () => ({ top: 200, bottom: 220, left: 100, right: 300, width: 200, height: 20 });

// A API de pintura não existe no jsdom: simulamos para ver o que o componente registra.
const registry = new Map();
registry.delete = Map.prototype.delete;
globalThis.CSS = { highlights: registry };
globalThis.Highlight = class { constructor(...ranges) { this.ranges = ranges; } };

const bundle = await build({
  stdin: {
    contents: 'export {ReadingHighlights} from "./src/components/reading-highlights"; export * as H from "./src/lib/highlights";',
    resolveDir: webRoot, loader: "tsx",
  },
  absWorkingDir: webRoot, tsconfig: path.join(webRoot, "tsconfig.json"),
  bundle: true, platform: "node", format: "cjs", packages: "external", write: false,
});
const Module = (await import("node:module")).default;
const compiled = new Module(path.join(webRoot, "tests", "hl-bundle.cjs"));
compiled.filename = path.join(webRoot, "tests", "hl-bundle.cjs");
compiled.paths = Module._nodeModulePaths(webRoot);
compiled._compile(bundle.outputFiles[0].text, compiled.filename);
const { ReadingHighlights, H } = compiled.exports;

let passed = 0;
async function test(name, run) { await run(); passed++; console.log(`PASS ${name}`); }

// ---------- lógica pura ----------
await test("marca guarda trecho, contexto e posição (sem espaços nas pontas)", () => {
  const text = "A licitação é o procedimento. A licitação deve ser pública.";
  const h = H.makeHighlight(text, 31, 41, "yellow");   // " licitação" → "licitação"
  assert.equal(h.quote, "licitação");
  assert.equal(h.start, 32);
  assert.equal(h.prefix, text.slice(0, 32));
  assert.equal(h.color, "yellow");
  assert.equal(H.makeHighlight(text, 5, 5, "green"), null, "seleção vazia não marca");
  assert.equal(H.makeHighlight("   ", 0, 3, "green"), null, "só espaço não marca");
});

await test("reencontra a marca certa entre trechos repetidos", () => {
  const text = "A licitação é o procedimento. A licitação deve ser pública.";
  const second = H.makeHighlight(text, text.lastIndexOf("licitação"), text.lastIndexOf("licitação") + 9, "pink");
  assert.deepEqual(H.locate(text, second), { start: 32, end: 41 });
  // O texto ganhou uma frase antes: a posição guardada não bate mais, o contexto resolve.
  const edited = "Novo parágrafo inicial. " + text;
  const where = H.locate(edited, second);
  assert.equal(edited.slice(where.start, where.end), "licitação");
  assert.equal(where.start, edited.lastIndexOf("licitação"), "continua na 2ª ocorrência");
});

await test("some (não marca o lugar errado) se o trecho deixou de existir", () => {
  const h = H.makeHighlight("O princípio da legalidade vale.", 2, 12, "green");
  assert.equal(H.locate("Texto totalmente diferente.", h), null);
});

await test("marcar por cima substitui; marcas vizinhas ficam", () => {
  const text = "um dois três quatro cinco";
  const a = H.makeHighlight(text, 0, 7, "yellow");        // "um dois"
  const b = H.makeHighlight(text, 13, 19, "green");       // "quatro"
  let list = H.addHighlight(text, [], a); list = H.addHighlight(text, list, b);
  const c = H.makeHighlight(text, 3, 12, "pink");         // "dois três" cobre parte de a
  list = H.addHighlight(text, list, c);
  assert.deepEqual(list.map((h) => h.quote).sort(), ["dois três", "quatro"], "a foi substituída; b ficou");
});

await test("lê e grava no navegador; lixo no armazenamento é ignorado", () => {
  window.localStorage.clear();
  const key = "k1";
  assert.deepEqual(H.loadHighlights(key), []);
  const h = H.makeHighlight("alguma coisa marcada", 7, 12, "yellow");
  H.saveHighlights(key, [h]);
  assert.equal(H.loadHighlights(key)[0].quote, "coisa");
  window.localStorage.setItem(key, '[{"id":1},"x",null,{"id":"a","color":"roxo","quote":"q","prefix":"","suffix":"","start":0}]');
  assert.deepEqual(H.loadHighlights(key), [], "itens inválidos são descartados");
  window.localStorage.setItem(key, "{não é json");
  assert.deepEqual(H.loadHighlights(key), []);
  H.saveHighlights(key, []);
  assert.equal(window.localStorage.getItem(key), null, "lista vazia remove a chave");
});

// ---------- componente ----------
let root, container;
async function mount(props, body) {
  if (root) await act(async () => root.unmount());
  registry.clear();
  container = document.createElement("div"); document.body.replaceChildren(container);
  root = createRoot(container);
  await act(async () => { root.render(createElement(ReadingHighlights, props, body)); });
}
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 90)); });
function select(textNode, from, to) {
  const range = document.createRange(); range.setStart(textNode, from); range.setEnd(textNode, to);
  const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
}
const body = () => createElement("div", null, createElement("p", null, "O princípio da legalidade vale para a Administração."), createElement("p", null, "A publicidade é outro princípio."));
const para = (n) => container.querySelectorAll("p")[n].firstChild;

await test("selecionar texto mostra a barra; escolher a cor marca e guarda", async () => {
  window.localStorage.clear();
  await mount({ storageKey: "aula-1", contentKey: "a:1" }, body());
  assert.ok(!document.querySelector(".hl-toolbar"), "sem seleção, sem barra");
  select(para(0), 2, 25);                                   // "princípio da legalidade"
  await act(async () => { document.dispatchEvent(new window.Event("selectionchange")); });
  await settle();
  const bar = document.querySelector(".hl-toolbar");
  assert.ok(bar, "a barra aparece ao selecionar");
  assert.equal(bar.querySelectorAll(".hl-swatch").length, 3, "três cores");
  assert.ok(!bar.querySelector(".hl-remove"), "sem 'Remover' fora de marca existente");
  await act(async () => bar.querySelector(".hl-swatch--green").click());
  assert.ok(!document.querySelector(".hl-toolbar"), "barra some após marcar");
  const saved = H.loadHighlights("aula-1");
  assert.equal(saved.length, 1);
  assert.equal(saved[0].quote, "princípio da legalidade");
  assert.equal(saved[0].color, "green");
  await settle();
  const painted = registry.get("sw-hl-green");
  assert.ok(painted, "a cor foi registrada para pintar");
  assert.equal(painted.ranges.length, 1);
  assert.equal(painted.ranges[0].toString(), "princípio da legalidade", "a marca cobre o trecho certo");
  assert.ok(!registry.has("sw-hl-yellow"), "cores sem marca não ficam registradas");
  assert.equal(container.querySelector(".hl-bar").textContent.includes("1 marcação"), true, "contador de marcações");
  // O texto da aula não foi alterado (marca é só pintura).
  assert.equal(container.querySelectorAll("p")[0].textContent, "O princípio da legalidade vale para a Administração.");
});

await test("ao reabrir a aula, as marcas voltam", async () => {
  await mount({ storageKey: "aula-1", contentKey: "a:1" }, body());
  await settle();
  assert.equal(registry.get("sw-hl-green").ranges[0].toString(), "princípio da legalidade");
});

await test("selecionar um trecho marcado oferece 'Remover'; remover apaga", async () => {
  select(para(0), 6, 15);
  await act(async () => { document.dispatchEvent(new window.Event("selectionchange")); });
  await settle();
  const bar = document.querySelector(".hl-toolbar");
  assert.ok(bar && bar.querySelector(".hl-remove"), "oferece remover sobre trecho marcado");
  await act(async () => bar.querySelector(".hl-remove").click());
  assert.deepEqual(H.loadHighlights("aula-1"), [], "marca removida do armazenamento");
  await settle();
  assert.ok(!registry.has("sw-hl-green"), "e deixa de ser pintada");
  assert.ok(!container.querySelector(".hl-bar"), "sem marcas, sem contador");
});

await test("cada aula tem as suas marcas", async () => {
  await mount({ storageKey: "aula-A", contentKey: "a:1" }, body());
  select(para(1), 2, 12);
  await act(async () => { document.dispatchEvent(new window.Event("selectionchange")); });
  await settle();
  await act(async () => document.querySelector(".hl-swatch--yellow").click());
  assert.equal(H.loadHighlights("aula-A").length, 1);
  assert.equal(H.loadHighlights("aula-B").length, 0, "outra aula não recebe a marca");
  await mount({ storageKey: "aula-B", contentKey: "b:1" }, body());
  await settle();
  assert.ok(!registry.has("sw-hl-yellow"), "outra aula abre sem marcas");
});

await test("'Limpar marcações' apaga todas da aula", async () => {
  await mount({ storageKey: "aula-A", contentKey: "a:1" }, body());
  await settle();
  const clear = [...container.querySelectorAll("button")].find((b) => b.textContent.includes("Limpar marcações"));
  assert.ok(clear, "botão presente quando há marcas");
  await act(async () => clear.click());
  assert.deepEqual(H.loadHighlights("aula-A"), []);
});

await test("seleção fora da aula não mostra a barra", async () => {
  await mount({ storageKey: "aula-C", contentKey: "c:1" }, body());
  const outside = document.createElement("p"); outside.textContent = "texto de fora da aula"; document.body.append(outside);
  select(outside.firstChild, 0, 5);
  await act(async () => { document.dispatchEvent(new window.Event("selectionchange")); });
  await settle();
  assert.ok(!document.querySelector(".hl-toolbar"), "só texto da aula pode ser marcado");
});

await test("seleção dentro de um cartão de questão não mostra a barra; fora dele, sim", async () => {
  const withCard = () => createElement("div", null,
    createElement("p", null, "Texto da aula fora do cartão, com bastante conteúdo."),
    createElement("section", { "data-hl-skip": "" }, createElement("p", null, "Enunciado dentro do cartão da questão.")));
  await mount({ storageKey: "aula-card", contentKey: "card:1" }, withCard());
  const inside = container.querySelector("section p").firstChild;
  select(inside, 0, 12);
  await act(async () => { document.dispatchEvent(new window.Event("selectionchange")); });
  await settle();
  assert.ok(!document.querySelector(".hl-toolbar"), "dentro do cartão não há barra de cores");
  select(container.querySelector("p").firstChild, 0, 12);
  await act(async () => { document.dispatchEvent(new window.Event("selectionchange")); });
  await settle();
  assert.ok(document.querySelector(".hl-toolbar"), "fora do cartão a barra aparece");
});

await test("barra de cores: acima do trecho no computador; abaixo das alças no toque (não briga com o menu nativo)", async () => {
  const run = async () => {
    await mount({ storageKey: "aula-pos", contentKey: "pos:1" }, body());
    select(para(0), 2, 22);
    await act(async () => { document.dispatchEvent(new window.Event("selectionchange")); });
    await settle();
    return parseFloat(document.querySelector(".hl-toolbar").style.top);
  };
  window.matchMedia = () => ({ matches: false });
  assert.equal(await run(), 200 - 52, "computador: 52 px acima do trecho (topo = 200)");
  window.matchMedia = (q) => ({ matches: q.includes("coarse") });
  window.innerHeight = 800;
  assert.equal(await run(), 220 + 44, "toque: 44 px abaixo do trecho (fim = 220), longe do menu nativo que fica em cima");
  window.innerHeight = 250;
  assert.ok((await run()) < 200, "toque sem espaço embaixo: sobe para bem acima do menu nativo");
  delete window.matchMedia;
});

console.log(`${passed} highlight scenarios passed; no production service or database accessed.`);
