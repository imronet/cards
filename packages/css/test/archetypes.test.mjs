import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");
const distCardsPath = resolve(pkgRoot, "dist", "cards.css");
const archetypesDir = resolve(pkgRoot, "src", "archetypes");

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

test("dist/cards.css places @layer cards.components after @layer cards.layout with zero @import", () => {
  const css = readFileSync(distCardsPath, "utf8");

  assert.equal(
    /@import\s+/i.test(css),
    false,
    "dist/cards.css must not contain unresolved @import statements",
  );

  const layoutIndex = css.indexOf("@layer cards.layout {");
  const componentsIndex = css.indexOf("@layer cards.components {");
  assert.ok(layoutIndex !== -1, "dist/cards.css must include @layer cards.layout");
  assert.ok(componentsIndex !== -1, "dist/cards.css must include @layer cards.components");
  assert.ok(
    componentsIndex > layoutIndex,
    "@layer cards.components must appear after @layer cards.layout in dist/cards.css",
  );
});

test("dist/cards.css defines shared anatomy, all 11 archetypes, 3 micro-primitives, and operational states", () => {
  const css = readFileSync(distCardsPath, "utf8");
  const componentBlocks = extractLayerBlocks(css, "cards.components");

  assert.ok(
    componentBlocks.length >= 1,
    "dist/cards.css must contain @layer cards.components blocks",
  );

  const componentsCss = componentBlocks.join("\n");

  const requiredSelectors = [
    // Shared anatomy
    ".cards-card__header",
    ".cards-card__kicker",
    ".cards-card__title",
    ".cards-card__subtitle",
    ".cards-card__badge",
    ".cards-card__status",
    ".cards-card__actions",
    ".cards-card__footer",
    ".cards-divider",
    // 1. Hero
    ".cards-hero",
    ".cards-hero__emblem",
    ".cards-hero__emblem:has(img)",
    ".cards-hero__emblem--media",
    ".cards-hero__emblem img",
    // 2. Telemetry / KPI
    ".cards-telemetry",
    ".cards-kpi-row",
    ".cards-kpi",
    ".cards-meter",
    "--cards-meter-value",
    ".cards-telemetry__grid",
    ".cards-node",
    // 3. Dossier
    ".cards-dossier",
    ".cards-dossier__grid",
    ".cards-dossier__cell",
    ".cards-chip-list",
    ".cards-chip",
    // 4. List / Activity
    ".cards-list",
    ".cards-list__items",
    ".cards-list__row",
    ".cards-list__lead",
    ".cards-list__trail",
    // 5. Step / Form Section
    ".cards-step",
    ".cards-step__header",
    ".cards-field",
    ".cards-label",
    ".cards-input",
    ".cards-choice-grid",
    ".cards-choice",
    '[aria-pressed="true"]',
    '[data-selected="true"]',
    ".cards-step__nested",
    // 6. Gallery + Lightbox
    ".cards-gallery",
    ".cards-gallery__grid",
    ".cards-gallery--strip",
    ".cards-gallery__item",
    ".cards-gallery__media",
    ".cards-gallery__caption",
    ".cards-gallery__trigger",
    "--cards-gallery-ratio",
    ".cards-gallery--square",
    ".cards-gallery--portrait",
    ".cards-lightbox__figure",
    ".cards-lightbox__img",
    ".cards-lightbox__caption",
    // 7. Map / Location
    ".cards-map",
    ".cards-map__header",
    ".cards-map__coords",
    ".cards-map__place",
    ".cards-map__external",
    ".cards-map__frame",
    ".cards-map__embed",
    '[data-cards-map-filter="adaptive"]',
    ".cards-map__slot",
    '[data-cards-cooperative-zoom="true"]',
    ".cards-map__zoom-hint",
    ".cards-map__zoom-hint-label",
    ".cards-map__waypoints",
    // 8. Calendar + Day States
    ".cards-calendar",
    ".cards-calendar__month",
    ".cards-calendar__weekdays",
    ".cards-calendar__grid",
    ".cards-calendar__day",
    '[data-cards-day="outside"]',
    '[data-cards-day="active"]',
    '[data-cards-day="rest"]',
    '[data-cards-day="selected"]',
    '[data-cards-day="today"]',
    '[aria-current="date"]',
    ".cards-calendar__dot",
    ".cards-calendar__legend",
    // 9. Data Table / Financial Ledger
    ".cards-table",
    ".cards-table__th--right",
    ".cards-table__cell--num",
    ".cards-table__checkbox-wrap",
    ".cards-table__expand-btn",
    ".cards-table__detail-row[hidden]",
    ".cards-table__bulk-bar",
    ".cards-table__skeleton-row",
    ".cards-table__empty-row",
    ".cards-media",
    ".cards-media--grid-2x2",
    ".cards-media--list-compact",
    ".cards-media__cover--square",
    ".cards-media__cover--poster",
    ".cards-media__cover--wide",
    ".cards-media__badge",
    ".cards-media__actions",
    ".cards-media__play",
    ".cards-stream",
    ".cards-stream__feed",
    ".cards-stream__turn",
    ".cards-stream__tools",
    ".cards-stream__grounded",
    ".cards-composer",
    ".cards-composer__input",
    ".cards-composer__leading",
    ".cards-composer__actions",
    ".cards-composer__meta",
    // Micro-primitives: Callout, Meta Strip, Note
    ".cards-callout",
    ".cards-callout--info",
    ".cards-callout--warning",
    ".cards-callout--success",
    ".cards-callout--danger",
    ".cards-meta-strip",
    ".cards-meta-strip__item",
    ".cards-meta-strip__action",
    ".cards-note",
    // Operational states
    ".cards-skeleton",
    ".cards-skeleton__line",
    ".cards-skeleton__block",
    ".cards-empty",
    '[aria-disabled="true"]',
    ".is-disabled",
    ":focus-visible",
    // Rich form controls, navigation tabs, toast region, and mobile PWA toolbar (US-016)
    ".cards-tabs",
    ".cards-tabs__list",
    ".cards-tabs__tab",
    '[aria-selected="true"]',
    ".cards-tabs__panel",
    ".cards-select",
    ".cards-switch",
    '[role="switch"]',
    '[aria-checked="true"]',
    ".cards-slider",
    ".cards-slider__input",
    ".cards-slider__value",
    ".cards-checkbox",
    ".cards-checkbox__input",
    ".cards-combobox",
    ".cards-combobox__listbox",
    ".cards-combobox__option",
    '[data-active="true"]',
    ".cards-combobox__empty",
    ".cards-toast-region",
    ".cards-toast",
    ".cards-toast--info",
    ".cards-toast--success",
    ".cards-toast--warning",
    ".cards-toast--danger",
    ".cards-toast__dismiss",
    ".cards-toolbar",
    ".cards-toolbar__item",
    ".cards-toolbar--mobile-only",
    "env(safe-area-inset-bottom, 0px)",
  ];

  for (const selector of requiredSelectors) {
    assert.ok(
      componentsCss.includes(selector),
      `Expected "${selector}" inside @layer cards.components`,
    );
  }
});

test("dist/cards.css enforces tabular-nums, container queries, reduced motion, and focus ring in components", () => {
  const css = readFileSync(distCardsPath, "utf8");
  const baseCss = extractLayerBlocks(css, "cards.base").join("\n");
  const componentsCss = extractLayerBlocks(css, "cards.components").join("\n");

  assert.match(
    baseCss,
    /font-variant-numeric\s*:\s*tabular-nums\s*;/,
    "@layer cards.base must enforce font-variant-numeric: tabular-nums",
  );
  assert.match(
    componentsCss,
    /font-variant-numeric\s*:\s*tabular-nums\s*;/,
    "@layer cards.components must enforce font-variant-numeric: tabular-nums",
  );
  assert.match(
    componentsCss,
    /@container\s+cards-surface\s*\(/,
    "@layer cards.components must use @container cards-surface rules",
  );
  assert.match(
    componentsCss,
    /@media\s*\(prefers-reduced-motion\s*:\s*reduce\)/,
    "@layer cards.components must neutralize motion under prefers-reduced-motion: reduce",
  );
  assert.match(
    componentsCss,
    /var\(--cards-focus-ring\)/,
    "@layer cards.components must bind focus outlines to var(--cards-focus-ring)",
  );
});

test("dist/cards.css includes the modal and dropzone contract in the declared layer order", () => {
  const css = readFileSync(distCardsPath, "utf8");
  assert.ok(css.startsWith(
    "@layer cards.tokens, cards.base, cards.layout, cards.components, cards.utilities;",
  ));
  const components = extractLayerBlocks(css, "cards.components").join("\n");
  assert.match(components, /\.cards-modal\s*\{[^}]*max-block-size: min\(88dvh, 48rem\)/);
  assert.match(components, /\.cards-modal__body\s*\{[^}]*overflow-y: auto;[^}]*scrollbar-gutter: stable;/);
  assert.match(components, /@media \(width < 640px\)\s*\{\s*\.cards-overlay-backdrop\.cards-modal-backdrop\s*\{[^}]*place-items: end stretch;[^}]*\}\s*\.cards-modal\s*\{[^}]*env\(safe-area-inset-bottom, 0px\)/);
  assert.match(components, /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.cards-modal\s*\{\s*animation: none 0ms;/);
  for (const state of ["idle", "drag-over", "parsing", "error"]) {
    assert.ok(components.includes(`.cards-dropzone[data-cards-drop-state="${state}"]`));
  }
  assert.match(components, /\.cards-dropzone__target:has\(\.cards-dropzone__input:focus-visible\)/);
  assert.match(components, /\.cards-dropzone__files\s*\{/);
});

test("media changes column count at 20rem and keeps controls accessible in compact rows", () => {
  const css = readFileSync(resolve(archetypesDir, "media.css"), "utf8");
  assert.match(css, /\.cards-media__items\s*\{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css, /@container cards-surface \(min-width: 20rem\)\s*\{\s*\.cards-media--grid-2x2 .cards-media__items\s*\{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.cards-media__actions > :is\(button, a\)\s*\{[^}]*min-width: 44px;[^}]*min-height: 44px;/);
  assert.match(css, /\.cards-media__actions\s*\{[^}]*flex-shrink: 0;/);
  assert.match(css, /text-overflow: ellipsis;/);
  assert.match(css, /font-variant-numeric: tabular-nums;/);
  assert.match(css, /\.cards-media__play svg\s*\{[^}]*stroke-width: 1\.5px;/);
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\)/);
});

test("stream allows its feed to shrink while the composer stays anchored", () => {
  const css = readFileSync(distCardsPath, "utf8");
  assert.ok(css.startsWith("@layer cards.tokens, cards.base, cards.layout, cards.components, cards.utilities;"));
  const components = extractLayerBlocks(css, "cards.components").join("\n");
  assert.match(components, /\.cards-stream\s*\{[^}]*flex: 1 1 0;[^}]*min-height: 0;/);
  assert.match(components, /\.cards-stream__viewport\s*\{[^}]*grid-template-rows: minmax\(0, 1fr\) auto;/);
  assert.match(components, /\.cards-stream__feed\s*\{[^}]*min-height: 0;[^}]*overflow-y: auto;[^}]*scrollbar-gutter: stable;/);
  assert.match(components, /\.cards-stream__body\s*\{[^}]*white-space: pre-wrap;[^}]*overflow-wrap: anywhere;/);
  assert.match(components, /@container cards-grounded \(min-width: 32rem\)/);
  assert.match(components, /\.cards-composer\s*\{[^}]*flex: 0 0 auto;[^}]*env\(safe-area-inset-bottom, 0px\)/);
  assert.match(components, /\.cards-composer__input\s*\{[^}]*max-block-size: 10rem;/);
  assert.match(components, /\.cards-composer :is\(button, a\)\s*\{[^}]*min-inline-size: 44px;[^}]*min-block-size: 44px;/);
});

test("dist/cards.css contains zero hardcoded hex colors outside @layer cards.tokens", () => {
  const distCss = readFileSync(distCardsPath, "utf8");
  const hexColorRe = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;

  for (const layerName of [
    "cards.base",
    "cards.layout",
    "cards.components",
    "cards.utilities",
  ]) {
    const layerCss = extractLayerBlocks(distCss, layerName).join("\n");
    assert.ok(layerCss.length > 0, `Expected non-empty @layer ${layerName}`);
    const matches = layerCss.match(hexColorRe);
    assert.equal(
      matches,
      null,
      `Hardcoded hex color(s) found in dist @layer ${layerName}: ${matches?.join(", ")}`,
    );
  }

  // Also strip @layer cards.tokens blocks from the full bundle and verify zero stray hex colors anywhere outside tokens
  let withoutTokens = distCss;
  for (const tokenBlock of extractLayerBlocks(distCss, "cards.tokens")) {
    withoutTokens = withoutTokens.replace(tokenBlock, "");
  }
  const outsideMatches = withoutTokens.match(hexColorRe);
  assert.equal(
    outsideMatches,
    null,
    `Hardcoded hex color(s) found outside @layer cards.tokens in dist/cards.css: ${outsideMatches?.join(", ")}`,
  );

  const archetypeFiles = readdirSync(archetypesDir).filter((f) => f.endsWith(".css"));
  assert.ok(archetypeFiles.length >= 9, "Expected modular CSS files under src/archetypes/");

  for (const file of archetypeFiles) {
    const src = readFileSync(resolve(archetypesDir, file), "utf8");
    const matches = src.match(hexColorRe);
    assert.equal(
      matches,
      null,
      `Hardcoded hex color(s) found in src/archetypes/${file}: ${matches?.join(", ")}`,
    );
  }
});
