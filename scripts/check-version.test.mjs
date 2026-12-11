import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { checkHygiene, checkVersionParity, runAllChecks } from "./check-version.mjs";

function writeFixtureFile(root, relPath, content) {
  const fullPath = join(root, relPath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, content);
}

function createValidFixture(version = "0.1.0-alpha.1") {
  const root = mkdtempSync(join(tmpdir(), "cards-check-"));
  writeFixtureFile(root, "package.json", JSON.stringify({ version }, null, 2));
  writeFixtureFile(root, "packages/css/package.json", JSON.stringify({ version }, null, 2));
  writeFixtureFile(root, "packages/core/package.json", JSON.stringify({ version }, null, 2));
  writeFixtureFile(root, "packages/vanilla/package.json", JSON.stringify({ version }, null, 2));
  writeFixtureFile(root, "packages/react/package.json", JSON.stringify({ version }, null, 2));
  writeFixtureFile(root, "apps/docs/package.json", JSON.stringify({ version }, null, 2));
  writeFixtureFile(
    root,
    "packages/core/src/version.ts",
    `export const CARDS_VERSION = "${version}" as const;\n`,
  );
  writeFixtureFile(root, "README.md", `# C.A.R.D.S. ${version}\n`);
  writeFixtureFile(root, "README.es.md", `# C.A.R.D.S. ${version}\n`);
  return root;
}

test("runAllChecks passes for a clean, version-synced repository", () => {
  const root = createValidFixture();
  try {
    const result = runAllChecks(root);
    assert.equal(result.ok, true);
    assert.equal(result.version, "0.1.0-alpha.1");
    assert.deepEqual(result.errors, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("checkVersionParity fails when a workspace version drifts", () => {
  const root = createValidFixture();
  try {
    writeFixtureFile(
      root,
      "packages/vanilla/package.json",
      JSON.stringify({ version: "0.2.0" }, null, 2),
    );
    const result = checkVersionParity(root);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes("packages/vanilla/package.json")));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("checkHygiene fails on emoji, replacement character, and invalid UTF-8", () => {
  const root = createValidFixture();
  try {
    writeFixtureFile(root, "docs-emoji.md", `Clean text \u{1F680}\n`);
    writeFixtureFile(root, "docs-replacement.md", `Bad char \uFFFD\n`);
    writeFixtureFile(root, "docs-invalid-utf8.md", Buffer.from([0xff, 0xfe, 0xfd]));

    const result = checkHygiene(root);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes("docs-emoji.md")));
    assert.ok(result.errors.some((e) => e.includes("docs-replacement.md")));
    assert.ok(result.errors.some((e) => e.includes("docs-invalid-utf8.md")));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
