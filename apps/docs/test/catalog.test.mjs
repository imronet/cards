import test, { after } from "node:test";
import assert from "node:assert/strict";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  CARD_ARCHETYPES,
  CARD_STATES,
  validateCardSpec,
  validateDeckSpec,
} from "../../../packages/core/dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const docsRoot = resolve(__dirname, "..");
const repoRoot = resolve(docsRoot, "..", "..");
const srcDir = resolve(docsRoot, "src");
const distDir = resolve(docsRoot, "dist");
const coreDistEntry = resolve(repoRoot, "packages", "core", "dist", "index.js");
const coreSchemasDir = resolve(repoRoot, "packages", "core", "schemas", "v1");

function loadEsbuild() {
  const docsRequire = createRequire(resolve(docsRoot, "package.json"));
  const vitePkg = docsRequire.resolve("vite/package.json");
  const viteRequire = createRequire(vitePkg);
  return viteRequire("esbuild");
}

const tempDir = mkdtempSync(join(tmpdir(), "cards-docs-test-"));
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

const catalogDeckMod = await importTsModule(
  resolve(srcDir, "catalog", "catalog-deck.ts"),
  "catalog-deck.mjs",
);
const catalogCopyMod = await importTsModule(
  resolve(srcDir, "i18n", "catalog-copy.ts"),
  "catalog-copy.mjs",
);

const {
  CATALOG_DECK_SPEC,
  CATALOG_AGENTIC_DECK_SPEC,
  createSimulatorCardSpec,
  createStatePreviewSpec,
} = catalogDeckMod;
const { CATALOG_COPY, CATALOG_LOCALES, getArchetypeLabel } = catalogCopyMod;

function collectAllFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = resolve(dir, entry);
    const stats = statSync(full);
    if (stats.isDirectory()) {
      collectAllFiles(full, acc);
    } else if (stats.isFile()) {
      acc.push(full);
    }
  }
  return acc;
}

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
  "coverAlt",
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

function auditDeckTranslations(node, path, parentKey = "") {
  if (Array.isArray(node)) {
    node.forEach((item, index) => {
      const itemPath = `${path}[${index}]`;
      if (parentKey === "chips") {
        assertBilingualMap(item, itemPath);
        return;
      }
      auditDeckTranslations(item, itemPath, parentKey);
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

    // Machine identifiers whose property name happens to be "value"
    const isMachineValueField =
      key === "value" &&
      (parentKey === "emblem" ||
        parentKey === "fields" ||
        parentKey === "options");
    // In DossierCardSpec, fields[].value IS localized; in StepCardSpec, fields[].value is plain input value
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

    // Also verify any ad-hoc object shaped like a locale map
    if (isPlainObject(value) && ("en" in value || "es" in value)) {
      assertBilingualMap(value, nextPath);
      continue;
    }

    auditDeckTranslations(value, nextPath, key);
  }
}

test("CATALOG_DECK_SPEC passes validateDeckSpec() with zero errors", () => {
  const result = validateDeckSpec(CATALOG_DECK_SPEC);
  assert.equal(
    result.valid,
    true,
    result.valid ? "" : JSON.stringify(result.errors, null, 2),
  );
  assert.equal(CATALOG_DECK_SPEC.layout, "workspace-65-35");
});

const simulatorArchetypes = CARD_ARCHETYPES.filter((type) => type !== "table" && type !== "media" && type !== "stream");

test("all 11 archetypes are represented in CATALOG_DECK_SPEC", () => {
  const allCards = [
    ...CATALOG_DECK_SPEC.zones.primary,
    ...CATALOG_DECK_SPEC.zones.secondary,
  ];
  const presentTypes = new Set(allCards.map((card) => card.type));
  assert.deepEqual([...presentTypes].sort(), [...CARD_ARCHETYPES].sort());
});

test("state preview and CQI simulator specs validate across all supported states and archetypes", () => {
  for (const state of CARD_STATES) {
    const spec = createStatePreviewSpec(state);
    const result = validateCardSpec(spec);
    assert.equal(
      result.valid,
      true,
      result.valid ? "" : `state=${state}: ${JSON.stringify(result.errors)}`,
    );
    auditDeckTranslations(spec, `statePreview(${state})`);
  }

  for (const archetype of simulatorArchetypes) {
    const spec = createSimulatorCardSpec(archetype);
    const result = validateCardSpec(spec);
    assert.equal(
      result.valid,
      true,
      result.valid ? "" : `archetype=${archetype}: ${JSON.stringify(result.errors)}`,
    );
  }
});

test("100% EN/ES key parity in catalog-copy.ts with non-empty strings", () => {
  assert.deepEqual([...CATALOG_LOCALES].sort(), ["en", "es"]);

  const enKeys = Object.keys(CATALOG_COPY.en).sort();
  const esKeys = Object.keys(CATALOG_COPY.es).sort();

  assert.ok(enKeys.length > 0, "Expected non-empty EN catalog copy dictionary");
  assert.deepEqual(
    esKeys,
    enKeys,
    "EN and ES catalog-copy dictionaries must contain identical keys",
  );

  for (const key of enKeys) {
    assert.equal(typeof CATALOG_COPY.en[key], "string", `en.${key} must be string`);
    assert.equal(typeof CATALOG_COPY.es[key], "string", `es.${key} must be string`);
    assert.ok(CATALOG_COPY.en[key].trim().length > 0, `en.${key} must be non-empty`);
    assert.ok(CATALOG_COPY.es[key].trim().length > 0, `es.${key} must be non-empty`);
  }
  for (const locale of CATALOG_LOCALES) {
    for (const archetype of CARD_ARCHETYPES) {
      assert.ok(getArchetypeLabel(CATALOG_COPY[locale], archetype)?.trim(), `${locale}.${archetype} must have a label`);
    }
  }
});

test("every human-facing LocalizedText in CATALOG_DECK_SPEC has non-empty en and es values", () => {
  auditDeckTranslations(CATALOG_DECK_SPEC, "$");
  auditDeckTranslations(CATALOG_AGENTIC_DECK_SPEC, "$.agentic");
});

test("apps/docs/src/ has zero emojis, zero replacement chars, and zero unsafe HTML sinks", () => {
  const EMOJI_RE = /\p{Extended_Pictographic}/u;
  const UNSAFE_HTML_RE = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|dangerouslySetInnerHTML)\b/;
  const PRIVATE_FIXTURE_RE = /(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b(?:last4|accountNumber|routingNumber|SSN|streetAddress)\b|\b(?:Bank of America|JPMorgan Chase|Wells Fargo|Bancolombia|Davivienda|Calle\s+\d+|Avenida Caracas|Puerta del Sol)\b)/iu;
  const decoder = new TextDecoder("utf-8", { fatal: true });

  const files = collectAllFiles(srcDir);
  assert.ok(files.length > 0, "Expected source files in apps/docs/src/");

  for (const filePath of files) {
    const rel = relative(docsRoot, filePath).replaceAll("\\", "/");
    const text = decoder.decode(readFileSync(filePath));
    assert.equal(
      text.includes("\uFFFD"),
      false,
      `Unicode replacement character detected in ${rel}`,
    );
    assert.equal(
      EMOJI_RE.test(text),
      false,
      `Emoji detected in ${rel}`,
    );
    assert.equal(
      UNSAFE_HTML_RE.test(text),
      false,
      `Unsafe DOM HTML sink detected in ${rel}`,
    );
    assert.doesNotMatch(text, PRIVATE_FIXTURE_RE, `Personal or real-world fixture data in ${rel}`);
  }
});

test("apps/docs/dist publishes live JSON schemas, CNAME, .nojekyll, main catalog, plates, and oritinerary", () => {
  const requiredFiles = [
    "index.html",
    "CNAME",
    ".nojekyll",
    "oritinerary/index.html",
    "schemas/v1/card.schema.json",
    "schemas/v1/deck.schema.json",
    "plates/plate-01.svg",
    "plates/plate-02.svg",
    "plates/plate-03.svg",
    "plates/plate-04.svg",
    "plates/route-diagram.svg",
  ];

  for (const relPath of requiredFiles) {
    const absPath = resolve(distDir, relPath);
    assert.ok(existsSync(absPath), `Missing built artifact: apps/docs/dist/${relPath}`);
  }

  for (const schemaName of ["card.schema.json", "deck.schema.json"]) {
    const sourceRaw = readFileSync(resolve(coreSchemasDir, schemaName), "utf8");
    const distRaw = readFileSync(resolve(distDir, "schemas", "v1", schemaName), "utf8");
    assert.equal(
      distRaw,
      sourceRaw,
      `Published dist/schemas/v1/${schemaName} must match packages/core/schemas/v1/${schemaName} verbatim`,
    );
    const parsed = JSON.parse(distRaw);
    assert.equal(
      parsed.$id,
      `https://cards.ronet.site/schemas/v1/${schemaName}`,
    );
  }
});
