import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SEMVER_RE =
  /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const REPLACEMENT_CHAR = "\uFFFD";

const IGNORED_DIRS = new Set([
  "node_modules",
  "dist",
  ".git",
  ".vite",
  "coverage",
  "release-dist",
  "playwright-report",
  "test-results",
]);

const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".css",
  ".json",
  ".yaml",
  ".yml",
  ".md",
  ".html",
  ".txt",
]);

const VERSION_PACKAGE_FILES = [
  "package.json",
  "packages/css/package.json",
  "packages/core/package.json",
  "packages/vanilla/package.json",
  "packages/react/package.json",
  "apps/docs/package.json",
];

function readJsonVersion(filePath) {
  const raw = readFileSync(filePath, "utf8");
  const parsed = JSON.parse(raw);
  if (typeof parsed.version !== "string") {
    throw new Error(`Missing string "version" field in ${filePath}`);
  }
  return parsed.version;
}

export function checkVersionParity(rootDir) {
  const errors = [];
  const rootPkgPath = resolve(rootDir, "package.json");
  let expectedVersion;

  try {
    expectedVersion = readJsonVersion(rootPkgPath);
  } catch (err) {
    return { ok: false, version: null, errors: [err.message] };
  }

  if (!SEMVER_RE.test(expectedVersion)) {
    errors.push(`Root package.json version "${expectedVersion}" is not valid SemVer.`);
  }

  for (const relPath of VERSION_PACKAGE_FILES.slice(1)) {
    const absPath = resolve(rootDir, relPath);
    try {
      const actual = readJsonVersion(absPath);
      if (actual !== expectedVersion) {
        errors.push(
          `Version mismatch in ${relPath}: expected "${expectedVersion}", found "${actual}".`,
        );
      }
    } catch (err) {
      errors.push(`Failed reading ${relPath}: ${err.message}`);
    }
  }

  const versionTsRel = "packages/core/src/version.ts";
  const versionTsPath = resolve(rootDir, versionTsRel);
  try {
    const content = readFileSync(versionTsPath, "utf8");
    const match = content.match(/CARDS_VERSION\s*=\s*["']([^"']+)["']/);
    if (!match) {
      errors.push(`Could not find CARDS_VERSION export in ${versionTsRel}.`);
    } else if (match[1] !== expectedVersion) {
      errors.push(
        `Version mismatch in ${versionTsRel}: expected "${expectedVersion}", found "${match[1]}".`,
      );
    }
  } catch (err) {
    errors.push(`Failed reading ${versionTsRel}: ${err.message}`);
  }

  for (const docRel of ["README.md", "README.es.md"]) {
    const docPath = resolve(rootDir, docRel);
    try {
      const content = readFileSync(docPath, "utf8");
      if (!content.includes(expectedVersion)) {
        errors.push(
          `Version "${expectedVersion}" not found in ${docRel}.`,
        );
      }
    } catch (err) {
      errors.push(`Failed reading ${docRel}: ${err.message}`);
    }
  }

  return {
    ok: errors.length === 0,
    version: expectedVersion,
    errors,
  };
}

function collectFiles(dir, rootDir, acc) {
  const entries = readdirSync(dir);
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry)) {
      continue;
    }
    const fullPath = resolve(dir, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      collectFiles(fullPath, rootDir, acc);
    } else if (stats.isFile()) {
      const ext = extname(entry).toLowerCase();
      if (TEXT_EXTENSIONS.has(ext) || entry === "CNAME") {
        acc.push(fullPath);
      }
    }
  }
}

export function checkHygiene(rootDir) {
  const errors = [];
  const files = [];
  collectFiles(rootDir, rootDir, files);

  const decoder = new TextDecoder("utf-8", { fatal: true });

  for (const filePath of files) {
    const relPath = relative(rootDir, filePath).replaceAll("\\", "/");
    const rawBuffer = readFileSync(filePath);
    let text;

    try {
      text = decoder.decode(rawBuffer);
    } catch {
      errors.push(`Invalid UTF-8 encoding detected in ${relPath}.`);
      continue;
    }

    if (text.includes(REPLACEMENT_CHAR)) {
      errors.push(`Unicode replacement character (U+FFFD) detected in ${relPath}.`);
    }

    if (EMOJI_RE.test(text)) {
      errors.push(`Emoji character (Extended_Pictographic) detected in ${relPath}.`);
    }
  }

  return {
    ok: errors.length === 0,
    filesChecked: files.length,
    errors,
  };
}

export function runAllChecks(rootDir) {
  const versionResult = checkVersionParity(rootDir);
  const hygieneResult = checkHygiene(rootDir);
  const errors = [...versionResult.errors, ...hygieneResult.errors];

  return {
    ok: errors.length === 0,
    version: versionResult.version,
    filesChecked: hygieneResult.filesChecked,
    errors,
  };
}

const isDirectRun =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isDirectRun) {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const repoRoot = resolve(__dirname, "..");
  const result = runAllChecks(repoRoot);

  if (!result.ok) {
    for (const err of result.errors) {
      console.error(`[hygiene] FAIL: ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[hygiene] PASS: version=${result.version}, filesChecked=${result.filesChecked}`,
  );
}
