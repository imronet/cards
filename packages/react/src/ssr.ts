import {
  DECK_ACCENTS,
  DECK_CANVAS_MODES,
  DECK_DENSITIES,
  DECK_THEMES,
  LOCALE_KEY_PATTERN,
} from "@cards/core";
import type {
  DeckAccent,
  DeckCanvas,
  DeckDensity,
  DeckTheme,
} from "@cards/core";

export interface CardsRootDefaults {
  theme?: DeckTheme | undefined;
  accent?: DeckAccent | undefined;
  density?: DeckDensity | undefined;
  canvas?: DeckCanvas | undefined;
  locale?: string | undefined;
}

export interface CardsRootAttributesInput {
  theme?: string | null | undefined;
  accent?: string | null | undefined;
  density?: string | null | undefined;
  canvas?: string | null | undefined;
  locale?: string | null | undefined;
  defaults?: CardsRootDefaults | undefined;
  allowedLocales?: readonly string[] | undefined;
}

export interface CardsRootAttributes {
  "data-cards-theme": DeckTheme;
  "data-cards-accent": DeckAccent;
  "data-cards-density": DeckDensity;
  "data-cards-canvas": DeckCanvas;
  "data-cards-locale": string;
  lang: string;
}

function pickFromAllowlist<T extends string>(
  raw: string | null | undefined,
  allowlist: readonly T[],
  fallback: T,
): T {
  if (typeof raw !== "string") {
    return fallback;
  }
  const normalized = raw.trim().toLowerCase();
  return (allowlist as readonly string[]).includes(normalized)
    ? (normalized as T)
    : fallback;
}

function normalizeLocale(raw: string | null | undefined): string | null {
  if (typeof raw !== "string") {
    return null;
  }
  const trimmed = raw.trim().replace(/_/g, "-");
  if (trimmed.length === 0) {
    return null;
  }

  const parts = trimmed.split("-");
  if (parts.length === 1) {
    const base = (parts[0] ?? "").toLowerCase();
    return LOCALE_KEY_PATTERN.test(base) ? base : null;
  }
  if (parts.length === 2) {
    const base = (parts[0] ?? "").toLowerCase();
    const region = (parts[1] ?? "").toUpperCase();
    const candidate = `${base}-${region}`;
    return LOCALE_KEY_PATTERN.test(candidate) ? candidate : null;
  }
  return null;
}

function resolveLocale(
  raw: string | null | undefined,
  fallbackRaw: string | undefined,
  allowedLocales: readonly string[] | undefined,
): string {
  const normalizedAllowed = allowedLocales
    ?.map((entry) => normalizeLocale(entry))
    .filter((entry): entry is string => entry !== null);

  const normalizedFallback = normalizeLocale(fallbackRaw) ?? "en";
  const safeFallback =
    normalizedAllowed && normalizedAllowed.length > 0
      ? normalizedAllowed.includes(normalizedFallback)
        ? normalizedFallback
        : (normalizedAllowed[0] ?? "en")
      : normalizedFallback;

  const candidate = normalizeLocale(raw);
  if (candidate === null) {
    return safeFallback;
  }

  if (normalizedAllowed && normalizedAllowed.length > 0) {
    if (normalizedAllowed.includes(candidate)) {
      return candidate;
    }
    const base = candidate.split("-")[0];
    if (base && normalizedAllowed.includes(base)) {
      return base;
    }
    return safeFallback;
  }

  return candidate;
}

export function getCardsRootAttributes(
  input: CardsRootAttributesInput = {},
): CardsRootAttributes {
  const defaults = input.defaults;
  const defaultTheme = pickFromAllowlist(defaults?.theme, DECK_THEMES, "dark");
  const defaultAccent = pickFromAllowlist(defaults?.accent, DECK_ACCENTS, "signal");
  const defaultDensity = pickFromAllowlist(defaults?.density, DECK_DENSITIES, "comfortable");
  const defaultCanvas = pickFromAllowlist(defaults?.canvas, DECK_CANVAS_MODES, "fluid");

  const theme = pickFromAllowlist(input.theme, DECK_THEMES, defaultTheme);
  const accent = pickFromAllowlist(input.accent, DECK_ACCENTS, defaultAccent);
  const density = pickFromAllowlist(input.density, DECK_DENSITIES, defaultDensity);
  const canvas = pickFromAllowlist(input.canvas, DECK_CANVAS_MODES, defaultCanvas);
  const locale = resolveLocale(input.locale, defaults?.locale, input.allowedLocales);

  return {
    "data-cards-theme": theme,
    "data-cards-accent": accent,
    "data-cards-density": density,
    "data-cards-canvas": canvas,
    "data-cards-locale": locale,
    lang: locale,
  };
}
