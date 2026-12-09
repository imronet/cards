import {
  resolveLocalizedText,
  sanitizePlainText,
  sanitizeUrl,
} from "@cards/core";
import type { LocalizedText, UrlSanitizationContext } from "@cards/core";
import type { SlotMount } from "./types.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const HTTP_URL_RE = /^https?:\/\//i;
const ICON_PATHS = {
  chevron: "M4 6l4 4 4-4",
  plus: "M3 8h10M8 3v10",
  close: "M3.5 3.5l9 9M12.5 3.5l-9 9",
  external: "M6 3h7v7M13 3L3.5 12.5",
} as const;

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
      cleanups.push(() => target.removeEventListener(type, listener));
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
  target?: HTMLElement | null,
  explicitDoc?: Document,
): Document {
  const doc = explicitDoc ?? target?.ownerDocument ?? globalThis.document;
  if (!doc) {
    throw new Error("Document required");
  }
  return doc;
}

export function toggleAttr(
  node: Element,
  name: string,
  value: string | false | null | undefined,
): void {
  if (value === false || value === null || value === undefined) {
    node.removeAttribute(name);
  } else {
    node.setAttribute(name, value);
  }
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
  textOrAttrs?: string | AttrMap,
  attrs?: AttrMap,
): HTMLElementTagNameMap[K] {
  const node = doc.createElement(tag);
  if (tag === "button") {
    (node as HTMLButtonElement).type = "button";
  }
  if (className) {
    node.className = className;
  }
  if (typeof textOrAttrs === "string") {
    node.textContent = textOrAttrs;
  } else if (textOrAttrs) {
    setAttrs(node, textOrAttrs);
  }
  if (attrs) {
    setAttrs(node, attrs);
  }
  return node;
}

export function append<T extends Node>(
  parent: T,
  ...children: ReadonlyArray<Node | null | undefined | false>
): T {
  for (const child of children) {
    if (child) {
      parent.appendChild(child);
    }
  }
  return parent;
}

export function svgIcon(
  doc: Document,
  kind: keyof typeof ICON_PATHS,
): SVGSVGElement {
  const svg = doc.createElementNS(SVG_NS, "svg");
  setAttrs(svg, { viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false" });
  const path = doc.createElementNS(SVG_NS, "path");
  path.setAttribute("d", ICON_PATHS[kind]);
  svg.appendChild(path);
  return svg;
}

export { sanitizePlainText, sanitizeUrl } from "@cards/core";

export const textOf = (
  value: LocalizedText,
  locale?: string,
  fallbackLocale?: string,
): string => sanitizePlainText(resolveLocalizedText(value, locale, fallbackLocale));

export const safeUrl = (
  raw: string | undefined,
  context: UrlSanitizationContext,
): string | null => (raw === undefined ? null : sanitizeUrl(raw, context));

export function setSafeLinkHref(anchor: HTMLAnchorElement, safeHref: string): void {
  anchor.setAttribute("href", safeHref);
  const ext = HTTP_URL_RE.test(safeHref);
  toggleAttr(anchor, "target", ext ? "_blank" : false);
  toggleAttr(anchor, "rel", ext ? "noopener noreferrer" : false);
}

export const resolveSlotMount = (
  slots: Record<string, SlotMount> | undefined,
  cardId: string,
  slotKey: string,
  declaredId?: string,
): SlotMount | undefined =>
  slots &&
  ((declaredId ? slots[`${cardId}:${declaredId}`] : undefined) ??
    slots[`${cardId}:${slotKey}`] ??
    (declaredId ? slots[declaredId] : undefined) ??
    slots[slotKey]);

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

export const removeNode = (node: HTMLElement): void => {
  node.parentNode?.removeChild(node);
};

export const attr = (node: Element, name: string): string | null =>
  node.getAttribute(name);

export const qs = (root: ParentNode, sel: string): HTMLElement | null =>
  root.querySelector(sel) as HTMLElement | null;

export const qsa = (root: ParentNode, sel: string): HTMLElement[] =>
  Array.from(root.querySelectorAll(sel)) as HTMLElement[];

export function findCard(root: HTMLElement, id: string): HTMLElement | null {
  for (const node of [root, ...qsa(root, "[data-cards-card-id]"), ...qsa(root, "[id]")]) {
    if (attr(node, "data-cards-card-id") === id || node.id === id) {
      return node;
    }
  }
  return null;
}

export function setCardCollapsed(
  card: HTMLElement,
  collapsed: boolean,
  auto = false,
): void {
  toggleAttr(card, "data-cards-collapsed", collapsed && "true");
  toggleAttr(card, "data-cards-auto-collapsed", collapsed && auto && "true");
  const section = qs(card, ".cards-card__collapsible");
  if (section) {
    section.inert = collapsed;
  }
  qs(card, ".cards-card__collapse")?.setAttribute("aria-expanded", String(!collapsed));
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
