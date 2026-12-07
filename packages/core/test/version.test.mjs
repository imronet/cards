import test from "node:test";
import assert from "node:assert/strict";
import { CARDS_VERSION } from "../dist/index.js";

const SEMVER_RE =
  /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

test("@cards/core exports a valid SemVer CARDS_VERSION string", () => {
  assert.equal(typeof CARDS_VERSION, "string");
  assert.match(CARDS_VERSION, SEMVER_RE);
  assert.equal(CARDS_VERSION, "0.1.0-alpha.1");
});
