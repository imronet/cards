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
  return extractBlocks(css, new RegExp(`@layer\\s+${layerName.replace(".", "\\.")}\\s*\\{`, "g"));
}

function extractBlocks(css, headerRe) {
  const blocks = [];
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

    assert.equal(depth, 0, `Unbalanced braces after ${match[0]}`);
    blocks.push(css.slice(start, index - 1));
    headerRe.lastIndex = index;
  }

  return blocks;
}

test("dist/cards.css inlines layers -> tokens -> base -> layout -> components in exact order with no unresolved @import", () => {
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
    "@layer cards.components {",
  ];

  let prev = -1;
  for (const marker of markers) {
    const pos = css.indexOf(marker);
    assert.ok(pos > prev, `Expected "${marker}" in cascade order inside dist/cards.css`);
    prev = pos;
  }
});

test("dist/cards.css defines required layout, canvas mode, and dense tile primitives inside @layer cards.layout", () => {
  const css = readFileSync(distCardsPath, "utf8");
  const layoutBlocks = extractLayerBlocks(css, "cards.layout");

  assert.equal(
    layoutBlocks.length,
    1,
    "dist/cards.css should contain a single consolidated @layer cards.layout block",
  );

  const layoutCss = layoutBlocks[0];
  const requiredSelectors = [
    '[data-cards-canvas="fluid"]',
    '[data-cards-canvas="viewport"]',
    '[data-cards-canvas="contained"]',
    ".cards-container",
    ".cards-shell",
    ".cards-shell__sidebar",
    ".cards-shell__main",
    ".cards-shell__horizon",
    ".cards-shell__body",
    ".cards-shell__composer",
    ".cards-surface",
    ".cards-card",
    ".cards-card__body",
    ".cards-card__footer",
    ".cards-surface--subtle",
    ".cards-surface--elevated",
    ".cards-surface--inset",
    ".cards-surface--interactive",
    ".cards-stack",
    ".cards-stack__fill",
    ".cards-stack__fit",
    ".cards-workspace",
    ".cards-workspace__primary",
    ".cards-workspace__secondary",
    ".cards-split",
    ".cards-subgrid",
    ".cards-bento",
    ".cards-bento--dense",
    '[data-cards-packing="dense"]',
    ".cards-span-2",
    ".cards-span-3",
    ".cards-span-full",
    ".cards-row-2",
    ".cards-row-3",
    '[data-cards-tile="1x1"]',
    '[data-cards-tile="2x1"]',
    '[data-cards-tile="wide"]',
    '[data-cards-tile="1x2"]',
    '[data-cards-tile="2x2"]',
    '[data-cards-tile="full"]',
    ".cards-prose",
    ".cards-truncate",
  ];

  for (const selector of requiredSelectors) {
    assert.ok(
      layoutCss.includes(selector),
      `Expected selector "${selector}" inside @layer cards.layout`,
    );
  }
});

test("dist/cards.css declares dense tile packing, container queries, inline-size containment, and stable scrollbar gutters", () => {
  const css = readFileSync(distCardsPath, "utf8");
  const [layoutCss] = extractLayerBlocks(css, "cards.layout");

  assert.match(
    layoutCss,
    /grid-auto-flow\s*:\s*dense\s*;/,
    "@layer cards.layout must declare grid-auto-flow: dense",
  );
  assert.match(
    layoutCss,
    /max-inline-size\s*:\s*68ch\s*;/,
    "@layer cards.layout must declare .cards-prose max-inline-size: 68ch",
  );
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
  assert.match(
    layoutCss,
    /@media\s*\(min-width\s*:\s*1024px\)\s+and\s+\(min-height\s*:\s*760px\)/,
    "@layer cards.layout must guard Viewport lock with @media (min-width: 1024px) and (min-height: 760px)",
  );
  assert.match(
    layoutCss,
    /height\s*:\s*100dvh\s*;/,
    "@layer cards.layout must lock desktop Viewport mode to height: 100dvh",
  );
  assert.match(
    layoutCss,
    /overflow\s*:\s*hidden\s*;/,
    "@layer cards.layout must lock desktop Viewport mode to overflow: hidden",
  );
  assert.match(layoutCss, /\.cards-deck,\s*\.cards-workspace-host\s*\{[^}]*container-type: inline-size;[^}]*container-name: cards-workspace-host;/);
  assert.match(layoutCss, /\.cards-workspace\s*\{[^}]*grid-template-columns: minmax\(0, 1fr\);/);
  const [workspace] = extractBlocks(
    layoutCss,
    /@container cards-workspace-host \(min-width: 60rem\)\s*\{/g,
  );
  assert.ok(workspace, "The workspace split requires a 60rem host");
  assert.match(workspace, /\.cards-workspace\s*\{[^}]*grid-template-columns: minmax\(0, 1\.85fr\) minmax\(0, 1fr\);/);
  assert.match(workspace, /\[data-cards-canvas="fluid"\] \.cards-workspace__secondary,\s*\[data-cards-canvas="contained"\] \.cards-workspace__secondary\s*\{[^}]*position: sticky;[^}]*overflow-y: auto;/);
  assert.match(workspace, /@media [^{]*\(min-height: 760px\)[\s\S]*?\.cards-stack__fill:not\(\[data-cards-collapsed="true"\]\)\s*\{[^}]*flex: 1 1 14rem;[^}]*min-height: 14rem;/);
  assert.match(
    layoutCss,
    /calc\(100dvh\s*-\s*var\(--cards-workspace-sticky-offset,\s*5\.5rem\)\)/,
    "@layer cards.layout must bound sticky secondary rail height with --cards-workspace-sticky-offset",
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
