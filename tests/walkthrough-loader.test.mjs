// Loader tests use a fake "playwright" package and fake installers, so nothing is downloaded.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchBrowser, loadPlaywright } from "../skills/iris-walkthrough/scripts/load-playwright.mjs";

const tempDir = () => mkdtempSync(join(tmpdir(), "walk-loader-"));

function writeFakePlaywright(dir, marker) {
  const pkg = join(dir, "node_modules", "playwright");
  mkdirSync(pkg, { recursive: true });
  writeFileSync(join(pkg, "package.json"), JSON.stringify({ name: "playwright", main: "index.js" }));
  writeFileSync(join(pkg, "index.js"), `module.exports = { chromium: { marker: ${JSON.stringify(marker)} } };`);
}

test("uses an existing Playwright install without installing", () => {
  const found = tempDir();
  writeFakePlaywright(found, "existing");
  let installs = 0;
  const playwright = loadPlaywright({ bases: [found], cacheDir: tempDir(), installer: () => installs++ });
  assert.equal(playwright.chromium.marker, "existing");
  assert.equal(installs, 0);
});

test("installs Playwright into the cache once, then reuses it", () => {
  const cacheDir = tempDir();
  const installedInto = [];
  const installer = (dir) => {
    installedInto.push(dir);
    writeFakePlaywright(dir, "installed");
  };
  assert.equal(loadPlaywright({ bases: [tempDir()], cacheDir, installer }).chromium.marker, "installed");
  assert.equal(loadPlaywright({ bases: [tempDir()], cacheDir, installer }).chromium.marker, "installed");
  assert.deepEqual(installedInto, [cacheDir]);
});

test("a failed install explains what to do", () => {
  const cacheDir = tempDir();
  const installer = () => {
    throw new Error("npm ERR! network");
  };
  assert.throws(
    () => loadPlaywright({ bases: [tempDir()], cacheDir, installer }),
    (error) => {
      assert.equal(error.name, "WalkthroughError");
      assert.match(error.message, /Could not install Playwright/);
      assert.ok(error.message.includes(cacheDir), "message should name the cache folder");
      return true;
    },
  );
});

test("downloads Chromium when neither the bundled browser nor Chrome starts", async () => {
  let downloaded = false;
  const chromium = {
    launch: async (options = {}) => {
      if (options.channel === "chrome" || !downloaded) throw new Error("Executable doesn't exist");
      return { browser: "chromium" };
    },
  };
  let downloads = 0;
  const browser = await launchBrowser(chromium, { installBrowser: () => { downloads++; downloaded = true; } });
  assert.deepEqual(browser, { browser: "chromium" });
  assert.equal(downloads, 1);
});

test("does not download Chromium when installed Chrome starts", async () => {
  const chromium = {
    launch: async (options = {}) => {
      if (options.channel !== "chrome") throw new Error("Executable doesn't exist");
      return { browser: "chrome" };
    },
  };
  let downloads = 0;
  assert.deepEqual(await launchBrowser(chromium, { installBrowser: () => downloads++ }), { browser: "chrome" });
  assert.equal(downloads, 0);
});

test("reports a clear error when no browser can be started or downloaded", async () => {
  const chromium = { launch: async () => { throw new Error("Executable doesn't exist"); } };
  const installBrowser = () => { throw new Error("download blocked"); };
  await assert.rejects(launchBrowser(chromium, { installBrowser }), /Could not start a browser/);
});

import { spawnSync } from "node:child_process";
import { symlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";

test("the CLIs still run when started through a symlinked skill folder", () => {
  const scripts = fileURLToPath(new URL("../skills/iris-walkthrough/scripts", import.meta.url));
  const link = join(tempDir(), "linked-scripts");
  symlinkSync(scripts, link, "junction");
  for (const cli of ["run-walkthrough.mjs", "render-pdf.mjs"]) {
    const result = spawnSync(process.execPath, [join(link, cli)], { encoding: "utf8" });
    assert.equal(result.status, 2, `${cli} should print usage and exit 2`);
    assert.match(result.stderr, /usage:/);
  }
});
