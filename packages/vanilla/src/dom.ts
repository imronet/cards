import {
  resolveLocalizedText,
  sanitizePlainText,
  sanitizeUrl,
} from "@cards/core";
import type { LocalizedText, UrlSanitizationContext } from "@cards/core";
import type { SlotMount } from "./types.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const HTTP_URL_RE = /^https?:\/\//i;

export type AttrMap = Record<string, string | undefined>;

export interface CleanupScope {
  on<K extends keyof HTMLElementEventMap>(
    target: EventTarget,
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
  ): void;
  on(target: EventTarget, type: string, listener: EventListener): void;
  add(cleanup: () => void): void;
  dispose(): void;
}

export function createCleanupScope(): CleanupScope {
  const cleanups: Array<() => void> = [];
  return {
    on(target: EventTarget, type: string, listener: EventListener) {
      target.addEventListener(type, listener);
      cleanups.push(() => {
        target.removeEventListener(type, listener);
      });
    },
    add(cleanup: () => void) {
      cleanups.push(cleanup);
    },
    dispose() {
      for (let i = cleanups.length - 1; i >= 0; i -= 1) {
        cleanups[i]?.();
      }
      cleanups.length = 0;
    },
  };
}

export function resolveDocument(
  target: HTMLElement,
  explicitDoc?: Document,
): Document {
  const doc = explicitDoc ?? target.ownerDocument ?? globalThis.document;
  if (!doc) {
    throw new Error("@cards/vanilla: Document instance is required.");
  }
  return doc;
}

export function setAttrs(node: Element, attrs: AttrMap): void {
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined) {
      node.setAttribute(k, v);
    }
  }
}

export function el<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  className?: string,
  text?: string,
  attrs?: AttrMap,
): HTMLElementTagNameMap[K] {
  const node = doc.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  if (attrs) {
    setAttrs(node, attrs);
  }
  return node;
}

export function append(
  parent: Node,
  ...children: ReadonlyArray<Node | null | undefined | false>
): void {
  for (const child of children) {
    if (child) {
      parent.appendChild(child);
    }
  }
}

export function svgIcon(
  doc: Document,
  kind: "chevron" | "plus" | "external",
): SVGSVGElement {
  const svg = doc.createElementNS(SVG_NS, "svg");
  setAttrs(svg, { viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false" });
  const shape = (tag: "polyline" | "line", attrs: AttrMap) => {
    const node = doc.createElementNS(SVG_NS, tag);
    setAttrs(node, attrs);
    svg.appendChild(node);
  };
  if (kind === "chevron") {
    shape("polyline", { points: "4 6 8 10 12 6" });
  } else if (kind === "plus") {
    shape("line", { x1: "3", y1: "8", x2: "13", y2: "8" });
    shape("line", { x1: "8", y1: "3", x2: "8", y2: "13" });
  } else {
    shape("polyline", { points: "6 3 13 3 13 10" });
    shape("line", { x1: "13", y1: "3", x2: "3.5", y2: "12.5" });
  }
  return svg;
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

export function setSafeLinkHref(anchor: HTMLAnchorElement, safeHref: string): void {
  anchor.setAttribute("href", safeHref);
  if (HTTP_URL_RE.test(safeHref)) {
    setAttrs(anchor, { target: "_blank", rel: "noopener noreferrer" });
  } else {
    anchor.removeAttribute("target");
    anchor.removeAttribute("rel");
  }
}

export function resolveSlotMount(
  slots: Record<string, SlotMount> | undefined,
  cardId: string,
  slotKey: string,
  declaredId?: string,
): SlotMount | undefined {
  if (!slots) {
    return undefined;
  }
  return (
    (declaredId ? slots[`${cardId}:${declaredId}`] : undefined) ??
    slots[`${cardId}:${slotKey}`] ??
    (declaredId ? slots[declaredId] : undefined) ??
    slots[slotKey]
  );
}

export function mountSlotInto(
  scope: CleanupScope,
  container: HTMLElement,
  slotMount: SlotMount,
): void {
  if (typeof slotMount === "function") {
    const cleanup = slotMount(container);
    if (typeof cleanup === "function") {
      scope.add(cleanup);
    }
  } else {
    container.appendChild(slotMount);
  }
}

export function removeNode(node: HTMLElement): void {
  node.parentNode?.removeChild(node);
}

export function replaceNode(
  target: HTMLElement,
  current: HTMLElement,
  next: HTMLElement,
): void {
  if (current.parentNode) {
    current.parentNode.replaceChild(next, current);
  } else {
    target.appendChild(next);
  }
}
