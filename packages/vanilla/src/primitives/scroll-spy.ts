import { attr, createCleanupScope, findCard, qsa, setCardCollapsed, toggleAttr } from "../dom.js";

export interface ScrollSpyOptions {
  navRoot: HTMLElement;
  contentRoot: HTMLElement;
  itemSelector?: string;
  targetAttr?: string;
  activeClass?: string;
  onActiveChange?: (targetId: string) => void;
  window?: Window;
}

export interface ScrollSpyHandle {
  setActive(targetId: string): void;
  destroy(): void;
}

export function attachScrollSpy(opts: ScrollSpyOptions): ScrollSpyHandle {
  const {
    navRoot,
    contentRoot,
    targetAttr = "data-cards-target",
    activeClass = "is-active",
    onActiveChange,
  } = opts;
  const win = opts.window ?? (globalThis as unknown as Window);
  const scope = createCleanupScope();
  const items = qsa(navRoot, opts.itemSelector ?? `[${targetAttr}]`);
  let activeId = "";

  const setActive = (id: string): void => {
    const changed = activeId !== id;
    activeId = id;
    for (const item of items) {
      const on = attr(item, targetAttr) === id;
      item.classList.toggle(activeClass, on);
      toggleAttr(item, "aria-current", on && "true");
      toggleAttr(item, "data-selected", on && "true");
    }
    if (changed) {
      onActiveChange?.(id);
    }
  };

  const targets = new Set<HTMLElement>();
  for (const item of items) {
    const tid = attr(item, targetAttr);
    if (!tid) {
      continue;
    }
    const card = findCard(contentRoot, tid);
    if (card) {
      targets.add(card);
    }
    scope.on(item, "click", () => {
      if (card) {
        if (attr(card, "data-cards-collapsed") === "true") {
          setCardCollapsed(card, false);
        }
        const reduced = Boolean(win?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
        card.scrollIntoView?.({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
      setActive(tid);
    });
  }

  const IO =
    (win as unknown as { IntersectionObserver?: typeof IntersectionObserver })
      ?.IntersectionObserver ?? globalThis.IntersectionObserver;

  if (typeof IO === "function" && targets.size > 0) {
    const ratios = new Map<string, number>();
    const io = new IO(
      (entries) => {
        for (const e of entries) {
          const id = attr(e.target, "data-cards-card-id") ?? e.target.id;
          if (id) {
            if (e.isIntersecting) ratios.set(id, e.intersectionRatio || 0.01);
            else ratios.delete(id);
          }
        }
        let best = "";
        let max = -1;
        for (const [id, r] of ratios) {
          if (r > max) {
            max = r;
            best = id;
          }
        }
        if (best) {
          setActive(best);
        }
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: [0, 0.25, 0.5] },
    );
    for (const c of targets) {
      io.observe(c);
    }
    scope.add(() => io.disconnect());
  }

  return { setActive, destroy: () => scope.dispose() };
}
