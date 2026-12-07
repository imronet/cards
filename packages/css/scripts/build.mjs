import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");
const srcDir = resolve(pkgRoot, "src");
const distDir = resolve(pkgRoot, "dist");

const IMPORT_RE = /^@import\s+["'](\.[^"']+)["'];\s*$/gm;

function bundleCss(entryPath, seen = new Set()) {
  const normalized = resolve(entryPath);
  if (seen.has(normalized)) {
    return "";
  }
  seen.add(normalized);

  const raw = readFileSync(normalized, "utf8");
  const entryDir = dirname(normalized);

  return raw.replace(IMPORT_RE, (_match, relPath) => {
    const targetPath = resolve(entryDir, relPath);
    return bundleCss(targetPath, seen).trimEnd();
  });
}

mkdirSync(distDir, { recursive: true });

const fullBundle = `${bundleCss(resolve(srcDir, "index.css")).trimEnd()}\n`;
writeFileSync(resolve(distDir, "cards.css"), fullBundle, "utf8");

const layersCss = readFileSync(resolve(srcDir, "layers.css"), "utf8").trimEnd();
const tokensCss = readFileSync(resolve(srcDir, "tokens.css"), "utf8").trimEnd();
writeFileSync(resolve(distDir, "tokens.css"), `${layersCss}\n\n${tokensCss}\n`, "utf8");
