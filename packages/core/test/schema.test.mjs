import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CARD_ARCHETYPES, CARD_SCHEMA_DRAFT, CARD_SCHEMA_ID,
  MEDIA_ASPECT_RATIOS, MEDIA_PLAYBACK_STATES, MEDIA_VARIANTS,
  STREAM_ROLES, STREAM_TOOL_STATUSES, STREAM_TURN_STATUSES,
} from "../dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");
const schemaPath = resolve(pkgRoot, "schemas", "v1", "card.schema.json");
const pkgJsonPath = resolve(pkgRoot, "package.json");

test("card.schema.json parses as valid JSON, targets Draft 2020-12, and matches runtime constants", () => {
  const raw = readFileSync(schemaPath, "utf8");
  const schema = JSON.parse(raw);

  assert.equal(schema.$schema, CARD_SCHEMA_DRAFT);
  assert.equal(schema.$id, CARD_SCHEMA_ID);
  assert.equal(schema.type, "object");
  assert.deepEqual(schema.required, ["id", "type", "header"]);

  const schemaArchetypes = schema.$defs?.CardArchetype?.enum;
  assert.ok(Array.isArray(schemaArchetypes), "Expected $defs.CardArchetype.enum array");
  assert.deepEqual(schemaArchetypes, [...CARD_ARCHETYPES]);
  assert.equal(schemaArchetypes.length, 11);
});

test("card.schema.json defines closed oneOf definitions for all 11 archetypes and all nested objects", () => {
  const schema = JSON.parse(readFileSync(schemaPath, "utf8"));

  assert.ok(Array.isArray(schema.oneOf), "Expected top-level oneOf array");
  assert.equal(schema.oneOf.length, CARD_ARCHETYPES.length);

  const constTypes = [];
  for (const branch of schema.oneOf) {
    assert.equal(typeof branch.$ref, "string");
    const defName = branch.$ref.replace("#/$defs/", "");
    const def = schema.$defs[defName];
    assert.ok(def, `Missing $defs.${defName} referenced by oneOf`);
    assert.equal(def.type, "object");
    assert.equal(
      def.additionalProperties,
      false,
      `$defs.${defName} must enforce additionalProperties: false`,
    );
    constTypes.push(def.properties.type.const);
  }

  assert.deepEqual(constTypes, [...CARD_ARCHETYPES]);

  // Verify every object schema in $defs enforces additionalProperties: false
  for (const [name, def] of Object.entries(schema.$defs)) {
    if (def && typeof def === "object" && def.type === "object") {
      assert.equal(
        def.additionalProperties,
        false,
        `$defs.${name} must enforce additionalProperties: false`,
      );
    }
  }
});

test("@cards/core package.json cleanly exports ./schemas/v1/card.schema.json", () => {
  const pkg = JSON.parse(readFileSync(pkgJsonPath, "utf8"));

  assert.equal(pkg.exports["./schemas/v1/card.schema.json"], "./schemas/v1/card.schema.json");
  assert.equal(
    pkg.publishConfig.exports["./schemas/v1/card.schema.json"],
    "./schemas/v1/card.schema.json",
  );
  assert.ok(pkg.files.includes("schemas"), "package.json files must include schemas/");

  // Verify zero runtime dependencies invariant (AGENTS.md Rule 2)
  assert.equal(pkg.dependencies, undefined, "@cards/core must have zero runtime dependencies");
});

test("table schema requires at least one column and accepts an empty row set", () => {
  const { $defs } = JSON.parse(readFileSync(schemaPath, "utf8"));
  assert.deepEqual($defs.TableCard.required, ["id", "type", "header", "columns", "rows"]);
  const { columns, rows } = $defs.TableCard.properties;
  assert.equal(columns.minItems, 1);
  assert.equal(rows.minItems ?? 0, 0);
  assert.equal(columns.uniqueItems, true);
  assert.equal(rows.uniqueItems, true);
  assert.deepEqual($defs.TableCellValue.oneOf, [
    { $ref: "#/$defs/LocalizedText" },
    { $ref: "#/$defs/TableCellObject" },
  ]);
  assert.equal($defs.TableCellObject.properties.text.$ref, "#/$defs/LocalizedText");
});

test("media schema matches runtime enums and declares its required fields, defaults, and item limit", () => {
  const { $defs } = JSON.parse(readFileSync(schemaPath, "utf8"));
  const { variant, aspectRatio, maxItems, items } = $defs.MediaCard.properties;
  assert.deepEqual($defs.MediaCard.required, ["id", "type", "header", "items"]);
  assert.deepEqual($defs.MediaItem.required, ["id", "title"]);
  assert.deepEqual(variant, { enum: [...MEDIA_VARIANTS], default: "grid-2x2" });
  assert.deepEqual(aspectRatio, { enum: [...MEDIA_ASPECT_RATIOS], default: "1:1" });
  assert.deepEqual($defs.MediaItem.properties.playbackState.enum, [...MEDIA_PLAYBACK_STATES]);
  assert.deepEqual(maxItems, { type: "integer", minimum: 1 });
  assert.equal(items.items.$ref, "#/$defs/MediaItem");
  assert.equal(items.uniqueItems, true);
});

test("stream schema matches runtime enums and restricts grounded cards to the ten prior archetypes", () => {
  const { oneOf, $defs } = JSON.parse(readFileSync(schemaPath, "utf8"));
  assert.deepEqual($defs.StreamCard.required, ["id", "type", "header", "turns"]);
  assert.deepEqual($defs.StreamTurn.required, ["id", "role", "content"]);
  assert.deepEqual($defs.StreamToolEvent.required, ["id", "label", "status"]);
  assert.deepEqual($defs.StreamTurn.properties.role.enum, [...STREAM_ROLES]);
  assert.deepEqual($defs.StreamTurn.properties.status.enum, [...STREAM_TURN_STATUSES]);
  assert.deepEqual($defs.StreamToolEvent.properties.status.enum, [...STREAM_TOOL_STATUSES]);
  assert.equal($defs.StreamTurn.properties.groundedCards.items.$ref, "#/$defs/GroundedCard");
  assert.deepEqual($defs.GroundedCard.oneOf, oneOf.filter(({ $ref }) => $ref !== "#/$defs/StreamCard"));
});
