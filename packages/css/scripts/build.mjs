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

if (/@import\s+/i.test(fullBundle)) {
  throw new Error("Unresolved @import statement detected in bundled dist/cards.css");
}

const layerOrderMarkers = [
  "@layer cards.tokens, cards.base, cards.layout, cards.components, cards.utilities;",
  "@layer cards.tokens {",
  "@layer cards.base {",
  "@layer cards.layout {",
  "@layer cards.components {",
  "@layer cards.utilities {",
];

let prevIndex = -1;
for (const marker of layerOrderMarkers) {
  const idx = fullBundle.indexOf(marker);
  if (idx === -1 || idx <= prevIndex) {
    throw new Error(
      `Bundle cascade order violation in dist/cards.css at marker: ${marker}`,
    );
  }
  prevIndex = idx;
}

writeFileSync(resolve(distDir, "cards.css"), fullBundle, "utf8");

const layersCss = readFileSync(resolve(srcDir, "layers.css"), "utf8").trimEnd();
const tokensCss = readFileSync(resolve(srcDir, "tokens.css"), "utf8").trimEnd();
writeFileSync(resolve(distDir, "tokens.css"), `${layersCss}\n\n${tokensCss}\n`, "utf8");
