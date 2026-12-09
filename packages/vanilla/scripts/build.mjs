import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { readFileSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");
const repoRoot = resolve(pkgRoot, "..", "..");
const distDir = resolve(pkgRoot, "dist");

function loadEsbuild() {
  const docsRequire = createRequire(resolve(repoRoot, "apps", "docs", "package.json"));
  const vitePkg = docsRequire.resolve("vite/package.json");
  const viteRequire = createRequire(vitePkg);
  return viteRequire("esbuild");
}

const esbuild = loadEsbuild();
const entryPoint = resolve(distDir, "index.js");
const outFile = resolve(distDir, "cards-vanilla.min.js");

esbuild.buildSync({
  entryPoints: [entryPoint],
  outfile: outFile,
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  treeShaking: true,
  external: ["@cards/core"],
});

const bundled = readFileSync(outFile);
const gzipBytes = gzipSync(bundled).byteLength;

console.log(
  `[@cards/vanilla] built dist/cards-vanilla.min.js: raw=${bundled.byteLength}B, gzip=${gzipBytes}B`,
);
