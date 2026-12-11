import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");

test("SSR safety: importing @cards/core, @cards/vanilla, @cards/vanilla/min, and @cards/vanilla/extended never throws without DOM globals", async () => {
  assert.equal(typeof globalThis.window, "undefined");
  assert.equal(typeof globalThis.document, "undefined");
  assert.equal(typeof globalThis.ResizeObserver, "undefined");
  assert.equal(typeof globalThis.IntersectionObserver, "undefined");

  const coreMod = await import("@cards/core");
  const vanillaMod = await import("../dist/index.js");
  const vanillaMinMod = await import("../dist/cards-vanilla.min.js");
  const extendedMod = await import("../dist/extended.js");

  assert.equal(typeof coreMod.CARDS_VERSION, "string");
  assert.equal(typeof coreMod.validateCardSpec, "function");
  assert.equal(typeof coreMod.validateDeckSpec, "function");

  assert.equal(vanillaMod.CARDS_VERSION, coreMod.CARDS_VERSION);
  assert.equal(typeof vanillaMod.mountCard, "function");
  assert.equal(typeof vanillaMod.mountDeck, "function");
  assert.equal(typeof vanillaMod.createOverlayController, "function");

  assert.equal(vanillaMinMod.CARDS_VERSION, coreMod.CARDS_VERSION);
  assert.equal(typeof vanillaMinMod.mountCard, "function");
  assert.equal("CARDS_EXTENDED_VERSION" in vanillaMinMod, false);

  assert.equal(extendedMod.CARDS_EXTENDED_VERSION, coreMod.CARDS_VERSION);
  assert.equal(extendedMod.CARDS_EXTENDED.version, coreMod.CARDS_VERSION);
  assert.equal(extendedMod.CARDS_EXTENDED.subpath, "@cards/vanilla/extended");
  assert.equal(extendedMod.CARDS_EXTENDED.ready, true);

  // Confirm @cards/vanilla/extended stays cleanly decoupled from the core minified bundle
  const minBundle = readFileSync(resolve(pkgRoot, "dist", "cards-vanilla.min.js"), "utf8");
  assert.equal(minBundle.includes("@cards/vanilla/extended"), false);
});
