import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CARD_SLOT_NAMES,
  CARD_STANDARD_SLOT_NAMES,
  validateCardSpec,
} from "../dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const schemaPath = resolve(__dirname, "..", "schemas", "v1", "card.schema.json");

function makeHeroCard(extra = {}) {
  return {
    id: "hero-slots-01",
    type: "hero",
    header: { title: "Hero Card" },
    ...extra,
  };
}

function makeMapCard(extra = {}) {
  return {
    id: "map-slots-01",
    type: "map",
    header: { title: "Map Card" },
    place: "Plaza de Bolivar",
    lat: 4.5981,
    lng: -74.076,
    ...extra,
  };
}

test("accepts valid named slots on standard archetypes and map-canvas on map cards", () => {
  const heroRes = validateCardSpec(
    makeHeroCard({
      slots: {
        "header-actions": "hero-toolbar",
        "body-inject": "hero_custom_body-01",
        footer: "hero-footer-slot",
      },
    }),
  );
  assert.equal(heroRes.valid, true, JSON.stringify(heroRes.errors));

  const mapRes = validateCardSpec(
    makeMapCard({
      slots: {
        "header-actions": "map-tools",
        "body-inject": "map-overlay",
        footer: "map-attribution",
        "map-canvas": "leaflet-canvas-01",
      },
    }),
  );
  assert.equal(mapRes.valid, true, JSON.stringify(mapRes.errors));

  // Empty slots object is valid
  const emptySlotsRes = validateCardSpec(makeHeroCard({ slots: {} }));
  assert.equal(emptySlotsRes.valid, true);

  // Boundary lengths: 1 char and 64 chars pass
  assert.equal(
    validateCardSpec(makeHeroCard({ slots: { footer: "A" } })).valid,
    true,
  );
  assert.equal(
    validateCardSpec(makeHeroCard({ slots: { footer: `a${"z".repeat(63)}` } })).valid,
    true,
  );
});

test("rejects unknown slot keys with exact JSON path", () => {
  const res = validateCardSpec(
    makeHeroCard({
      slots: {
        "header-actions": "valid-id",
        sidebar: "not-allowed",
        "extra-slot": "also-not-allowed",
      },
    }),
  );

  assert.equal(res.valid, false);
  assert.ok(
    res.errors.some(
      (e) => e.path === "$.slots.sidebar" && e.field === "sidebar" && e.code === "UNKNOWN_PROPERTY",
    ),
  );
  assert.ok(
    res.errors.some(
      (e) =>
        e.path === "$.slots.extra-slot" &&
        e.field === "extra-slot" &&
        e.code === "UNKNOWN_PROPERTY",
    ),
  );
});

test('rejects "map-canvas" on non-map archetypes with exact path "$.slots.map-canvas"', () => {
  const nonMapCards = [
    makeHeroCard({ slots: { "map-canvas": "custom-canvas" } }),
    {
      id: "gallery-01",
      type: "gallery",
      header: { title: "Gallery" },
      items: [{ id: "img-1", src: "/assets/a.webp", alt: "Photo" }],
      slots: { "map-canvas": "custom-canvas" },
    },
    {
      id: "telemetry-01",
      type: "telemetry",
      header: { title: "Telemetry" },
      slots: { "map-canvas": "custom-canvas" },
    },
  ];

  for (const card of nonMapCards) {
    const res = validateCardSpec(card);
    assert.equal(res.valid, false, `Expected ${card.type} to reject map-canvas`);
    assert.ok(
      res.errors.some(
        (e) =>
          e.path === "$.slots.map-canvas" &&
          e.field === "map-canvas" &&
          e.code === "INVALID_SLOT",
      ),
      `Expected INVALID_SLOT at $.slots.map-canvas for ${card.type}, got ${JSON.stringify(res.errors)}`,
    );
  }
});

test("rejects invalid, empty, over-length, and non-string slot identifiers", () => {
  // Non-object slots container
  for (const badSlots of [null, [], "footer", 123]) {
    const res = validateCardSpec(makeHeroCard({ slots: badSlots }));
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.path === "$.slots" && e.code === "INVALID_TYPE"));
  }

  // Empty and whitespace-only values
  for (const emptyId of ["", "   "]) {
    const res = validateCardSpec(makeHeroCard({ slots: { footer: emptyId } }));
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.path === "$.slots.footer" && e.code === "EMPTY_STRING"));
  }

  // Non-string slot identifier
  const nonStringRes = validateCardSpec(makeHeroCard({ slots: { "body-inject": 42 } }));
  assert.equal(nonStringRes.valid, false);
  assert.ok(
    nonStringRes.errors.some((e) => e.path === "$.slots.body-inject" && e.code === "INVALID_TYPE"),
  );

  // Pattern violations and 65-char overflow
  for (const badId of [
    "-leading-dash",
    "_leading_underscore",
    "has space",
    "bad/slash",
    "bad.dot",
    `a${"b".repeat(64)}`,
  ]) {
    const res = validateCardSpec(makeMapCard({ slots: { "map-canvas": badId } }));
    assert.equal(res.valid, false, `Expected "${badId}" to fail pattern check`);
    assert.ok(
      res.errors.some((e) => e.path === "$.slots.map-canvas" && e.code === "INVALID_PATTERN"),
      `Expected INVALID_PATTERN for "${badId}", got ${JSON.stringify(res.errors)}`,
    );
  }
});

test("card.schema.json slot definitions stay aligned with runtime slot constants", () => {
  const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
  const standardKeys = Object.keys(schema.$defs.CardSlots.properties);
  const mapKeys = Object.keys(schema.$defs.MapCardSlots.properties);

  assert.deepEqual(standardKeys, [...CARD_STANDARD_SLOT_NAMES]);
  assert.deepEqual(mapKeys, [...CARD_SLOT_NAMES]);
  assert.equal(schema.$defs.CardSlots.additionalProperties, false);
  assert.equal(schema.$defs.MapCardSlots.additionalProperties, false);
  assert.equal(schema.$defs.MapCard.properties.slots.$ref, "#/$defs/MapCardSlots");
  assert.equal(schema.$defs.HeroCard.properties.slots.$ref, "#/$defs/CardSlots");
});
