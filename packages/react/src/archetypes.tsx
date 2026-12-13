"use client";

import { sanitizePlainText } from "@cards/core";
import type {
  CalendarDay,
  CalendarLegendItem,
  CalendarWeekStart,
  CardAction,
  CardBadge,
  DossierField,
  GalleryAspectRatio,
  GalleryItem,
  GalleryLayout,
  HeroEmblem,
  ListItem,
  LocalizedText,
  MapWaypoint,
  StepChoiceGroup,
  StepField,
  StepSection,
  TelemetryKpi,
  TelemetryMeter,
  TelemetryNode,
} from "@cards/core";
import { useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import {
  CardsIcon,
  WEEKDAYS_EN,
  WEEKDAYS_ES,
  cx,
  externalLinkProps,
  formatCalendarMonth,
  formatCoords,
  isSpanishLocale,
  renderCardAction,
  renderCardBadge,
  resolveSlotNode,
  safeUrl,
  statusDataAttr,
  textOf,
} from "./internal.js";
import { CardsCallout, CardsCard, CardsMetaStrip } from "./primitives.js";
import type { CardsCardProps } from "./primitives.js";
import { useMapCooperativeZoom } from "./hooks.js";

export type SharedArchetypeCardProps = Omit<
  CardsCardProps,
  "archetype" | "heroEmblem" | "isStep" | "stepNumber" | "stepTag"
>;

export interface CardsHeroProps extends SharedArchetypeCardProps {
  emblem?: HeroEmblem | undefined;
  badges?: readonly CardBadge[] | undefined;
  actions?: readonly CardAction[] | undefined;
}

export function CardsHero({
  emblem,
  badges,
  actions,
  children,
  ...cardProps
}: CardsHeroProps) {
  const disabled = cardProps.state === "disabled";
  const emitCardAction = (actionId: string) => {
    if (cardProps.cardId !== undefined) {
      cardProps.onAction?.({
        type: "card-action",
        cardId: cardProps.cardId,
        actionId,
      });
    }
  };

  return (
    <CardsCard {...cardProps} archetype="hero" heroEmblem={emblem}>
      {badges !== undefined && badges.length > 0 && (
        <div className="cards-hero__meta">
          {badges.map((badge, idx) =>
            renderCardBadge(badge, cardProps.locale, cardProps.fallbackLocale, idx),
          )}
        </div>
      )}
      {actions !== undefined && actions.length > 0 && (
        <div className="cards-hero__actions">
          {actions.map((action) =>
            renderCardAction(
              action,
              {
                disabled,
                locale: cardProps.locale,
                fallbackLocale: cardProps.fallbackLocale,
                onAction: emitCardAction,
              },
              action.id,
            ),
          )}
        </div>
      )}
      {children}
    </CardsCard>
  );
}

export interface CardsTelemetryProps extends SharedArchetypeCardProps {
  kpis?: readonly TelemetryKpi[] | undefined;
  meters?: readonly TelemetryMeter[] | undefined;
  nodes?: readonly TelemetryNode[] | undefined;
}

export function CardsTelemetry({
  kpis,
  meters,
  nodes,
  children,
  ...cardProps
}: CardsTelemetryProps) {
  const { locale, fallbackLocale } = cardProps;

  return (
    <CardsCard {...cardProps} archetype="telemetry">
      {kpis !== undefined && kpis.length > 0 && (
        <div className="cards-kpi-row">
          {kpis.map((item, idx) => (
            <div key={idx} className="cards-kpi">
              <span className="cards-kpi__label">
                {textOf(item.label, locale, fallbackLocale)}
              </span>
              <span
                className={
                  item.variant === "accent"
                    ? "cards-kpi__value cards-kpi__value--accent"
                    : "cards-kpi__value"
                }
              >
                {textOf(item.value, locale, fallbackLocale)}
              </span>
              {item.delta !== undefined && (
                <span
                  className="cards-kpi__delta"
                  data-cards-status={statusDataAttr(item.variant)}
                >
                  {textOf(item.delta, locale, fallbackLocale)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {meters?.map((meter, idx) => {
        const rawPct = meter.total > 0 ? (meter.used / meter.total) * 100 : 0;
        const pct = Math.min(100, Math.max(0, Number.isFinite(rawPct) ? rawPct : 0));
        const pctRounded = Math.round(pct);
        const label = textOf(meter.label, locale, fallbackLocale);
        const unit =
          meter.unit !== undefined
            ? ` ${textOf(meter.unit, locale, fallbackLocale)}`
            : "";
        const meterStyle = {
          "--cards-meter-value": `${pct}%`,
        } as CSSProperties;

        return (
          <div
            key={idx}
            className="cards-meter"
            data-cards-status={statusDataAttr(meter.variant)}
            style={meterStyle}
          >
            <div className="cards-meter__header">
              <span className="cards-meter__label">{label}</span>
              <span className="cards-meter__readout">
                {`${meter.used} / ${meter.total}${unit} (${pctRounded}%)`}
              </span>
            </div>
            <div
              className="cards-meter__track"
              role="progressbar"
              aria-label={label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pctRounded}
            >
              <div className="cards-meter__fill" />
            </div>
          </div>
        );
      })}

      {nodes !== undefined && nodes.length > 0 && (
        <div className="cards-telemetry__grid">
          {nodes.map((node, idx) => (
            <div
              key={idx}
              className="cards-node"
              data-cards-status={statusDataAttr(node.variant)}
            >
              <div className="cards-node__header">
                <span className="cards-node__label">
                  {textOf(node.label, locale, fallbackLocale)}
                </span>
              </div>
              <span className="cards-node__value">
                {textOf(node.value, locale, fallbackLocale)}
              </span>
              {node.meta !== undefined && (
                <span className="cards-node__meta">
                  {textOf(node.meta, locale, fallbackLocale)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {children}
    </CardsCard>
  );
}

export interface CardsDossierProps extends SharedArchetypeCardProps {
  fields: readonly DossierField[];
  bio?: LocalizedText | undefined;
  chips?: readonly LocalizedText[] | undefined;
}

export function CardsDossier({
  fields,
  bio,
  chips,
  children,
  ...cardProps
}: CardsDossierProps) {
  const { locale, fallbackLocale } = cardProps;

  return (
    <CardsCard {...cardProps} archetype="dossier">
      <dl className="cards-dossier__grid">
        {fields.map((field, idx) => (
          <div key={idx} className="cards-dossier__cell">
            <dt className="cards-dossier__key">
              {textOf(field.key, locale, fallbackLocale)}
            </dt>
            <dd
              className="cards-dossier__value"
              data-cards-mono={field.mono === false ? "false" : undefined}
            >
              {textOf(field.value, locale, fallbackLocale)}
            </dd>
          </div>
        ))}
      </dl>

      {bio !== undefined && (
        <p className="cards-dossier__bio cards-prose">
          {textOf(bio, locale, fallbackLocale)}
        </p>
      )}

      {chips !== undefined && chips.length > 0 && (
        <ul className="cards-chip-list">
          {chips.map((chip, idx) => (
            <li key={idx} className="cards-chip">
              {textOf(chip, locale, fallbackLocale)}
            </li>
          ))}
        </ul>
      )}

      {children}
    </CardsCard>
  );
}

export interface CardsListProps extends SharedArchetypeCardProps {
  items: readonly ListItem[];
  scrollable?: boolean | undefined;
  maxVisible?: number | undefined;
}

export function CardsList({
  items,
  scrollable = true,
  maxVisible,
  children,
  ...cardProps
}: CardsListProps) {
  const { cardId, locale, fallbackLocale, onAction } = cardProps;
  const disabled = cardProps.state === "disabled";

  const emitSelect = (item: ListItem) => {
    if (disabled || cardId === undefined) {
      return;
    }
    onAction?.(
      item.actionId !== undefined
        ? { type: "list-select", cardId, itemId: item.id, actionId: item.actionId }
        : { type: "list-select", cardId, itemId: item.id },
    );
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>, item: ListItem) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      emitSelect(item);
    }
  };

  return (
    <CardsCard {...cardProps} archetype="list">
      <div
        className="cards-list__items"
        data-cards-scroll={scrollable !== false ? "internal" : undefined}
        data-cards-max-visible={
          maxVisible !== undefined ? String(maxVisible) : undefined
        }
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="cards-list__row cards-list__row--interactive"
            data-cards-item-id={item.id}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-current={item.active ? "true" : undefined}
            data-selected={item.active ? "true" : undefined}
            onClick={() => emitSelect(item)}
            onKeyDown={(event) => handleKeyDown(event, item)}
          >
            {item.index !== undefined && (
              <span className="cards-list__lead">
                {sanitizePlainText(item.index)}
              </span>
            )}
            <div className="cards-list__main">
              <p className="cards-list__title">
                {textOf(item.title, locale, fallbackLocale)}
              </p>
              {item.subtitle !== undefined && (
                <p className="cards-list__meta">
                  {textOf(item.subtitle, locale, fallbackLocale)}
                </p>
              )}
            </div>
            {(item.badge !== undefined || item.meta !== undefined) && (
              <div className="cards-list__trail">
                {item.badge !== undefined &&
                  renderCardBadge(item.badge, locale, fallbackLocale)}
                {item.meta !== undefined && (
                  <span className="cards-list__time">
                    {textOf(item.meta, locale, fallbackLocale)}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      {children}
    </CardsCard>
  );
}

export interface CardsStepProps extends SharedArchetypeCardProps {
  stepNumber: string;
  tag?: CardBadge | undefined;
  sections?: readonly StepSection[] | undefined;
  choices?: readonly StepChoiceGroup[] | undefined;
  fields?: readonly StepField[] | undefined;
}

export function CardsStep({
  stepNumber,
  tag,
  sections,
  choices,
  fields,
  children,
  ...cardProps
}: CardsStepProps) {
  const { cardId, locale, fallbackLocale, onAction } = cardProps;
  const disabled = cardProps.state === "disabled";
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});

  const emitCardAction = (actionId: string) => {
    if (cardId !== undefined) {
      onAction?.({ type: "card-action", cardId, actionId });
    }
  };

  return (
    <CardsCard
      {...cardProps}
      archetype="step"
      isStep
      stepNumber={stepNumber}
      stepTag={tag}
    >
      {sections?.map((sec, idx) => (
        <div key={idx} className="cards-step__nested">
          <p className="cards-label">{textOf(sec.title, locale, fallbackLocale)}</p>
          {sec.body !== undefined && (
            <p className="cards-card__subtitle cards-prose">
              {textOf(sec.body, locale, fallbackLocale)}
            </p>
          )}
          {sec.metaStrip !== undefined && sec.metaStrip.length > 0 && (
            <CardsMetaStrip
              items={sec.metaStrip}
              disabled={disabled}
              locale={locale}
              fallbackLocale={fallbackLocale}
              onAction={emitCardAction}
            />
          )}
          {sec.callouts?.map((callout, cIdx) => (
            <CardsCallout
              key={cIdx}
              variant={callout.variant}
              title={callout.title}
              text={callout.text}
              locale={locale}
              fallbackLocale={fallbackLocale}
            />
          ))}
        </div>
      ))}

      {fields !== undefined && fields.length > 0 && (
        <div className="cards-step__fields">
          {fields.map((field) => {
            const inputId = `${cardId ?? "step"}-field-${field.id}`;
            return (
              <div key={field.id} className="cards-field">
                <label className="cards-label" htmlFor={inputId}>
                  {textOf(field.label, locale, fallbackLocale)}
                </label>
                <input
                  id={inputId}
                  className="cards-input"
                  type={field.kind ?? "text"}
                  defaultValue={
                    field.value !== undefined
                      ? sanitizePlainText(field.value)
                      : undefined
                  }
                  placeholder={
                    field.placeholder !== undefined
                      ? textOf(field.placeholder, locale, fallbackLocale)
                      : undefined
                  }
                  disabled={disabled}
                  onChange={(event) => {
                    if (cardId !== undefined) {
                      onAction?.({
                        type: "field-input",
                        cardId,
                        fieldId: field.id,
                        value: event.currentTarget.value,
                      });
                    }
                  }}
                />
              </div>
            );
          })}
        </div>
      )}

      {choices?.map((group) => {
        const groupLabel = textOf(group.label, locale, fallbackLocale);
        const activeValue = selectedChoices[group.id];
        return (
          <div key={group.id} className="cards-field">
            <span className="cards-label">{groupLabel}</span>
            <div
              className="cards-choice-grid"
              role="group"
              aria-label={groupLabel}
            >
              {group.options.map((option) => {
                const isSelected =
                  activeValue !== undefined
                    ? activeValue === option.value
                    : option.selected === true;
                return (
                  <button
                    key={option.value}
                    type="button"
                    className="cards-choice"
                    aria-pressed={isSelected}
                    data-selected={String(isSelected)}
                    data-value={option.value}
                    disabled={disabled}
                    onClick={() => {
                      setSelectedChoices((prev) => ({
                        ...prev,
                        [group.id]: option.value,
                      }));
                      if (cardId !== undefined) {
                        onAction?.({
                          type: "choice-change",
                          cardId,
                          groupId: group.id,
                          value: option.value,
                        });
                      }
                    }}
                  >
                    <span className="cards-choice__title">
                      {textOf(option.title, locale, fallbackLocale)}
                    </span>
                    {option.description !== undefined && (
                      <span className="cards-choice__meta">
                        {textOf(option.description, locale, fallbackLocale)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {children}
    </CardsCard>
  );
}

export interface CardsGalleryProps extends SharedArchetypeCardProps {
  layout?: GalleryLayout | undefined;
  aspectRatio?: GalleryAspectRatio | undefined;
  lightbox?: boolean | undefined;
  items: readonly GalleryItem[];
}

export function CardsGallery({
  layout,
  aspectRatio,
  lightbox: _lightbox,
  items,
  className,
  children,
  ...cardProps
}: CardsGalleryProps) {
  const { cardId, locale, fallbackLocale, onAction } = cardProps;
  const disabled = cardProps.state === "disabled";

  const galleryClass = cx(
    layout === "strip" && "cards-gallery--strip",
    aspectRatio === "1:1" && "cards-gallery--square",
    aspectRatio === "4:5" && "cards-gallery--portrait",
    className,
  );

  return (
    <CardsCard {...cardProps} archetype="gallery" className={galleryClass}>
      <div
        className={
          layout === "strip"
            ? "cards-gallery__grid cards-gallery__grid--strip"
            : "cards-gallery__grid"
        }
      >
        {items.map((item, index) => {
          const alt = textOf(item.alt, locale, fallbackLocale);
          const src = safeUrl(item.src, "media");
          const titleSrc = item.title ?? item.caption;
          const metaSrc =
            item.meta ?? (item.title !== undefined ? item.caption : undefined);
          const hasCaption = titleSrc !== undefined || metaSrc !== undefined;

          return (
            <figure key={item.id} className="cards-gallery__item">
              <button
                type="button"
                className="cards-gallery__trigger"
                disabled={disabled}
                aria-label={!hasCaption && !src ? alt : undefined}
                onClick={(event) => {
                  if (cardId !== undefined) {
                    onAction?.({
                      type: "gallery-open",
                      cardId,
                      itemId: item.id,
                      index,
                      trigger: event.currentTarget,
                    });
                  }
                }}
              >
                {src !== null && (
                  <img
                    className="cards-gallery__media"
                    src={src}
                    alt={alt}
                    loading="lazy"
                  />
                )}
                {hasCaption && (
                  <figcaption className="cards-gallery__caption">
                    {titleSrc !== undefined && (
                      <span className="cards-gallery__title">
                        {textOf(titleSrc, locale, fallbackLocale)}
                      </span>
                    )}
                    {metaSrc !== undefined && (
                      <span className="cards-gallery__meta">
                        {textOf(metaSrc, locale, fallbackLocale)}
                      </span>
                    )}
                  </figcaption>
                )}
              </button>
            </figure>
          );
        })}
      </div>
      {children}
    </CardsCard>
  );
}

export interface CardsMapProps extends SharedArchetypeCardProps {
  place: LocalizedText;
  sector?: LocalizedText | undefined;
  lat: number;
  lng: number;
  externalUrl?: string | undefined;
  embedUrl?: string | undefined;
  adaptiveFilter?: boolean | undefined;
  waypoints?: readonly MapWaypoint[] | undefined;
  mapCanvas?: ReactNode | undefined;
  cooperativeZoom?: boolean | undefined;
  cooperativeZoomHint?: LocalizedText | undefined;
  cooperativeZoomDurationMs?: number | undefined;
  onWheelZoom?: ((event: WheelEvent) => void) | undefined;
  onBlockedWheel?: ((event: WheelEvent) => void) | undefined;
}

export function CardsMap({
  place,
  sector,
  lat,
  lng,
  externalUrl,
  embedUrl,
  adaptiveFilter = true,
  waypoints,
  mapCanvas,
  cooperativeZoom = false,
  cooperativeZoomHint,
  cooperativeZoomDurationMs,
  onWheelZoom,
  onBlockedWheel,
  children,
  ...cardProps
}: CardsMapProps) {
  const { cardId, locale, fallbackLocale, onAction, slots, declaredSlots } = cardProps;
  const disabled = cardProps.state === "disabled";
  const [selectedWaypoint, setSelectedWaypoint] = useState<MapWaypoint | null>(null);
  const zoom = useMapCooperativeZoom({
    enabled: cooperativeZoom,
    locale: locale ?? fallbackLocale,
    hintText: cooperativeZoomHint,
    hintDurationMs: cooperativeZoomDurationMs,
    onWheelZoom,
    onBlockedWheel,
  });

  const activePlace = selectedWaypoint ? selectedWaypoint.label : place;
  const activeSector = selectedWaypoint
    ? (selectedWaypoint.sector ?? sector)
    : sector;
  const activeLat = selectedWaypoint ? selectedWaypoint.lat : lat;
  const activeLng = selectedWaypoint ? selectedWaypoint.lng : lng;
  const activeExternalUrl = selectedWaypoint?.externalUrl ?? externalUrl;
  const activeEmbedUrl = selectedWaypoint?.embedUrl ?? embedUrl;

  const formattedPlace =
    activeSector !== undefined
      ? `${textOf(activePlace, locale, fallbackLocale)} // ${textOf(activeSector, locale, fallbackLocale)}`
      : textOf(activePlace, locale, fallbackLocale);

  const safeExternal = safeUrl(activeExternalUrl, "link");
  const safeEmbed = safeUrl(activeEmbedUrl, "embed");
  const resolvedCanvas =
    mapCanvas !== undefined
      ? mapCanvas
      : resolveSlotNode(
          slots,
          cardId,
          "map-canvas",
          declaredSlots?.["map-canvas"],
        );

  const selectedWaypointId = selectedWaypoint?.id ?? waypoints?.[0]?.id;

  return (
    <CardsCard {...cardProps} archetype="map">
      <div className="cards-map__header">
        <div className="cards-map__meta">
          <p className="cards-map__place">{formattedPlace}</p>
          <p className="cards-map__coords">{formatCoords(activeLat, activeLng)}</p>
        </div>
        {safeExternal !== null && (
          <a
            className="cards-map__external"
            href={safeExternal}
            {...externalLinkProps(safeExternal)}
          >
            <span>Open Map</span>
            <CardsIcon kind="external" />
          </a>
        )}
      </div>

      <div
        className="cards-map__frame"
        ref={cooperativeZoom ? zoom.containerRef : undefined}
        {...(cooperativeZoom ? zoom.containerProps : {})}
      >
        {resolvedCanvas !== undefined ? (
          <div className="cards-map__slot" data-cards-slot="map-canvas">
            {resolvedCanvas}
          </div>
        ) : safeEmbed !== null ? (
          <iframe
            className="cards-map__embed"
            src={safeEmbed}
            loading="lazy"
            referrerPolicy="no-referrer"
            title={textOf(activePlace, locale, fallbackLocale)}
            data-cards-map-filter={adaptiveFilter !== false ? "adaptive" : undefined}
          />
        ) : (
          <div className="cards-map__slot" data-cards-slot="map-canvas" />
        )}
        {cooperativeZoom && (
          <div {...zoom.hintProps}>
            <span className="cards-map__zoom-hint-label">
              {zoom.hintVisible ? zoom.hintText : ""}
            </span>
          </div>
        )}
      </div>

      {waypoints !== undefined && waypoints.length > 0 && (
        <ul className="cards-map__waypoints">
          {waypoints.map((wp, idx) => {
            const isSelected = wp.id === selectedWaypointId;
            return (
              <li key={wp.id}>
                <button
                  type="button"
                  className="cards-map__waypoint"
                  aria-pressed={isSelected}
                  data-selected={String(isSelected)}
                  data-waypoint-id={wp.id}
                  disabled={disabled}
                  onClick={() => {
                    setSelectedWaypoint(wp);
                    if (cardId !== undefined) {
                      onAction?.({
                        type: "waypoint-select",
                        cardId,
                        waypointId: wp.id,
                        lat: wp.lat,
                        lng: wp.lng,
                      });
                    }
                  }}
                >
                  <span className="cards-map__waypoint-index">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{textOf(wp.label, locale, fallbackLocale)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {children}
    </CardsCard>
  );
}

export interface CardsCalendarProps extends SharedArchetypeCardProps {
  year: number;
  month: number;
  weekStartsOn?: CalendarWeekStart | undefined;
  legend?: readonly CalendarLegendItem[] | undefined;
  days: readonly CalendarDay[];
}

export function CardsCalendar({
  year,
  month,
  weekStartsOn = "monday",
  legend,
  days,
  children,
  ...cardProps
}: CardsCalendarProps) {
  const { cardId, locale, fallbackLocale, onAction } = cardProps;
  const disabled = cardProps.state === "disabled";
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const es = isSpanishLocale(locale);
  const monthLabel = formatCalendarMonth(year, month, locale);
  const baseDays = es ? WEEKDAYS_ES : WEEKDAYS_EN;
  const weekdays =
    weekStartsOn === "sunday"
      ? baseDays
      : [...baseDays.slice(1), baseDays[0] ?? "SUN"];

  return (
    <CardsCard {...cardProps} archetype="calendar">
      <div className="cards-calendar__header">
        <p className="cards-calendar__month">{monthLabel}</p>
      </div>

      <div className="cards-calendar__weekdays" aria-hidden="true">
        {weekdays.map((wd) => (
          <span key={wd} className="cards-calendar__weekday">
            {wd}
          </span>
        ))}
      </div>

      <div className="cards-calendar__grid" role="group" aria-label={monthLabel}>
        {days.map((day) => {
          const outside = day.status === "outside";
          const isPressed =
            selectedDate !== null
              ? selectedDate === day.date
              : day.status === "selected";
          const ariaLabel =
            day.label !== undefined
              ? `${day.date} ${textOf(day.label, locale, fallbackLocale)}`
              : day.date;

          return (
            <button
              key={day.date}
              type="button"
              className="cards-calendar__day"
              data-cards-date={day.date}
              aria-label={ariaLabel}
              data-cards-day={day.status !== "default" ? day.status : undefined}
              aria-pressed={outside ? undefined : isPressed}
              aria-current={day.status === "today" ? "date" : undefined}
              disabled={outside || disabled}
              onClick={() => {
                if (outside || disabled) {
                  return;
                }
                setSelectedDate(day.date);
                if (cardId !== undefined) {
                  onAction?.(
                    day.actionId !== undefined
                      ? {
                          type: "calendar-select",
                          cardId,
                          date: day.date,
                          actionId: day.actionId,
                        }
                      : { type: "calendar-select", cardId, date: day.date },
                  );
                }
              }}
            >
              <span>{day.date.slice(8, 10)}</span>
              {day.marker && (
                <span className="cards-calendar__dots" aria-hidden="true">
                  <span className="cards-calendar__dot" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {legend !== undefined && legend.length > 0 && (
        <div className="cards-calendar__legend">
          {legend.map((item, idx) => (
            <span key={idx} className="cards-calendar__legend-item">
              <span
                className={
                  item.variant === "marker"
                    ? "cards-calendar__dot"
                    : `cards-calendar__swatch cards-calendar__swatch--${item.variant}`
                }
                aria-hidden="true"
              />
              <span>{textOf(item.label, locale, fallbackLocale)}</span>
            </span>
          ))}
        </div>
      )}

      {children}
    </CardsCard>
  );
}
