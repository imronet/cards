import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { extractChangelogSection, packageRelease } from "./package-release.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");

function listTarEntries(tarGzBuffer) {
  const tar = gunzipSync(tarGzBuffer);
  const names = [];
  let offset = 0;

  while (offset + 512 <= tar.byteLength) {
    const header = tar.subarray(offset, offset + 512);
    const isZeroBlock = header.every((byte) => byte === 0);
    if (isZeroBlock) {
      break;
    }

    const rawName = header.subarray(0, 100).toString("utf8").replace(/\0.*$/, "");
    const rawPrefix = header.subarray(345, 500).toString("utf8").replace(/\0.*$/, "");
    const fullName = rawPrefix ? `${rawPrefix}/${rawName}` : rawName;
    const sizeOctal = header.subarray(124, 136).toString("ascii").replace(/\0.*$/, "").trim();
    const size = Number.parseInt(sizeOctal || "0", 8);

    names.push(fullName);
    const dataBlocks = Math.ceil(size / 512) * 512;
    offset += 512 + dataBlocks;
  }

  return names;
}

test("packageRelease builds all expected tar.gz archives, standalone assets, and valid SHA256SUMS.txt", () => {
  const outDir = mkdtempSync(join(tmpdir(), "cards-release-test-"));
  try {
    const result = packageRelease({ rootDir: repoRoot, outDir });
    const v = result.version;

    const expectedArtifacts = [
      `cards-core-v${v}.tar.gz`,
      `cards-css-v${v}.tar.gz`,
      `cards-schemas-v${v}.tar.gz`,
      `cards-vanilla-v${v}.tar.gz`,
      "card.schema.json",
      "cards-vanilla.min.js",
      "cards.css",
      "deck.schema.json",
    ].sort((a, b) => a.localeCompare(b, "en"));

    assert.deepEqual(result.artifacts, expectedArtifacts);

    for (const filename of expectedArtifacts) {
      assert.equal(existsSync(join(outDir, filename)), true, `Missing artifact ${filename}`);
    }

    // Verify archive contents via POSIX USTAR reader
    const cssEntries = listTarEntries(readFileSync(join(outDir, `cards-css-v${v}.tar.gz`)));
    assert.ok(cssEntries.includes(`cards-css-v${v}/dist/cards.css`));
    assert.ok(cssEntries.includes(`cards-css-v${v}/package.json`));
    assert.ok(cssEntries.includes(`cards-css-v${v}/LICENSE`));
    assert.ok(cssEntries.includes(`cards-css-v${v}/README.md`));

    const coreEntries = listTarEntries(readFileSync(join(outDir, `cards-core-v${v}.tar.gz`)));
    assert.ok(coreEntries.includes(`cards-core-v${v}/dist/index.js`));
    assert.ok(coreEntries.includes(`cards-core-v${v}/schemas/v1/card.schema.json`));
    assert.ok(coreEntries.includes(`cards-core-v${v}/schemas/v1/deck.schema.json`));
    assert.ok(coreEntries.includes(`cards-core-v${v}/package.json`));
    assert.ok(coreEntries.includes(`cards-core-v${v}/LICENSE`));

    const vanillaEntries = listTarEntries(readFileSync(join(outDir, `cards-vanilla-v${v}.tar.gz`)));
    assert.ok(vanillaEntries.includes(`cards-vanilla-v${v}/dist/cards-vanilla.min.js`));
    assert.ok(vanillaEntries.includes(`cards-vanilla-v${v}/package.json`));
    assert.ok(vanillaEntries.includes(`cards-vanilla-v${v}/LICENSE`));

    const schemaEntries = listTarEntries(readFileSync(join(outDir, `cards-schemas-v${v}.tar.gz`)));
    assert.deepEqual(schemaEntries, [
      `cards-schemas-v${v}/card.schema.json`,
      `cards-schemas-v${v}/deck.schema.json`,
    ]);

    // Verify SHA256SUMS.txt matches every artifact cryptographically
    const sumsRaw = readFileSync(result.checksumPath, "utf8").trim().split("\n");
    assert.equal(sumsRaw.length, expectedArtifacts.length);

    for (const line of sumsRaw) {
      const match = line.match(/^([a-f0-9]{64})  (.+)$/);
      assert.ok(match, `Invalid SHA256SUMS line: ${line}`);
      const [, expectedHash, filename] = match;
      const actualHash = createHash("sha256")
        .update(readFileSync(join(outDir, filename)))
        .digest("hex");
      assert.equal(actualHash, expectedHash, `SHA-256 mismatch for ${filename}`);
    }
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});

test("extractChangelogSection extracts the matching version section cleanly", () => {
  const changelog = readFileSync(resolve(repoRoot, "CHANGELOG.md"), "utf8");
  const rootPkg = JSON.parse(readFileSync(resolve(repoRoot, "package.json"), "utf8"));
  const section = extractChangelogSection(changelog, rootPkg.version);

  assert.match(section, new RegExp(`^## \\[${rootPkg.version.replaceAll(".", "\\.")}\\]`));
  assert.doesNotMatch(section, /^## \[1\.0\.0-rc\.1\]/m);
});
