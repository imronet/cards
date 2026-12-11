"use client";

import { sanitizePlainText, sanitizeUrl } from "@cards/core";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";
import { CardsIcon, cx, textOf } from "./internal.js";
import type { CardsLightboxItem } from "./types.js";

export type OverlayElementTarget =
  | HTMLElement
  | RefObject<HTMLElement | null>
  | null
  | undefined;

export interface CardsOverlayProps {
  open: boolean;
  onClose: () => void;
  title?: string | undefined;
  footer?: ReactNode | undefined;
  backgroundRoot?: OverlayElementTarget;
  triggerRef?: RefObject<HTMLElement | null> | undefined;
  portalContainer?: HTMLElement | null | undefined;
  closeLabel?: string | undefined;
  ariaLabel?: string | undefined;
  onKeyDown?: ((event: KeyboardEvent) => void) | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  id?: string | undefined;
  children?: ReactNode | undefined;
}

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function resolveElementTarget(target: OverlayElementTarget): HTMLElement | null {
  if (!target) {
    return null;
  }
  if ("current" in target) {
    return target.current ?? null;
  }
  return target;
}

export function CardsOverlay({
  open,
  onClose,
  title,
  footer,
  backgroundRoot,
  triggerRef,
  portalContainer,
  closeLabel = "Close",
  ariaLabel,
  onKeyDown,
  className,
  style,
  id,
  children,
}: CardsOverlayProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  const onKeyDownRef = useRef(onKeyDown);

  onCloseRef.current = onClose;
  onKeyDownRef.current = onKeyDown;

  useEffect(() => {
    if (!open || !isClient || typeof document === "undefined") {
      return;
    }

    const bgEl = resolveElementTarget(backgroundRoot);
    const initialTrigger = triggerRef?.current ?? null;
    const activeEl = document.activeElement;
    const fallbackTrigger =
      activeEl && typeof (activeEl as HTMLElement).focus === "function"
        ? (activeEl as HTMLElement)
        : null;

    if (bgEl) {
      bgEl.inert = true;
    }

    const focusTarget = closeButtonRef.current ?? dialogRef.current;
    focusTarget?.focus?.();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      onKeyDownRef.current?.(event);
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (bgEl) {
        bgEl.inert = false;
      }
      const restoreTarget = triggerRef?.current ?? initialTrigger ?? fallbackTrigger;
      restoreTarget?.focus?.();
    };
  }, [open, isClient, backgroundRoot, triggerRef]);

  if (!open || !isClient || typeof document === "undefined") {
    return null;
  }

  const targetContainer = portalContainer ?? document.body;
  if (!targetContainer) {
    return null;
  }

  const safeTitle = title !== undefined ? sanitizePlainText(title) : undefined;
  const safeCloseLabel = sanitizePlainText(closeLabel);
  const safeAriaLabel =
    safeTitle === undefined
      ? sanitizePlainText(ariaLabel ?? "Dialog")
      : undefined;

  return createPortal(
    <div
      className="cards-overlay-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCloseRef.current();
        }
      }}
    >
      <div
        ref={dialogRef}
        id={id}
        style={style}
        className={cx("cards-overlay-dialog", className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={safeTitle !== undefined ? titleId : undefined}
        aria-label={safeAriaLabel}
        data-cards-expanded="true"
        tabIndex={-1}
      >
        <header className="cards-overlay-dialog__header">
          {safeTitle !== undefined ? (
            <h2 className="cards-card__title" id={titleId}>
              {safeTitle}
            </h2>
          ) : (
            <span aria-hidden="true" />
          )}
          <button
            ref={closeButtonRef}
            type="button"
            className="cards-card__expand"
            aria-label={safeCloseLabel}
            title={safeCloseLabel}
            onClick={() => onCloseRef.current()}
          >
            <CardsIcon kind="close" />
          </button>
        </header>
        <div className="cards-overlay-dialog__body">{children}</div>
        {footer !== undefined && (
          <footer className="cards-overlay-dialog__footer">{footer}</footer>
        )}
      </div>
    </div>,
    targetContainer,
  );
}

export interface CardsLightboxProps {
  open: boolean;
  items: readonly CardsLightboxItem[];
  startIndex: number;
  onClose: () => void;
  onIndexChange?: ((index: number) => void) | undefined;
  backgroundRoot?: OverlayElementTarget;
  triggerRef?: RefObject<HTMLElement | null> | undefined;
  portalContainer?: HTMLElement | null | undefined;
  locale?: string | undefined;
  fallbackLocale?: string | undefined;
  closeLabel?: string | undefined;
  prevLabel?: string | undefined;
  nextLabel?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  id?: string | undefined;
}

function normalizeSlideIndex(index: number, length: number): number {
  if (length <= 0) {
    return 0;
  }
  const truncated = Number.isFinite(index) ? Math.trunc(index) : 0;
  return ((truncated % length) + length) % length;
}

export function CardsLightbox({
  open,
  items,
  startIndex,
  onClose,
  onIndexChange,
  backgroundRoot,
  triggerRef,
  portalContainer,
  locale,
  fallbackLocale,
  closeLabel = "Close",
  prevLabel = "Prev",
  nextLabel = "Next",
  className,
  style,
  id,
}: CardsLightboxProps) {
  const length = items.length;
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    normalizeSlideIndex(startIndex, length),
  );

  useEffect(() => {
    if (open) {
      setActiveIndex(normalizeSlideIndex(startIndex, length));
    }
  }, [open, startIndex, length]);

  if (!open || length === 0) {
    return null;
  }

  const safeIndex = normalizeSlideIndex(activeIndex, length);
  const current = items[safeIndex];
  if (!current) {
    return null;
  }

  const navigateTo = (nextIndex: number) => {
    if (length < 2) {
      return;
    }
    const normalized = normalizeSlideIndex(nextIndex, length);
    setActiveIndex(normalized);
    onIndexChange?.(normalized);
  };

  const alt = textOf(current.alt, locale, fallbackLocale);
  const slideTitle =
    current.title !== undefined
      ? textOf(current.title, locale, fallbackLocale)
      : alt;
  const captionText =
    current.caption !== undefined
      ? textOf(current.caption, locale, fallbackLocale)
      : "";
  const metaText =
    current.meta !== undefined
      ? textOf(current.meta, locale, fallbackLocale)
      : "";
  const metaLine = [captionText, metaText].filter(Boolean).join(" // ");
  const safeSrc = sanitizeUrl(current.src, "media");

  const safePrevLabel = sanitizePlainText(prevLabel);
  const safeNextLabel = sanitizePlainText(nextLabel);

  const footer = (
    <>
      <button
        type="button"
        className="cards-button cards-button--sm"
        aria-label={safePrevLabel}
        disabled={length < 2}
        onClick={() => navigateTo(safeIndex - 1)}
      >
        {safePrevLabel}
      </button>
      <span className="cards-lightbox__counter">
        {`${safeIndex + 1} / ${length}`}
      </span>
      <button
        type="button"
        className="cards-button cards-button--sm"
        aria-label={safeNextLabel}
        disabled={length < 2}
        onClick={() => navigateTo(safeIndex + 1)}
      >
        {safeNextLabel}
      </button>
    </>
  );

  return (
    <CardsOverlay
      open={open}
      onClose={onClose}
      title={slideTitle}
      footer={footer}
      backgroundRoot={backgroundRoot}
      triggerRef={triggerRef}
      portalContainer={portalContainer}
      closeLabel={closeLabel}
      className={className}
      style={style}
      id={id}
      onKeyDown={(event) => {
        if (length > 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
          event.preventDefault();
          navigateTo(safeIndex + (event.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <figure className="cards-lightbox__figure">
        {safeSrc !== null ? (
          <img className="cards-lightbox__img" src={safeSrc} alt={alt} />
        ) : (
          <p className="cards-empty__message">Media unavailable</p>
        )}
        <figcaption className="cards-lightbox__caption">
          <p className="cards-lightbox__title">{slideTitle}</p>
          <p className="cards-lightbox__meta">{metaLine}</p>
        </figcaption>
      </figure>
    </CardsOverlay>
  );
}
