import test, { after } from "node:test";
import assert from "node:assert/strict";
import {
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
  validateCardSpec,
  validateDeckSpec,
} from "../../../packages/core/dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const docsRoot = resolve(__dirname, "..");
const srcDir = resolve(docsRoot, "src");

function loadEsbuild() {
  const docsRequire = createRequire(resolve(docsRoot, "package.json"));
  const vitePkg = docsRequire.resolve("vite/package.json");
  const viteRequire = createRequire(vitePkg);
  return viteRequire("esbuild");
}

const tempDir = mkdtempSync(join(tmpdir(), "cards-manual-test-"));
after(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

async function importTsModule(entryPath, outName) {
  const esbuild = loadEsbuild();
  const outFile = join(tempDir, `${outName}.mjs`);
  await esbuild.build({
    entryPoints: [entryPath],
    outfile: outFile,
    bundle: true,
    format: "esm",
    platform: "node",
    target: "node22",
    logLevel: "silent",
  });
  return import(pathToFileURL(outFile).href);
}

function collectFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      results.push(...collectFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

const manualMod = await importTsModule(
  resolve(srcDir, "manual", "manual-content.ts"),
  "manual-content",
);

test("manual UI copy has 100% EN/ES key parity with non-empty values", () => {
  const { MANUAL_UI_COPY } = manualMod;
  const enKeys = Object.keys(MANUAL_UI_COPY.en).sort();
  const esKeys = Object.keys(MANUAL_UI_COPY.es).sort();
  assert.deepEqual(enKeys, esKeys, "EN and ES manual UI copy keys must match");

  for (const key of enKeys) {
    assert.equal(typeof MANUAL_UI_COPY.en[key], "string");
    assert.equal(typeof MANUAL_UI_COPY.es[key], "string");
    assert.ok(MANUAL_UI_COPY.en[key].trim().length > 0, `EN key '${key}' must be non-empty`);
    assert.ok(MANUAL_UI_COPY.es[key].trim().length > 0, `ES key '${key}' must be non-empty`);
  }
});

test("manual contains all 7 chapters with 100% EN/ES parity across all blocks", () => {
  const { MANUAL_CHAPTERS } = manualMod;
  assert.equal(MANUAL_CHAPTERS.length, 7, "Manual must have exactly 7 chapters");

  const assertPair = (pair, ctx) => {
    assert.equal(typeof pair?.en, "string", `${ctx}.en must be string`);
    assert.equal(typeof pair?.es, "string", `${ctx}.es must be string`);
    assert.ok(pair.en.trim().length > 0, `${ctx}.en must be non-empty`);
    assert.ok(pair.es.trim().length > 0, `${ctx}.es must be non-empty`);
  };

  for (let i = 0; i < MANUAL_CHAPTERS.length; i++) {
    const ch = MANUAL_CHAPTERS[i];
    const expectedNum = String(i + 1).padStart(2, "0");
    assert.equal(ch.number, expectedNum, `Chapter ${i + 1} number mismatch`);
    assert.ok(ch.id.startsWith("ch-"), `Chapter ${ch.id} id must start with ch-`);
    assertPair(ch.kicker, `${ch.id}.kicker`);
    assertPair(ch.title, `${ch.id}.title`);
    assertPair(ch.summary, `${ch.id}.summary`);
    assert.ok(ch.blocks.length > 0, `${ch.id} must have at least one block`);

    for (let b = 0; b < ch.blocks.length; b++) {
      const block = ch.blocks[b];
      const bCtx = `${ch.id}.blocks[${b}]`;
      if (block.type === "paragraph") {
        assertPair(block.text, `${bCtx}.text`);
      } else if (block.type === "list") {
        assert.ok(block.items.length > 0, `${bCtx}.items must be non-empty`);
        block.items.forEach((item, idx) => assertPair(item, `${bCtx}.items[${idx}]`));
      } else if (block.type === "table") {
        assert.ok(block.headers.length > 0, `${bCtx}.headers must be non-empty`);
        block.headers.forEach((h, idx) => assertPair(h, `${bCtx}.headers[${idx}]`));
        assert.ok(block.rows.length > 0, `${bCtx}.rows must be non-empty`);
        block.rows.forEach((row, rIdx) => {
          assert.equal(row.length, block.headers.length, `${bCtx}.rows[${rIdx}] column count mismatch`);
          row.forEach((cell, cIdx) => assertPair(cell, `${bCtx}.rows[${rIdx}][${cIdx}]`));
        });
      } else if (block.type === "callout") {
        assertPair(block.title, `${bCtx}.title`);
        assertPair(block.body, `${bCtx}.body`);
      } else if (block.type === "code") {
        assertPair(block.label, `${bCtx}.label`);
        assert.ok(block.code.trim().length > 0, `${bCtx}.code must be non-empty`);
      }
    }
  }
});

test("every JSON example embedded in the manual validates against @cards/core with zero errors", () => {
  const { MANUAL_CHAPTERS } = manualMod;
  let validatedCount = 0;

  for (const ch of MANUAL_CHAPTERS) {
    for (const block of ch.blocks) {
      if (block.type === "code" && block.language === "json") {
        const parsed = JSON.parse(block.code);
        const result =
          block.playgroundSpec === "deck"
            ? validateDeckSpec(parsed)
            : validateCardSpec(parsed);

        assert.equal(
          result.valid,
          true,
          `Manual JSON block '${block.id}' failed validation: ${JSON.stringify(result.errors)}`,
        );
        assert.equal(result.errors.length, 0);
        validatedCount += 1;
      }
    }
  }

  assert.ok(validatedCount >= 4, `Expected at least 4 validated JSON examples, found ${validatedCount}`);
});

test("manual references all 11 archetypes and documents the extended migration path", () => {
  const { MANUAL_CHAPTERS } = manualMod;
  const archetypes = MANUAL_CHAPTERS.find(({ id }) => id === "ch-archetypes");
  const reference = archetypes.blocks.find(({ type }) => type === "table");
  for (const locale of ["en", "es"]) {
    assert.deepEqual(reference.rows.map(([name]) => name[locale]).sort(), [...CARD_ARCHETYPES].sort());
  }
  const text = JSON.stringify(MANUAL_CHAPTERS);
  for (const topic of [".cards-modal", ".cards-dropzone", "NESTED_STREAM_FORBIDDEN", "Incremental Migration Guide", "Guía de migración gradual"]) {
    assert.ok(text.includes(topic), `Missing manual topic ${topic}`);
  }
});

test("apps/docs/src/ has zero emojis and zero unsafe innerHTML/outerHTML/insertAdjacentHTML sinks", () => {
  const emojiRe = /\p{Extended_Pictographic}/u;
  const unsafeSinkRe = /\b(innerHTML|outerHTML|insertAdjacentHTML)\b/;
  const files = collectFiles(srcDir);

  assert.ok(files.length > 0, "Expected files in apps/docs/src/");

  for (const file of files) {
    const content = readFileSync(file, "utf8");
    const rel = relative(docsRoot, file);
    assert.equal(
      emojiRe.test(content),
      false,
      `Found prohibited emoji character in ${rel}`,
    );
    assert.equal(
      unsafeSinkRe.test(content),
      false,
      `Found prohibited unsafe HTML sink in ${rel}`,
    );
  }
});
