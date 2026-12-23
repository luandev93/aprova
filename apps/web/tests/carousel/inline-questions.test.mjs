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
dom.window.Element.prototype.scrollIntoView = function () {};
dom.window.Range.prototype.getBoundingClientRect = () => ({ top: 200, bottom: 220, left: 100, right: 300, width: 200, height: 20 });

const posts = [];
globalThis.__carouselTestApi = async (url, init) => {
  if ((init?.method ?? "GET") === "POST" && url.endsWith("/answer")) {
    const position = JSON.parse(init.body).option_position;
    posts.push([url.split("/").at(-2), position]);
    return Response.json({ correct: position === 2, selected_position: position, correct_option_position: 2, explanation: "**Regra:** a segunda está certa." });
  }
  throw new Error("rota inesperada: " + url);
};
const mocks = { "@/lib/api": 'export function apiFetch(path,init){return globalThis.__carouselTestApi(path,init);}', "@/lib/audio-feedback": "export function playFeedbackSound(){}" };
const bundle = await build({
  stdin: {
    contents: 'export {InlineQuestionCard} from "./src/components/inline-question-card"; export {LessonReader} from "./src/components/lesson-reader"; export {LessonMarkdown} from "./src/components/lesson-markdown"; export * as M from "./src/lib/question-markers"; export * as P from "./src/lib/lesson-pages";',
    resolveDir: webRoot, loader: "tsx",
  },
  absWorkingDir: webRoot, tsconfig: path.join(webRoot, "tsconfig.json"),
  bundle: true, platform: "node", format: "cjs", packages: "external", write: false,
  plugins: [{ name: "isolated-api", setup(b) {
    b.onResolve({ filter: /^@\/lib\/(api|audio-feedback)$/ }, ({ path }) => ({ path, namespace: "mock" }));
    b.onLoad({ filter: /.*/, namespace: "mock" }, ({ path }) => ({ contents: mocks[path], loader: "js", resolveDir: webRoot }));
  } }],
});
const Module = (await import("node:module")).default;
const compiled = new Module(path.join(webRoot, "tests", "iq-bundle.cjs"));
compiled.filename = path.join(webRoot, "tests", "iq-bundle.cjs");
compiled.paths = Module._nodeModulePaths(webRoot);
compiled._compile(bundle.outputFiles[0].text, compiled.filename);
const { InlineQuestionCard, LessonReader, LessonMarkdown, M, P } = compiled.exports;

let passed = 0;
async function test(name, run) { await run(); passed++; console.log(`PASS ${name}`); }

const question = (id, key, extra = {}) => ({ id, key, statement: `Enunciado ${id}`, source: { type: "OFICIAL_OUTRA_BANCA", board: "FGV", organization: "TRT", year: 2022, ref: null },
  options: [{ id: `${id}-a`, body: "Primeira", position: 1 }, { id: `${id}-b`, body: "Segunda", position: 2 }, { id: `${id}-c`, body: "Terceira", position: 3 }], ...extra });

// ---------- marcador ----------
await test("marcador: reconhece só a linha inteira e lista as chaves na ordem", () => {
  assert.equal(M.markerKey("[[questao:sefaz-pe:01:02:i:3:4]]"), "sefaz-pe:01:02:i:3:4");
  assert.equal(M.markerKey("  [[questao:k1]]  "), "k1");
  assert.equal(M.markerKey("texto [[questao:k1]]"), null, "no meio de uma frase não é marcador");
  assert.equal(M.markerKey("[[questao:]]"), null);
  assert.deepEqual(M.markerKeys("a\n\n[[questao:k1]]\n\nb\n\n[[questao:k2]]"), ["k1", "k2"]);
});

// ---------- texto ----------
let root, container;
async function mount(el) {
  if (root) await act(async () => root.unmount());
  container = document.createElement("div"); document.body.replaceChildren(container);
  root = createRoot(container);
  await act(async () => { root.render(el); });
}
const $ = (s) => container.querySelector(s);
const $$ = (s) => [...container.querySelectorAll(s)];
const click = (el) => act(async () => el.click());

await test("texto: o marcador vira o cartão no lugar; sem cartão, some (nunca aparece cru)", async () => {
  const content = "Antes do cartão.\n\n[[questao:k1]]\n\nDepois do cartão.";
  await mount(createElement(LessonMarkdown, { content, renderQuestion: (key) => createElement("div", { className: "cartao" }, `cartão ${key}`) }));
  const order = $$("p, .cartao").map((e) => e.textContent);
  assert.deepEqual(order, ["Antes do cartão.", "cartão k1", "Depois do cartão."], "o cartão fica entre os dois parágrafos");
  await mount(createElement(LessonMarkdown, { content }));
  assert.ok(!container.textContent.includes("[[questao"), "sem renderQuestion o marcador não vaza para a tela");
  await mount(createElement(LessonMarkdown, { content, renderQuestion: () => null }));
  assert.ok(!container.textContent.includes("[[questao"), "chave sem questão não mostra o marcador");
});

await test("seções: cada cartão pesa como ~1.400 caracteres (não empilha 30 cartões numa tela)", () => {
  const body = ["### Lista", ...Array.from({ length: 12 }, (_, i) => `[[questao:k${i}]]`)].join("\n\n");
  const s = P.sectionize(body, { title: "Aula" });
  assert.ok(s.length >= 4, `12 cartões viram várias seções: ${s.length}`);
  for (const x of s) assert.ok((x.body.match(/\[\[questao:/g) ?? []).length <= 3, "no máximo ~3 cartões por seção");
  assert.deepEqual(M.markerKeys(s.map((x) => x.body).join("\n\n")), Array.from({ length: 12 }, (_, i) => `k${i}`), "nenhum cartão se perde nem se repete, na ordem");
});

// ---------- cartão ----------
const saved = [];
const card = (q, extra = {}) => createElement(InlineQuestionCard, { courseId: "c1", question: q, onAnswerSaved: (id, a) => saved.push([id, a]), ...extra });

await test("cartão: antes de responder não mostra gabarito nem comentário", async () => {
  await mount(card(question("q1", "k1")));
  assert.ok($(".iq[data-hl-skip]"), "cartão marcado para o marca-texto ignorar");
  assert.equal($$(".iq input[type=radio]").length, 3, "3 alternativas");
  assert.ok($(".iq__tag").textContent.includes("Questão") && $(".iq__source").textContent.includes("FGV"), "cabeçalho com a banca");
  assert.ok(!$(".iq__result") && !container.textContent.includes("Regra"), "sem comentário");
  assert.equal($$(".iq__option.is-correct").length, 0, "nenhuma alternativa entregue como correta");
  const confirm = $$(".iq button").find((b) => b.textContent.includes("Ver gabarito e comentário"));
  assert.ok(confirm.disabled, "botão desligado até escolher");
  assert.equal(posts.length, 0, "nada foi enviado");
});

await test("cartão: confirmar envia a escolha e só então mostra gabarito e comentário", async () => {
  await mount(card(question("q1", "k1")));
  await click($$(".iq input[type=radio]")[0]);
  assert.ok($(".iq__option.is-selected"), "escolha destacada");
  await click($$(".iq button").find((b) => b.textContent.includes("Ver gabarito e comentário")));
  assert.deepEqual(posts.at(-1), ["q1", 1], "enviou a questão e a posição escolhida");
  assert.equal($(".iq__result strong").textContent, "Você errou.");
  assert.ok($(".iq__option.is-wrong") && $(".iq__option.is-correct"), "marca a errada e mostra a certa");
  assert.equal($(".iq__option.is-correct").textContent, "B. Segunda");
  assert.ok($(".iq__comment").textContent.includes("a segunda está certa"), "comentário aparece");
  assert.ok(!$$(".iq button").some((b) => b.textContent.includes("Ver gabarito")), "botão some depois de responder");
  assert.ok($$(".iq input[type=radio]").every((i) => i.disabled), "alternativas travadas");
  assert.equal(saved.at(-1)[0], "q1", "avisa a aula que respondeu (progresso e conclusão automática)");
  assert.equal(saved.at(-1)[1].correct, false);
});

await test("cartão: acertar mostra 'Você acertou.'", async () => {
  await mount(card(question("q2", "k2")));
  await click($$(".iq input[type=radio]")[1]);
  await click($$(".iq button").find((b) => b.textContent.includes("Ver gabarito e comentário")));
  assert.equal($(".iq__result strong").textContent, "Você acertou.");
  assert.ok($(".iq__result.is-ok"));
});

await test("cartão: questão já respondida antes abre com a resposta e o comentário", async () => {
  const answered = question("q3", "k3", { answer: { correct: true, selected_position: 2, correct_option_position: 2, explanation: "Já explicada." } });
  await mount(card(answered));
  assert.ok($(".iq__result.is-ok") && $(".iq__comment").textContent.includes("Já explicada."));
  assert.equal($$(".iq input[type=radio]").filter((i) => i.checked).length, 1);
  assert.ok(!$$(".iq button").some((b) => b.textContent.includes("Ver gabarito")), "sem botão");
});

await test("cartão: Certo/Errado mostra só as palavras, sem letra", async () => {
  const ce = question("q4", "k4", { options: [{ id: "a", body: "Certo", position: 1 }, { id: "b", body: "Errado", position: 2 }] });
  await mount(card(ce));
  assert.deepEqual($$(".iq__option").map((o) => o.textContent), ["Certo", "Errado"]);
});

// ---------- leitor ----------
await test("leitor: cartão aparece na seção do texto e responder não perde o ponto de leitura", async () => {
  const content = ["### Parte 1", "Texto da parte 1.", "[[questao:k1]]", "### Parte 2", "Texto da parte 2."].join("\n\n");
  const byKey = new Map([["k1", question("q1", "k1")]]);
  await mount(createElement(LessonReader, { lessonId: "L1", title: "Aula", content, onProgress: () => {}, renderQuestion: (key) => byKey.has(key) ? card(byKey.get(key)) : null }));
  assert.equal($$(".lr-main .iq").length, 1, "o cartão está no texto");
  assert.ok($(".lr-main").textContent.indexOf("Texto da parte 1.") < $(".lr-main").textContent.indexOf("Enunciado q1"), "depois do texto que o antecede");
  await click($$(".iq input[type=radio]")[1]);
  await click($$(".iq button").find((b) => b.textContent.includes("Ver gabarito e comentário")));
  assert.ok($(".iq__result"), "respondeu dentro da aula");
  assert.ok(!$(".lr-main").textContent.includes("[[questao"));
});

console.log(`${passed} inline-question scenarios passed; no production service or database accessed.`);
