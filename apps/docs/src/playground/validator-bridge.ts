import { validateCardSpec, validateDeckSpec } from "@cards/core";
import type { CardSpec, DeckSpec } from "@cards/core";

export type PlaygroundSchemaKind = "deck" | "card";

export interface PlaygroundDiagnostic {
  path: string;
  code: string;
  message: string;
}

export type PlaygroundValidationResult =
  | {
      ok: true;
      kind: "deck";
      spec: DeckSpec;
    }
  | {
      ok: true;
      kind: "card";
      spec: CardSpec;
    }
  | {
      ok: false;
      kind: PlaygroundSchemaKind | "unknown";
      stage: "syntax" | "schema";
      errors: PlaygroundDiagnostic[];
    };

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function formatSyntaxError(rawJson: string, err: unknown): PlaygroundDiagnostic {
  const rawMessage = err instanceof Error ? err.message : "Invalid JSON syntax.";
  const posMatch = /position\s+(\d+)/i.exec(rawMessage);
  if (posMatch) {
    const offset = Number.parseInt(posMatch[1] ?? "0", 10);
    if (Number.isFinite(offset) && offset >= 0 && offset <= rawJson.length) {
      const before = rawJson.slice(0, offset);
      const lines = before.split(/\r?\n/);
      const line = lines.length;
      const column = (lines[lines.length - 1]?.length ?? 0) + 1;
      return {
        path: `line ${line}, col ${column}`,
        code: "JSON_SYNTAX_ERROR",
        message: rawMessage,
      };
    }
  }

  const lineColMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(rawMessage);
  if (lineColMatch) {
    return {
      path: `line ${lineColMatch[1]}, col ${lineColMatch[2]}`,
      code: "JSON_SYNTAX_ERROR",
      message: rawMessage,
    };
  }

  return {
    path: "$",
    code: "JSON_SYNTAX_ERROR",
    message: rawMessage,
  };
}

export function detectSpecKind(parsed: unknown): PlaygroundSchemaKind {
  if (
    isPlainRecord(parsed) &&
    Object.prototype.hasOwnProperty.call(parsed, "layout")
  ) {
    return "deck";
  }
  return "card";
}

export function parseAndValidatePlaygroundInput(
  rawJson: string,
): PlaygroundValidationResult {
  const trimmed = rawJson.trim();
  if (trimmed.length === 0) {
    return {
      ok: false,
      kind: "unknown",
      stage: "syntax",
      errors: [
        {
          path: "$",
          code: "EMPTY_INPUT",
          message: "Editor input is empty. Provide a valid CardSpec or DeckSpec JSON object.",
        },
      ],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    return {
      ok: false,
      kind: "unknown",
      stage: "syntax",
      errors: [formatSyntaxError(rawJson, err)],
    };
  }

  if (!isPlainRecord(parsed)) {
    return {
      ok: false,
      kind: "unknown",
      stage: "schema",
      errors: [
        {
          path: "$",
          code: "INVALID_TYPE",
          message: "Root JSON value must be an object (CardSpec or DeckSpec).",
        },
      ],
    };
  }

  const kind = detectSpecKind(parsed);

  if (kind === "deck") {
    const result = validateDeckSpec(parsed);
    if (result.valid) {
      return {
        ok: true,
        kind: "deck",
        spec: result.value,
      };
    }
    return {
      ok: false,
      kind: "deck",
      stage: "schema",
      errors: result.errors.map((error) => ({
        path: error.path,
        code: error.code,
        message: error.message,
      })),
    };
  }

  const result = validateCardSpec(parsed);
  if (result.valid) {
    return {
      ok: true,
      kind: "card",
      spec: result.value,
    };
  }
  return {
    ok: false,
    kind: "card",
    stage: "schema",
    errors: result.errors.map((error) => ({
      path: error.path,
      code: error.code,
      message: error.message,
    })),
  };
}

export interface SpecStats {
  cardCount: number;
  zoneCount: number;
}

export function getSpecStats(
  spec: CardSpec | DeckSpec,
  kind: PlaygroundSchemaKind,
): SpecStats {
  if (kind === "card") {
    return { cardCount: 1, zoneCount: 0 };
  }
  const deck = spec as DeckSpec;
  if (deck.layout === "workspace-65-35") {
    return {
      cardCount: deck.zones.primary.length + deck.zones.secondary.length,
      zoneCount: 2,
    };
  }
  return {
    cardCount: deck.cards.length,
    zoneCount: 1,
  };
}
