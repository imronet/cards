import test from "node:test";
import assert from "node:assert/strict";
import {
  isSafeUrl,
  normalizeQuery,
  sanitizePlainText,
  sanitizeUrl,
  validateCardSpec,
} from "../dist/index.js";

test("XSS attack matrix: rejects all dangerous schemes, control-char obfuscation, percent-encoding, and protocol-relative URLs", () => {
  const maliciousUrls = [
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "  javascript:void(0)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "java\rscript:alert(1)",
    "java\u0000script:alert(1)",
    "javascript%3Aalert(1)",
    "%6aavascript:alert(1)",
    "javascript%253Aalert(1)",
    "java%09script:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "DATA:image/svg+xml,<svg onload=alert(1)>",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
    "blob:https://example.com/123",
    "//evil.com/payload.js",
    "/\\evil.com/payload.js",
    "\\\\evil.com\\payload.js",
    "",
    "   ",
    "https://example.com/ok\u007F",
    "https://example.com/ok\u0000",
    "https://",
    "https://.",
    "ftp://example.com/file.zip",
  ];

  for (const context of ["link", "media", "embed"]) {
    for (const payload of maliciousUrls) {
      assert.equal(
        sanitizeUrl(payload, context),
        null,
        `Expected sanitizeUrl(${JSON.stringify(payload)}, "${context}") to return null`,
      );
      assert.equal(
        isSafeUrl(payload, context),
        false,
        `Expected isSafeUrl(${JSON.stringify(payload)}, "${context}") to be false`,
      );
    }
  }
});

test("context allowlist enforcement for link, media, and embed", () => {
  // mailto: passes link, fails media and embed
  assert.equal(sanitizeUrl("mailto:hi@example.com", "link"), "mailto:hi@example.com");
  assert.equal(isSafeUrl("mailto:hi@example.com"), true);
  assert.equal(isSafeUrl("mailto:hi@example.com", "media"), false);
  assert.equal(isSafeUrl("mailto:hi@example.com", "embed"), false);
  assert.equal(isSafeUrl("mailto:", "link"), false);

  // http: passes link and media, fails embed
  assert.equal(sanitizeUrl("http://example.com/a.png", "link"), "http://example.com/a.png");
  assert.equal(sanitizeUrl("http://example.com/a.png", "media"), "http://example.com/a.png");
  assert.equal(sanitizeUrl("http://example.com/a.png", "embed"), null);

  // https: passes link, media, and embed
  const embedUrl = "https://www.openstreetmap.org/export/embed.html";
  assert.equal(sanitizeUrl(embedUrl, "embed"), embedUrl);
  assert.equal(sanitizeUrl(embedUrl, "link"), embedUrl);
  assert.equal(sanitizeUrl(embedUrl, "media"), embedUrl);
  assert.equal(sanitizeUrl(`  ${embedUrl}  `, "embed"), embedUrl);

  // Safe relative paths pass media and link, fail embed
  for (const rel of ["/assets/pic.webp", "./assets/pic.webp", "../assets/pic.webp"]) {
    assert.equal(sanitizeUrl(rel, "media"), rel);
    assert.equal(sanitizeUrl(rel, "link"), rel);
    assert.equal(sanitizeUrl(rel, "embed"), null);
  }

  // Hash fragment passes link only
  assert.equal(sanitizeUrl("#section-2", "link"), "#section-2");
  assert.equal(sanitizeUrl("#section-2", "media"), null);
  assert.equal(sanitizeUrl("#section-2", "embed"), null);
});

test("sanitizePlainText strips null bytes and unsafe controls while preserving whitespace and UTF-8 Spanish accents", () => {
  const input = "Estación\u0000 Calle 72\u0007 —\tDiseño\n¡Éxito! ¿Año nuevo?\u001B\u007F\u0085";
  const expected = "Estación Calle 72 —\tDiseño\n¡Éxito! ¿Año nuevo?";
  assert.equal(sanitizePlainText(input), expected);

  assert.equal(sanitizePlainText("Line 1\r\nLine 2\tTabbed"), "Line 1\r\nLine 2\tTabbed");
});

test("normalizeQuery strips Unicode NFD diacritics, normalizes case, and collapses whitespace", () => {
  assert.equal(normalizeQuery("Estación Norte"), "estacion norte");
  assert.equal(normalizeQuery("  B18-EXP  "), "b18-exp");
  assert.equal(normalizeQuery("ÁéÍóÚ   Üñ"), "aeiou un");
  assert.equal(normalizeQuery("Estación Norte").includes(normalizeQuery("estacion")), true);
  assert.equal(normalizeQuery("B18-EXP").includes(normalizeQuery("b18")), true);
  assert.equal(normalizeQuery(""), "");
});

test("validateCardSpec: rejects malicious or wrong-context URLs with code UNSAFE_URL and exact JSON paths", () => {
  // 1. Hero image emblem src + action href + metaStrip href + footer action href
  const badHero = validateCardSpec({
    id: "hero-xss-01",
    type: "hero",
    header: { title: "Hero" },
    emblem: {
      kind: "image",
      src: "javascript:alert(1)",
      alt: "Malicious emblem",
    },
    actions: [
      { id: "act-1", label: "Click", href: "java\tscript:alert(1)" },
    ],
    metaStrip: [
      { value: "Info", href: "//evil.com/phish" },
    ],
    footer: {
      actions: [
        { id: "act-2", label: "Footer", href: "data:text/html,<script>alert(1)</script>" },
      ],
    },
  });
  assert.equal(badHero.valid, false);
  assert.ok(badHero.errors.some((e) => e.path === "$.emblem.src" && e.code === "UNSAFE_URL"));
  assert.ok(badHero.errors.some((e) => e.path === "$.actions[0].href" && e.code === "UNSAFE_URL"));
  assert.ok(
    badHero.errors.some((e) => e.path === "$.metaStrip[0].href" && e.code === "UNSAFE_URL"),
  );
  assert.ok(
    badHero.errors.some((e) => e.path === "$.footer.actions[0].href" && e.code === "UNSAFE_URL"),
  );

  // 2. Gallery item src (mailto and javascript blocked in media context)
  const badGallery = validateCardSpec({
    id: "gallery-xss-01",
    type: "gallery",
    header: { title: "Gallery" },
    items: [
      { id: "g-1", src: "mailto:hi@example.com", alt: "Disallowed media scheme" },
      { id: "g-2", src: "vbscript:msgbox(1)", alt: "XSS" },
    ],
  });
  assert.equal(badGallery.valid, false);
  assert.ok(badGallery.errors.some((e) => e.path === "$.items[0].src" && e.code === "UNSAFE_URL"));
  assert.ok(badGallery.errors.some((e) => e.path === "$.items[1].src" && e.code === "UNSAFE_URL"));

  // 3. Map embedUrl (must be https:) and externalUrl + waypoints
  const badMap = validateCardSpec({
    id: "map-xss-01",
    type: "map",
    header: { title: "Map" },
    place: "Bogota",
    lat: 4.5981,
    lng: -74.076,
    externalUrl: "file:///etc/passwd",
    embedUrl: "http://www.openstreetmap.org/export/embed.html",
    waypoints: [
      {
        id: "wp-1",
        label: "Point 1",
        lat: 4.6,
        lng: -74.07,
        externalUrl: "javascript:void(0)",
        embedUrl: "/relative/embed",
      },
    ],
  });
  assert.equal(badMap.valid, false);
  assert.ok(badMap.errors.some((e) => e.path === "$.externalUrl" && e.code === "UNSAFE_URL"));
  assert.ok(badMap.errors.some((e) => e.path === "$.embedUrl" && e.code === "UNSAFE_URL"));
  assert.ok(
    badMap.errors.some((e) => e.path === "$.waypoints[0].externalUrl" && e.code === "UNSAFE_URL"),
  );
  assert.ok(
    badMap.errors.some((e) => e.path === "$.waypoints[0].embedUrl" && e.code === "UNSAFE_URL"),
  );
});
