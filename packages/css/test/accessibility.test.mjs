import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");
const distCardsPath = resolve(pkgRoot, "dist", "cards.css");
const srcUtilitiesPath = resolve(pkgRoot, "src", "utilities.css");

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

test("dist/cards.css preserves exact 5-layer cascade order including @layer cards.utilities with zero @import", () => {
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
    "@layer cards.utilities {",
  ];

  let prev = -1;
  for (const marker of markers) {
    const pos = css.indexOf(marker);
    assert.ok(
      pos > prev,
      `Expected "${marker}" in exact 5-layer cascade order inside dist/cards.css`,
    );
    prev = pos;
  }
});

test("dist/cards.css defines focus-visible, prefers-reduced-motion, a11y utilities, touch targets, and expandable card overlay", () => {
  const css = readFileSync(distCardsPath, "utf8");
  const baseCss = extractLayerBlocks(css, "cards.base").join("\n");
  const layoutCss = extractLayerBlocks(css, "cards.layout").join("\n");
  const componentsCss = extractLayerBlocks(css, "cards.components").join("\n");
  const utilitiesCss = extractLayerBlocks(css, "cards.utilities").join("\n");

  // 1. High-contrast :focus-visible bound to var(--cards-focus-ring)
  assert.match(
    baseCss,
    /:focus-visible[\s\S]*?outline\s*:[^;]*var\(--cards-focus-ring\)/,
    "@layer cards.base must bind :focus-visible outline to var(--cards-focus-ring)",
  );

  // 2. Strict prefers-reduced-motion: reduce rules
  assert.match(
    baseCss,
    /@media\s*\(prefers-reduced-motion\s*:\s*reduce\)/,
    "@layer cards.base must define prefers-reduced-motion: reduce overrides",
  );
  assert.match(
    baseCss,
    /--cards-duration-fast\s*:\s*0ms\s*;/,
    "@layer cards.base must zero --cards-duration-fast under prefers-reduced-motion",
  );
  assert.match(
    baseCss,
    /--cards-duration-slow\s*:\s*0ms\s*;/,
    "@layer cards.base must zero --cards-duration-slow under prefers-reduced-motion",
  );
  assert.match(
    componentsCss,
    /@media\s*\(prefers-reduced-motion\s*:\s*reduce\)/,
    "@layer cards.components must disable animations under prefers-reduced-motion",
  );

  // 3. Accessibility utilities in @layer cards.utilities
  assert.ok(
    utilitiesCss.includes(".cards-sr-only"),
    "Expected .cards-sr-only inside @layer cards.utilities",
  );
  assert.ok(
    utilitiesCss.includes(".cards-skip-link"),
    "Expected .cards-skip-link inside @layer cards.utilities",
  );
  assert.match(
    utilitiesCss,
    /\.cards-skip-link:focus[\s\S]*?var\(--cards-focus-ring\)/,
    ".cards-skip-link focus state must bind to var(--cards-focus-ring)",
  );

  // 4. Mobile density (< 640px) & coarse pointer touch targets (>= 44px)
  assert.match(
    layoutCss,
    /@media\s*\(max-width\s*:\s*639px\)/,
    "@layer cards.layout must define mobile density rules for < 640px",
  );
  assert.match(
    componentsCss,
    /@media\s*\(max-width\s*:\s*639px\)\s*,\s*\(pointer\s*:\s*coarse\)/,
    "@layer cards.components must enforce touch target rules on < 640px and coarse pointers",
  );
  assert.match(
    componentsCss,
    /min-height\s*:\s*44px\s*;/,
    "@layer cards.components must enforce >= 44px touch target min-height",
  );

  // 5. 3-state spatial lifecycle: Collapsible cards & CERBERONI-style expandable overlay
  assert.ok(
    componentsCss.includes('[data-cards-collapsed="true"]'),
    'Expected [data-cards-collapsed="true"] inside @layer cards.components',
  );
  assert.ok(
    componentsCss.includes(".cards-card__collapse"),
    "Expected .cards-card__collapse inside @layer cards.components",
  );
  assert.ok(
    componentsCss.includes(".cards-card__summary"),
    "Expected .cards-card__summary inside @layer cards.components",
  );
  assert.ok(
    componentsCss.includes(".cards-card__expand"),
    "Expected .cards-card__expand inside @layer cards.components",
  );
  assert.ok(
    componentsCss.includes(".cards-overlay-backdrop"),
    "Expected .cards-overlay-backdrop inside @layer cards.components",
  );
  assert.ok(
    componentsCss.includes(".cards-overlay-dialog"),
    "Expected .cards-overlay-dialog inside @layer cards.components",
  );
  assert.match(
    componentsCss,
    /var\(--cards-z-overlay\)/,
    ".cards-overlay-backdrop must consume var(--cards-z-overlay)",
  );
  assert.match(
    componentsCss,
    /var\(--cards-z-modal\)/,
    ".cards-overlay-dialog must consume var(--cards-z-modal)",
  );
  assert.match(
    componentsCss,
    /color-mix\(in srgb,\s*var\(--cards-bg-canvas\)/,
    ".cards-overlay-backdrop must derive scrim from var(--cards-bg-canvas) via color-mix()",
  );

  // 6. M1 layout & motion contract: collapsible grid motion, hardened headers, list fill, zero view-transition remnants
  assert.ok(
    componentsCss.includes(".cards-card__collapsible"),
    "Expected .cards-card__collapsible inside @layer cards.components",
  );
  assert.match(
    componentsCss,
    /\.cards-card__collapsible\s*\{[\s\S]*?display\s*:\s*grid\s*;[\s\S]*?grid-template-rows\s*:\s*1fr\s*;/,
    ".cards-card__collapsible must animate open state with CSS Grid 1fr row",
  );
  assert.match(
    componentsCss,
    /\[data-cards-collapsed="true"\]\s*>\s*\.cards-card__collapsible[\s\S]*?grid-template-rows\s*:\s*0fr\s*;/,
    "[data-cards-collapsed=\"true\"] > .cards-card__collapsible must collapse to grid-template-rows: 0fr",
  );
  assert.match(
    componentsCss,
    /\.cards-card__actions\s*\{[\s\S]*?flex-shrink\s*:\s*0\s*;/,
    ".cards-card__actions must enforce flex-shrink: 0 so collapse/expand controls never clip",
  );
  assert.match(
    componentsCss,
    /@container\s+cards-surface\s*\(max-width\s*:\s*24rem\)\s*\{[\s\S]*?\.cards-card__summary[\s\S]*?display\s*:\s*none\s*;/,
    "@layer cards.components must hide .cards-card__summary on narrow collapsed cards via @container cards-surface",
  );
  assert.equal(
    /view-transition/i.test(css),
    false,
    "dist/cards.css must contain zero view-transition-name or ::view-transition remnants",
  );
  assert.match(
    componentsCss,
    /\.cards-bento\s+\.cards-list__items[^{]*\{[^}]*flex\s*:\s*1 1 var\(--cards-fill-basis, 0\)\s*;/,
    ".cards-list__items inside .cards-bento must flex-grow cleanly with flex: 1 1 0",
  );
  assert.match(
    layoutCss,
    /grid-auto-rows\s*:\s*minmax\(min-content,\s*auto\)\s*;/,
    "[data-cards-canvas=\"viewport\"] must use grid-auto-rows: minmax(min-content, auto)",
  );
  assert.ok(
    layoutCss.includes('[data-cards-scroll="internal"]'),
    "@layer cards.layout must scope internal vertical scrolling via [data-cards-scroll=\"internal\"]",
  );
  assert.match(
    baseCss,
    /scrollbar-width\s*:\s*thin\s*;/,
    "@layer cards.base must style thin token-driven scrollbars",
  );
  assert.match(
    layoutCss,
    /max-inline-size\s*:\s*min\(100%,\s*var\(--cards-container-max,\s*74rem\)\)\s*;/,
    "@layer cards.layout must use explicitly interpolable max-inline-size for canvas transitions",
  );
});

test("@layer cards.layout, @layer cards.components, and @layer cards.utilities contain zero hardcoded hex colors", () => {
  const distCss = readFileSync(distCardsPath, "utf8");
  const srcUtilities = readFileSync(srcUtilitiesPath, "utf8");
  const hexColorRe = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;

  for (const layerName of ["cards.base", "cards.layout", "cards.components", "cards.utilities"]) {
    const layerCss = extractLayerBlocks(distCss, layerName).join("\n");
    assert.ok(layerCss.length > 0, `Expected non-empty @layer ${layerName} in dist/cards.css`);
    const matches = layerCss.match(hexColorRe);
    assert.equal(
      matches,
      null,
      `Hardcoded hex color(s) found in dist @layer ${layerName}: ${matches?.join(", ")}`,
    );
  }

  const srcMatches = srcUtilities.match(hexColorRe);
  assert.equal(
    srcMatches,
    null,
    `Hardcoded hex color(s) found in src/utilities.css: ${srcMatches?.join(", ")}`,
  );
});
