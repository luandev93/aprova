/* eslint-disable @typescript-eslint/no-require-imports -- Standalone Node CommonJS rendering regression. */
/* Regression test for actual Harrison 22E React renderer.
 * Compiles its TSX in-memory and renders synthetic clinical tables via React
 * server-side renderer. No browser, credentials, textbook content or network.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const ts = require("typescript");

const component = path.resolve(__dirname, "../src/components/harrison22e-reading.tsx");
const source = fs.readFileSync(component, "utf8");
const { outputText, diagnostics = [] } = ts.transpileModule(source, {
  fileName: component,
  reportDiagnostics: true,
  compilerOptions: {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
    esModuleInterop: true,
  },
});
assert.equal(diagnostics.length, 0, "Harrison reader TSX must transpile");
const compiled = new Module(component, module);
compiled.filename = component;
compiled.paths = Module._nodeModulePaths(path.dirname(component));
const defaultRequire = compiled.require.bind(compiled);
compiled.require = (id) => {
  if (id === "@/lib/api") {
    return { apiFetch: () => { throw Error("SSR should not fetch media"); } };
  }
  return defaultRequire(id);
};
compiled._compile(outputText, component);
const { Harrison22EReading } = compiled.exports;
assert.equal(typeof Harrison22EReading, "function");

const md = [
  "| Item | Observação |",
  "| --- | --- |",
  "| Linha sintética | Informação A<br>Informação B<br/>Informação C |",
  "| Segurança | <script>evil()</script><br>Preservar escape |",
  "",
  "- **Negrito** na lista",
  "",
  "4. Primeira instrução numérica",
  "7. Segunda instrução numérica",
  "2. Terceira instrução numérica",
  "",
  "Parágrafo sintético com **ênfase segura**.",
].join("\n");
const html = renderToStaticMarkup(React.createElement(Harrison22EReading, {
  content: md,
  mediaBasePath: "/api/admin/harrison-22e/assets",
}));
const breaks = html.match(/<br\s*\/?>/g) || [];
assert.equal(breaks.length, 3, "All original table line-break markers must render");
assert.ok(html.includes("Informação A") && html.includes("Informação B"));
assert.ok(html.includes("<strong>Negrito</strong>"), "Bold Markdown must remain readable");
assert.ok(html.includes("<strong>ênfase segura</strong>"), "Inline formatting must remain");
assert.ok(html.includes('<li value="7"') && html.includes('<li value="2"'), "Each clinical item must preserve its exact source number, even for gaps or restarts");
assert.ok(html.includes('<ol start="4"'), "Numbered medical lists must retain their original start index");
assert.ok(html.includes("Primeira instrução numérica") && html.includes("Segunda instrução numérica"),
  "Both numbered clinical instructions must remain visible");
assert.ok(!html.includes("&lt;br&gt;") && !html.includes("&lt;br/&gt;"),
  "Source table line breaks must not appear as literal text");
assert.ok(html.includes("&lt;script&gt;evil()&lt;/script&gt;"),
  "Untrusted text must remain HTML-escaped");
assert.ok(!html.includes("<script>"), "Reader must never inject source HTML");
console.log("Harrison 22E TSX rendering PASS: clinical table breaks, bold text, XSS escaping");
