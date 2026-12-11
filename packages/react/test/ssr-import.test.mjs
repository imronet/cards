import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");

test("@cards/react imports cleanly in SSR (Node without DOM globals) and aligns version metadata", async () => {
  assert.equal(typeof globalThis.window, "undefined");
  assert.equal(typeof globalThis.document, "undefined");
  assert.equal(typeof globalThis.ResizeObserver, "undefined");
  assert.equal(typeof globalThis.IntersectionObserver, "undefined");

  const coreMod = await import("@cards/core");
  const reactMod = await import("../dist/index.js");

  assert.equal(reactMod.CARDS_VERSION, coreMod.CARDS_VERSION);
  assert.equal(reactMod.CARDS_REACT_VERSION, coreMod.CARDS_VERSION);
  assert.equal(reactMod.CARDS_REACT_INFO.name, "@cards/react");
  assert.equal(reactMod.CARDS_REACT_INFO.version, coreMod.CARDS_VERSION);
  assert.equal(reactMod.CARDS_REACT_INFO.peerReactRange, ">=19.0.0");
});

test("@cards/react declares react and react-dom strictly as peerDependencies", () => {
  const pkg = JSON.parse(readFileSync(resolve(pkgRoot, "package.json"), "utf8"));

  assert.equal(pkg.sideEffects, false);
  assert.equal(pkg.license, "MIT");
  assert.equal(pkg.peerDependencies?.react, ">=19.0.0");
  assert.equal(pkg.peerDependencies?.["react-dom"], ">=19.0.0");
  assert.equal("react" in (pkg.dependencies ?? {}), false);
  assert.equal("react-dom" in (pkg.dependencies ?? {}), false);
});
