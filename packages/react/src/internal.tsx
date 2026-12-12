import {
  resolveLocalizedText,
  sanitizePlainText,
  sanitizeUrl,
} from "@cards/core";
import type {
  CardAction,
  CardBadge,
  CardStatus,
  LocalizedText,
  UrlSanitizationContext,
} from "@cards/core";
import type { ReactNode } from "react";
import type { CardSlotMap } from "./types.js";

const HTTP_URL_RE = /^https?:\/\//i;

const ICON_PATHS = {
  chevron: "M4 6l4 4 4-4",
  plus: "M3 8h10M8 3v10",
  close: "M3.5 3.5l9 9M12.5 3.5l-9 9",
  external: "M6 3h7v7M13 3L3.5 12.5",
  upload: "M8 10V2.5M4.5 6 8 2.5 11.5 6M3 10v3.5h10V10",
} as const;

export type CardsIconKind = keyof typeof ICON_PATHS;

export const WEEKDAYS_EN: readonly string[] = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
export const WEEKDAYS_ES: readonly string[] = ["DOM", "LUN", "MAR", "MIE", "JUE", "VIE", "SAB"];

export function cx(...parts: ReadonlyArray<string | false | null | undefined>): string {
  const out: string[] = [];
  for (const part of parts) {
    if (part && part.trim().length > 0) {
      out.push(part.trim());
    }
  }
  return out.join(" ");
}

export function textOf(
  value: LocalizedText,
  locale?: string,
  fallbackLocale?: string,
): string {
  return sanitizePlainText(resolveLocalizedText(value, locale, fallbackLocale));
}

export function safeUrl(
  raw: string | undefined,
  context: UrlSanitizationContext,
): string | null {
  return raw === undefined ? null : sanitizeUrl(raw, context);
}

export function externalLinkProps(href: string): {
  target?: "_blank";
  rel?: "noopener noreferrer";
} {
  return HTTP_URL_RE.test(href)
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}

export function statusDataAttr(variant?: string): string | undefined {
  return variant && variant !== "neutral" ? variant : undefined;
}

export function isSpanishLocale(locale?: string): boolean {
  return typeof locale === "string" && locale.trim().toLowerCase().startsWith("es");
}

export function formatCoords(lat: number, lng: number): string {
  return `${Math.abs(lat).toFixed(4)} ${lat >= 0 ? "N" : "S"}, ${Math.abs(lng).toFixed(4)} ${lng >= 0 ? "E" : "W"}`;
}

export function formatCalendarMonth(
  year: number,
  month: number,
  locale?: string,
): string {
  const es = isSpanishLocale(locale);
  const label = new Intl.DateTimeFormat(es ? "es" : "en", {
    month: "long",
    timeZone: "UTC",
  })
    .format(new Date(Date.UTC(year, month - 1, 1)))
    .toUpperCase();
  return `${label} ${year}`;
}

export function resolveSlotNode(
  slots: CardSlotMap | undefined,
  cardId: string | undefined,
  slotKey: string,
  declaredId?: string,
): ReactNode | undefined {
  if (!slots) {
    return undefined;
  }
  if (cardId) {
    if (declaredId && slots[`${cardId}:${declaredId}`] !== undefined) {
      return slots[`${cardId}:${declaredId}`];
    }
    if (slots[`${cardId}:${slotKey}`] !== undefined) {
      return slots[`${cardId}:${slotKey}`];
    }
  }
  if (declaredId && slots[declaredId] !== undefined) {
    return slots[declaredId];
  }
  return slots[slotKey];
}

export function CardsIcon({ kind }: { kind: CardsIconKind }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={ICON_PATHS[kind]} />
    </svg>
  );
}

export function renderCardBadge(
  badge: CardBadge,
  locale?: string,
  fallbackLocale?: string,
  key?: string | number,
) {
  return (
    <span
      key={key}
      className="cards-card__badge"
      data-cards-status={statusDataAttr(badge.variant)}
    >
      {textOf(badge.label, locale, fallbackLocale)}
    </span>
  );
}

export function renderCardStatus(
  status: CardStatus,
  locale?: string,
  fallbackLocale?: string,
) {
  return (
    <span
      className="cards-card__status"
      data-cards-status={statusDataAttr(status.variant)}
    >
      <span
        className={
          status.pulse
            ? "cards-status-dot cards-status-dot--pulse"
            : "cards-status-dot"
        }
        aria-hidden="true"
      />
      <span>{textOf(status.label, locale, fallbackLocale)}</span>
    </span>
  );
}

export function renderCardAction(
  action: CardAction,
  opts: {
    disabled: boolean;
    locale?: string | undefined;
    fallbackLocale?: string | undefined;
    onAction?: ((actionId: string) => void) | undefined;
  },
  key: string | number,
) {
  const cls =
    action.variant && action.variant !== "default"
      ? `cards-button cards-button--${action.variant}`
      : "cards-button";
  const label = textOf(action.label, opts.locale, opts.fallbackLocale);
  const isDisabled = opts.disabled || action.disabled === true;
  const href = safeUrl(action.href, "link");

  if (href && !isDisabled) {
    return (
      <a
        key={key}
        className={cls}
        href={href}
        {...externalLinkProps(href)}
        onClick={() => opts.onAction?.(action.id)}
      >
        {label}
      </a>
    );
  }

  return (
    <button
      key={key}
      type="button"
      className={cls}
      disabled={isDisabled}
      aria-disabled={isDisabled ? "true" : undefined}
      onClick={() => {
        if (!isDisabled) {
          opts.onAction?.(action.id);
        }
      }}
    >
      {label}
    </button>
  );
}
