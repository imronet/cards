import { assertDeckSpec } from "@cards/core";
import type { CardSpec, DeckSpec } from "@cards/core";
import { el, removeNode, replaceNode, resolveDocument } from "./dom.js";
import { mountCard } from "./render-card.js";
import type {
  MountCardOptions,
  MountDeckOptions,
  MountedCardHandle,
  MountedDeckHandle,
} from "./types.js";

function buildChildOptions(
  deckSpec: DeckSpec,
  opts: MountDeckOptions,
  doc: Document,
): MountCardOptions {
  const childOpts: MountCardOptions = {
    validate: false,
    document: doc,
  };
  const locale = opts.locale ?? deckSpec.locale;
  if (locale !== undefined) {
    childOpts.locale = locale;
  }
  const fallbackLocale = opts.fallbackLocale ?? deckSpec.fallbackLocale;
  if (fallbackLocale !== undefined) {
    childOpts.fallbackLocale = fallbackLocale;
  }
  if (opts.slots !== undefined) {
    childOpts.slots = opts.slots;
  }
  if (opts.onAction !== undefined) {
    childOpts.onAction = opts.onAction;
  }
  return childOpts;
}

function renderDeckElement(
  doc: Document,
  deckSpec: DeckSpec,
  opts: MountDeckOptions,
): { root: HTMLElement; children: MountedCardHandle[] } {
  const root = el(doc, "div", "cards-deck", undefined, {
    "data-cards-deck-id": deckSpec.id,
    "data-cards-canvas": deckSpec.canvas,
    "data-cards-theme": deckSpec.theme,
    "data-cards-accent": deckSpec.accent,
    "data-cards-density": deckSpec.density,
  });

  const childOpts = buildChildOptions(deckSpec, opts, doc);
  const children: MountedCardHandle[] = [];

  const mountInto = (
    container: HTMLElement,
    cards: readonly CardSpec[],
    secondaryRail = false,
  ) => {
    for (const card of cards) {
      const handle = mountCard(container, card, childOpts);
      if (secondaryRail) {
        const isScrollableList = card.type === "list" && card.scrollable !== false;
        handle.element.classList.add(
          isScrollableList ? "cards-stack__fill" : "cards-stack__fit",
        );
      }
      children.push(handle);
    }
  };

  if (deckSpec.layout === "workspace-65-35") {
    const ws = el(doc, "div", "cards-workspace");
    const primary = el(doc, "div", "cards-workspace__primary cards-stack");
    const secondary = el(doc, "aside", "cards-workspace__secondary cards-stack");

    mountInto(primary, deckSpec.zones.primary, false);
    mountInto(secondary, deckSpec.zones.secondary, true);

    ws.appendChild(primary);
    ws.appendChild(secondary);
    root.appendChild(ws);
  } else if (deckSpec.layout === "bento") {
    const dense = deckSpec.packing !== "standard";
    const bento = el(doc, "div", dense ? "cards-bento cards-bento--dense" : "cards-bento");
    if (dense) {
      bento.setAttribute("data-cards-packing", "dense");
    }
    if (deckSpec.columns !== undefined) {
      bento.setAttribute("data-cards-cols", String(deckSpec.columns));
    }
    mountInto(bento, deckSpec.cards, false);
    root.appendChild(bento);
  } else {
    const stack = el(doc, "div", "cards-stack");
    mountInto(stack, deckSpec.cards, false);
    root.appendChild(stack);
  }

  return { root, children };
}

export function mountDeck(
  target: HTMLElement,
  deckSpec: DeckSpec,
  opts: MountDeckOptions = {},
): MountedDeckHandle {
  let currentOpts: MountDeckOptions = { ...opts };
  if (currentOpts.validate !== false) {
    assertDeckSpec(deckSpec);
  }

  const doc = resolveDocument(target, currentOpts.document);
  let state = renderDeckElement(doc, deckSpec, currentOpts);
  target.appendChild(state.root);

  const destroyChildren = () => {
    for (const child of state.children) {
      child.destroy();
    }
    state.children.length = 0;
  };

  return {
    get element() {
      return state.root;
    },
    update(nextSpec: DeckSpec, nextOpts?: Partial<MountDeckOptions>) {
      const merged: MountDeckOptions = nextOpts
        ? { ...currentOpts, ...nextOpts }
        : currentOpts;
      if (merged.validate !== false) {
        assertDeckSpec(nextSpec);
      }
      const nextDoc = resolveDocument(target, merged.document);
      const prevRoot = state.root;
      destroyChildren();
      const nextState = renderDeckElement(nextDoc, nextSpec, merged);
      replaceNode(target, prevRoot, nextState.root);
      currentOpts = merged;
      state = nextState;
    },
    destroy() {
      destroyChildren();
      removeNode(state.root);
    },
  };
}
