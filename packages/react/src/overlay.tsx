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

export interface CardsModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  kicker?: string | undefined;
  size?: "sm" | "md" | "lg" | undefined;
  footer?: ReactNode | undefined;
  leadingFooter?: ReactNode | undefined;
  /** App root to isolate. The modal is portaled to document.body. */
  backgroundRoot?: OverlayElementTarget;
  triggerRef?: RefObject<HTMLElement | null> | undefined;
  closeOnBackdrop?: boolean | undefined;
  closeOnEscape?: boolean | undefined;
  children?: ReactNode | undefined;
}

export function getModalTabTarget<T>(
  tabStops: readonly T[],
  active: T | null,
  backwards: boolean,
): T | undefined {
  const index = active === null ? -1 : tabStops.indexOf(active);
  const next = index < 0 ? (backwards ? tabStops.length - 1 : 0) : index + (backwards ? -1 : 1);
  return tabStops[(next + tabStops.length) % tabStops.length];
}

function getModalTabStops(dialog: HTMLElement): HTMLElement[] {
  const view = dialog.ownerDocument.defaultView;
  const candidates = Array.from(dialog.querySelectorAll<HTMLElement>(
    "a[href], area[href], button, input, select, textarea, iframe, summary, audio[controls], video[controls], [contenteditable], [tabindex]",
  )).filter((element) =>
    (element.tabIndex >= 0 || (element.isContentEditable && !element.hasAttribute("tabindex"))) &&
    !element.matches(":disabled") &&
    !element.closest("[inert]") &&
    element.getClientRects().length > 0 &&
    view?.getComputedStyle(element).visibility === "visible",
  );
  const radios = candidates.filter((element): element is HTMLInputElement =>
    element.matches('input[type="radio"][name]'),
  );
  return candidates.filter((element) => {
    if (!element.matches('input[type="radio"][name]')) {
      return true;
    }
    const radio = element as HTMLInputElement;
    const group = radios.filter((member) => member.name === radio.name && member.form === radio.form);
    return !radio.name || radio === (group.find((member) => member.checked) ?? group[0]);
  }).sort((a, b) =>
    (a.tabIndex > 0 ? a.tabIndex : Infinity) - (b.tabIndex > 0 ? b.tabIndex : Infinity),
  );
}

export function CardsModal({
  open,
  onClose,
  title,
  kicker,
  size = "md",
  footer,
  leadingFooter,
  backgroundRoot,
  triggerRef,
  closeOnBackdrop = true,
  closeOnEscape = true,
  children,
}: CardsModalProps) {
  const isClient = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dismissal = useRef({ onClose, closeOnEscape });
  dismissal.current = { onClose, closeOnEscape };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !isClient || !dialog) {
      return;
    }

    const doc = dialog.ownerDocument;
    const background = resolveElementTarget(backgroundRoot);
    const isolated = background && !background.contains(dialog) ? background : null;
    const wasInert = isolated?.inert ?? false;
    const initialTrigger = triggerRef?.current ?? (doc.activeElement as HTMLElement | null);
    if (isolated) {
      isolated.inert = true;
    }
    (closeRef.current ?? dialog).focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }
      if (event.key === "Escape" && dismissal.current.closeOnEscape) {
        event.preventDefault();
        dismissal.current.onClose();
      } else if (event.key === "Tab") {
        event.preventDefault();
        const active = doc.activeElement as HTMLElement | null;
        (getModalTabTarget(getModalTabStops(dialog), active, event.shiftKey) ?? dialog).focus();
      }
    };
    doc.addEventListener("keydown", handleKeyDown);
    return () => {
      doc.removeEventListener("keydown", handleKeyDown);
      if (isolated) {
        isolated.inert = wasInert;
      }
      (triggerRef?.current ?? initialTrigger)?.focus?.();
    };
  }, [open, isClient, backgroundRoot, triggerRef]);

  if (!open || !isClient || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="cards-overlay-backdrop cards-modal-backdrop"
      onClick={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className={`cards-modal cards-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="cards-modal__header">
          <div className="cards-modal__heading">
            {kicker !== undefined && <p className="cards-card__kicker">{sanitizePlainText(kicker)}</p>}
            <h2 className="cards-card__title" id={titleId}>{sanitizePlainText(title)}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="cards-card__expand cards-modal__close"
            aria-label="Close"
            onClick={onClose}
          >
            <CardsIcon kind="close" />
          </button>
        </header>
        <div className="cards-modal__body">{children}</div>
        {(footer !== undefined || leadingFooter !== undefined) && (
          <footer className="cards-modal__footer">
            {leadingFooter !== undefined && <div className="cards-modal__status">{leadingFooter}</div>}
            {footer !== undefined && <div className="cards-modal__actions">{footer}</div>}
          </footer>
        )}
      </div>
    </div>,
    document.body,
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
