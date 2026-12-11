import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");
const distCardsPath = resolve(pkgRoot, "dist", "cards.css");
const distTokensPath = resolve(pkgRoot, "dist", "tokens.css");
const srcTokensPath = resolve(pkgRoot, "src", "tokens.css");

const EXPECTED_LAYER_ORDER =
  "@layer cards.tokens, cards.base, cards.layout, cards.components, cards.utilities;";

function parseBlocks(css) {
  const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const blockRe = /([^{}@]+)\{([^{}]+)\}/g;
  const blocks = [];
  let match;
  while ((match = blockRe.exec(cleaned)) !== null) {
    const selector = match[1].replace(/\s+/g, " ").trim();
    const body = match[2];
    const vars = new Map();
    const propRe = /(--cards-[a-z0-9-]+)\s*:\s*([^;]+);/gi;
    let propMatch;
    while ((propMatch = propRe.exec(body)) !== null) {
      vars.set(propMatch[1], propMatch[2].trim());
    }
    if (vars.size > 0) {
      blocks.push({ selector, vars });
    }
  }
  return blocks;
}

function getBlockVars(blocks, exactSelector) {
  const found = blocks.find((b) => b.selector === exactSelector);
  assert.ok(found, `Expected selector block "${exactSelector}" in tokens.css`);
  return found.vars;
}

function hexToRgb(hex) {
  const match = hex.match(/^#([0-9a-f]{6})$/i);
  assert.ok(match, `Expected 6-digit hex color, got "${hex}"`);
  const value = parseInt(match[1], 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function assertContrast(fgName, fgHex, bgName, bgHex, minRatio, context) {
  const ratio = contrastRatio(fgHex, bgHex);
  assert.ok(
    ratio >= minRatio,
    `[${context}] Contrast failed for ${fgName} (${fgHex}) on ${bgName} (${bgHex}): ${ratio.toFixed(2)}:1 < ${minRatio}:1`,
  );
}

test("dist/cards.css and dist/tokens.css exist, inline @import, and declare @layer order", () => {
  assert.equal(existsSync(distCardsPath), true, "dist/cards.css should exist");
  assert.equal(existsSync(distTokensPath), true, "dist/tokens.css should exist");

  for (const [label, filePath] of [
    ["dist/cards.css", distCardsPath],
    ["dist/tokens.css", distTokensPath],
  ]) {
    const css = readFileSync(filePath, "utf8");
    assert.ok(
      css.includes(EXPECTED_LAYER_ORDER),
      `${label} must declare exact @layer order`,
    );
    assert.equal(
      /@import\s+/i.test(css),
      false,
      `${label} must not contain unresolved @import statements`,
    );
  }
});

test("theme and accent token blocks have strict key parity", () => {
  const css = readFileSync(srcTokensPath, "utf8");
  const blocks = parseBlocks(css);

  const darkTheme = getBlockVars(blocks, ':root, [data-cards-theme="dark"]');
  const lightTheme = getBlockVars(blocks, '[data-cards-theme="light"]');

  assert.deepEqual(
    [...darkTheme.keys()].sort(),
    [...lightTheme.keys()].sort(),
    "Dark and Light themes must define the exact same set of --cards-* tokens",
  );

  const accentSelectors = [
    ':root, [data-cards-accent="signal"], [data-cards-theme="dark"][data-cards-accent="signal"]',
    '[data-cards-theme="light"], [data-cards-theme="light"][data-cards-accent="signal"]',
    '[data-cards-accent="transit"], [data-cards-theme="dark"][data-cards-accent="transit"]',
    '[data-cards-theme="light"][data-cards-accent="transit"]',
    '[data-cards-accent="monochrome"], [data-cards-theme="dark"][data-cards-accent="monochrome"]',
    '[data-cards-theme="light"][data-cards-accent="monochrome"]',
  ];

  const baselineKeys = [...getBlockVars(blocks, accentSelectors[0]).keys()].sort();
  for (const selector of accentSelectors.slice(1)) {
    const keys = [...getBlockVars(blocks, selector).keys()].sort();
    assert.deepEqual(
      keys,
      baselineKeys,
      `Accent block "${selector}" must match baseline accent token keys`,
    );
  }
});

test("all theme and accent token pairings meet WCAG AA / AAA contrast", () => {
  const css = readFileSync(srcTokensPath, "utf8");
  const blocks = parseBlocks(css);

  const themes = [
    {
      name: "dark",
      vars: getBlockVars(blocks, ':root, [data-cards-theme="dark"]'),
      accents: [
        {
          name: "signal",
          vars: getBlockVars(
            blocks,
            ':root, [data-cards-accent="signal"], [data-cards-theme="dark"][data-cards-accent="signal"]',
          ),
        },
        {
          name: "transit",
          vars: getBlockVars(
            blocks,
            '[data-cards-accent="transit"], [data-cards-theme="dark"][data-cards-accent="transit"]',
          ),
        },
        {
          name: "monochrome",
          vars: getBlockVars(
            blocks,
            '[data-cards-accent="monochrome"], [data-cards-theme="dark"][data-cards-accent="monochrome"]',
          ),
        },
      ],
    },
    {
      name: "light",
      vars: getBlockVars(blocks, '[data-cards-theme="light"]'),
      accents: [
        {
          name: "signal",
          vars: getBlockVars(
            blocks,
            '[data-cards-theme="light"], [data-cards-theme="light"][data-cards-accent="signal"]',
          ),
        },
        {
          name: "transit",
          vars: getBlockVars(blocks, '[data-cards-theme="light"][data-cards-accent="transit"]'),
        },
        {
          name: "monochrome",
          vars: getBlockVars(blocks, '[data-cards-theme="light"][data-cards-accent="monochrome"]'),
        },
      ],
    },
  ];

  for (const theme of themes) {
    const t = theme.vars;
    const primarySurfaces = [
      "--cards-bg-canvas",
      "--cards-bg-surface",
      "--cards-bg-surface-elevated",
      "--cards-bg-inset",
    ];

    for (const bgKey of primarySurfaces) {
      assertContrast(
        "--cards-text-primary",
        t.get("--cards-text-primary"),
        bgKey,
        t.get(bgKey),
        7.0,
        theme.name,
      );
    }

    for (const textKey of ["--cards-text-secondary", "--cards-text-muted"]) {
      for (const bgKey of ["--cards-bg-canvas", "--cards-bg-surface"]) {
        assertContrast(
          textKey,
          t.get(textKey),
          bgKey,
          t.get(bgKey),
          4.5,
          theme.name,
        );
      }
    }

    for (const statusKey of [
      "--cards-status-success",
      "--cards-status-warning",
      "--cards-status-danger",
      "--cards-status-info",
    ]) {
      assertContrast(
        statusKey,
        t.get(statusKey),
        "--cards-bg-surface",
        t.get("--cards-bg-surface"),
        4.5,
        theme.name,
      );
    }

    for (const accent of theme.accents) {
      const a = accent.vars;
      const ctx = `${theme.name}/${accent.name}`;
      assertContrast(
        "--cards-accent-text",
        a.get("--cards-accent-text"),
        "--cards-bg-surface",
        t.get("--cards-bg-surface"),
        4.5,
        ctx,
      );
      assertContrast(
        "--cards-accent-ink",
        a.get("--cards-accent-ink"),
        "--cards-accent-solid",
        a.get("--cards-accent-solid"),
        4.5,
        ctx,
      );
      if (accent.name === "transit") {
        assertContrast(
          "--cards-accent-secondary",
          a.get("--cards-accent-secondary"),
          "--cards-bg-surface",
          t.get("--cards-bg-surface"),
          4.5,
          ctx,
        );
        assert.notEqual(
          a.get("--cards-accent-solid").toLowerCase(),
          t.get("--cards-status-danger").toLowerCase(),
          `[${ctx}] Transit primary accent must remain distinct from --cards-status-danger`,
        );
        assert.notEqual(
          a.get("--cards-accent-text").toLowerCase(),
          t.get("--cards-status-danger").toLowerCase(),
          `[${ctx}] Transit accent text must remain distinct from --cards-status-danger`,
        );
      }
    }
  }
});
