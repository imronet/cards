"use client";

import type { LocalizedText, MediaAspectRatio, MediaItem, MediaPlaybackState, MediaVariant } from "@cards/core";
import type { ReactNode } from "react";
import type { SharedArchetypeCardProps } from "./archetypes.js";
import { cx, externalLinkProps, isSpanishLocale, safeUrl, statusDataAttr, textOf } from "./internal.js";
import { CardsCard } from "./primitives.js";

export interface CardsMediaGridProps extends SharedArchetypeCardProps {
  items: readonly MediaItem[];
  variant?: MediaVariant | undefined;
  aspectRatio?: MediaAspectRatio | undefined;
  maxItems?: number | undefined;
  onPlayToggle?: ((item: MediaItem) => void) | undefined;
  onItemAction?: ((item: MediaItem) => void) | undefined;
  renderPlayControl?: ((item: MediaItem) => ReactNode) | undefined;
  renderItemActions?: ((item: MediaItem) => ReactNode) | undefined;
}

const coverShapes: Record<MediaAspectRatio, string> = {
  "1:1": "square",
  "2:3": "poster",
  "16:9": "wide",
};

const playbackPaths: Record<MediaPlaybackState, string> = {
  idle: "M5 3l8 5-8 5z",
  loading: "M3 8a5 5 0 1 1 5 5",
  playing: "M6 3v10m4-10v10",
};

export function CardsMediaGrid({
  items,
  variant = "grid-2x2",
  aspectRatio = "1:1",
  maxItems,
  onPlayToggle,
  onItemAction,
  renderPlayControl,
  renderItemActions,
  className,
  ...cardProps
}: CardsMediaGridProps) {
  const { locale, fallbackLocale, state } = cardProps;
  const t = (value: LocalizedText) => textOf(value, locale, fallbackLocale);
  const es = isSpanishLocale(locale ?? fallbackLocale);
  const disabled = state === "disabled";
  const shown = maxItems === undefined ? items : items.slice(0, maxItems);

  return (
    <CardsCard {...cardProps} archetype="media" className={cx("cards-media--" + variant, className)}>
      <ul className="cards-media__items" role="list">
        {shown.map((item) => {
          const title = t(item.title);
          const cover = safeUrl(item.coverUrl, "media");
          const href = disabled ? null : safeUrl(item.externalUrl, "link");
          const playback = item.playbackState ?? "idle";
          const actionLabel = item.actionLabel === undefined
            ? (href ? (es ? "Abrir" : "Open") : (es ? "Detalles" : "Details"))
            : t(item.actionLabel);
          const actionName = item.actionLabel === undefined ? actionLabel + " " + title : undefined;
          return (
            <li className="cards-media__item" key={item.id}>
              <div className={"cards-media__cover cards-media__cover--" + coverShapes[aspectRatio]}>
                {cover && (
                  <img src={cover} alt={item.coverAlt === undefined ? "" : t(item.coverAlt)} loading="lazy" />
                )}
              </div>
              <div className="cards-media__info">
                <p className="cards-media__title">{title}</p>
                {item.subtitle !== undefined && <p className="cards-media__subtitle">{t(item.subtitle)}</p>}
                {item.meta !== undefined && <p className="cards-media__meta">{t(item.meta)}</p>}
                {item.badge && (
                  <span className="cards-card__badge cards-media__badge" data-cards-status={statusDataAttr(item.badge.variant)}>
                    {t(item.badge.label)}
                  </span>
                )}
              </div>
              <div className="cards-media__actions">
                {renderPlayControl ? renderPlayControl(item) : item.playable && (
                  <button
                    type="button"
                    className="cards-media__play"
                    data-cards-playback={playback}
                    aria-label={(es ? "Reproducir " : "Play ") + title}
                    aria-pressed={playback === "playing"}
                    aria-busy={playback === "loading" || undefined}
                    disabled={disabled || playback === "loading" || !onPlayToggle}
                    onClick={() => onPlayToggle?.(item)}
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                      <path d={playbackPaths[playback]} />
                    </svg>
                  </button>
                )}
                {renderItemActions ? renderItemActions(item) : href ? (
                  <a className="cards-media__action" href={href} aria-label={actionName} {...externalLinkProps(href)}>
                    {actionLabel}
                  </a>
                ) : (item.actionId !== undefined || item.actionLabel !== undefined) && (
                  <button
                    type="button"
                    className="cards-media__action"
                    aria-label={actionName}
                    disabled={disabled || !onItemAction}
                    onClick={() => onItemAction?.(item)}
                  >
                    {actionLabel}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </CardsCard>
  );
}
