import { attr, createCleanupScope, qs, qsa, setCardCollapsed } from "../dom.js";

export type CardPriority = "high" | "normal" | "low";

export interface AutoCollapseItem {
  id: string;
  priority: CardPriority;
  height: number;
  collapsedHeight: number;
  collapsed: boolean;
  userPinned?: boolean;
}

export interface AutoCollapsePlan {
  collapseIds: string[];
  expandIds: string[];
}

export interface AutoCollapseChangeEvent {
  cardId: string;
  collapsed: boolean;
  reason: "auto-fit" | "auto-restore";
}

export interface AttachAutoCollapseOptions {
  activeOnlyInViewport?: boolean;
  gap?: number;
  hysteresisPx?: number;
  onAutoChange?: (event: AutoCollapseChangeEvent) => void;
  window?: Window;
}

export interface AutoCollapseHandle {
  evaluate(): void;
  resetUserPins(): void;
  destroy(): void;
}

export function computeAutoCollapsePlan(
  items: readonly AutoCollapseItem[],
  availableHeight: number,
  gap: number,
  hysteresisPx = 24,
): AutoCollapsePlan {
  const collapseIds: string[] = [];
  const expandIds: string[] = [];
  if (!items.length || !isFinite(availableHeight) || availableHeight <= 0) {
    return { collapseIds, expandIds };
  }

  let total = items.length > 1 ? (items.length - 1) * Math.max(0, gap) : 0;
  for (const it of items) {
    total += it.collapsed ? it.collapsedHeight : it.height;
  }

  if (total > availableHeight) {
    for (const prio of ["low", "normal"] as const) {
      for (let i = items.length - 1; i >= 0 && total > availableHeight; i -= 1) {
        const it = items[i];
        const save =
          it && !it.collapsed && !it.userPinned && it.priority === prio
            ? it.height - it.collapsedHeight
            : 0;
        if (it && save > 0) {
          collapseIds.push(it.id);
          total -= save;
        }
      }
    }
    return { collapseIds, expandIds };
  }

  const margin = Math.max(0, hysteresisPx);
  for (const prio of ["high", "normal", "low"] as const) {
    for (const it of items) {
      if (it.collapsed && !it.userPinned && it.priority === prio) {
        const need = Math.max(0, it.height - it.collapsedHeight);
        if (total + need + margin <= availableHeight) {
          expandIds.push(it.id);
          total += need;
        }
      }
    }
  }
  return { collapseIds, expandIds };
}

const heightOf = (el: HTMLElement): number =>
  el.getBoundingClientRect?.().height || (el as { offsetHeight?: number }).offsetHeight || 0;

export function attachAutoCollapse(
  container: HTMLElement,
  opts: AttachAutoCollapseOptions = {},
): AutoCollapseHandle {
  const { activeOnlyInViewport, gap: optGap, hysteresisPx = 24, onAutoChange } = opts;
  const win = opts.window ?? (globalThis as unknown as Window);
  const scope = createCleanupScope();
  const pinned = new Set<string>();
  const openH = new Map<HTMLElement, number>();
  const idOf = (c: HTMLElement, i: number) => attr(c, "data-cards-card-id") ?? (c.id || `card-${i}`);

  qsa(container, ".cards-card").forEach((card, i) => {
    const btn = qs(card, ".cards-card__collapse");
    if (btn) {
      const id = idOf(card, i);
      scope.on(btn, "click", () => {
        pinned.add(id);
        card.removeAttribute("data-cards-auto-collapsed");
      });
    }
  });

  const evaluate = (): void => {
    const cards = qsa(container, ".cards-card");
    const docEl = container.ownerDocument?.documentElement;
    const restoreOnly = Boolean(
      activeOnlyInViewport &&
        (docEl ? attr(docEl, "data-cards-canvas") : null) !== "viewport" &&
        attr(container, "data-cards-canvas") !== "viewport",
    );
    const avail = restoreOnly
      ? 1e9
      : (container as { clientHeight?: number }).clientHeight || heightOf(container);
    if (avail <= 0) {
      return;
    }

    const gap = optGap ?? (parseFloat(win?.getComputedStyle?.(container)?.rowGap ?? "") || 16);
    const items: AutoCollapseItem[] = cards.map((card, i) => {
      const id = idOf(card, i);
      const collapsed = attr(card, "data-cards-collapsed") === "true";
      const collapsible = qs(card, ".cards-card__collapse") !== null;
      const curH = heightOf(card);
      if (!collapsed && curH > 0) {
        openH.set(card, curH);
      }
      const collapsedHeight = collapsed && curH > 0 ? curH : 52;
      const raw = attr(card, "data-cards-priority");
      return {
        id,
        priority: !collapsible ? "high" : raw === "high" || raw === "low" ? raw : "normal",
        height: openH.get(card) ?? Math.max(curH, collapsedHeight),
        collapsedHeight,
        collapsed,
        userPinned:
          !collapsible ||
          pinned.has(id) ||
          (collapsed && attr(card, "data-cards-auto-collapsed") !== "true"),
      };
    });

    const plan = computeAutoCollapsePlan(items, avail, gap, restoreOnly ? 0 : hysteresisPx);
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      const card = cards[i];
      if (!it || !card) {
        continue;
      }
      const col = plan.collapseIds.includes(it.id);
      if (col || plan.expandIds.includes(it.id)) {
        setCardCollapsed(card, col, col);
        onAutoChange?.({ cardId: it.id, collapsed: col, reason: col ? "auto-fit" : "auto-restore" });
      }
    }
  };

  const RO =
    (win as unknown as { ResizeObserver?: typeof ResizeObserver })?.ResizeObserver ??
    globalThis.ResizeObserver;
  if (typeof RO === "function") {
    const ro = new RO(evaluate);
    ro.observe(container);
    scope.add(() => ro.disconnect());
  }

  return { evaluate, resetUserPins: () => pinned.clear(), destroy: () => scope.dispose() };
}
