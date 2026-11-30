// Find Playwright and start a browser without adding a dependency to this repo.
// When a machine has neither, install them once into ~/.iris-walkthrough and reuse that copy.
import { execFileSync, execSync } from "node:child_process";
import { mkdirSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WalkthroughError } from "./lib.mjs";

export const DEFAULT_CACHE_DIR = process.env.WALKTHROUGH_CACHE_DIR || join(homedir(), ".iris-walkthrough");

// True when this module was started as a CLI. Compares real paths, because a symlinked
// skill folder gives the link path in argv[1] but the real path in import.meta.url.
export function isMainModule(moduleUrl) {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === fileURLToPath(moduleUrl);
  } catch {
    return false;
  }
}

// The CLI of the Playwright copy that was loaded, so a browser download matches its version.
let loadedCli = null;

const defaultBases = () =>
  [process.env.PLAYWRIGHT_MODULE_DIR, process.cwd(), dirname(fileURLToPath(import.meta.url))].filter(Boolean);

function tryRequire(base) {
  // createRequire needs an absolute path; PLAYWRIGHT_MODULE_DIR may be relative.
  const require = createRequire(join(resolve(base), "noop.js"));
  try {
    const playwright = require("playwright");
    loadedCli = join(dirname(require.resolve("playwright/package.json")), "cli.js");
    return playwright;
  } catch (error) {
    if (error.code !== "MODULE_NOT_FOUND") throw error;
    return null;
  }
}

function npmInstall(cacheDir) {
  mkdirSync(cacheDir, { recursive: true });
  console.error(`Installing Playwright into ${cacheDir} (first run only, about 150 MB)…`);
  const args = ["install", "--prefix", cacheDir, "playwright@1", "--no-audit", "--no-fund", "--loglevel=error"];
  const options = { stdio: ["ignore", "inherit", "inherit"] };
  // npm is npm.cmd on Windows, which only runs through a shell; quote the folder in case it has spaces.
  if (process.platform === "win32") execSync(`npm ${args.map((a) => (a === cacheDir ? `"${a}"` : a)).join(" ")}`, options);
  else execFileSync("npm", args, options);
}

export function loadPlaywright({ bases = defaultBases(), cacheDir = DEFAULT_CACHE_DIR, installer = npmInstall } = {}) {
  for (const base of [...bases, cacheDir]) {
    const playwright = tryRequire(base);
    if (playwright) return playwright;
  }
  try {
    installer(cacheDir);
  } catch (error) {
    throw new WalkthroughError(
      `Could not install Playwright into ${cacheDir}. Check the internet connection and that npm works, ` +
        `or set PLAYWRIGHT_MODULE_DIR to a folder whose node_modules contains "playwright".\n${String(error.message).split("\n")[0]}`,
    );
  }
  const playwright = tryRequire(cacheDir);
  if (!playwright) throw new WalkthroughError(`Playwright was installed into ${cacheDir} but could not be loaded.`);
  return playwright;
}

function downloadChromium() {
  if (!loadedCli) throw new Error("Playwright has not been loaded.");
  console.error("Downloading the Chromium browser for Playwright (first run only)…");
  execFileSync(process.execPath, [loadedCli, "install", "chromium"], { stdio: ["ignore", "inherit", "inherit"] });
}

export async function launchBrowser(chromium, { installBrowser = downloadChromium } = {}) {
  let firstError;
  try {
    return await chromium.launch();
  } catch (error) {
    firstError = error;
  }
  try {
    return await chromium.launch({ channel: "chrome" });
  } catch {
    // No installed Chrome either; download Playwright's own Chromium below.
  }
  try {
    installBrowser();
    return await chromium.launch();
  } catch (error) {
    throw new WalkthroughError(
      `Could not start a browser. Install Google Chrome, or check the internet connection so Playwright can download Chromium.\n` +
        `${String((error || firstError).message).split("\n")[0]}`,
    );
  }
}
