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

function readTarEntries(tarGzBuffer) {
  const tar = gunzipSync(tarGzBuffer);
  const entries = new Map();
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

    const dataStart = offset + 512;
    entries.set(fullName, tar.subarray(dataStart, dataStart + size));
    const dataBlocks = Math.ceil(size / 512) * 512;
    offset += 512 + dataBlocks;
  }

  return entries;
}

test("packageRelease builds all expected tar.gz archives with zero workspace:* leaks, standalone assets, and valid SHA256SUMS.txt", () => {
  const outDir = mkdtempSync(join(tmpdir(), "cards-release-test-"));
  try {
    const result = packageRelease({ rootDir: repoRoot, outDir });
    const v = result.version;

    const expectedArtifacts = [
      `cards-core-v${v}.tar.gz`,
      `cards-css-v${v}.tar.gz`,
      `cards-react-v${v}.tar.gz`,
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
    const cssMap = readTarEntries(readFileSync(join(outDir, `cards-css-v${v}.tar.gz`)));
    assert.ok(cssMap.has(`cards-css-v${v}/dist/cards.css`));
    assert.ok(cssMap.has(`cards-css-v${v}/package.json`));
    assert.ok(cssMap.has(`cards-css-v${v}/LICENSE`));
    assert.ok(cssMap.has(`cards-css-v${v}/README.md`));

    const coreMap = readTarEntries(readFileSync(join(outDir, `cards-core-v${v}.tar.gz`)));
    assert.ok(coreMap.has(`cards-core-v${v}/dist/index.js`));
    assert.ok(coreMap.has(`cards-core-v${v}/dist/index.d.ts`));
    assert.ok(coreMap.has(`cards-core-v${v}/schemas/v1/card.schema.json`));
    assert.ok(coreMap.has(`cards-core-v${v}/schemas/v1/deck.schema.json`));
    assert.ok(coreMap.has(`cards-core-v${v}/package.json`));
    assert.ok(coreMap.has(`cards-core-v${v}/LICENSE`));

    const vanillaMap = readTarEntries(readFileSync(join(outDir, `cards-vanilla-v${v}.tar.gz`)));
    assert.ok(vanillaMap.has(`cards-vanilla-v${v}/dist/cards-vanilla.min.js`));
    assert.ok(vanillaMap.has(`cards-vanilla-v${v}/dist/extended.js`));
    assert.ok(vanillaMap.has(`cards-vanilla-v${v}/dist/extended.d.ts`));
    assert.ok(vanillaMap.has(`cards-vanilla-v${v}/package.json`));
    assert.ok(vanillaMap.has(`cards-vanilla-v${v}/LICENSE`));

    const reactMap = readTarEntries(readFileSync(join(outDir, `cards-react-v${v}.tar.gz`)));
    assert.ok(reactMap.has(`cards-react-v${v}/dist/index.js`));
    assert.ok(reactMap.has(`cards-react-v${v}/dist/index.d.ts`));
    assert.ok(reactMap.has(`cards-react-v${v}/dist/ssr.js`));
    assert.ok(reactMap.has(`cards-react-v${v}/dist/ssr.d.ts`));
    assert.ok(reactMap.has(`cards-react-v${v}/package.json`));
    assert.ok(reactMap.has(`cards-react-v${v}/LICENSE`));

    const schemaMap = readTarEntries(readFileSync(join(outDir, `cards-schemas-v${v}.tar.gz`)));
    assert.deepEqual([...schemaMap.keys()], [
      `cards-schemas-v${v}/card.schema.json`,
      `cards-schemas-v${v}/deck.schema.json`,
    ]);

    // Verify ZERO workspace:* leaks and valid dist exports across all packed package.json files
    const packedManifests = [
      { label: "cards-css", raw: cssMap.get(`cards-css-v${v}/package.json`).toString("utf8") },
      { label: "cards-core", raw: coreMap.get(`cards-core-v${v}/package.json`).toString("utf8") },
      { label: "cards-vanilla", raw: vanillaMap.get(`cards-vanilla-v${v}/package.json`).toString("utf8") },
      { label: "cards-react", raw: reactMap.get(`cards-react-v${v}/package.json`).toString("utf8") },
    ];

    for (const { label, raw } of packedManifests) {
      assert.equal(raw.includes("workspace:"), false, `Found workspace: leak in ${label} package.json`);
      const parsed = JSON.parse(raw);
      assert.equal(parsed.version, v);
      assert.equal(JSON.stringify(parsed.exports).includes("./src/"), false, `Unexpected ./src/ export in packed ${label}`);
    }

    const packedVanillaPkg = JSON.parse(vanillaMap.get(`cards-vanilla-v${v}/package.json`).toString("utf8"));
    assert.equal(packedVanillaPkg.dependencies["@cards/core"], v);
    assert.equal(packedVanillaPkg.dependencies["@cards/css"], v);
    assert.equal(packedVanillaPkg.exports["./extended"].types, "./dist/extended.d.ts");

    const packedReactPkg = JSON.parse(reactMap.get(`cards-react-v${v}/package.json`).toString("utf8"));
    assert.equal(packedReactPkg.dependencies["@cards/core"], v);
    assert.equal(packedReactPkg.dependencies["@cards/css"], v);
    assert.equal(packedReactPkg.exports["./ssr"].types, "./dist/ssr.d.ts");
    assert.equal(packedReactPkg.peerDependencies.react, ">=19.0.0");
    assert.equal(packedReactPkg.peerDependencies["react-dom"], ">=19.0.0");

    // Verify tracked repo manifests were NEVER mutated
    const repoVanillaPkg = JSON.parse(readFileSync(resolve(repoRoot, "packages/vanilla/package.json"), "utf8"));
    const repoReactPkg = JSON.parse(readFileSync(resolve(repoRoot, "packages/react/package.json"), "utf8"));
    assert.equal(repoVanillaPkg.dependencies["@cards/core"], "workspace:*");
    assert.equal(repoReactPkg.dependencies["@cards/core"], "workspace:*");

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
  assert.doesNotMatch(section, /^## \[1\.0\.0\]/m);
  assert.doesNotMatch(section, /^## \[1\.0\.0-rc\.1\]/m);
});
