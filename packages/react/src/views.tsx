"use client";

import { assertCardSpec, assertDeckSpec } from "@cards/core";
import type { CardSpec, DeckSpec } from "@cards/core";
import type { CSSProperties } from "react";
import {
  CardsCalendar,
  CardsDossier,
  CardsGallery,
  CardsHero,
  CardsList,
  CardsMap,
  CardsStep,
  CardsTelemetry,
} from "./archetypes.js";
import type { SharedArchetypeCardProps } from "./archetypes.js";
import { cx } from "./internal.js";
import { CardsBento, CardsStack, CardsWorkspace } from "./primitives.js";
import { CardsTable } from "./table.js";
import { CardsMediaGrid } from "./media.js";
import { CardsComposer, CardsStream } from "./stream.js";
import type { CardActionEvent, CardSlotMap } from "./types.js";

export interface CardViewProps {
  spec: CardSpec;
  locale?: string | undefined;
  fallbackLocale?: string | undefined;
  slots?: CardSlotMap | undefined;
  onAction?: ((event: CardActionEvent) => void) | undefined;
  validate?: boolean | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  id?: string | undefined;
}

export function CardView({
  spec,
  locale,
  fallbackLocale,
  slots,
  onAction,
  validate = true,
  className,
  style,
  id,
}: CardViewProps) {
  if (validate !== false) {
    assertCardSpec(spec);
  }

  const shared: SharedArchetypeCardProps = {
    cardId: spec.id,
    tile: spec.tile,
    density: spec.density,
    tone: spec.tone,
    priority: spec.priority,
    collapsible: spec.collapsible,
    defaultCollapsed: spec.defaultCollapsed,
    collapsedSummary: spec.collapsedSummary,
    expandable: spec.expandable,
    state: spec.state,
    header: spec.header,
    metaStrip: spec.metaStrip,
    callouts: spec.callouts,
    note: spec.note,
    emptyState: spec.emptyState,
    footer: spec.footer,
    declaredSlots: spec.slots,
    slots,
    locale,
    fallbackLocale,
    onAction,
    className,
    style,
    id,
  };

  switch (spec.type) {
    case "hero":
      return (
        <CardsHero
          {...shared}
          emblem={spec.emblem}
          badges={spec.badges}
          actions={spec.actions}
        />
      );
    case "telemetry":
      return (
        <CardsTelemetry
          {...shared}
          kpis={spec.kpis}
          meters={spec.meters}
          nodes={spec.nodes}
        />
      );
    case "dossier":
      return (
        <CardsDossier
          {...shared}
          fields={spec.fields}
          bio={spec.bio}
          chips={spec.chips}
        />
      );
    case "list":
      return (
        <CardsList
          {...shared}
          items={spec.items}
          scrollable={spec.scrollable}
          maxVisible={spec.maxVisible}
        />
      );
    case "step":
      return (
        <CardsStep
          {...shared}
          stepNumber={spec.stepNumber}
          tag={spec.tag}
          sections={spec.sections}
          choices={spec.choices}
          fields={spec.fields}
        />
      );
    case "gallery":
      return (
        <CardsGallery
          {...shared}
          layout={spec.layout}
          aspectRatio={spec.aspectRatio}
          lightbox={spec.lightbox}
          items={spec.items}
        />
      );
    case "map":
      return (
        <CardsMap
          {...shared}
          place={spec.place}
          sector={spec.sector}
          lat={spec.lat}
          lng={spec.lng}
          externalUrl={spec.externalUrl}
          embedUrl={spec.embedUrl}
          adaptiveFilter={spec.adaptiveFilter}
          waypoints={spec.waypoints}
        />
      );
    case "calendar":
      return (
        <CardsCalendar
          {...shared}
          year={spec.year}
          month={spec.month}
          weekStartsOn={spec.weekStartsOn}
          legend={spec.legend}
          days={spec.days}
        />
      );
    case "media":
      return (
        <CardsMediaGrid
          {...shared}
          items={spec.items}
          variant={spec.variant}
          aspectRatio={spec.aspectRatio}
          maxItems={spec.maxItems}
          onPlayToggle={onAction && ((item) =>
            onAction({ type: "media-play-toggle", cardId: spec.id, itemId: item.id }))}
          onItemAction={onAction && ((item) =>
            onAction({ type: "media-item-action", cardId: spec.id, itemId: item.id, actionId: item.actionId }))}
        />
      );
    case "stream": {
      const composer = spec.composer;
      return (
        <CardsStream {...shared} turns={spec.turns} composer={composer && composer.enabled !== false && (
          <CardsComposer
            locale={locale}
            fallbackLocale={fallbackLocale}
            placeholder={composer.placeholder}
            submitLabel={composer.submitLabel}
            stopLabel={composer.stopLabel}
            hint={composer.hint}
            streaming={composer.streaming}
            disabled={composer.disabled === true || spec.state === "disabled"}
            {...(onAction && {
              onSubmit: (value) => onAction({ type: "stream-submit", cardId: spec.id, value }),
              onAbort: () => onAction({ type: "stream-abort", cardId: spec.id }),
            })}
          />
        )} />
      );
    }
    case "table":
      return (
        <CardsTable
          {...shared}
          columns={spec.columns}
          rows={spec.rows}
          selectable={spec.selectable}
          bulkActions={spec.bulkActions}
          stickyHeader={spec.stickyHeader}
          stackedMobile={spec.stackedMobile}
          caption={spec.caption}
        />
      );
  }
}

export interface DeckViewProps {
  spec: DeckSpec;
  locale?: string | undefined;
  fallbackLocale?: string | undefined;
  slots?: CardSlotMap | undefined;
  onAction?: ((event: CardActionEvent) => void) | undefined;
  validate?: boolean | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  id?: string | undefined;
}

export function DeckView({
  spec,
  locale,
  fallbackLocale,
  slots,
  onAction,
  validate = true,
  className,
  style,
  id,
}: DeckViewProps) {
  if (validate !== false) {
    assertDeckSpec(spec);
  }

  const resolvedLocale = locale ?? spec.locale;
  const resolvedFallbackLocale = fallbackLocale ?? spec.fallbackLocale;

  const renderCard = (card: CardSpec, secondaryRail = false) => {
    const railClass = secondaryRail
      ? card.type === "list" && card.scrollable !== false
        ? "cards-stack__fill"
        : "cards-stack__fit"
      : undefined;

    return (
      <CardView
        key={card.id}
        spec={card}
        locale={resolvedLocale}
        fallbackLocale={resolvedFallbackLocale}
        slots={slots}
        onAction={onAction}
        validate={false}
        className={railClass}
      />
    );
  };

  return (
    <div
      className={cx("cards-deck", className)}
      data-cards-deck-id={spec.id}
      data-cards-canvas={spec.canvas}
      data-cards-theme={spec.theme}
      data-cards-accent={spec.accent}
      data-cards-density={spec.density}
      style={style}
      id={id}
    >
      {spec.layout === "workspace-65-35" ? (
        <CardsWorkspace
          primary={spec.zones.primary.map((card) => renderCard(card, false))}
          secondary={spec.zones.secondary.map((card) => renderCard(card, true))}
        />
      ) : spec.layout === "bento" ? (
        <CardsBento
          dense={spec.packing !== "standard"}
          columns={spec.columns}
        >
          {spec.cards.map((card) => renderCard(card, false))}
        </CardsBento>
      ) : (
        <CardsStack>
          {spec.cards.map((card) => renderCard(card, false))}
        </CardsStack>
      )}
    </div>
  );
}
