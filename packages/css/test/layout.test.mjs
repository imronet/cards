import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");
const distCardsPath = resolve(pkgRoot, "dist", "cards.css");
const srcLayoutPath = resolve(pkgRoot, "src", "layout.css");

function extractLayerBlocks(css, layerName) {
  const blocks = [];
  const headerRe = new RegExp(`@layer\\s+${layerName.replace(".", "\\.")}\\s*\\{`, "g");
  let match;

  while ((match = headerRe.exec(css)) !== null) {
    let depth = 1;
    let index = match.index + match[0].length;
    const start = index;

    while (index < css.length && depth > 0) {
      const ch = css[index];
      if (ch === "{") {
        depth += 1;
      } else if (ch === "}") {
        depth -= 1;
      }
      index += 1;
    }

    assert.equal(depth, 0, `Unbalanced braces in @layer ${layerName}`);
    blocks.push(css.slice(start, index - 1));
    headerRe.lastIndex = index;
  }

  return blocks;
}

test("dist/cards.css inlines layers -> tokens -> base -> layout in exact order with no unresolved @import", () => {
  const css = readFileSync(distCardsPath, "utf8");

  assert.equal(
    /@import\s+/i.test(css),
    false,
    "dist/cards.css must not contain unresolved @import statements",
  );

  const markers = [
    "@layer cards.tokens, cards.base, cards.layout, cards.components, cards.utilities;",
    "@layer cards.tokens {",
    "@layer cards.base {",
    "@layer cards.layout {",
  ];

  let prev = -1;
  for (const marker of markers) {
    const pos = css.indexOf(marker);
    assert.ok(pos > prev, `Expected "${marker}" in cascade order inside dist/cards.css`);
    prev = pos;
  }
});

test("dist/cards.css defines required layout primitives inside @layer cards.layout", () => {
  const css = readFileSync(distCardsPath, "utf8");
  const layoutBlocks = extractLayerBlocks(css, "cards.layout");

  assert.equal(
    layoutBlocks.length,
    1,
    "dist/cards.css should contain a single consolidated @layer cards.layout block",
  );

  const layoutCss = layoutBlocks[0];
  const requiredSelectors = [
    ".cards-container",
    ".cards-shell",
    ".cards-shell__sidebar",
    ".cards-shell__main",
    ".cards-shell__horizon",
    ".cards-shell__body",
    ".cards-shell__composer",
    ".cards-surface",
    ".cards-card",
    ".cards-surface--subtle",
    ".cards-surface--elevated",
    ".cards-surface--inset",
    ".cards-surface--interactive",
    ".cards-split",
    ".cards-subgrid",
    ".cards-bento",
    ".cards-span-2",
    ".cards-span-3",
    ".cards-span-full",
    ".cards-truncate",
  ];

  for (const selector of requiredSelectors) {
    assert.ok(
      layoutCss.includes(selector),
      `Expected selector "${selector}" inside @layer cards.layout`,
    );
  }
});

test("dist/cards.css declares container queries, inline-size containment, and stable scrollbar gutters", () => {
  const css = readFileSync(distCardsPath, "utf8");
  const [layoutCss] = extractLayerBlocks(css, "cards.layout");

  assert.match(
    layoutCss,
    /container-type\s*:\s*inline-size\s*;/,
    "@layer cards.layout must declare container-type: inline-size",
  );
  assert.match(
    layoutCss,
    /container-name\s*:\s*cards-surface\s*;/,
    "@layer cards.layout must declare container-name: cards-surface",
  );
  assert.match(
    layoutCss,
    /@container\s+cards-surface\s*\(/,
    "@layer cards.layout must contain @container cards-surface rules",
  );
  assert.match(
    layoutCss,
    /@container\s+cards-bento\s*\(/,
    "@layer cards.layout must contain @container cards-bento rules",
  );
  assert.match(
    layoutCss,
    /scrollbar-gutter\s*:\s*stable\s*;/,
    "@layer cards.layout must declare scrollbar-gutter: stable",
  );
  assert.match(
    layoutCss,
    /min-width\s*:\s*0\s*;/,
    "@layer cards.layout must enforce min-width: 0 overflow protection",
  );
  assert.match(
    layoutCss,
    /overflow-wrap\s*:\s*anywhere\s*;/,
    "@layer cards.layout must enforce overflow-wrap: anywhere",
  );
});

test("@layer cards.layout contains zero hardcoded hex colors", () => {
  const distCss = readFileSync(distCardsPath, "utf8");
  const srcCss = readFileSync(srcLayoutPath, "utf8");
  const [distLayoutCss] = extractLayerBlocks(distCss, "cards.layout");

  const hexColorRe = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;

  const distMatches = distLayoutCss.match(hexColorRe);
  assert.equal(
    distMatches,
    null,
    `Hardcoded hex color(s) found in dist @layer cards.layout: ${distMatches?.join(", ")}`,
  );

  const srcMatches = srcCss.match(hexColorRe);
  assert.equal(
    srcMatches,
    null,
    `Hardcoded hex color(s) found in src/layout.css: ${srcMatches?.join(", ")}`,
  );
});
