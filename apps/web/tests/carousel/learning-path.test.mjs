import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

// Trilha + selo (Método APROVADO): ordem de aprendizado e selo "Mais cobrado",
// conferidos contra o conteúdo real do ACS.
const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(here, "../..");
const bundle = await build({
  stdin: { contents: 'export { withLearningPath, findLearningPath } from "./src/lib/teaching-method";', resolveDir: webRoot, loader: "tsx" },
  absWorkingDir: webRoot, tsconfig: path.join(webRoot, "tsconfig.json"),
  bundle: true, write: false, format: "esm", platform: "node", jsx: "automatic", logLevel: "silent",
});
const { withLearningPath, findLearningPath } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);

const content = JSON.parse(readFileSync(path.resolve(webRoot, "../../content/acs-trindade-pe-2026-v3.json"), "utf8"));
const subjects = content.subjects.map((subject) => ({
  title: subject.title,
  lessons: subject.lessons.map((lesson) => ({
    title: lesson.title,
    questions: lesson.questions.map((q) => ({ source: q.source ? { type: q.source.source_type } : null })),
  })),
}));

for (const subject of subjects) {
  const path = findLearningPath(subject.title);
  assert.ok(path, `matéria sem trilha: ${subject.title}`);
  const ordered = withLearningPath(subject.title, subject.lessons);
  assert.equal(ordered.length, subject.lessons.length, "nenhum assunto some");
  const matched = ordered.filter((l) => path.topics.some((t) => l.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().startsWith(t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase())));
  assert.equal(matched.length, subject.lessons.length, `todo assunto do ACS está na trilha: ${subject.title}`);
}

const byTitle = Object.fromEntries(subjects.map((s) => [s.title, withLearningPath(s.title, s.lessons)]));
const pt = byTitle["Língua Portuguesa"];
assert.equal(pt[0].title, "Ortografia oficial");
assert.equal(pt.at(-1).title, "Análise e interpretação de textos");
assert.deepEqual(pt.filter((l) => l.most_asked).map((l) => l.title).sort(), ["Análise e interpretação de textos", "Classes de palavras", "Concordância verbal", "Pontuação", "Sintaxe", "Verbos e vozes verbais"]);

const info = byTitle["Informática"];
assert.equal(info[0].title, "Conceitos básicos de hardware e software");
assert.deepEqual(info.filter((l) => l.most_asked).map((l) => l.title).sort(), ["Correio eletrônico (e-mail)", "Ferramentas de planilhas eletrônicas", "Internet e navegação em navegadores", "Noções de segurança da informação"]);

// Sem questão de prova anterior, sem selo.
assert.equal(byTitle["Saúde Pública"].some((l) => l.most_asked), false);
assert.equal(byTitle["Saúde Pública"][0].title, "Sistema Único de Saúde (SUS)");

// Assunto fora da trilha vai para o fim, na ordem do edital; prefixo "Aula NN —" é ignorado.
const mixed = withLearningPath("Língua Portuguesa", [
  { title: "Assunto novo B", questions: [] },
  { title: "Aula 07 — Emprego da crase", questions: [] },
  { title: "Assunto novo A", questions: [] },
  { title: "Aula 01 — Ortografia oficial", questions: [] },
]);
assert.deepEqual(mixed.map((l) => l.title), ["Aula 01 — Ortografia oficial", "Aula 07 — Emprego da crase", "Assunto novo B", "Assunto novo A"]);

// Matéria sem trilha mantém a ordem do edital.
const other = withLearningPath("Matéria sem trilha", [{ title: "B", questions: [] }, { title: "A", questions: [] }]);
assert.deepEqual(other.map((l) => l.title), ["B", "A"]);

console.log("learning path: OK");
