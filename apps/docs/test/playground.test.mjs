import test, { after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  validateCardSpec,
  validateDeckSpec,
} from "../../../packages/core/dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const docsRoot = resolve(__dirname, "..");
const repoRoot = resolve(docsRoot, "..", "..");
const srcDir = resolve(docsRoot, "src");
const publicDir = resolve(docsRoot, "public");
const coreDistEntry = resolve(repoRoot, "packages", "core", "dist", "index.js");

function loadEsbuild() {
  const docsRequire = createRequire(resolve(docsRoot, "package.json"));
  const vitePkg = docsRequire.resolve("vite/package.json");
  const viteRequire = createRequire(vitePkg);
  return viteRequire("esbuild");
}

const tempDir = mkdtempSync(join(tmpdir(), "cards-playground-test-"));
after(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

async function importTsModule(entryPath, outName) {
  const esbuild = loadEsbuild();
  const outFile = join(tempDir, outName);
  esbuild.buildSync({
    entryPoints: [entryPath],
    outfile: outFile,
    bundle: true,
    format: "esm",
    target: "es2022",
    alias: {
      "@cards/core": coreDistEntry,
    },
  });
  return import(pathToFileURL(outFile).href);
}

const presetsMod = await importTsModule(
  resolve(srcDir, "playground", "presets.ts"),
  "presets.mjs",
);
const bridgeMod = await importTsModule(
  resolve(srcDir, "playground", "validator-bridge.ts"),
  "validator-bridge.mjs",
);
const snippetMod = await importTsModule(
  resolve(srcDir, "playground", "snippet.ts"),
  "snippet.mjs",
);
const playgroundCopyMod = await importTsModule(
  resolve(srcDir, "i18n", "playground-copy.ts"),
  "playground-copy.mjs",
);

const { PLAYGROUND_PRESETS, getPlaygroundPreset, serializePlaygroundSpec } =
  presetsMod;
const { parseAndValidatePlaygroundInput, getSpecStats } = bridgeMod;
const { generateVanillaSnippet } = snippetMod;
const { PLAYGROUND_COPY } = playgroundCopyMod;

const LOCALIZED_TEXT_KEYS = new Set([
  "title",
  "description",
  "kicker",
  "subtitle",
  "label",
  "collapsedSummary",
  "value",
  "text",
  "message",
  "actionLabel",
  "left",
  "right",
  "alt",
  "delta",
  "unit",
  "meta",
  "key",
  "bio",
  "body",
  "placeholder",
  "caption",
  "content",
  "detail",
  "hint",
  "place",
  "sector",
]);

function isPlainObject(val) {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function assertBilingualMap(value, path) {
  assert.ok(
    isPlainObject(value),
    `Expected bilingual LocalizedText object at ${path}, received ${typeof value}`,
  );
  const keys = Object.keys(value).sort();
  assert.deepEqual(
    keys,
    ["en", "es"],
    `Expected exact ["en", "es"] locale keys at ${path}, received ${JSON.stringify(keys)}`,
  );
  for (const locale of ["en", "es"]) {
    assert.equal(
      typeof value[locale],
      "string",
      `Expected string for ${path}.${locale}`,
    );
    assert.ok(
      value[locale].trim().length > 0,
      `Expected non-empty translation for ${path}.${locale}`,
    );
  }
}

function auditTranslations(node, path, parentKey = "") {
  if (Array.isArray(node)) {
    node.forEach((item, index) => {
      const itemPath = `${path}[${index}]`;
      if (parentKey === "chips") {
        assertBilingualMap(item, itemPath);
        return;
      }
      auditTranslations(item, itemPath, parentKey);
    });
    return;
  }

  if (!isPlainObject(node)) {
    return;
  }

  for (const [key, value] of Object.entries(node)) {
    const nextPath = `${path}.${key}`;
    if (key === "key" && parentKey === "columns") continue;
    if (parentKey === "cells" && !isPlainObject(value)) assertBilingualMap(value, nextPath);
    const isMachineValueField =
      key === "value" &&
      (parentKey === "emblem" ||
        parentKey === "fields" ||
        parentKey === "options");
    const isStepFieldValue =
      key === "value" &&
      parentKey === "fields" &&
      typeof node.id === "string" &&
      typeof node.label === "object";
    const isDossierFieldValue =
      key === "value" && parentKey === "fields" && !isStepFieldValue;

    if (
      LOCALIZED_TEXT_KEYS.has(key) &&
      (!isMachineValueField || isDossierFieldValue)
    ) {
      assertBilingualMap(value, nextPath);
      continue;
    }

    if (isPlainObject(value) && ("en" in value || "es" in value)) {
      assertBilingualMap(value, nextPath);
      continue;
    }

    auditTranslations(value, nextPath, key);
  }
}

function collectLocalMediaPaths(node, acc = []) {
  if (Array.isArray(node)) {
    for (const item of node) {
      collectLocalMediaPaths(item, acc);
    }
    return acc;
  }
  if (!isPlainObject(node)) {
    return acc;
  }
  if (typeof node.src === "string" && node.src.startsWith("/")) {
    acc.push(node.src);
  }
  for (const val of Object.values(node)) {
    collectLocalMediaPaths(val, acc);
  }
  return acc;
}

test("all six curated DeckSpec presets and the standalone CardSpec validate with full EN/ES parity", () => {
  const expectedIds = [
    "homelab-cockpit",
    "developer-dossier",
    "transit-builder",
    "city-itinerary",
    "financial-ledger",
    "agent-stream",
    "single-telemetry",
  ];
  const actualIds = PLAYGROUND_PRESETS.map((preset) => preset.id);
  assert.deepEqual(actualIds, expectedIds);

  for (const preset of PLAYGROUND_PRESETS) {
    assertBilingualMap(preset.label, `preset(${preset.id}).label`);
    assertBilingualMap(preset.summary, `preset(${preset.id}).summary`);

    if (preset.kind === "deck") {
      const result = validateDeckSpec(preset.spec);
      assert.equal(
        result.valid,
        true,
        result.valid
          ? ""
          : `Preset ${preset.id} failed validateDeckSpec(): ${JSON.stringify(result.errors, null, 2)}`,
      );
    } else {
      const result = validateCardSpec(preset.spec);
      assert.equal(
        result.valid,
        true,
        result.valid
          ? ""
          : `Preset ${preset.id} failed validateCardSpec(): ${JSON.stringify(result.errors, null, 2)}`,
      );
    }

    auditTranslations(preset.spec, `preset(${preset.id}).spec`);

    const localMedia = collectLocalMediaPaths(preset.spec);
    for (const mediaPath of localMedia) {
      const diskPath = resolve(publicDir, mediaPath.replace(/^\//, ""));
      assert.ok(
        existsSync(diskPath),
        `Preset ${preset.id} references missing bundled media asset: ${mediaPath}`,
      );
    }
  }
});

test("extended preset snippets mount the extended renderer and nested streams retain a specific diagnostic", () => {
  for (const id of ["financial-ledger", "agent-stream"]) {
    const preset = getPlaygroundPreset(id);
    const snippet = generateVanillaSnippet(preset.spec, preset.kind);
    assert.match(snippet, /import \{ mountExtendedCard \} from "@cards\/vanilla\/extended"/);
    assert.match(snippet, /mountCard: mountExtendedCard,/);
  }

  const nested = structuredClone(getPlaygroundPreset("agent-stream").spec);
  const stream = nested.cards[0];
  stream.turns[1].groundedCards.push(structuredClone(stream));
  const result = parseAndValidatePlaygroundInput(JSON.stringify(nested));
  assert.equal(result.ok, false);
  assert.ok(result.errors.some(({ code }) => code === "NESTED_STREAM_FORBIDDEN"));
});

test("parseAndValidatePlaygroundInput() validates DeckSpec, standalone CardSpec, syntax errors, and schema diagnostics without throwing", () => {
  // 1. Valid DeckSpec
  const deckPreset = getPlaygroundPreset("homelab-cockpit");
  const deckRes = parseAndValidatePlaygroundInput(
    serializePlaygroundSpec(deckPreset.spec),
  );
  assert.equal(deckRes.ok, true);
  assert.equal(deckRes.kind, "deck");
  assert.equal(deckRes.spec.id, "homelab-cockpit");
  assert.deepEqual(getSpecStats(deckRes.spec, "deck"), {
    cardCount: 5,
    zoneCount: 2,
  });

  // 2. Valid standalone CardSpec
  const cardPreset = getPlaygroundPreset("single-telemetry");
  const cardRes = parseAndValidatePlaygroundInput(
    serializePlaygroundSpec(cardPreset.spec),
  );
  assert.equal(cardRes.ok, true);
  assert.equal(cardRes.kind, "card");
  assert.equal(cardRes.spec.id, "standalone-telemetry-card");
  assert.deepEqual(getSpecStats(cardRes.spec, "card"), {
    cardCount: 1,
    zoneCount: 0,
  });

  // 3. Malformed JSON syntax error
  const syntaxRes = parseAndValidatePlaygroundInput('{"id": "broken", }');
  assert.equal(syntaxRes.ok, false);
  assert.equal(syntaxRes.stage, "syntax");
  assert.equal(syntaxRes.kind, "unknown");
  assert.ok(syntaxRes.errors.length >= 1);
  assert.equal(syntaxRes.errors[0].code, "JSON_SYNTAX_ERROR");

  // 4. Empty input
  const emptyRes = parseAndValidatePlaygroundInput("   ");
  assert.equal(emptyRes.ok, false);
  assert.equal(emptyRes.stage, "syntax");
  assert.equal(emptyRes.errors[0].code, "EMPTY_INPUT");

  // 5. Invalid CardSpec: UNSAFE_URL + UNKNOWN_PROPERTY
  const unsafeCardJson = JSON.stringify({
    id: "bad-hero",
    type: "hero",
    unknownFlag: true,
    header: { title: "Bad Hero" },
    actions: [
      {
        id: "xss-link",
        label: "Click",
        href: "javascript:alert(1)",
      },
    ],
  });
  const badCardRes = parseAndValidatePlaygroundInput(unsafeCardJson);
  assert.equal(badCardRes.ok, false);
  assert.equal(badCardRes.kind, "card");
  assert.equal(badCardRes.stage, "schema");
  assert.ok(
    badCardRes.errors.some(
      (e) => e.code === "UNSAFE_URL" && e.path === "$.actions[0].href",
    ),
    `Expected UNSAFE_URL at $.actions[0].href, received: ${JSON.stringify(badCardRes.errors)}`,
  );
  assert.ok(
    badCardRes.errors.some(
      (e) => e.code === "UNKNOWN_PROPERTY" && e.path === "$.unknownFlag",
    ),
    `Expected UNKNOWN_PROPERTY at $.unknownFlag, received: ${JSON.stringify(badCardRes.errors)}`,
  );

  // 6. Invalid DeckSpec: DUPLICATE_CARD_ID and invalid meter total
  const badDeckJson = JSON.stringify({
    id: "broken-deck",
    layout: "workspace-65-35",
    zones: {
      primary: [
        {
          id: "dup-card",
          type: "telemetry",
          header: { title: "T1" },
          meters: [{ label: "CPU", used: 20, total: 0 }],
        },
      ],
      secondary: [
        {
          id: "dup-card",
          type: "list",
          header: { title: "L1" },
          items: [{ id: "i1", title: "Row" }],
        },
      ],
    },
  });
  const badDeckRes = parseAndValidatePlaygroundInput(badDeckJson);
  assert.equal(badDeckRes.ok, false);
  assert.equal(badDeckRes.kind, "deck");
  assert.equal(badDeckRes.stage, "schema");
  assert.ok(
    badDeckRes.errors.some((e) => e.code === "DUPLICATE_CARD_ID"),
    `Expected DUPLICATE_CARD_ID, received: ${JSON.stringify(badDeckRes.errors)}`,
  );
  assert.ok(
    badDeckRes.errors.some((e) => e.path === "$.zones.primary[0].meters[0].total"),
    `Expected meter total error at $.zones.primary[0].meters[0].total, received: ${JSON.stringify(badDeckRes.errors)}`,
  );
});

test("generateVanillaSnippet() emits clean mountDeck and mountCard HTML/ESM snippets", () => {
  const deckPreset = getPlaygroundPreset("transit-builder");
  const deckSnippet = generateVanillaSnippet(deckPreset.spec, "deck", {
    locale: "es",
  });
  assert.ok(deckSnippet.includes('import "@cards/css";'));
  assert.ok(
    deckSnippet.includes(
      'import { createOverlayController, mountDeck } from "@cards/vanilla";',
    ),
  );
  assert.ok(deckSnippet.includes("mountDeck(root, deckSpec"));
  assert.ok(deckSnippet.includes('"id": "transit-builder"'));
  assert.ok(deckSnippet.includes('locale: "es"'));
  assert.ok(deckSnippet.includes('data-cards-theme="light"'));
  assert.ok(deckSnippet.includes('data-cards-accent="transit"'));

  const cardPreset = getPlaygroundPreset("single-telemetry");
  const cardSnippet = generateVanillaSnippet(cardPreset.spec, "card", {
    locale: "en",
  });
  assert.ok(
    cardSnippet.includes(
      'import { createOverlayController, mountCard } from "@cards/vanilla";',
    ),
  );
  assert.ok(cardSnippet.includes("mountCard(root, cardSpec"));
  assert.ok(cardSnippet.includes('"id": "standalone-telemetry-card"'));
  assert.ok(cardSnippet.includes('locale: "en"'));

  // Ensure closing script tags inside JSON strings are escaped safely
  const withScriptTag = {
    ...cardPreset.spec,
    header: {
      ...cardPreset.spec.header,
      title: { en: "Safe </script> Title", es: "Título </script> Seguro" },
    },
  };
  const safeSnippet = generateVanillaSnippet(withScriptTag, "card");
  const scriptCloseCount = (safeSnippet.match(/<\/script>/gi) ?? []).length;
  assert.equal(
    scriptCloseCount,
    1,
    "Snippet must contain only its single closing </script> tag",
  );
});

test("100% EN/ES key parity in playground-copy.ts with non-empty strings", () => {
  const enKeys = Object.keys(PLAYGROUND_COPY.en).sort();
  const esKeys = Object.keys(PLAYGROUND_COPY.es).sort();

  assert.ok(enKeys.length > 0, "Expected non-empty EN playground copy dictionary");
  assert.deepEqual(
    esKeys,
    enKeys,
    "EN and ES playground-copy dictionaries must contain identical keys",
  );

  for (const key of enKeys) {
    assert.equal(typeof PLAYGROUND_COPY.en[key], "string", `en.${key} must be string`);
    assert.equal(typeof PLAYGROUND_COPY.es[key], "string", `es.${key} must be string`);
    assert.ok(PLAYGROUND_COPY.en[key].trim().length > 0, `en.${key} must be non-empty`);
    assert.ok(PLAYGROUND_COPY.es[key].trim().length > 0, `es.${key} must be non-empty`);
  }
});
