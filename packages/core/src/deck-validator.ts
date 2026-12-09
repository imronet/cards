import {
  CARD_ID_PATTERN,
  DECK_ACCENTS,
  DECK_CANVAS_MODES,
  DECK_COLUMN_HINTS,
  DECK_DENSITIES,
  DECK_LAYOUTS,
  DECK_PACKING_MODES,
  DECK_THEMES,
  LOCALE_KEY_PATTERN,
} from "./types.js";
import type {
  DeckLayout,
  DeckSpec,
  DeckValidationError,
  DeckValidationErrorCode,
  DeckValidationResult,
} from "./types.js";
import { validateCardSpec } from "./validator.js";

type JsonObject = Record<string, unknown>;

const DECK_BASE_KEYS = [
  "$schema",
  "id",
  "layout",
  "title",
  "description",
  "canvas",
  "theme",
  "accent",
  "density",
  "locale",
  "fallbackLocale",
  "packing",
  "columns",
] as const;

const WORKSPACE_DECK_ALLOWED_KEYS = new Set<string>([...DECK_BASE_KEYS, "zones"]);
const FLAT_DECK_ALLOWED_KEYS = new Set<string>([...DECK_BASE_KEYS, "cards"]);
const FALLBACK_DECK_ALLOWED_KEYS = new Set<string>([...DECK_BASE_KEYS, "zones", "cards"]);
const DECK_ZONES_ALLOWED_KEYS = new Set<string>(["primary", "secondary"]);

function isPlainObject(value: unknown): value is JsonObject {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasOwn(obj: JsonObject, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function joinPath(base: string, key: string): string {
  return `${base}.${key}`;
}

function joinIndex(base: string, index: number): string {
  return `${base}[${index}]`;
}

function prefixNestedPath(basePath: string, nestedPath: string): string {
  if (nestedPath === "$") {
    return basePath;
  }
  if (nestedPath.startsWith("$")) {
    return `${basePath}${nestedPath.slice(1)}`;
  }
  return `${basePath}.${nestedPath}`;
}

function pushError(
  errors: DeckValidationError[],
  path: string,
  field: string,
  code: DeckValidationErrorCode,
  message: string,
): void {
  errors.push({ path, field, code, message });
}

function checkUnknownProperties(
  obj: JsonObject,
  allowed: ReadonlySet<string>,
  basePath: string,
  errors: DeckValidationError[],
): void {
  const keys = Object.keys(obj).sort();
  for (const key of keys) {
    if (!allowed.has(key)) {
      pushError(
        errors,
        joinPath(basePath, key),
        key,
        "UNKNOWN_PROPERTY",
        `Unknown property "${key}".`,
      );
    }
  }
}

function checkNonEmptyString(
  obj: JsonObject,
  key: string,
  basePath: string,
  required: boolean,
  errors: DeckValidationError[],
): string | undefined {
  const path = joinPath(basePath, key);
  if (!hasOwn(obj, key)) {
    if (required) {
      pushError(errors, path, key, "REQUIRED_FIELD", `Missing required string "${key}".`);
    }
    return undefined;
  }

  const val = obj[key];
  if (typeof val !== "string") {
    pushError(errors, path, key, "INVALID_TYPE", `Expected "${key}" to be a string.`);
    return undefined;
  }

  if (val.trim().length === 0) {
    pushError(errors, path, key, "EMPTY_STRING", `Expected "${key}" to be a non-empty string.`);
    return undefined;
  }

  return val;
}

function checkEnum<T extends string>(
  obj: JsonObject,
  key: string,
  allowed: readonly T[],
  basePath: string,
  required: boolean,
  errors: DeckValidationError[],
): T | undefined {
  const path = joinPath(basePath, key);
  if (!hasOwn(obj, key)) {
    if (required) {
      pushError(errors, path, key, "REQUIRED_FIELD", `Missing required field "${key}".`);
    }
    return undefined;
  }

  const val = obj[key];
  if (typeof val !== "string") {
    pushError(errors, path, key, "INVALID_TYPE", `Expected "${key}" to be a string.`);
    return undefined;
  }

  if (!(allowed as readonly string[]).includes(val)) {
    pushError(
      errors,
      path,
      key,
      "INVALID_ENUM",
      `Invalid value "${val}" for "${key}". Expected one of: ${allowed.join(", ")}.`,
    );
    return undefined;
  }

  return val as T;
}

function checkLocaleTag(
  obj: JsonObject,
  key: string,
  basePath: string,
  errors: DeckValidationError[],
): void {
  if (!hasOwn(obj, key)) {
    return;
  }
  const path = joinPath(basePath, key);
  const val = obj[key];
  if (typeof val !== "string") {
    pushError(errors, path, key, "INVALID_TYPE", `Expected "${key}" to be a string.`);
    return;
  }
  if (!LOCALE_KEY_PATTERN.test(val)) {
    pushError(
      errors,
      path,
      key,
      "INVALID_LOCALE",
      `Invalid locale tag "${val}" for "${key}". Expected BCP-47 short tag (e.g. "en", "es", "en-US").`,
    );
  }
}

function checkLocalizedText(
  obj: JsonObject,
  key: string,
  basePath: string,
  errors: DeckValidationError[],
): void {
  if (!hasOwn(obj, key)) {
    return;
  }

  const path = joinPath(basePath, key);
  const val = obj[key];

  if (typeof val === "string") {
    if (val.trim().length === 0) {
      pushError(errors, path, key, "EMPTY_STRING", `Expected "${key}" to be a non-empty string.`);
    }
    return;
  }

  if (!isPlainObject(val)) {
    pushError(
      errors,
      path,
      key,
      "INVALID_TYPE",
      `Expected "${key}" to be a non-empty string or a localized text map.`,
    );
    return;
  }

  const localeKeys = Object.keys(val).sort();
  if (localeKeys.length === 0) {
    pushError(
      errors,
      path,
      key,
      "EMPTY_LOCALIZED_TEXT",
      `Expected "${key}" localized text map to contain at least one locale entry.`,
    );
    return;
  }

  for (const localeKey of localeKeys) {
    const entryPath = joinPath(path, localeKey);
    if (!LOCALE_KEY_PATTERN.test(localeKey)) {
      pushError(
        errors,
        entryPath,
        localeKey,
        "INVALID_LOCALE",
        `Invalid locale key "${localeKey}" in "${key}".`,
      );
      continue;
    }

    const localizedVal = val[localeKey];
    if (typeof localizedVal !== "string") {
      pushError(
        errors,
        entryPath,
        localeKey,
        "INVALID_TYPE",
        `Expected localized value for "${localeKey}" to be a string.`,
      );
    } else if (localizedVal.trim().length === 0) {
      pushError(
        errors,
        entryPath,
        localeKey,
        "EMPTY_STRING",
        `Expected localized value for "${localeKey}" to be a non-empty string.`,
      );
    }
  }
}

function checkColumns(
  obj: JsonObject,
  basePath: string,
  errors: DeckValidationError[],
): void {
  if (!hasOwn(obj, "columns")) {
    return;
  }
  const path = joinPath(basePath, "columns");
  const val = obj.columns;
  if (typeof val !== "number" || Number.isNaN(val) || !Number.isFinite(val)) {
    pushError(errors, path, "columns", "INVALID_TYPE", 'Expected "columns" to be an integer.');
    return;
  }
  if (!Number.isInteger(val)) {
    pushError(errors, path, "columns", "INVALID_INTEGER", 'Expected "columns" to be an integer.');
    return;
  }
  if (!(DECK_COLUMN_HINTS as readonly number[]).includes(val)) {
    pushError(
      errors,
      path,
      "columns",
      "INVALID_ENUM",
      `Invalid value "${val}" for "columns". Expected one of: ${DECK_COLUMN_HINTS.join(", ")}.`,
    );
  }
}

function validateCardArray(
  arr: unknown,
  field: string,
  basePath: string,
  minItems: number,
  seenCardIds: Set<string>,
  errors: DeckValidationError[],
): void {
  const path = joinPath(basePath, field);
  if (!Array.isArray(arr)) {
    pushError(errors, path, field, "INVALID_TYPE", `Expected "${field}" to be an array.`);
    return;
  }

  if (arr.length < minItems) {
    pushError(
      errors,
      path,
      field,
      "EMPTY_ARRAY",
      `Expected "${field}" to contain at least ${minItems} card(s).`,
    );
    return;
  }

  for (let i = 0; i < arr.length; i += 1) {
    const item: unknown = arr[i];
    const itemPath = joinIndex(path, i);
    const cardResult = validateCardSpec(item);

    if (!cardResult.valid) {
      for (const cardError of cardResult.errors) {
        pushError(
          errors,
          prefixNestedPath(itemPath, cardError.path),
          cardError.field,
          cardError.code,
          cardError.message,
        );
      }
    }

    if (isPlainObject(item) && typeof item.id === "string" && item.id.trim().length > 0) {
      if (seenCardIds.has(item.id)) {
        pushError(
          errors,
          joinPath(itemPath, "id"),
          "id",
          "DUPLICATE_CARD_ID",
          `Duplicate card id "${item.id}" within deck.`,
        );
      } else {
        seenCardIds.add(item.id);
      }
    }
  }
}

export function validateDeckSpec(input: unknown): DeckValidationResult {
  const errors: DeckValidationError[] = [];

  if (!isPlainObject(input)) {
    pushError(errors, "$", "$", "INVALID_TYPE", "DeckSpec must be a plain JSON object.");
    return { valid: false, errors };
  }

  const layout = checkEnum<DeckLayout>(input, "layout", DECK_LAYOUTS, "$", true, errors);

  const allowedRootKeys =
    layout === "workspace-65-35"
      ? WORKSPACE_DECK_ALLOWED_KEYS
      : layout === "bento" || layout === "stack"
        ? FLAT_DECK_ALLOWED_KEYS
        : FALLBACK_DECK_ALLOWED_KEYS;

  checkUnknownProperties(input, allowedRootKeys, "$", errors);

  checkNonEmptyString(input, "$schema", "$", false, errors);

  const id = checkNonEmptyString(input, "id", "$", true, errors);
  if (id !== undefined && !CARD_ID_PATTERN.test(id)) {
    pushError(
      errors,
      "$.id",
      "id",
      "INVALID_PATTERN",
      `Invalid deck id "${id}". Must match ${CARD_ID_PATTERN.source}.`,
    );
  }

  checkLocalizedText(input, "title", "$", errors);
  checkLocalizedText(input, "description", "$", errors);
  checkEnum(input, "canvas", DECK_CANVAS_MODES, "$", false, errors);
  checkEnum(input, "theme", DECK_THEMES, "$", false, errors);
  checkEnum(input, "accent", DECK_ACCENTS, "$", false, errors);
  checkEnum(input, "density", DECK_DENSITIES, "$", false, errors);
  checkLocaleTag(input, "locale", "$", errors);
  checkLocaleTag(input, "fallbackLocale", "$", errors);
  checkEnum(input, "packing", DECK_PACKING_MODES, "$", false, errors);
  checkColumns(input, "$", errors);

  const seenCardIds = new Set<string>();

  if (layout === "workspace-65-35") {
    if (!hasOwn(input, "zones")) {
      pushError(
        errors,
        "$.zones",
        "zones",
        "REQUIRED_FIELD",
        'Missing required field "zones" for layout "workspace-65-35".',
      );
    } else {
      const zones = input.zones;
      if (!isPlainObject(zones)) {
        pushError(errors, "$.zones", "zones", "INVALID_TYPE", 'Expected "zones" to be an object.');
      } else {
        checkUnknownProperties(zones, DECK_ZONES_ALLOWED_KEYS, "$.zones", errors);

        if (!hasOwn(zones, "primary")) {
          pushError(
            errors,
            "$.zones.primary",
            "primary",
            "REQUIRED_FIELD",
            'Missing required field "primary" in "zones".',
          );
        } else {
          validateCardArray(zones.primary, "primary", "$.zones", 1, seenCardIds, errors);
        }

        if (!hasOwn(zones, "secondary")) {
          pushError(
            errors,
            "$.zones.secondary",
            "secondary",
            "REQUIRED_FIELD",
            'Missing required field "secondary" in "zones".',
          );
        } else {
          validateCardArray(zones.secondary, "secondary", "$.zones", 0, seenCardIds, errors);
        }
      }
    }
  } else if (layout === "bento" || layout === "stack") {
    if (!hasOwn(input, "cards")) {
      pushError(
        errors,
        "$.cards",
        "cards",
        "REQUIRED_FIELD",
        `Missing required field "cards" for layout "${layout}".`,
      );
    } else {
      validateCardArray(input.cards, "cards", "$", 1, seenCardIds, errors);
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, value: input as unknown as DeckSpec, errors: [] };
}

export function assertDeckSpec(input: unknown): DeckSpec {
  const result = validateDeckSpec(input);
  if (!result.valid) {
    const summary = result.errors
      .map((err) => `${err.path} [${err.code}]: ${err.message}`)
      .join("; ");
    throw new Error(`Invalid DeckSpec: ${summary}`);
  }
  return result.value;
}
