import test from "node:test";
import assert from "node:assert/strict";
import { mountDeck } from "../dist/index.js";
import { createMockDocument } from "./dom-shim.mjs";

test("6. mountDeck renders workspace-65-35, bento, and stack layouts and cleans up on update/destroy", () => {
  const doc = createMockDocument();
  const host = doc.createElement("div");
  const events = [];
  let slotCleanups = 0;

  const workspaceSpec = {
    id: "cockpit-deck",
    layout: "workspace-65-35",
    canvas: "viewport",
    theme: "dark",
    accent: "signal",
    density: "compact",
    locale: "es",
    fallbackLocale: "en",
    zones: {
      primary: [
        {
          id: "hero-main",
          type: "hero",
          header: { title: { en: "Main", es: "Principal" } },
          actions: [{ id: "go", label: "Go" }],
        },
      ],
      secondary: [
        {
          id: "feed-rail",
          type: "list",
          scrollable: true,
          header: { title: "Feed" },
          items: [{ id: "r1", title: "Item 1" }],
        },
        {
          id: "info-rail",
          type: "dossier",
          header: { title: "Meta" },
          fields: [{ key: "K", value: "V" }],
        },
      ],
    },
  };

  const handle = mountDeck(host, workspaceSpec, {
    onAction: (e) => events.push(e),
    slots: {
      "hero-main:body-inject": (container) => {
        const marker = doc.createElement("span");
        marker.className = "scoped-hero-slot";
        container.appendChild(marker);
        return () => {
          slotCleanups += 1;
        };
      },
    },
  });

  const root = handle.element;
  assert.equal(root.getAttribute("data-cards-deck-id"), "cockpit-deck");
  assert.equal(root.getAttribute("data-cards-canvas"), "viewport");
  assert.equal(root.getAttribute("data-cards-theme"), "dark");
  assert.equal(root.getAttribute("data-cards-accent"), "signal");
  assert.equal(root.getAttribute("data-cards-density"), "compact");
  assert.ok(root.querySelector(".cards-workspace"));
  assert.ok(root.querySelector(".cards-workspace__primary"));
  assert.ok(root.querySelector(".cards-workspace__secondary"));

  const heroTitle = root.querySelector('[data-cards-card-id="hero-main"] .cards-card__title');
  assert.equal(heroTitle?.textContent, "Principal");
  assert.ok(root.querySelector('[data-cards-card-id="hero-main"] .scoped-hero-slot'));
  assert.equal(root.querySelector('[data-cards-card-id="info-rail"] .scoped-hero-slot'), null);

  const listCard = root.querySelector('[data-cards-card-id="feed-rail"]');
  const dossierCard = root.querySelector('[data-cards-card-id="info-rail"]');
  assert.ok(listCard?.classList.contains("cards-stack__fill"));
  assert.ok(dossierCard?.classList.contains("cards-stack__fit"));

  root.querySelector('[data-cards-card-id="hero-main"] .cards-button')?.click();
  assert.deepEqual(events, [{ type: "card-action", cardId: "hero-main", actionId: "go" }]);

  // Update to bento layout (dense packing + columns)
  const prevRoot = handle.element;
  handle.update({
    id: "bento-deck",
    layout: "bento",
    packing: "dense",
    columns: 3,
    cards: [
      { id: "b1", type: "hero", header: { title: "Bento 1" } },
      { id: "b2", type: "dossier", header: { title: "Bento 2" }, fields: [{ key: "A", value: "1" }] },
    ],
  });

  assert.equal(slotCleanups, 1);
  assert.equal(prevRoot.totalListenerCount(), 0);
  const bentoGrid = handle.element.querySelector(".cards-bento");
  assert.ok(bentoGrid?.classList.contains("cards-bento--dense"));
  assert.equal(bentoGrid?.getAttribute("data-cards-packing"), "dense");
  assert.equal(bentoGrid?.getAttribute("data-cards-cols"), "3");
  assert.equal(handle.element.querySelectorAll(".cards-card").length, 2);

  // Update to stack layout
  handle.update({
    id: "stack-deck",
    layout: "stack",
    cards: [{ id: "s1", type: "hero", header: { title: "Stack 1" } }],
  });
  assert.ok(handle.element.querySelector(".cards-stack"));
  assert.equal(handle.element.querySelectorAll(".cards-card").length, 1);

  const finalRoot = handle.element;
  handle.destroy();
  assert.equal(finalRoot.totalListenerCount(), 0);
  assert.equal(host.children.length, 0);
});
