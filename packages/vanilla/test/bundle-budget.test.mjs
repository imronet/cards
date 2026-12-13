import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { createMockDocument } from "./dom-shim.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const bundlePath = resolve(__dirname, "..", "dist", "cards-vanilla.min.js");
const MAX_GZIP_BYTES = 10_240;

test("7. Minified @cards/vanilla renderer bundle stays strictly under 10 KB gzipped and executes cleanly", async () => {
  const buf = readFileSync(bundlePath);
  const gzipBytes = gzipSync(buf).byteLength;

  console.log(
    `[bundle-budget] dist/cards-vanilla.min.js raw=${buf.byteLength}B gzip=${gzipBytes}B budget=${MAX_GZIP_BYTES}B`,
  );

  assert.ok(buf.byteLength > 0, "Minified bundle must be non-empty.");
  assert.ok(
    gzipBytes < MAX_GZIP_BYTES,
    `Expected gzipped bundle < ${MAX_GZIP_BYTES} bytes, got ${gzipBytes} bytes.`,
  );

  // Smoke-test the actual minified ESM bundle
  const mod = await import("../dist/cards-vanilla.min.js");
  assert.equal(typeof mod.mountCard, "function");
  assert.equal(typeof mod.mountDeck, "function");
  assert.equal(typeof mod.createOverlayController, "function");
  assert.equal(typeof mod.attachScrollSpy, "function");
  assert.equal(typeof mod.computeAutoCollapsePlan, "function");
  assert.equal(typeof mod.attachAutoCollapse, "function");
  assert.equal(typeof mod.attachTooltip, "function");
  assert.equal(typeof mod.attachListFilter, "function");
  assert.equal(typeof mod.createCardsPreferences, "function");
  assert.equal("renderTableCard" in mod, false);
  assert.equal("mountTableCard" in mod, false);
  assert.equal("attachDropzone" in mod, false);
  assert.equal("renderMediaCard" in mod, false);
  assert.equal("mountMediaCard" in mod, false);
  assert.equal("renderStreamCard" in mod, false);
  assert.equal("mountStreamCard" in mod, false);
  assert.equal("attachComposer" in mod, false);
  assert.equal("attachMapCooperativeZoom" in mod, false);
  assert.doesNotMatch(buf.toString(), /cards-stream__feed|cards-composer__input/);
  assert.doesNotMatch(buf.toString(), /cards-media__items/);
  assert.doesNotMatch(buf.toString(), /cards-table__bulk-bar/);
  assert.doesNotMatch(buf.toString(), /data-cards-drop-state/);
  assert.doesNotMatch(buf.toString(), /cards-map__zoom-hint|data-cards-cooperative-zoom/);

  const doc = createMockDocument();
  const host = doc.createElement("div");
  const handle = mod.mountCard(host, {
    id: "bundle-smoke",
    type: "hero",
    header: { title: "Minified Bundle Proof" },
  });
  assert.equal(
    handle.element.querySelector(".cards-card__title")?.textContent,
    "Minified Bundle Proof",
  );
  handle.destroy();
  assert.equal(host.children.length, 0);
});
