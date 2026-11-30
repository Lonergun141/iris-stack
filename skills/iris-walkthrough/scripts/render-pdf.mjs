#!/usr/bin/env node
// Turn a finished walkthrough (<out-dir>/plan.json + config.json + results.json + shots/) into an A4 PDF.
// Usage: node render-pdf.mjs <out-dir> <output.pdf>
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isMainModule, launchBrowser, loadPlaywright } from "./load-playwright.mjs";
import { WalkthroughError, buildGuideHtml, expandHome, formatLongDate, validateConfig, validatePlan } from "./lib.mjs";

const TEMPLATE = join(dirname(fileURLToPath(import.meta.url)), "..", "TEMPLATE.html");

export async function renderGuide({ outDir, pdfPath, chromium, date = new Date() }) {
  const resultsPath = join(outDir, "results.json");
  if (!existsSync(resultsPath)) throw new WalkthroughError(`No results.json in ${outDir} — run run-walkthrough.mjs first.`);
  const config = validateConfig(JSON.parse(readFileSync(join(outDir, "config.json"), "utf8")));
  const plan = validatePlan(JSON.parse(readFileSync(join(outDir, "plan.json"), "utf8")), config);
  const results = JSON.parse(readFileSync(resultsPath, "utf8"));
  if (!results.login) throw new WalkthroughError("Sign-in did not complete, so there is no walkthrough to render.");

  const imageSrc = (rel) => {
    const file = join(outDir, rel);
    return existsSync(file) ? `data:image/png;base64,${readFileSync(file).toString("base64")}` : null;
  };
  const html = buildGuideHtml({ template: readFileSync(TEMPLATE, "utf8"), plan, config, results, date: formatLongDate(date), imageSrc });
  writeFileSync(join(outDir, "guide.html"), html);

  mkdirSync(dirname(resolve(pdfPath)), { recursive: true });
  const browser = await launchBrowser(chromium);
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.pdf({
      path: pdfPath, format: "A4", printBackground: true,
      margin: { top: "14mm", bottom: "14mm", left: "12mm", right: "12mm" },
    });
  } finally {
    await browser.close();
  }
  return pdfPath;
}

if (isMainModule(import.meta.url)) {
  const [outDir, rawPdfPath] = process.argv.slice(2);
  if (!outDir || !rawPdfPath) {
    console.error("usage: render-pdf.mjs <out-dir> <output.pdf>");
    process.exit(2);
  }
  // PowerShell 5.1 passes ~ through literally.
  const pdfPath = expandHome(rawPdfPath, homedir());
  try {
    console.log(`PDF written: ${await renderGuide({ outDir, pdfPath, chromium: loadPlaywright().chromium })}`);
  } catch (error) {
    console.error(error instanceof WalkthroughError ? error.message : String(error.stack));
    process.exit(2);
  }
}
