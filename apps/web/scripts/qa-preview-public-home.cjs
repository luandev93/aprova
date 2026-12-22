// Visual + functional smoke for the public home. Runs only against localhost.
// Images are stored in a CI artifact and never deployed.
// CI-only CommonJS script; Playwright is never shipped in the web bundle.
/* eslint-disable @typescript-eslint/no-require-imports */
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");

(async () => {
  const output = join(__dirname, "..", "qa-preview");
  mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined });
  const reports = [];
  try {
    for (const config of [
      { name: "desktop", width: 1440, height: 900, deviceScaleFactor: 1 },
      { name: "mobile", width: 390, height: 844, deviceScaleFactor: 1 },
    ]) {
      const context = await browser.newContext({
        viewport: { width: config.width, height: config.height },
        deviceScaleFactor: config.deviceScaleFactor,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const response = await page.goto("http://127.0.0.1:3000/", { waitUntil: "domcontentloaded", timeout: 45000 });
      assert.equal(response.status(), 200, "Home HTTP 200");
      await page.locator(".public-home__journey-demo .study-demo").waitFor({ timeout: 45000 });
      assert.equal(await page.getByRole("heading", { name: /comentadas como uma aula/i }).count(), 1, "Headline exists");
      assert.equal(await page.locator(".public-brand__type strong").first().innerText(), "O APROVADO", "Brand renamed");
      assert.equal(await page.locator(".public-home__hero-art svg").count(), 1, "Fox preserved");
      assert.ok(await page.locator(".public-home__course").count() > 0, "Course cards listed");
      const allContests = await page.locator(".public-home__contest").count();
      assert.ok(allContests > 0, "Contest cards listed");
      await page.getByRole("button", { name: /sertão de pe/i }).click();
      const sertao = await page.locator(".public-home__contest").count();
      assert.ok(sertao > 0 && sertao < allContests, "Sertão filter narrows the list");
      await page.getByRole("button", { name: /^todos/i }).click();
      await page.screenshot({ path: join(output, `${config.name}-home.png`), fullPage: true, animations: "disabled" });
      const before = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
      }));
      assert.ok(before.scrollWidth <= before.viewportWidth + 2, `Horizontal overflow on ${config.name}: ${JSON.stringify(before)}`);
      const demo = page.locator(".public-home__journey-demo");
      await demo.getByRole("button", { name: /concluir exemplo e praticar/i }).click();
      assert.equal(await demo.getByRole("heading", { name: /qual frase/i }).count(), 1, "Question view");
      await demo.locator(".study-demo__option").first().click();
      assert.match(await demo.locator(".study-demo__feedback").innerText(), /resposta correta/i, "Immediate explanation");
      await demo.screenshot({ path: join(output, `${config.name}-feedback.png`), animations: "disabled" });
      await demo.getByRole("button", { name: /ver meu progresso/i }).click();
      assert.match(await demo.locator(".study-demo__stats").innerText(), /100%/);
      await demo.getByRole("button", { name: /revisar a aula/i }).click();
      assert.equal(await demo.getByRole("heading", { name: /verbo fazer/i }).count(), 1, "Can review lesson");
      assert.deepEqual(errors, [], "No uncaught JavaScript errors");
      reports.push({ ...config, initialStatus: response.status(), overflow: before, demo: "PASS", pageErrors: errors });
      await context.close();
    }
    console.log(JSON.stringify({ result: "PASS", reports }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exit(1); });
