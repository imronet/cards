import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");
const srcPath = resolve(pkgRoot, "src", "index.css");
const distDir = resolve(pkgRoot, "dist");
const outPath = resolve(distDir, "cards.css");

mkdirSync(distDir, { recursive: true });
copyFileSync(srcPath, outPath);
