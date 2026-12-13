import {
  append,
  attr,
  createCleanupScope,
  el,
  findCard,
  qs,
  qsa,
  removeNode,
  resolveDocument,
  sanitizePlainText,
  sanitizeUrl,
  setCardCollapsed,
  svgIcon,
} from "../dom.js";
import type { CardActionEvent } from "../types.js";

export interface LightboxItem {
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  meta?: string;
}

export interface OverlayControllerOptions {
  backgroundRoot?: HTMLElement;
  document?: Document;
}

export interface OpenCardOptions {
  title?: string;
}

export interface OverlayController {
  openCard(sourceEl: HTMLElement, trigger?: HTMLElement, opts?: OpenCardOptions): void;
  openLightbox(
    items: readonly LightboxItem[],
    startIndex: number,
    trigger?: HTMLElement,
  ): void;
  handleAction(event: CardActionEvent, root: HTMLElement): boolean;
  close(): void;
  isOpen(): boolean;
  destroy(): void;
}

let seq = 0;

export function createOverlayController(
  opts: OverlayControllerOptions = {},
): OverlayController {
  const { backgroundRoot: bg, document: optDoc } = opts;
  let scope = createCleanupScope();
  let backdropEl: HTMLElement | null = null;
  let activeTrigger: HTMLElement | null = null;
  let destroyed = false;

  const getDoc = (fallback?: HTMLElement) => resolveDocument(bg ?? fallback, optDoc);

  const teardown = (restore: boolean): void => {
    scope.dispose();
    if (backdropEl) {
      removeNode(backdropEl);
      backdropEl = null;
    }
    if (bg) {
      bg.inert = false;
    }
    const t = activeTrigger;
    activeTrigger = null;
    if (restore) {
      t?.focus?.();
    }
  };

  const mountDialog = (
    doc: Document,
    title: string,
    bodyNode: HTMLElement,
    footerNodes: readonly HTMLElement[],
    trigger?: HTMLElement,
    onKey?: (e: KeyboardEvent) => void,
  ): HTMLElement => {
    if (destroyed) {
      return el(doc, "h2");
    }
    teardown(false);
    const s = (scope = createCleanupScope());
    const on = s.on;
    activeTrigger = trigger ?? null;

    const titleId = `cards-overlay-${++seq}`;
    const backdrop = el(doc, "div", "cards-overlay-backdrop");
    const dialog = el(doc, "div", "cards-overlay-dialog", {
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": titleId,
      "data-cards-expanded": "true",
    });
    dialog.tabIndex = -1;

    const titleEl = el(doc, "h2", "cards-card__title", title, { id: titleId });
    const closeBtn = append(
      el(doc, "button", "cards-card__expand", { "aria-label": "Close", title: "Close" }),
      svgIcon(doc, "close"),
    );
    on(closeBtn, "click", () => teardown(true));

    const footer = footerNodes.length
      ? append(el(doc, "footer", "cards-overlay-dialog__footer"), ...footerNodes)
      : null;

    append(
      doc.body,
      append(
        backdrop,
        append(
          dialog,
          append(el(doc, "header", "cards-overlay-dialog__header"), titleEl, closeBtn),
          append(el(doc, "div", "cards-overlay-dialog__body"), bodyNode),
          footer,
        ),
      ),
    );

    on(backdrop, "click", (e) => {
      if (e.target === backdrop) {
        teardown(true);
      }
    });
    on(doc, "keydown", (e) => {
      const ke = e as KeyboardEvent;
      if (ke.key === "Escape") {
        ke.preventDefault();
        teardown(true);
      } else {
        onKey?.(ke);
      }
    });

    backdropEl = backdrop;
    if (bg) {
      bg.inert = true;
    }
    (typeof closeBtn.focus === "function" ? closeBtn : dialog).focus?.();
    return titleEl;
  };

  const openCard = (
    sourceEl: HTMLElement,
    trigger?: HTMLElement,
    cardOpts?: OpenCardOptions,
  ): void => {
    const doc = getDoc(sourceEl);
    const title = sanitizePlainText(
      cardOpts?.title ?? qs(sourceEl, ".cards-card__title")?.textContent ?? "Card",
    );
    const clone = sourceEl.cloneNode ? (sourceEl.cloneNode(true) as HTMLElement) : sourceEl;
    setCardCollapsed(clone, false);
    clone.removeAttribute("id");
    for (const sel of [".cards-card__collapse", ".cards-card__expand"]) {
      for (const node of qsa(clone, sel)) {
        removeNode(node);
      }
    }
    mountDialog(doc, title, clone, [], trigger);
  };

  const openLightbox = (
    items: readonly LightboxItem[],
    startIndex: number,
    trigger?: HTMLElement,
  ): void => {
    const len = items.length;
    if (destroyed || !len) {
      return;
    }
    const doc = getDoc(trigger);
    let idx = ((Math.trunc(startIndex) % len) + len) % len;

    const figure = el(doc, "figure", "cards-lightbox__figure");
    const capTitle = el(doc, "p", "cards-lightbox__title");
    const capMeta = el(doc, "p", "cards-lightbox__meta");
    const caption = append(el(doc, "figcaption", "cards-lightbox__caption"), capTitle, capMeta);
    const counter = el(doc, "span", "cards-lightbox__counter");

    const mkBtn = (label: string) => {
      const b = el(doc, "button", "cards-button cards-button--sm", label, { "aria-label": label });
      b.disabled = len < 2;
      return b;
    };
    const prevBtn = mkBtn("Prev");
    const nextBtn = mkBtn("Next");

    let titleEl: HTMLElement | null = null;
    const render = (nextIdx: number): void => {
      idx = ((nextIdx % len) + len) % len;
      const item = items[idx];
      if (!item) {
        return;
      }
      const alt = sanitizePlainText(item.alt);
      const slideTitle = sanitizePlainText(item.title || alt);
      counter.textContent = `${idx + 1} / ${len}`;
      if (titleEl) {
        titleEl.textContent = slideTitle;
      }
      const safeSrc = sanitizeUrl(item.src, "media");
      figure.replaceChildren(
        safeSrc
          ? el(doc, "img", "cards-lightbox__img", { src: safeSrc, alt })
          : el(doc, "p", "cards-empty__message", "Media unavailable"),
        caption,
      );
      capTitle.textContent = slideTitle;
      capMeta.textContent = sanitizePlainText(
        [item.caption, item.meta].filter(Boolean).join(" // "),
      );
    };

    titleEl = mountDialog(doc, "", figure, [prevBtn, counter, nextBtn], trigger, (ke) => {
      if (len > 1 && (ke.key === "ArrowLeft" || ke.key === "ArrowRight")) {
        ke.preventDefault();
        render(idx + (ke.key === "ArrowRight" ? 1 : -1));
      }
    });
    scope.on(prevBtn, "click", () => render(idx - 1));
    scope.on(nextBtn, "click", () => render(idx + 1));
    render(idx);
  };

  const handleAction = (event: CardActionEvent, root: HTMLElement): boolean => {
    if (event.type !== "expand-request" && event.type !== "gallery-open") {
      return false;
    }
    const card = findCard(root, event.cardId);
    if (!card) {
      return false;
    }
    if (event.type === "expand-request") {
      openCard(card, event.trigger);
      return true;
    }
    const items = qsa(card, ".cards-gallery__item").map((fig): LightboxItem => {
      const img = qs(fig, "img");
      return {
        src: img ? attr(img, "data-cards-plate-src") ?? attr(img, "src") ?? "" : "",
        alt: img ? attr(img, "alt") ?? "" : "",
        title: qs(fig, ".cards-gallery__title")?.textContent ?? "",
        meta: qs(fig, ".cards-gallery__meta")?.textContent ?? "",
      };
    });
    if (!items.length) {
      return false;
    }
    openLightbox(items, event.index, event.trigger);
    return true;
  };

  return {
    openCard,
    openLightbox,
    handleAction,
    close: () => teardown(true),
    isOpen: () => backdropEl !== null,
    destroy: () => {
      destroyed = true;
      teardown(false);
    },
  };
}
