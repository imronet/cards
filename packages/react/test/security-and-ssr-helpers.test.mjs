import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import {
  CardView,
  CardsGallery,
  CardsHero,
  CardsMap,
  CardsMetaStrip,
  DeckView,
  getCardsRootAttributes,
} from "../dist/index.js";
import { getCardsRootAttributes as getCardsRootAttributesFromSubpath } from "../dist/ssr.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(__dirname, "../src");

function listFilesRecursive(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = resolve(dir, name);
    if (statSync(full).isDirectory()) {
      out.push(...listFilesRecursive(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

test("XSS payloads in text are escaped by React and unsafe URLs fail validation or are stripped", () => {
  const xssText = "<script>alert('xss')</script><img src=x onerror=alert(1)>";

  const safeCardWithXssStrings = {
    id: "xss-text-card",
    type: "dossier",
    header: {
      kicker: xssText,
      title: xssText,
      subtitle: xssText,
    },
    fields: [{ key: "Payload", value: xssText }],
    bio: xssText,
    chips: [xssText],
  };

  const escapedHtml = renderToString(h(CardView, { spec: safeCardWithXssStrings }));
  assert.equal(escapedHtml.includes("<script>"), false);
  assert.equal(escapedHtml.includes("<img src=x"), false);
  assert.ok(escapedHtml.includes("&lt;script&gt;alert(&#x27;xss&#x27;)&lt;/script&gt;"));

  // Unsafe URLs must fail validation when validate !== false
  const unsafeHeroSpec = {
    id: "bad-hero",
    type: "hero",
    header: { title: "Bad Hero" },
    emblem: { kind: "image", src: "javascript:alert(1)", alt: "Bad" },
    actions: [{ id: "a1", label: "Click", href: "javascript:alert(2)" }],
  };
  assert.throws(() => {
    renderToString(h(CardView, { spec: unsafeHeroSpec }));
  });

  const unsafeDeckSpec = {
    id: "bad-deck",
    layout: "stack",
    cards: [unsafeHeroSpec],
  };
  assert.throws(() => {
    renderToString(h(DeckView, { spec: unsafeDeckSpec }));
  });

  // Even when validate={false} or using composable components directly, sanitizeUrl() strips unsafe URLs
  const strippedHeroHtml = renderToString(
    h(CardView, { spec: unsafeHeroSpec, validate: false }),
  );
  assert.equal(strippedHeroHtml.includes("javascript:"), false);
  assert.equal(strippedHeroHtml.includes("<img"), false);
  assert.equal(strippedHeroHtml.includes("href="), false);

  const strippedGalleryHtml = renderToString(
    h(CardsGallery, {
      header: { title: "Unsafe Gallery" },
      items: [
        { id: "bad-1", src: "data:text/html,<script>alert(1)</script>", alt: "Bad 1" },
        { id: "bad-2", src: "javascript:alert(1)", alt: "Bad 2" },
        { id: "good-1", src: "https://cards.ronet.site/ok.png", alt: "Good" },
      ],
    }),
  );
  assert.equal(strippedGalleryHtml.includes("data:text/html"), false);
  assert.equal(strippedGalleryHtml.includes("javascript:"), false);
  assert.ok(strippedGalleryHtml.includes("https://cards.ronet.site/ok.png"));

  const strippedMapHtml = renderToString(
    h(CardsMap, {
      header: { title: "Unsafe Map" },
      place: "Test",
      lat: 4.6,
      lng: -74.0,
      externalUrl: "javascript:alert(1)",
      embedUrl: "http://insecure.example.com/map",
    }),
  );
  assert.equal(strippedMapHtml.includes("javascript:"), false);
  assert.equal(strippedMapHtml.includes("<iframe"), false);
  assert.equal(strippedMapHtml.includes("http://insecure.example.com"), false);

  const strippedHeroDirect = renderToString(
    h(CardsHero, {
      header: { title: "Direct" },
      emblem: { kind: "image", src: "vbscript:msgbox(1)", alt: "Bad" },
    }),
  );
  assert.equal(strippedHeroDirect.includes("vbscript:"), false);
  assert.equal(strippedHeroDirect.includes("<img"), false);

  const strippedMetaStrip = renderToString(
    h(CardsMetaStrip, {
      items: [{ value: "Click", href: "javascript:alert(1)" }],
    }),
  );
  assert.equal(strippedMetaStrip.includes("javascript:"), false);
  assert.equal(strippedMetaStrip.includes("href="), false);
});

test("getCardsRootAttributes normalizes valid inputs and falls back safely on invalid/tampered cookie values", () => {
  assert.equal(getCardsRootAttributes, getCardsRootAttributesFromSubpath);

  assert.deepEqual(getCardsRootAttributes(), {
    "data-cards-theme": "dark",
    "data-cards-accent": "signal",
    "data-cards-density": "comfortable",
    "data-cards-canvas": "fluid",
    "data-cards-locale": "en",
    lang: "en",
  });

  assert.deepEqual(
    getCardsRootAttributes({
      theme: " LIGHT ",
      accent: "TRANSIT",
      density: "compact",
      canvas: "Contained",
      locale: "es_co",
    }),
    {
      "data-cards-theme": "light",
      "data-cards-accent": "transit",
      "data-cards-density": "compact",
      "data-cards-canvas": "contained",
      "data-cards-locale": "es-CO",
      lang: "es-CO",
    },
  );

  // Tampered / XSS cookie values must fall back strictly to safe defaults
  assert.deepEqual(
    getCardsRootAttributes({
      theme: 'light" onclick="alert(1)',
      accent: "<script>alert(1)</script>",
      density: "../../etc/passwd",
      canvas: "fullscreen",
      locale: 'es"><script>alert(1)</script>',
    }),
    {
      "data-cards-theme": "dark",
      "data-cards-accent": "signal",
      "data-cards-density": "comfortable",
      "data-cards-canvas": "fluid",
      "data-cards-locale": "en",
      lang: "en",
    },
  );

  // Null / undefined / custom defaults + allowedLocales
  assert.deepEqual(
    getCardsRootAttributes({
      theme: null,
      accent: undefined,
      locale: "fr-FR",
      defaults: { theme: "light", accent: "monochrome", locale: "es" },
      allowedLocales: ["en", "es"],
    }),
    {
      "data-cards-theme": "light",
      "data-cards-accent": "monochrome",
      "data-cards-density": "comfortable",
      "data-cards-canvas": "fluid",
      "data-cards-locale": "es",
      lang: "es",
    },
  );

  // Region locale narrows cleanly to allowed base locale
  assert.equal(
    getCardsRootAttributes({
      locale: "es-CO",
      allowedLocales: ["en", "es"],
    }).lang,
    "es",
  );
});

test("static source hygiene: zero dangerouslySetInnerHTML, zero innerHTML, and proper use client boundaries", () => {
  const files = listFilesRecursive(srcDir);
  assert.ok(files.length >= 6, "Expected modular source files under packages/react/src");

  for (const file of files) {
    const content = readFileSync(file, "utf8");
    assert.equal(
      content.includes("dangerouslySetInnerHTML"),
      false,
      `Forbidden dangerouslySetInnerHTML found in ${file}`,
    );
    assert.equal(
      content.includes("innerHTML"),
      false,
      `Forbidden innerHTML found in ${file}`,
    );
    assert.equal(
      content.includes("outerHTML"),
      false,
      `Forbidden outerHTML found in ${file}`,
    );
    assert.equal(
      content.includes("insertAdjacentHTML"),
      false,
      `Forbidden insertAdjacentHTML found in ${file}`,
    );
  }

  // Verify ssr.ts and index.ts stay server-callable (no "use client" directive)
  const ssrSource = readFileSync(resolve(srcDir, "ssr.ts"), "utf8");
  assert.equal(ssrSource.trimStart().startsWith('"use client"'), false);
  const indexSource = readFileSync(resolve(srcDir, "index.ts"), "utf8");
  assert.equal(indexSource.trimStart().startsWith('"use client"'), false);

  // Verify interactive modules carry explicit "use client" directive
  for (const clientFile of [
    "primitives.tsx",
    "archetypes.tsx",
    "table.tsx",
    "views.tsx",
    "overlay.tsx",
    "dropzone.tsx",
    "hooks.ts",
    "controls.tsx",
  ]) {
    const src = readFileSync(resolve(srcDir, clientFile), "utf8");
    assert.ok(
      src.trimStart().startsWith('"use client";'),
      `Expected explicit "use client"; directive at top of ${clientFile}`,
    );
  }
});
