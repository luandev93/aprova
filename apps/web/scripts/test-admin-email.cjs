/* eslint-disable @typescript-eslint/no-require-imports -- Standalone Node CommonJS regression script. */
/* Exercise the shared client policy with the same build-time env substitution
 * that Next.js uses. No Firebase credentials or network are required. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const filename = path.resolve(__dirname, "../src/lib/admin-email.ts");
const source = fs.readFileSync(filename, "utf8");
function policy(configuredEmail) {
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const context = {
    exports: {},
    process: { env: { NEXT_PUBLIC_ADMIN_EMAIL: configuredEmail } },
  };
  vm.runInNewContext(outputText, context, { filename });
  return context.exports;
}

for (const configured of [undefined, "", " \t "]) {
  const { isAdminEmail } = policy(configured);
  assert.equal(isAdminEmail(" LUANDEV93@GMAIL.COM "), true);
  assert.equal(isAdminEmail("h22-homolog-admin@example.invalid"), false);
  assert.equal(isAdminEmail(null), false);
  assert.equal(isAdminEmail(undefined), false);
}
const { isAdminEmail } = policy(" H22-HOMOLOG-ADMIN@EXAMPLE.INVALID ");
assert.equal(isAdminEmail("h22-homolog-admin@example.invalid"), true);
assert.equal(isAdminEmail(" H22-HOMOLOG-ADMIN@EXAMPLE.INVALID "), true);
assert.equal(isAdminEmail("luandev93@gmail.com"), false);
assert.equal(isAdminEmail("student@example.invalid"), false);
assert.equal(isAdminEmail(""), false);
console.log("Admin email policy PASS: default, explicit synthetic identity, normalization and denial");
