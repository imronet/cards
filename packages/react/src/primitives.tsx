"use client";

import { sanitizePlainText } from "@cards/core";
import type {
  CardArchetype,
  CardBadge,
  CardCallout,
  CardCalloutVariant,
  CardDensity,
  CardEmptyState,
  CardFooter,
  CardHeader,
  CardMetaItem,
  CardNote,
  CardPriority,
  CardSlots,
  CardState,
  CardStatus,
  CardTile,
  CardTone,
  DeckColumns,
  DeckPacking,
  HeroEmblem,
  LocalizedText,
} from "@cards/core";
import { useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import {
  CardsIcon,
  cx,
  externalLinkProps,
  renderCardAction,
  renderCardBadge,
  renderCardStatus,
  resolveSlotNode,
  safeUrl,
  textOf,
} from "./internal.js";
import type { CardActionEvent, CardSlotMap } from "./types.js";

export interface CardsWorkspaceProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  primary?: ReactNode | undefined;
  secondary?: ReactNode | undefined;
  primaryClassName?: string | undefined;
  secondaryClassName?: string | undefined;
  children?: ReactNode | undefined;
}

export function CardsWorkspace({
  primary,
  secondary,
  primaryClassName,
  secondaryClassName,
  className,
  children,
  ...rest
}: CardsWorkspaceProps) {
  const hasZones = primary !== undefined || secondary !== undefined;
  return (
    <div className={cx("cards-workspace", className)} {...rest}>
      {hasZones ? (
        <>
          <div className={cx("cards-workspace__primary cards-stack", primaryClassName)}>
            {primary}
          </div>
          <aside className={cx("cards-workspace__secondary cards-stack", secondaryClassName)}>
            {secondary}
          </aside>
          {children}
        </>
      ) : (
        children
      )}
    </div>
  );
}

export interface CardsWorkspacePrimaryProps extends HTMLAttributes<HTMLDivElement> {}

export function CardsWorkspacePrimary({
  className,
  children,
  ...rest
}: CardsWorkspacePrimaryProps) {
  return (
    <div className={cx("cards-workspace__primary cards-stack", className)} {...rest}>
      {children}
    </div>
  );
}

export interface CardsWorkspaceSecondaryProps extends HTMLAttributes<HTMLElement> {}

export function CardsWorkspaceSecondary({
  className,
  children,
  ...rest
}: CardsWorkspaceSecondaryProps) {
  return (
    <aside className={cx("cards-workspace__secondary cards-stack", className)} {...rest}>
      {children}
    </aside>
  );
}

export interface CardsBentoProps extends HTMLAttributes<HTMLDivElement> {
  packing?: DeckPacking | undefined;
  dense?: boolean | undefined;
  columns?: DeckColumns | 4 | undefined;
}

export function CardsBento({
  packing,
  dense,
  columns,
  className,
  children,
  ...rest
}: CardsBentoProps) {
  const isDense = dense !== undefined ? dense : packing === "dense";
  return (
    <div
      className={cx("cards-bento", isDense && "cards-bento--dense", className)}
      data-cards-packing={isDense ? "dense" : undefined}
      data-cards-cols={columns !== undefined ? String(columns) : undefined}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface CardsStackProps extends HTMLAttributes<HTMLDivElement> {}

export function CardsStack({ className, children, ...rest }: CardsStackProps) {
  return (
    <div className={cx("cards-stack", className)} {...rest}>
      {children}
    </div>
  );
}

export interface CardsStackItemProps extends HTMLAttributes<HTMLDivElement> {}

export function CardsStackFill({ className, children, ...rest }: CardsStackItemProps) {
  return (
    <div className={cx("cards-stack__fill", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardsStackFit({ className, children, ...rest }: CardsStackItemProps) {
  return (
    <div className={cx("cards-stack__fit", className)} {...rest}>
      {children}
    </div>
  );
}

export interface CardsMetaStripProps extends HTMLAttributes<HTMLDivElement> {
  items?: readonly CardMetaItem[] | undefined;
  disabled?: boolean | undefined;
  locale?: string | undefined;
  fallbackLocale?: string | undefined;
  onAction?: ((actionId: string) => void) | undefined;
  children?: ReactNode | undefined;
}

export function CardsMetaStrip({
  items,
  disabled = false,
  locale,
  fallbackLocale,
  onAction,
  className,
  children,
  ...rest
}: CardsMetaStripProps) {
  return (
    <div className={cx("cards-meta-strip", className)} {...rest}>
      {items?.map((item, idx) => {
        const valText = textOf(item.value, locale, fallbackLocale);
        const href = safeUrl(item.href, "link");
        if (href) {
          return (
            <a
              key={idx}
              className="cards-meta-strip__action"
              href={href}
              {...externalLinkProps(href)}
              onClick={
                item.actionId !== undefined
                  ? () => onAction?.(item.actionId as string)
                  : undefined
              }
            >
              {valText}
            </a>
          );
        }
        if (item.actionId !== undefined) {
          const actionId = item.actionId;
          return (
            <button
              key={idx}
              type="button"
              className="cards-meta-strip__action"
              disabled={disabled}
              onClick={() => onAction?.(actionId)}
            >
              {valText}
            </button>
          );
        }
        return (
          <span key={idx} className="cards-meta-strip__item">
            {item.label !== undefined && (
              <span className="cards-meta-strip__label">
                {textOf(item.label, locale, fallbackLocale)}
              </span>
            )}
            <span
              className={cx(
                "cards-meta-strip__value",
                item.accent && "cards-meta-strip__value--accent",
              )}
            >
              {valText}
            </span>
          </span>
        );
      })}
      {children}
    </div>
  );
}

export interface CardsCalloutProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  variant?: CardCalloutVariant | undefined;
  title?: LocalizedText | undefined;
  text?: LocalizedText | undefined;
  locale?: string | undefined;
  fallbackLocale?: string | undefined;
  children?: ReactNode | undefined;
}

export function CardsCallout({
  variant = "info",
  title,
  text,
  locale,
  fallbackLocale,
  className,
  children,
  ...rest
}: CardsCalloutProps) {
  return (
    <aside
      className={cx("cards-callout", `cards-callout--${variant}`, className)}
      {...rest}
    >
      {title !== undefined && (
        <p className="cards-callout__kicker">
          {textOf(title, locale, fallbackLocale)}
        </p>
      )}
      {text !== undefined && (
        <p className="cards-callout__body cards-prose">
          {textOf(text, locale, fallbackLocale)}
        </p>
      )}
      {children}
    </aside>
  );
}

export interface CardsNoteProps extends HTMLAttributes<HTMLDivElement> {
  kicker?: LocalizedText | undefined;
  text?: LocalizedText | undefined;
  meta?: LocalizedText | undefined;
  locale?: string | undefined;
  fallbackLocale?: string | undefined;
  children?: ReactNode | undefined;
}

export function CardsNote({
  kicker,
  text,
  meta,
  locale,
  fallbackLocale,
  className,
  children,
  ...rest
}: CardsNoteProps) {
  return (
    <div className={cx("cards-note", className)} {...rest}>
      {kicker !== undefined && (
        <span className="cards-note__tag">
          {textOf(kicker, locale, fallbackLocale)}
        </span>
      )}
      {text !== undefined && (
        <p className="cards-note__text">
          {textOf(text, locale, fallbackLocale)}
        </p>
      )}
      {meta !== undefined && (
        <p className="cards-note__meta">
          {textOf(meta, locale, fallbackLocale)}
        </p>
      )}
      {children}
    </div>
  );
}

export interface CardsHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  kicker?: LocalizedText | undefined;
  title?: LocalizedText | undefined;
  subtitle?: LocalizedText | undefined;
  badge?: CardBadge | undefined;
  status?: CardStatus | undefined;
  collapsedSummary?: LocalizedText | undefined;
  collapsible?: boolean | undefined;
  collapsed?: boolean | undefined;
  onToggleCollapse?: (() => void) | undefined;
  expandable?: boolean | undefined;
  onExpand?: ((trigger: HTMLButtonElement) => void) | undefined;
  actions?: ReactNode | undefined;
  headerActionsSlot?: ReactNode | undefined;
  heroEmblem?: HeroEmblem | undefined;
  isHero?: boolean | undefined;
  isStep?: boolean | undefined;
  stepNumber?: string | undefined;
  stepTag?: CardBadge | undefined;
  locale?: string | undefined;
  fallbackLocale?: string | undefined;
  children?: ReactNode | undefined;
}

export function CardsHeader({
  kicker,
  title,
  subtitle,
  badge,
  status,
  collapsedSummary,
  collapsible = false,
  collapsed = false,
  onToggleCollapse,
  expandable = false,
  onExpand,
  actions,
  headerActionsSlot,
  heroEmblem,
  isHero = false,
  isStep = false,
  stepNumber,
  stepTag,
  locale,
  fallbackLocale,
  className,
  children,
  ...rest
}: CardsHeaderProps) {
  const titleText = title !== undefined ? textOf(title, locale, fallbackLocale) : "";
  const collapseLabel = `${collapsed ? "Expand" : "Collapse"} ${titleText}`.trim();
  const expandLabel = `Expand ${titleText}`.trim();

  const headingContent = (
    <div
      className={
        isHero && heroEmblem !== undefined
          ? "cards-card__heading cards-hero__content"
          : "cards-card__heading"
      }
    >
      {kicker !== undefined && (
        <p className="cards-card__kicker">
          {textOf(kicker, locale, fallbackLocale)}
        </p>
      )}
      {isStep ? (
        <div className="cards-step__heading">
          {stepNumber !== undefined && (
            <span className="cards-step__index">
              {sanitizePlainText(stepNumber)}
            </span>
          )}
          {title !== undefined && <h2 className="cards-card__title">{titleText}</h2>}
          {stepTag !== undefined && renderCardBadge(stepTag, locale, fallbackLocale)}
        </div>
      ) : (
        title !== undefined && (
          <h2
            className={
              isHero ? "cards-card__title cards-hero__title" : "cards-card__title"
            }
          >
            {titleText}
          </h2>
        )
      )}
      {subtitle !== undefined && (
        <p
          className={
            isHero ? "cards-card__subtitle cards-prose" : "cards-card__subtitle"
          }
        >
          {textOf(subtitle, locale, fallbackLocale)}
        </p>
      )}
      {children}
    </div>
  );

  const renderHeroEmblem = (emblem: HeroEmblem) => {
    if (emblem.kind === "text") {
      return (
        <div className="cards-hero__emblem" aria-hidden="true">
          {sanitizePlainText(emblem.value)}
        </div>
      );
    }
    const safeSrc = safeUrl(emblem.src, "media");
    return (
      <div className="cards-hero__emblem cards-hero__emblem--media">
        {safeSrc && (
          <img
            src={safeSrc}
            alt={textOf(emblem.alt, locale, fallbackLocale)}
            loading="lazy"
          />
        )}
      </div>
    );
  };

  const hasActions =
    headerActionsSlot !== undefined ||
    actions !== undefined ||
    collapsible ||
    expandable;
  const hasTools = status !== undefined || badge !== undefined || hasActions;

  return (
    <header
      className={cx(
        "cards-card__header",
        isStep && "cards-step__header",
        className,
      )}
      {...rest}
    >
      {isHero && heroEmblem !== undefined ? (
        <div className="cards-hero__top">
          {renderHeroEmblem(heroEmblem)}
          {headingContent}
        </div>
      ) : (
        headingContent
      )}

      {collapsedSummary !== undefined && (
        <span className="cards-card__summary">
          {textOf(collapsedSummary, locale, fallbackLocale)}
        </span>
      )}

      {hasTools && (
        <div className="cards-card__header-tools">
          {status !== undefined && renderCardStatus(status, locale, fallbackLocale)}
          {badge !== undefined && renderCardBadge(badge, locale, fallbackLocale)}
          {hasActions && (
            <div className="cards-card__actions">
              {headerActionsSlot !== undefined && (
                <span data-cards-slot="header-actions">{headerActionsSlot}</span>
              )}
              {actions}
              {collapsible && (
                <button
                  type="button"
                  className="cards-card__collapse"
                  aria-expanded={!collapsed}
                  aria-label={collapseLabel}
                  title={collapseLabel}
                  onClick={onToggleCollapse}
                >
                  <CardsIcon kind="chevron" />
                </button>
              )}
              {expandable && (
                <button
                  type="button"
                  className="cards-card__expand"
                  aria-label={expandLabel}
                  title={expandLabel}
                  onClick={(event) => onExpand?.(event.currentTarget)}
                >
                  <CardsIcon kind="plus" />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export interface CardsCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  cardId?: string | undefined;
  archetype?: CardArchetype | undefined;
  tile?: CardTile | undefined;
  density?: CardDensity | undefined;
  tone?: CardTone | undefined;
  priority?: CardPriority | undefined;
  interactive?: boolean | undefined;
  collapsible?: boolean | undefined;
  collapsed?: boolean | undefined;
  defaultCollapsed?: boolean | undefined;
  onCollapsedChange?: ((collapsed: boolean) => void) | undefined;
  collapsedSummary?: LocalizedText | undefined;
  expandable?: boolean | undefined;
  onExpand?: ((trigger: HTMLButtonElement) => void) | undefined;
  state?: CardState | undefined;
  header?: CardHeader | undefined;
  kicker?: LocalizedText | undefined;
  title?: LocalizedText | undefined;
  subtitle?: LocalizedText | undefined;
  badge?: CardBadge | undefined;
  status?: CardStatus | undefined;
  headerSlot?: ReactNode | undefined;
  headerActions?: ReactNode | undefined;
  heroEmblem?: HeroEmblem | undefined;
  isStep?: boolean | undefined;
  stepNumber?: string | undefined;
  stepTag?: CardBadge | undefined;
  metaStrip?: readonly CardMetaItem[] | undefined;
  callouts?: readonly CardCallout[] | undefined;
  note?: CardNote | undefined;
  emptyState?: CardEmptyState | undefined;
  footer?: CardFooter | undefined;
  footerContent?: ReactNode | undefined;
  declaredSlots?: CardSlots | undefined;
  slots?: CardSlotMap | undefined;
  locale?: string | undefined;
  fallbackLocale?: string | undefined;
  onAction?: ((event: CardActionEvent) => void) | undefined;
  bodyClassName?: string | undefined;
  children?: ReactNode | undefined;
}

export function CardsCard({
  cardId,
  archetype,
  tile,
  density,
  tone,
  priority,
  interactive = false,
  collapsible = false,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsedSummary,
  expandable = false,
  onExpand,
  state = "ready",
  header,
  kicker,
  title,
  subtitle,
  badge,
  status,
  headerSlot,
  headerActions,
  heroEmblem,
  isStep = false,
  stepNumber,
  stepTag,
  metaStrip,
  callouts,
  note,
  emptyState,
  footer,
  footerContent,
  declaredSlots,
  slots,
  locale,
  fallbackLocale,
  onAction,
  bodyClassName,
  className,
  children,
  ...rest
}: CardsCardProps) {
  const isControlled = collapsed !== undefined;
  const [internalCollapsed, setInternalCollapsed] = useState<boolean>(
    () => collapsible && defaultCollapsed,
  );
  const isCollapsed = collapsible
    ? isControlled
      ? collapsed
      : internalCollapsed
    : false;

  const disabled = state === "disabled";
  const effectivePriority = priority ?? (archetype !== undefined ? "normal" : undefined);

  const emitCardAction = (actionId: string) => {
    if (cardId !== undefined) {
      onAction?.({ type: "card-action", cardId, actionId });
    }
  };

  const handleToggleCollapse = () => {
    const next = !isCollapsed;
    if (!isControlled) {
      setInternalCollapsed(next);
    }
    onCollapsedChange?.(next);
    if (cardId !== undefined) {
      onAction?.({ type: "collapse-toggle", cardId, collapsed: next });
    }
  };

  const handleExpand = (trigger: HTMLButtonElement) => {
    onExpand?.(trigger);
    if (cardId !== undefined) {
      onAction?.({ type: "expand-request", cardId, trigger });
    }
  };

  const headerActionsSlot = resolveSlotNode(
    slots,
    cardId,
    "header-actions",
    declaredSlots?.["header-actions"],
  );
  const bodyInjectSlot = resolveSlotNode(
    slots,
    cardId,
    "body-inject",
    declaredSlots?.["body-inject"],
  );
  const footerSlot = resolveSlotNode(slots, cardId, "footer", declaredSlots?.footer);

  const toneClass =
    tone === "subtle" || tone === "elevated" || tone === "inset"
      ? `cards-card--${tone}`
      : undefined;

  const effectiveHeader: CardHeader | undefined =
    header ??
    (title !== undefined
      ? {
          title,
          ...(kicker !== undefined ? { kicker } : {}),
          ...(subtitle !== undefined ? { subtitle } : {}),
          ...(badge !== undefined ? { badge } : {}),
          ...(status !== undefined ? { status } : {}),
        }
      : undefined);

  const hasFooter =
    footer !== undefined || footerSlot !== undefined || footerContent !== undefined;

  const renderBodyContent = () => {
    if (state === "loading" && archetype !== "table") {
      return (
        <div className="cards-skeleton" role="status" aria-label="Loading">
          <div className="cards-skeleton__line cards-skeleton__line--title" />
          <div className="cards-skeleton__line" />
          <div className="cards-skeleton__line cards-skeleton__line--short" />
          <div className="cards-skeleton__block" />
        </div>
      );
    }

    if (state === "empty" && archetype !== "table") {
      return (
        <div className="cards-empty">
          {emptyState?.code !== undefined && (
            <p className="cards-empty__code">{sanitizePlainText(emptyState.code)}</p>
          )}
          <p className="cards-empty__message">
            {emptyState !== undefined
              ? textOf(emptyState.message, locale, fallbackLocale)
              : "No data available."}
          </p>
          {emptyState?.actionLabel !== undefined && (
            <div className="cards-empty__actions">
              <button
                type="button"
                className="cards-button cards-button--sm"
                onClick={() => emitCardAction(emptyState.actionId ?? "empty-action")}
              >
                {textOf(emptyState.actionLabel, locale, fallbackLocale)}
              </button>
            </div>
          )}
        </div>
      );
    }

    return (
      <>
        {metaStrip !== undefined && metaStrip.length > 0 && (
          <CardsMetaStrip
            items={metaStrip}
            disabled={disabled}
            locale={locale}
            fallbackLocale={fallbackLocale}
            onAction={emitCardAction}
          />
        )}
        {children}
        {callouts?.map((callout, idx) => (
          <CardsCallout
            key={idx}
            variant={callout.variant}
            title={callout.title}
            text={callout.text}
            locale={locale}
            fallbackLocale={fallbackLocale}
          />
        ))}
        {note !== undefined && (
          <CardsNote
            kicker={note.kicker}
            text={note.text}
            locale={locale}
            fallbackLocale={fallbackLocale}
          />
        )}
        {bodyInjectSlot !== undefined && (
          <div data-cards-slot="body-inject">{bodyInjectSlot}</div>
        )}
      </>
    );
  };

  return (
    <article
      className={cx(
        "cards-surface",
        "cards-card",
        archetype !== undefined && `cards-${archetype}`,
        toneClass,
        interactive && "cards-card--interactive",
        disabled && "is-disabled",
        className,
      )}
      data-cards-card-id={cardId}
      data-cards-type={archetype}
      data-cards-priority={effectivePriority}
      data-cards-tile={tile}
      data-cards-density={density}
      data-cards-tone={tone}
      data-cards-collapsed={isCollapsed ? "true" : undefined}
      aria-disabled={disabled ? "true" : undefined}
      {...rest}
    >
      {headerSlot !== undefined
        ? headerSlot
        : effectiveHeader !== undefined && (
            <CardsHeader
              kicker={effectiveHeader.kicker}
              title={effectiveHeader.title}
              subtitle={effectiveHeader.subtitle}
              badge={effectiveHeader.badge}
              status={effectiveHeader.status}
              collapsedSummary={collapsedSummary}
              collapsible={collapsible}
              collapsed={isCollapsed}
              onToggleCollapse={handleToggleCollapse}
              expandable={expandable}
              onExpand={handleExpand}
              actions={headerActions}
              headerActionsSlot={headerActionsSlot}
              heroEmblem={heroEmblem}
              isHero={archetype === "hero"}
              isStep={isStep || archetype === "step"}
              stepNumber={stepNumber}
              stepTag={stepTag}
              locale={locale}
              fallbackLocale={fallbackLocale}
            />
          )}

      <div
        className="cards-card__collapsible"
        inert={isCollapsed ? true : undefined}
      >
        <div className="cards-card__collapsible-inner">
          <div className={cx("cards-card__body", bodyClassName)}>
            {renderBodyContent()}
          </div>
          {hasFooter && (
            <footer className="cards-card__footer">
              {footer?.left !== undefined && (
                <span>{textOf(footer.left, locale, fallbackLocale)}</span>
              )}
              {footer?.right !== undefined && (
                <span>{textOf(footer.right, locale, fallbackLocale)}</span>
              )}
              {footer?.actions !== undefined && footer.actions.length > 0 && (
                <div className="cards-card__actions">
                  {footer.actions.map((action) =>
                    renderCardAction(
                      action,
                      {
                        disabled,
                        locale,
                        fallbackLocale,
                        onAction: emitCardAction,
                      },
                      action.id,
                    ),
                  )}
                </div>
              )}
              {footerContent}
              {footerSlot !== undefined && (
                <div data-cards-slot="footer">{footerSlot}</div>
              )}
            </footer>
          )}
        </div>
      </div>
    </article>
  );
}

export type CardsSurfaceProps = CardsCardProps;

export function CardsSurface(props: CardsSurfaceProps) {
  return <CardsCard {...props} />;
}
