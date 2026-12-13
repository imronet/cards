"use client";

import {
  computeAutoCollapsePlan,
  isApplePlatform,
  isCooperativeZoomModifier,
  resolveMapZoomHint,
  sanitizePlainText,
} from "@cards/core";
import type {
  AutoCollapseChangeEvent,
  AutoCollapseItem,
  CooperativeZoomMapAdapter,
  LocalizedText,
} from "@cards/core";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type {
  PointerEvent as ReactPointerEvent,
  RefCallback,
  RefObject,
} from "react";
import {
  reduceToastQueue,
  reduceTooltipInteraction,
  reduceTransientSlot,
  shouldDismissOutsideTarget,
} from "./control-helpers.js";
import type {
  TooltipInteractionEvent,
  TooltipInteractionState,
  TransientSlotState,
} from "./control-helpers.js";
import type {
  CardsLightboxProps,
  CardsOverlayProps,
  OverlayElementTarget,
} from "./overlay.js";
import type { CardsLightboxItem } from "./types.js";

/* ============================================================================
   1. useCardsOverlay
   ============================================================================ */

export type CardsOverlayState<TPayload = unknown> =
  | { kind: "closed" }
  | { kind: "card"; payload: TPayload; title?: string | undefined }
  | { kind: "lightbox"; items: readonly CardsLightboxItem[]; startIndex: number };

export interface UseCardsOverlayOptions {
  backgroundRoot?: OverlayElementTarget;
  portalContainer?: HTMLElement | null | undefined;
  onClose?: (() => void) | undefined;
}

export interface OpenOverlayPayloadOptions {
  title?: string | undefined;
  trigger?: HTMLElement | null | undefined;
}

export interface UseCardsOverlayReturn<TPayload = unknown> {
  readonly open: boolean;
  readonly kind: CardsOverlayState<TPayload>["kind"];
  readonly state: CardsOverlayState<TPayload>;
  readonly payload: TPayload | null;
  readonly lightboxItems: readonly CardsLightboxItem[];
  readonly lightboxIndex: number;
  readonly triggerRef: RefObject<HTMLElement | null>;
  openOverlay(payload: TPayload, opts?: OpenOverlayPayloadOptions): void;
  openCard(payload: TPayload, opts?: OpenOverlayPayloadOptions): void;
  openLightbox(
    items: readonly CardsLightboxItem[],
    startIndex?: number,
    trigger?: HTMLElement | null,
  ): void;
  setLightboxIndex(index: number): void;
  close(): void;
  getOverlayProps(
    overrides?: Partial<Omit<CardsOverlayProps, "open" | "onClose">>,
  ): CardsOverlayProps;
  getLightboxProps(
    overrides?: Partial<
      Omit<CardsLightboxProps, "open" | "onClose" | "items" | "startIndex">
    >,
  ): CardsLightboxProps;
}

function captureTrigger(
  triggerRef: RefObject<HTMLElement | null>,
  explicit?: HTMLElement | null,
): void {
  if (explicit !== undefined) {
    triggerRef.current = explicit;
    return;
  }
  if (typeof document !== "undefined") {
    const active = document.activeElement;
    if (active && typeof (active as HTMLElement).focus === "function") {
      triggerRef.current = active as HTMLElement;
    }
  }
}

export function useCardsOverlay<TPayload = unknown>(
  options: UseCardsOverlayOptions = {},
): UseCardsOverlayReturn<TPayload> {
  const { backgroundRoot, portalContainer, onClose } = options;
  const [state, setState] = useState<CardsOverlayState<TPayload>>({ kind: "closed" });
  const triggerRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const openOverlay = useCallback(
    (payload: TPayload, opts?: OpenOverlayPayloadOptions) => {
      captureTrigger(triggerRef, opts?.trigger);
      setState({
        kind: "card",
        payload,
        title: opts?.title,
      });
    },
    [],
  );

  const openLightbox = useCallback(
    (
      items: readonly CardsLightboxItem[],
      startIndex = 0,
      trigger?: HTMLElement | null,
    ) => {
      if (items.length === 0) {
        return;
      }
      captureTrigger(triggerRef, trigger);
      setState({
        kind: "lightbox",
        items,
        startIndex,
      });
    },
    [],
  );

  const setLightboxIndex = useCallback((index: number) => {
    setState((prev) =>
      prev.kind === "lightbox" ? { ...prev, startIndex: index } : prev,
    );
  }, []);

  const close = useCallback(() => {
    setState((prev) => {
      if (prev.kind === "closed") {
        return prev;
      }
      return { kind: "closed" };
    });
    onCloseRef.current?.();
  }, []);

  const getOverlayProps = useCallback(
    (
      overrides?: Partial<Omit<CardsOverlayProps, "open" | "onClose">>,
    ): CardsOverlayProps => ({
      open: state.kind === "card",
      onClose: close,
      triggerRef,
      backgroundRoot,
      portalContainer,
      title: state.kind === "card" ? state.title : undefined,
      ...overrides,
    }),
    [state, close, backgroundRoot, portalContainer],
  );

  const getLightboxProps = useCallback(
    (
      overrides?: Partial<
        Omit<CardsLightboxProps, "open" | "onClose" | "items" | "startIndex">
      >,
    ): CardsLightboxProps => ({
      open: state.kind === "lightbox",
      items: state.kind === "lightbox" ? state.items : [],
      startIndex: state.kind === "lightbox" ? state.startIndex : 0,
      onIndexChange: setLightboxIndex,
      onClose: close,
      triggerRef,
      backgroundRoot,
      portalContainer,
      ...overrides,
    }),
    [state, setLightboxIndex, close, backgroundRoot, portalContainer],
  );

  return {
    open: state.kind !== "closed",
    kind: state.kind,
    state,
    payload: state.kind === "card" ? state.payload : null,
    lightboxItems: state.kind === "lightbox" ? state.items : [],
    lightboxIndex: state.kind === "lightbox" ? state.startIndex : 0,
    triggerRef,
    openOverlay,
    openCard: openOverlay,
    openLightbox,
    setLightboxIndex,
    close,
    getOverlayProps,
    getLightboxProps,
  };
}

/* ============================================================================
   2. useScrollSpy
   ============================================================================ */

export interface UseScrollSpyOptions {
  navRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  itemSelector?: string | undefined;
  targetAttr?: string | undefined;
  activeClass?: string | undefined;
  enabled?: boolean | undefined;
  initialActiveId?: string | undefined;
  onActiveChange?: ((targetId: string) => void) | undefined;
}

export interface UseScrollSpyReturn {
  readonly activeId: string;
  setActive(targetId: string): void;
}

function findCardNode(root: HTMLElement, id: string): HTMLElement | null {
  const candidates: HTMLElement[] = [
    root,
    ...(Array.from(root.querySelectorAll("[data-cards-card-id]")) as HTMLElement[]),
    ...(Array.from(root.querySelectorAll("[id]")) as HTMLElement[]),
  ];
  for (const node of candidates) {
    if (node.getAttribute("data-cards-card-id") === id || node.id === id) {
      return node;
    }
  }
  return null;
}

function applyCardCollapsedDom(
  card: HTMLElement,
  collapsed: boolean,
  auto = false,
): void {
  if (collapsed) {
    card.setAttribute("data-cards-collapsed", "true");
    if (auto) {
      card.setAttribute("data-cards-auto-collapsed", "true");
    } else {
      card.removeAttribute("data-cards-auto-collapsed");
    }
  } else {
    card.removeAttribute("data-cards-collapsed");
    card.removeAttribute("data-cards-auto-collapsed");
  }
  const section = card.querySelector(".cards-card__collapsible") as HTMLElement | null;
  if (section) {
    section.inert = collapsed;
  }
  card
    .querySelector(".cards-card__collapse")
    ?.setAttribute("aria-expanded", String(!collapsed));
}

export function useScrollSpy(options: UseScrollSpyOptions): UseScrollSpyReturn {
  const {
    navRef,
    contentRef,
    itemSelector,
    targetAttr = "data-cards-target",
    activeClass = "is-active",
    enabled = true,
    initialActiveId = "",
    onActiveChange,
  } = options;

  const [activeId, setActiveId] = useState<string>(initialActiveId);
  const activeIdRef = useRef<string>(initialActiveId);
  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;

  const syncDomRef = useRef<((targetId: string) => void) | null>(null);

  const commitActive = useCallback((targetId: string) => {
    const changed = activeIdRef.current !== targetId;
    activeIdRef.current = targetId;
    setActiveId(targetId);
    syncDomRef.current?.(targetId);
    if (changed) {
      onActiveChangeRef.current?.(targetId);
    }
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      syncDomRef.current = null;
      return;
    }

    const navRoot = navRef.current;
    const contentRoot = contentRef.current;
    if (!navRoot || !contentRoot) {
      syncDomRef.current = null;
      return;
    }

    const items = Array.from(
      navRoot.querySelectorAll(itemSelector ?? `[${targetAttr}]`),
    ) as HTMLElement[];

    const syncDom = (id: string) => {
      for (const item of items) {
        const on = item.getAttribute(targetAttr) === id;
        item.classList.toggle(activeClass, on);
        if (on) {
          item.setAttribute("aria-current", "true");
          item.setAttribute("data-selected", "true");
        } else {
          item.removeAttribute("aria-current");
          item.removeAttribute("data-selected");
        }
      }
    };

    syncDomRef.current = syncDom;
    if (activeIdRef.current) {
      syncDom(activeIdRef.current);
    }

    const cleanups: Array<() => void> = [];
    const targets = new Set<HTMLElement>();

    for (const item of items) {
      const tid = item.getAttribute(targetAttr);
      if (!tid) {
        continue;
      }
      const card = findCardNode(contentRoot, tid);
      if (card) {
        targets.add(card);
      }
      const handleClick = () => {
        if (card) {
          if (card.getAttribute("data-cards-collapsed") === "true") {
            applyCardCollapsedDom(card, false);
          }
          const reduced = Boolean(
            window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,
          );
          card.scrollIntoView?.({
            behavior: reduced ? "auto" : "smooth",
            block: "start",
          });
        }
        commitActive(tid);
      };
      item.addEventListener("click", handleClick);
      cleanups.push(() => item.removeEventListener("click", handleClick));
    }

    const IO = globalThis.IntersectionObserver;
    if (typeof IO === "function" && targets.size > 0) {
      const ratios = new Map<string, number>();
      const io = new IO(
        (entries) => {
          for (const entry of entries) {
            const id =
              entry.target.getAttribute("data-cards-card-id") ?? entry.target.id;
            if (id) {
              if (entry.isIntersecting) {
                ratios.set(id, entry.intersectionRatio || 0.01);
              } else {
                ratios.delete(id);
              }
            }
          }
          let best = "";
          let max = -1;
          for (const [id, ratio] of ratios) {
            if (ratio > max) {
              max = ratio;
              best = id;
            }
          }
          if (best) {
            commitActive(best);
          }
        },
        { rootMargin: "-15% 0px -65% 0px", threshold: [0, 0.25, 0.5] },
      );
      for (const card of targets) {
        io.observe(card);
      }
      cleanups.push(() => io.disconnect());
    }

    return () => {
      syncDomRef.current = null;
      for (let i = cleanups.length - 1; i >= 0; i -= 1) {
        cleanups[i]?.();
      }
    };
  }, [navRef, contentRef, itemSelector, targetAttr, activeClass, enabled, commitActive]);

  return {
    activeId,
    setActive: commitActive,
  };
}

/* ============================================================================
   3. useAutoCollapse
   ============================================================================ */

export interface UseAutoCollapseOptions {
  containerRef: RefObject<HTMLElement | null>;
  activeOnlyInViewport?: boolean | undefined;
  gap?: number | undefined;
  hysteresisPx?: number | undefined;
  enabled?: boolean | undefined;
  onAutoChange?: ((event: AutoCollapseChangeEvent) => void) | undefined;
}

export interface UseAutoCollapseReturn {
  readonly lastEvent: AutoCollapseChangeEvent | null;
  evaluate(): void;
  resetUserPins(): void;
}

function measureHeight(el: HTMLElement): number {
  return el.getBoundingClientRect?.().height || el.offsetHeight || 0;
}

export function useAutoCollapse(
  options: UseAutoCollapseOptions,
): UseAutoCollapseReturn {
  const {
    containerRef,
    activeOnlyInViewport = false,
    gap: optGap,
    hysteresisPx = 24,
    enabled = true,
    onAutoChange,
  } = options;

  const [lastEvent, setLastEvent] = useState<AutoCollapseChangeEvent | null>(null);
  const pinnedRef = useRef<Set<string>>(new Set());
  const openHeightsRef = useRef<WeakMap<HTMLElement, number>>(new WeakMap());
  const onAutoChangeRef = useRef(onAutoChange);
  onAutoChangeRef.current = onAutoChange;

  const evaluate = useCallback(() => {
    if (!enabled || typeof window === "undefined") {
      return;
    }
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const cards = Array.from(container.querySelectorAll(".cards-card")) as HTMLElement[];
    const docEl = container.ownerDocument?.documentElement;
    const restoreOnly = Boolean(
      activeOnlyInViewport &&
        docEl?.getAttribute("data-cards-canvas") !== "viewport" &&
        container.getAttribute("data-cards-canvas") !== "viewport",
    );
    const avail = restoreOnly
      ? 1e9
      : container.clientHeight || measureHeight(container);
    if (avail <= 0) {
      return;
    }

    const computedGap =
      optGap ??
      (Number.parseFloat(window.getComputedStyle?.(container)?.rowGap ?? "") || 16);

    const idOf = (card: HTMLElement, index: number): string =>
      card.getAttribute("data-cards-card-id") ?? (card.id || `card-${index}`);

    const items: AutoCollapseItem[] = cards.map((card, i) => {
      const id = idOf(card, i);
      const collapsed = card.getAttribute("data-cards-collapsed") === "true";
      const collapsible = card.querySelector(".cards-card__collapse") !== null;
      const curH = measureHeight(card);
      if (!collapsed && curH > 0) {
        openHeightsRef.current.set(card, curH);
      }
      const collapsedHeight = collapsed && curH > 0 ? curH : 52;
      const raw = card.getAttribute("data-cards-priority");
      return {
        id,
        priority: !collapsible ? "high" : raw === "high" || raw === "low" ? raw : "normal",
        height: openHeightsRef.current.get(card) ?? Math.max(curH, collapsedHeight),
        collapsedHeight,
        collapsed,
        userPinned:
          !collapsible ||
          pinnedRef.current.has(id) ||
          (collapsed && card.getAttribute("data-cards-auto-collapsed") !== "true"),
      };
    });

    const plan = computeAutoCollapsePlan(
      items,
      avail,
      computedGap,
      restoreOnly ? 0 : hysteresisPx,
    );

    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      const card = cards[i];
      if (!it || !card) {
        continue;
      }
      const shouldCollapse = plan.collapseIds.includes(it.id);
      if (shouldCollapse || plan.expandIds.includes(it.id)) {
        applyCardCollapsedDom(card, shouldCollapse, shouldCollapse);
        const event: AutoCollapseChangeEvent = {
          cardId: it.id,
          collapsed: shouldCollapse,
          reason: shouldCollapse ? "auto-fit" : "auto-restore",
        };
        setLastEvent(event);
        onAutoChangeRef.current?.(event);
      }
    }
  }, [containerRef, activeOnlyInViewport, optGap, hysteresisPx, enabled]);

  const resetUserPins = useCallback(() => {
    pinnedRef.current.clear();
    evaluate();
  }, [evaluate]);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return;
    }
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const cleanups: Array<() => void> = [];
    const cards = Array.from(container.querySelectorAll(".cards-card")) as HTMLElement[];

    cards.forEach((card, i) => {
      const btn = card.querySelector(".cards-card__collapse");
      if (!btn) {
        return;
      }
      const id = card.getAttribute("data-cards-card-id") ?? (card.id || `card-${i}`);
      const onPin = () => {
        pinnedRef.current.add(id);
        card.removeAttribute("data-cards-auto-collapsed");
      };
      btn.addEventListener("click", onPin);
      cleanups.push(() => btn.removeEventListener("click", onPin));
    });

    const RO = globalThis.ResizeObserver;
    if (typeof RO === "function") {
      const ro = new RO(() => evaluate());
      ro.observe(container);
      cleanups.push(() => ro.disconnect());
    }

    evaluate();

    return () => {
      for (let i = cleanups.length - 1; i >= 0; i -= 1) {
        cleanups[i]?.();
      }
    };
  }, [containerRef, enabled, evaluate]);

  return {
    lastEvent,
    evaluate,
    resetUserPins,
  };
}

/* ============================================================================
   4. useCardsTooltip
   ============================================================================ */

export interface UseCardsTooltipOptions {
  id?: string | undefined;
  defaultOpen?: boolean | undefined;
  disabled?: boolean | undefined;
}

export interface CardsTooltipTriggerProps {
  ref: RefCallback<HTMLElement>;
  "aria-describedby": string | undefined;
  "aria-expanded": boolean;
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onClick: () => void;
}

export interface CardsTooltipSurfaceProps {
  ref: RefCallback<HTMLElement>;
  id: string;
  role: "tooltip";
  hidden: boolean;
  "data-open": "true" | undefined;
  className: string;
}

export interface UseCardsTooltipReturn {
  readonly open: boolean;
  readonly id: string;
  readonly text: string;
  show(): void;
  hide(): void;
  toggle(): void;
  readonly triggerProps: CardsTooltipTriggerProps;
  readonly tooltipProps: CardsTooltipSurfaceProps;
}

export function useCardsTooltip(
  text: string,
  options: UseCardsTooltipOptions = {},
): UseCardsTooltipReturn {
  const { id: explicitId, defaultOpen = false, disabled = false } = options;
  const generatedId = useId();
  const id = explicitId ?? `cards-tooltip-${generatedId}`;
  const safeText = sanitizePlainText(text);

  const [interaction, setInteraction] = useState<TooltipInteractionState>(() => ({
    open: Boolean(defaultOpen && !disabled),
    pinned: Boolean(defaultOpen && !disabled),
    touch: false,
  }));

  const triggerNodeRef = useRef<HTMLElement | null>(null);
  const tooltipNodeRef = useRef<HTMLElement | null>(null);

  const dispatch = useCallback(
    (event: TooltipInteractionEvent) => {
      if (disabled && event.type !== "hide" && event.type !== "escape") {
        return;
      }
      setInteraction((prev) => reduceTooltipInteraction(prev, event));
    },
    [disabled],
  );

  useEffect(() => {
    if (disabled) {
      setInteraction((prev) =>
        prev.open || prev.pinned ? { ...prev, open: false, pinned: false } : prev,
      );
    }
  }, [disabled]);

  const open = !disabled && interaction.open;

  useEffect(() => {
    if (!open || typeof document === "undefined") {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dispatch({ type: "escape" });
      }
    };

    const handlePointerDown = (event: Event) => {
      const target = (event.target as Node | null) ?? null;
      if (
        shouldDismissOutsideTarget(target, [
          triggerNodeRef.current,
          tooltipNodeRef.current,
        ])
      ) {
        dispatch({ type: "outside-pointerdown" });
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open, dispatch]);

  const setTriggerRef: RefCallback<HTMLElement> = useCallback((node) => {
    triggerNodeRef.current = node;
  }, []);

  const setTooltipRef: RefCallback<HTMLElement> = useCallback((node) => {
    tooltipNodeRef.current = node;
  }, []);

  const show = useCallback(() => dispatch({ type: "show" }), [dispatch]);
  const hide = useCallback(() => dispatch({ type: "hide" }), [dispatch]);
  const toggle = useCallback(() => dispatch({ type: "click" }), [dispatch]);

  return {
    open,
    id,
    text: safeText,
    show,
    hide,
    toggle,
    triggerProps: {
      ref: setTriggerRef,
      "aria-describedby": open ? id : undefined,
      "aria-expanded": open,
      onPointerDown: (event) =>
        dispatch({ type: "pointerdown", pointerType: event.pointerType }),
      onMouseEnter: () => dispatch({ type: "mouseenter" }),
      onMouseLeave: () => dispatch({ type: "mouseleave" }),
      onFocus: () => dispatch({ type: "focus" }),
      onBlur: () => dispatch({ type: "blur" }),
      onClick: () => dispatch({ type: "click" }),
    },
    tooltipProps: {
      ref: setTooltipRef,
      id,
      role: "tooltip",
      hidden: !open,
      "data-open": open ? "true" : undefined,
      className: "cards-tooltip",
    },
  };
}

/* ============================================================================
   5. useTransientSlot
   ============================================================================ */

export interface OpenTransientSlotOptions {
  autoDismissMs?: number | undefined;
}

export interface UseTransientSlotOptions<T = unknown> {
  defaultAutoDismissMs?: number | undefined;
  onChange?: ((slot: TransientSlotState<T> | null) => void) | undefined;
}

export interface UseTransientSlotReturn<T = unknown> {
  readonly active: TransientSlotState<T> | null;
  readonly activeKey: string | null;
  readonly payload: T | null;
  open(key: string, payload: T, opts?: OpenTransientSlotOptions): void;
  close(key?: string): void;
  isOpen(key: string): boolean;
  clear(): void;
}

export function useTransientSlot<T = unknown>(
  initial: TransientSlotState<T> | null = null,
  options: UseTransientSlotOptions<T> = {},
): UseTransientSlotReturn<T> {
  const { defaultAutoDismissMs, onChange } = options;
  const [active, setActive] = useState<TransientSlotState<T> | null>(initial);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const cancelTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => cancelTimer, [cancelTimer]);

  const open = useCallback(
    (key: string, payload: T, opts?: OpenTransientSlotOptions) => {
      cancelTimer();
      const next = reduceTransientSlot<T>(null, { type: "open", key, payload });
      setActive(next);
      onChangeRef.current?.(next);

      const ms = opts?.autoDismissMs ?? defaultAutoDismissMs;
      if (typeof ms === "number" && Number.isFinite(ms) && ms > 0) {
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          setActive((prev) => {
            const closed = reduceTransientSlot(prev, { type: "close", key });
            if (closed !== prev) {
              onChangeRef.current?.(closed);
            }
            return closed;
          });
        }, ms);
      }
    },
    [cancelTimer, defaultAutoDismissMs],
  );

  const close = useCallback(
    (key?: string) => {
      setActive((prev) => {
        const next = reduceTransientSlot(prev, { type: "close", key });
        if (next !== prev) {
          cancelTimer();
          onChangeRef.current?.(next);
        }
        return next;
      });
    },
    [cancelTimer],
  );

  const clear = useCallback(() => {
    cancelTimer();
    setActive((prev) => {
      if (prev === null) {
        return null;
      }
      onChangeRef.current?.(null);
      return null;
    });
  }, [cancelTimer]);

  const isOpen = useCallback(
    (key: string) => active !== null && active.key === key,
    [active],
  );

  return {
    active,
    activeKey: active?.key ?? null,
    payload: active !== null ? active.payload : null,
    open,
    close,
    isOpen,
    clear,
  };
}

/* ============================================================================
   6. useCardsToast
   ============================================================================ */

export type CardsToastVariant = "info" | "success" | "warning" | "danger";

export interface CardsToastItem {
  readonly id: string;
  readonly message: string;
  readonly title?: string | undefined;
  readonly variant: CardsToastVariant;
  readonly durationMs: number;
}

export interface CardsToastInput {
  id?: string | undefined;
  message: string;
  title?: string | undefined;
  variant?: CardsToastVariant | undefined;
  durationMs?: number | undefined;
}

export interface UseCardsToastOptions {
  maxVisible?: number | undefined;
  defaultDurationMs?: number | undefined;
}

export interface UseCardsToastReturn {
  readonly toasts: readonly CardsToastItem[];
  push(input: CardsToastInput): string;
  dismiss(id: string): void;
  clear(): void;
  pause(id: string): void;
  resume(id: string): void;
}

interface ToastTimerEntry {
  handle: ReturnType<typeof setTimeout> | null;
  remainingMs: number;
  startedAt: number;
  paused: boolean;
}

export function useCardsToast(
  options: UseCardsToastOptions = {},
): UseCardsToastReturn {
  const { maxVisible = 5, defaultDurationMs = 5000 } = options;
  const [toasts, setToasts] = useState<CardsToastItem[]>([]);
  const timersRef = useRef<Map<string, ToastTimerEntry>>(new Map());
  const seqRef = useRef(0);

  const clearTimer = useCallback((id: string) => {
    const entry = timersRef.current.get(id);
    if (entry) {
      if (entry.handle !== null) {
        clearTimeout(entry.handle);
      }
      timersRef.current.delete(id);
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const entry of timersRef.current.values()) {
      if (entry.handle !== null) {
        clearTimeout(entry.handle);
      }
    }
    timersRef.current.clear();
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) => reduceToastQueue(prev, { type: "dismiss", id }, maxVisible));
    },
    [clearTimer, maxVisible],
  );

  const scheduleTimer = useCallback(
    (id: string, durationMs: number) => {
      clearTimer(id);
      if (!Number.isFinite(durationMs) || durationMs <= 0) {
        return;
      }
      const startedAt = Date.now();
      const handle = setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) =>
          reduceToastQueue(prev, { type: "dismiss", id }, maxVisible),
        );
      }, durationMs);
      timersRef.current.set(id, {
        handle,
        remainingMs: durationMs,
        startedAt,
        paused: false,
      });
    },
    [clearTimer, maxVisible],
  );

  const push = useCallback(
    (input: CardsToastInput): string => {
      const id = input.id ?? `cards-toast-${++seqRef.current}`;
      const durationMs = input.durationMs ?? defaultDurationMs;
      const item: CardsToastItem = {
        id,
        message: sanitizePlainText(input.message),
        title: input.title !== undefined ? sanitizePlainText(input.title) : undefined,
        variant: input.variant ?? "info",
        durationMs,
      };

      setToasts((prev) => {
        const next = reduceToastQueue(prev, { type: "push", item }, maxVisible);
        const keptIds = new Set(next.map((t) => t.id));
        for (const existing of prev) {
          if (!keptIds.has(existing.id)) {
            clearTimer(existing.id);
          }
        }
        return next;
      });

      scheduleTimer(id, durationMs);
      return id;
    },
    [clearTimer, defaultDurationMs, maxVisible, scheduleTimer],
  );

  const clear = useCallback(() => {
    clearAllTimers();
    setToasts([]);
  }, [clearAllTimers]);

  const pause = useCallback((id: string) => {
    const entry = timersRef.current.get(id);
    if (!entry || entry.paused) {
      return;
    }
    if (entry.handle !== null) {
      clearTimeout(entry.handle);
      entry.handle = null;
    }
    const elapsed = Date.now() - entry.startedAt;
    entry.remainingMs = Math.max(0, entry.remainingMs - elapsed);
    entry.paused = true;
  }, []);

  const resume = useCallback(
    (id: string) => {
      const entry = timersRef.current.get(id);
      if (!entry || !entry.paused) {
        return;
      }
      if (entry.remainingMs <= 0) {
        dismiss(id);
        return;
      }
      scheduleTimer(id, entry.remainingMs);
    },
    [dismiss, scheduleTimer],
  );

  return {
    toasts,
    push,
    dismiss,
    clear,
    pause,
    resume,
  };
}

/* ============================================================================
   7. useMapCooperativeZoom
   ============================================================================ */

const DEFAULT_MAP_ZOOM_HINT_DURATION_MS = 1800;

export interface UseMapCooperativeZoomOptions {
  containerRef?: RefObject<HTMLElement | null> | undefined;
  map?: CooperativeZoomMapAdapter | null | undefined;
  enabled?: boolean | undefined;
  locale?: string | undefined;
  isMac?: boolean | undefined;
  hintText?: LocalizedText | undefined;
  hintDurationMs?: number | undefined;
  preventBrowserZoom?: boolean | undefined;
  onZoomEnabledChange?: ((enabled: boolean) => void) | undefined;
  onWheelZoom?: ((event: WheelEvent) => void) | undefined;
  onBlockedWheel?: ((event: WheelEvent) => void) | undefined;
}

export interface CardsMapZoomContainerProps {
  "data-cards-cooperative-zoom": "true" | undefined;
  "data-cards-zoom-active": "true" | "false" | undefined;
}

export interface CardsMapZoomHintProps {
  className: string;
  role: "status";
  "aria-live": "polite";
  "aria-atomic": "true";
  "data-visible": "true" | "false";
}

export interface UseMapCooperativeZoomReturn {
  readonly zoomEnabled: boolean;
  readonly hintVisible: boolean;
  readonly hintText: string;
  readonly containerRef: RefCallback<HTMLElement>;
  readonly containerProps: CardsMapZoomContainerProps;
  readonly hintProps: CardsMapZoomHintProps;
  showHint(): void;
  hideHint(): void;
}

function setMapAdapterWheelZoom(
  map: CooperativeZoomMapAdapter | null | undefined,
  enabled: boolean,
): void {
  if (!map) {
    return;
  }
  if (enabled) {
    map.scrollWheelZoom?.enable();
    map.scrollZoom?.enable();
  } else {
    map.scrollWheelZoom?.disable();
    map.scrollZoom?.disable();
  }
}

export function useMapCooperativeZoom(
  options: UseMapCooperativeZoomOptions = {},
): UseMapCooperativeZoomReturn {
  const {
    containerRef: externalRef,
    map,
    enabled = true,
    locale,
    isMac: explicitMac,
    hintText: explicitHintText,
    hintDurationMs = DEFAULT_MAP_ZOOM_HINT_DURATION_MS,
    preventBrowserZoom: explicitPreventBrowserZoom,
    onZoomEnabledChange,
    onWheelZoom,
    onBlockedWheel,
  } = options;

  const [node, setNode] = useState<HTMLElement | null>(null);
  const [detectedMac, setDetectedMac] = useState<boolean>(false);
  const [zoomEnabled, setZoomEnabledState] = useState<boolean>(false);
  const [hintVisible, setHintVisible] = useState<boolean>(false);

  const zoomEnabledRef = useRef<boolean>(false);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mapRef = useRef(map);
  mapRef.current = map;
  const onZoomEnabledChangeRef = useRef(onZoomEnabledChange);
  onZoomEnabledChangeRef.current = onZoomEnabledChange;
  const onWheelZoomRef = useRef(onWheelZoom);
  onWheelZoomRef.current = onWheelZoom;
  const onBlockedWheelRef = useRef(onBlockedWheel);
  onBlockedWheelRef.current = onBlockedWheel;

  const preventBrowserZoom =
    explicitPreventBrowserZoom ?? onWheelZoom !== undefined;

  useEffect(() => {
    if (explicitMac === undefined && typeof window !== "undefined") {
      setDetectedMac(isApplePlatform());
    }
  }, [explicitMac]);

  const hintText = resolveMapZoomHint({
    locale,
    isMac: explicitMac ?? detectedMac,
    hintText: explicitHintText,
  });

  const cancelHintTimer = useCallback(() => {
    if (hintTimerRef.current !== null) {
      clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  }, []);

  const hideHint = useCallback(() => {
    cancelHintTimer();
    setHintVisible(false);
  }, [cancelHintTimer]);

  const showHint = useCallback(() => {
    cancelHintTimer();
    setHintVisible(true);
    if (Number.isFinite(hintDurationMs) && hintDurationMs > 0) {
      hintTimerRef.current = setTimeout(() => {
        hintTimerRef.current = null;
        setHintVisible(false);
      }, hintDurationMs);
    }
  }, [cancelHintTimer, hintDurationMs]);

  const commitZoomEnabled = useCallback((next: boolean) => {
    setMapAdapterWheelZoom(mapRef.current, next);
    if (zoomEnabledRef.current !== next) {
      zoomEnabledRef.current = next;
      setZoomEnabledState(next);
      onZoomEnabledChangeRef.current?.(next);
    }
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      cancelHintTimer();
      setHintVisible(false);
      zoomEnabledRef.current = false;
      setZoomEnabledState(false);
      return;
    }

    const target = externalRef?.current ?? node;
    setMapAdapterWheelZoom(mapRef.current, false);
    if (!target) {
      return;
    }

    const doc = target.ownerDocument ?? document;
    const win = doc.defaultView ?? window;

    const handleWheel = (rawEvent: Event) => {
      const event = rawEvent as WheelEvent;
      if (event.deltaY === 0 && event.deltaX === 0) {
        return;
      }

      if (isCooperativeZoomModifier(event)) {
        commitZoomEnabled(true);
        hideHint();
        if (preventBrowserZoom) {
          event.preventDefault();
        }
        onWheelZoomRef.current?.(event);
        return;
      }

      commitZoomEnabled(false);
      showHint();
      onBlockedWheelRef.current?.(event);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        isCooperativeZoomModifier(event) ||
        event.key === "Control" ||
        event.key === "Meta"
      ) {
        commitZoomEnabled(true);
        hideHint();
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (!isCooperativeZoomModifier(event)) {
        commitZoomEnabled(false);
      }
    };

    const handleReset = () => {
      commitZoomEnabled(false);
    };

    const wheelOptions: AddEventListenerOptions = {
      capture: true,
      passive: !preventBrowserZoom,
    };

    target.addEventListener("wheel", handleWheel, wheelOptions);
    win.addEventListener("keydown", handleKeyDown);
    win.addEventListener("keyup", handleKeyUp);
    win.addEventListener("blur", handleReset);
    doc.addEventListener("visibilitychange", handleReset);

    return () => {
      cancelHintTimer();
      target.removeEventListener("wheel", handleWheel, wheelOptions);
      win.removeEventListener("keydown", handleKeyDown);
      win.removeEventListener("keyup", handleKeyUp);
      win.removeEventListener("blur", handleReset);
      doc.removeEventListener("visibilitychange", handleReset);
      setMapAdapterWheelZoom(mapRef.current, false);
    };
  }, [
    enabled,
    externalRef,
    node,
    map,
    preventBrowserZoom,
    cancelHintTimer,
    commitZoomEnabled,
    hideHint,
    showHint,
  ]);

  const containerRef: RefCallback<HTMLElement> = useCallback((el) => {
    setNode(el);
  }, []);

  return {
    zoomEnabled: enabled ? zoomEnabled : false,
    hintVisible: enabled ? hintVisible : false,
    hintText,
    containerRef,
    containerProps: {
      "data-cards-cooperative-zoom": enabled ? "true" : undefined,
      "data-cards-zoom-active": enabled ? (zoomEnabled ? "true" : "false") : undefined,
    },
    hintProps: {
      className: "cards-map__zoom-hint",
      role: "status",
      "aria-live": "polite",
      "aria-atomic": "true",
      "data-visible": enabled && hintVisible ? "true" : "false",
    },
    showHint,
    hideHint,
  };
}
