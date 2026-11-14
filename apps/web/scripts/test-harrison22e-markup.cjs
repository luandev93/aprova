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
const viewportPath = path.resolve(__dirname, "../src/lib/harrison22e-figure-viewports.ts");
const viewportModule = new Module(viewportPath, module);
viewportModule._compile(ts.transpileModule(fs.readFileSync(viewportPath, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText, viewportPath);
const { HARRISON22E_FIGURE_VIEWPORTS, verifyFigureViewport } = viewportModule.exports;
const defaultRequire = compiled.require.bind(compiled);
compiled.require = (id) => {
  if (id === "@/lib/harrison22e-figure-viewports") return viewportModule.exports;
  // Synthetic loaded media lets SSR inspect the actual SVG branch without
  // fetching licensed assets or requiring Firebase in this regression.
  if (id === "react") return { ...React, useState: (value) => [typeof value === "string" ? "blob:synthetic" : value, () => {}] };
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
const formatted = [
  "### 131 Pneumonia",
  "",
  "**958**",
  "",
  "**TREATMENT**",
  "",
  "Parágrafo com _ênfase_, _**destaque**_ e ~~rótulo~~, além de https://example.org/CDC_AAref_Val.",
  "",
  "Campo em branco: ____",
].join("\n");
const formattedHtml = renderToStaticMarkup(React.createElement(Harrison22EReading, {
  content: formatted,
  mediaBasePath: "/private",
  startLine: 40,
}));
assert.ok(formattedHtml.includes('<em>ênfase</em>'), "Underscore emphasis must become italic text");
assert.ok(formattedHtml.includes('<em><strong>destaque</strong></em>'), "Nested bold/italic must render");
assert.ok(formattedHtml.includes('harrison-source-strike') && !formattedHtml.includes('~~rótulo~~'),
  "Extraction strikethrough markers must not appear literally");
assert.ok(!formattedHtml.includes('_ênfase_') && !formattedHtml.includes('_**destaque**_'),
  "Literal underscore markers must not survive");
assert.ok(formattedHtml.includes('CDC_AAref_Val'), "Literal URL underscores must be preserved");
assert.ok(formattedHtml.includes('Campo em branco: ____'), "Clinical blanks must not be eaten as emphasis");
assert.ok(formattedHtml.includes('harrison-chapter-title') && formattedHtml.includes('Capítulo 131'),
  "Source chapter headings must keep the chapter hierarchy");
assert.ok(formattedHtml.includes('harrison-folio') && formattedHtml.includes('>958<'),
  "Printed folios must render as page markers");
assert.ok(formattedHtml.includes('harrison-section-heading'),
  "All-caps source headings must render as section headings");
assert.ok(formattedHtml.includes('data-line="40"') && formattedHtml.includes('harrison-paragraph'),
  "Blocks must expose their global source line for anchoring");
console.log("Harrison 22E TSX rendering PASS: clinical table breaks, bold text, XSS escaping, emphasis, folios, anchors");

async function checkViewports() {
  assert.equal(Object.keys(HARRISON22E_FIGURE_VIEWPORTS).length, 3);
  for (const [key, v] of Object.entries(HARRISON22E_FIGURE_VIEWPORTS)) {
    assert.ok(v.x >= 0 && v.y >= 0 && v.x + v.cropWidth <= v.width && v.y + v.cropHeight <= v.height);
    const [part, file] = key.split("/");
    const markup = renderToStaticMarkup(React.createElement(Harrison22EReading, {
      content: `![Figura sintética](imagens_parte_${part}/${file})`, mediaBasePath: "/private",
    }));
    assert.ok(markup.includes(`viewBox="${v.x} ${v.y} ${v.cropWidth} ${v.cropHeight}"`));
    assert.ok(markup.includes('overflow:hidden') && markup.includes('aria-label="Figura sintética"'));
    assert.ok(markup.includes(`<image href="blob:synthetic" width="${v.width}" height="${v.height}"`));
    assert.ok(!markup.includes("<img"), "Reviewed composites must never fall back to showing adjacent figures");
  }
  const ordinary = renderToStaticMarkup(React.createElement(Harrison22EReading, {
    content: "![Comum](imagens_parte_01/fig_1-1_p1.png)", mediaBasePath: "/private",
  }));
  assert.ok(ordinary.includes("<img") && !ordinary.includes("<svg"));
  if (process.env.H22_ORIGINAL_ZIP_DIR) {
    const { execFileSync } = require("node:child_process");
    const { createHash } = require("node:crypto");
    const ledger = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../content/harrison-22e/manifests/packages-01-04-ledger.json"), "utf8"));
    for (const [key, v] of Object.entries(HARRISON22E_FIGURE_VIEWPORTS)) {
      const [part, file] = key.split("/");
      const entry = ledger.packages.find((item) => item.parts.includes(Number(part)));
      const zip = path.join(process.env.H22_ORIGINAL_ZIP_DIR, entry.file);
      assert.equal(createHash("sha256").update(fs.readFileSync(zip)).digest("hex"), entry.sha256);
      const raw = execFileSync("unzip", ["-p", zip, `imagens_parte_${part}/${file}`], { maxBuffer: 8 * 1024 * 1024 });
      assert.equal(createHash("sha256").update(raw).digest("hex"), v.sha256);
      assert.equal(raw.readUInt32BE(16), v.width);
      assert.equal(raw.readUInt32BE(20), v.height);
    }
    console.log("Private source verification PASS: canonical ZIP ledger, three PNG hashes and dimensions; no media exported");
  }
  const blob = new Blob(["synthetic source"]);
  const hash = require("node:crypto").createHash("sha256").update("synthetic source").digest("hex");
  await verifyFigureViewport(blob, hash);
  await assert.rejects(verifyFigureViewport(blob, "0".repeat(64)), /differs/);
  console.log("Harrison 22E viewports PASS: 3 bounded windows, accessible SVG, ordinary figure unchanged, SHA mismatch rejected");
}
checkViewports().catch((error) => { console.error(error); process.exitCode = 1; });
