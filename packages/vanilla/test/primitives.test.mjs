import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createMockDocument } from "./dom-shim.mjs";
import {
  attachAutoCollapse,
  attachListFilter,
  attachScrollSpy,
  attachTooltip,
  computeAutoCollapsePlan,
  createCardsPreferences,
  createOverlayController,
  mountCard,
  mountDeck,
} from "../dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(__dirname, "..", "src");

function listTsFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = resolve(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...listTsFiles(full));
    } else if (entry.endsWith(".ts")) {
      out.push(full);
    }
  }
  return out;
}

test("8. Overlay & Lightbox: inert background, uncollapsed clone, Prev/Next wrapping, URL sanitization, Escape/backdrop close, focus restore, destroy()", () => {
  const doc = createMockDocument();
  const app = doc.createElement("div");
  doc.body.appendChild(app);

  const cardHandle = mountCard(app, {
    id: "ov-card",
    type: "dossier",
    collapsible: true,
    defaultCollapsed: true,
    expandable: true,
    header: { title: "Telemetry Dossier" },
    fields: [{ key: "HOST", value: "beast-01" }],
  });

  const expandTrigger = cardHandle.element.querySelector(".cards-card__expand");
  assert.ok(expandTrigger);
  assert.equal(cardHandle.element.getAttribute("data-cards-collapsed"), "true");

  const overlay = createOverlayController({ backgroundRoot: app, document: doc });

  // openCard: uncollapses cloned view, sets inert, moves focus into dialog
  overlay.openCard(cardHandle.element, expandTrigger, { title: "Expanded Dossier" });
  assert.equal(overlay.isOpen(), true);
  assert.equal(app.inert, true);

  const dialog = doc.body.querySelector(".cards-overlay-dialog");
  assert.ok(dialog);
  assert.equal(dialog.getAttribute("role"), "dialog");
  assert.equal(dialog.getAttribute("aria-modal"), "true");
  assert.equal(dialog.querySelector(".cards-card__title")?.textContent, "Expanded Dossier");
  const clonedCard = dialog.querySelector(".cards-overlay-dialog__body .cards-card");
  assert.ok(clonedCard);
  assert.equal(clonedCard.getAttribute("data-cards-collapsed"), null);
  assert.equal(clonedCard.querySelector(".cards-card__collapsible")?.inert, false);
  // Original card remains collapsed
  assert.equal(cardHandle.element.getAttribute("data-cards-collapsed"), "true");
  // Focus moved into dialog close button
  assert.ok(doc.activeElement && dialog.contains(doc.activeElement));

  // Escape closes cleanly and restores focus to trigger
  doc.dispatchEvent({ type: "keydown", key: "Escape" });
  assert.equal(overlay.isOpen(), false);
  assert.equal(app.inert, false);
  assert.equal(doc.activeElement, expandTrigger);
  assert.equal(doc.body.querySelector(".cards-overlay-dialog"), null);
  assert.equal(doc.listenerCount(), 0);

  // openLightbox: Prev/Next + Arrow wrapping + javascript: URL rejection + backdrop click
  const galTrigger = doc.createElement("button");
  app.appendChild(galTrigger);

  overlay.openLightbox(
    [
      { src: "https://example.com/a.jpg", alt: "Alpha", title: "Plate A", meta: "16:10" },
      { src: "javascript:alert(1)", alt: "XSS", title: "Blocked Plate" },
      { src: "/assets/c.png", alt: "Gamma", caption: "Station C" },
    ],
    0,
    galTrigger,
  );
  assert.equal(app.inert, true);
  assert.equal(doc.body.querySelector(".cards-lightbox__counter")?.textContent, "1 / 3");
  assert.equal(
    doc.body.querySelector(".cards-lightbox__img")?.getAttribute("src"),
    "https://example.com/a.jpg",
  );

  // Navigate Next -> unsafe javascript: URL MUST NOT render <img>
  const buttons = doc.body.querySelectorAll(".cards-overlay-dialog__footer button");
  const prevBtn = buttons[0];
  const nextBtn = buttons[1];
  nextBtn.click();
  assert.equal(doc.body.querySelector(".cards-lightbox__counter")?.textContent, "2 / 3");
  assert.equal(doc.body.querySelector(".cards-lightbox__img"), null);
  assert.ok(doc.body.querySelector(".cards-empty__message"));

  // ArrowRight -> slide 3
  doc.dispatchEvent({ type: "keydown", key: "ArrowRight" });
  assert.equal(doc.body.querySelector(".cards-lightbox__counter")?.textContent, "3 / 3");
  assert.equal(
    doc.body.querySelector(".cards-lightbox__img")?.getAttribute("src"),
    "/assets/c.png",
  );

  // ArrowRight wraps cleanly to slide 1
  doc.dispatchEvent({ type: "keydown", key: "ArrowRight" });
  assert.equal(doc.body.querySelector(".cards-lightbox__counter")?.textContent, "1 / 3");

  // Prev wraps cleanly to slide 3
  prevBtn.click();
  assert.equal(doc.body.querySelector(".cards-lightbox__counter")?.textContent, "3 / 3");

  // Backdrop click closes cleanly and restores focus
  const backdrop = doc.body.querySelector(".cards-overlay-backdrop");
  backdrop.dispatchEvent({ type: "click", target: backdrop });
  assert.equal(overlay.isOpen(), false);
  assert.equal(app.inert, false);
  assert.equal(doc.activeElement, galTrigger);

  // 2-line deck wiring via handleAction()
  const deckHost = doc.createElement("div");
  app.appendChild(deckHost);
  let deckHandle;
  deckHandle = mountDeck(
    deckHost,
    {
      id: "wire-deck",
      layout: "stack",
      cards: [
        {
          id: "g-card",
          type: "gallery",
          expandable: true,
          header: { title: "Wired Gallery" },
          items: [
            { id: "p1", src: "https://example.com/1.png", alt: "One", title: "One" },
            { id: "p2", src: "https://example.com/2.png", alt: "Two", title: "Two" },
          ],
        },
      ],
    },
    {
      document: doc,
      onAction: (ev) => overlay.handleAction(ev, deckHandle.element),
    },
  );

  deckHandle.element.querySelectorAll(".cards-gallery__trigger")[1]?.click();
  assert.equal(overlay.isOpen(), true);
  assert.equal(doc.body.querySelector(".cards-lightbox__counter")?.textContent, "2 / 2");

  // destroy() cleans up everything even while open
  overlay.destroy();
  assert.equal(overlay.isOpen(), false);
  assert.equal(app.inert, false);
  assert.equal(doc.body.querySelector(".cards-overlay-dialog"), null);
  assert.equal(doc.listenerCount(), 0);

  deckHandle.destroy();
  cardHandle.destroy();
});

test("9. Scroll-Spy: uncollapses target card on click, honors prefers-reduced-motion, syncs IntersectionObserver, cleans up on destroy()", () => {
  const doc = createMockDocument();
  const navRoot = doc.createElement("aside");
  const contentRoot = doc.createElement("div");

  const c1 = mountCard(contentRoot, {
    id: "day-1",
    type: "dossier",
    collapsible: true,
    defaultCollapsed: true,
    header: { title: "Day 1" },
    fields: [{ key: "LOC", value: "Bogota" }],
  });
  const c2 = mountCard(contentRoot, {
    id: "day-2",
    type: "dossier",
    collapsible: true,
    header: { title: "Day 2" },
    fields: [{ key: "LOC", value: "Medellin" }],
  });

  const nav1 = doc.createElement("button");
  nav1.setAttribute("data-cards-target", "day-1");
  const nav2 = doc.createElement("button");
  nav2.setAttribute("data-cards-target", "day-2");
  navRoot.appendChild(nav1);
  navRoot.appendChild(nav2);

  let ioCallback = null;
  let observed = [];
  let disconnected = false;
  let reducedMotion = false;

  const mockWin = {
    matchMedia: () => ({ matches: reducedMotion }),
    IntersectionObserver: class MockIO {
      constructor(cb) {
        ioCallback = cb;
      }
      observe(el) {
        observed.push(el);
      }
      disconnect() {
        disconnected = true;
      }
    },
  };

  const activeLog = [];
  const spy = attachScrollSpy({
    navRoot,
    contentRoot,
    window: mockWin,
    onActiveChange: (id) => activeLog.push(id),
  });

  assert.equal(observed.length, 2);
  assert.equal(c1.element.getAttribute("data-cards-collapsed"), "true");

  // Click nav1: uncollapses day-1, updates aria-expanded + aria-current, smooth scrolls
  nav1.click();
  assert.equal(c1.element.getAttribute("data-cards-collapsed"), null);
  assert.equal(c1.element.querySelector(".cards-card__collapse")?.getAttribute("aria-expanded"), "true");
  assert.equal(c1.element.querySelector(".cards-card__collapsible")?.inert, false);
  assert.deepEqual(c1.element._lastScrollIntoView, { behavior: "smooth", block: "start" });
  assert.equal(nav1.getAttribute("aria-current"), "true");
  assert.equal(nav1.classList.contains("is-active"), true);
  assert.equal(nav2.getAttribute("aria-current"), null);

  // Reduced motion switches scrollIntoView to behavior: "auto"
  reducedMotion = true;
  nav2.click();
  assert.deepEqual(c2.element._lastScrollIntoView, { behavior: "auto", block: "start" });
  assert.equal(nav2.getAttribute("aria-current"), "true");
  assert.equal(nav1.getAttribute("aria-current"), null);

  // IntersectionObserver updates active nav item on scroll
  ioCallback([
    { target: c1.element, isIntersecting: true, intersectionRatio: 0.75 },
    { target: c2.element, isIntersecting: false, intersectionRatio: 0 },
  ]);
  assert.equal(nav1.getAttribute("aria-current"), "true");
  assert.equal(nav2.getAttribute("aria-current"), null);
  assert.deepEqual(activeLog, ["day-1", "day-2", "day-1"]);

  // destroy() disconnects IO and removes all click listeners
  spy.destroy();
  assert.equal(disconnected, true);
  assert.equal(navRoot.totalListenerCount(), 0);

  c1.destroy();
  c2.destroy();
});

test("10. Auto-Collapse EP/BVA: computeAutoCollapsePlan priority ordering, userPinned protection, hysteresis, and attachAutoCollapse DOM sync", () => {
  // Exact fit (200 + 200 + 200 + 2*16 = 632) -> collapses nothing
  const baseItems = [
    { id: "a", priority: "high", height: 200, collapsedHeight: 50, collapsed: false },
    { id: "b", priority: "normal", height: 200, collapsedHeight: 50, collapsed: false },
    { id: "c", priority: "low", height: 200, collapsedHeight: 50, collapsed: false },
  ];
  assert.deepEqual(computeAutoCollapsePlan(baseItems, 632, 16), {
    collapseIds: [],
    expandIds: [],
  });

  // Overflow by 1px (avail 631) -> collapses "low" card "c" first
  assert.deepEqual(computeAutoCollapsePlan(baseItems, 631, 16), {
    collapseIds: ["c"],
    expandIds: [],
  });

  // Multiple low cards: collapses bottom-to-top before touching normal, NEVER touches high or userPinned
  const multiItems = [
    { id: "hi", priority: "high", height: 200, collapsedHeight: 50, collapsed: false },
    { id: "n1", priority: "normal", height: 200, collapsedHeight: 50, collapsed: false },
    { id: "l1", priority: "low", height: 200, collapsedHeight: 50, collapsed: false },
    { id: "l2", priority: "low", height: 200, collapsedHeight: 50, collapsed: false, userPinned: true },
    { id: "l3", priority: "low", height: 200, collapsedHeight: 50, collapsed: false },
  ];
  // Total = 1000 + 4*16 = 1064. Available = 600 (need to save 464 => 4 cards * 150 = 600, but l2 is pinned & hi is high!)
  // Order: l3 (-150 -> 914), l1 (-150 -> 764), n1 (-150 -> 614). Still > 600, hi & l2 MUST NOT collapse!
  assert.deepEqual(computeAutoCollapsePlan(multiItems, 600, 16), {
    collapseIds: ["l3", "l1", "n1"],
    expandIds: [],
  });

  // Hysteresis BVA: currently collapsed n1 (50) and l1 (50); total = 200 + 50 + 50 + 32 = 332.
  // Expanding n1 needs +150 -> 482. With default hysteresis 24px, threshold is 482 + 24 = 506.
  const collapsedItems = [
    { id: "hi", priority: "high", height: 200, collapsedHeight: 50, collapsed: false },
    { id: "n1", priority: "normal", height: 200, collapsedHeight: 50, collapsed: true },
    { id: "l1", priority: "low", height: 200, collapsedHeight: 50, collapsed: true },
  ];
  // Boundary - 1 (505): small jitter does NOT oscillate
  assert.deepEqual(computeAutoCollapsePlan(collapsedItems, 505, 16), {
    collapseIds: [],
    expandIds: [],
  });
  // Exact boundary (506): restores "normal" BEFORE "low"
  assert.deepEqual(computeAutoCollapsePlan(collapsedItems, 506, 16), {
    collapseIds: [],
    expandIds: ["n1"],
  });
  // Enough headroom for both (332 + 150 + 150 + 24 = 656): restores normal then low
  assert.deepEqual(computeAutoCollapsePlan(collapsedItems, 656, 16), {
    collapseIds: [],
    expandIds: ["n1", "l1"],
  });

  // attachAutoCollapse DOM integration + user pin + ResizeObserver cleanup
  const doc = createMockDocument();
  const stack = doc.createElement("div");
  stack.clientHeight = 360;

  const hHigh = mountCard(stack, {
    id: "c-high",
    type: "dossier",
    priority: "high",
    collapsible: true,
    header: { title: "High" },
    fields: [{ key: "A", value: "1" }],
  });
  const hLow = mountCard(stack, {
    id: "c-low",
    type: "dossier",
    priority: "low",
    collapsible: true,
    header: { title: "Low" },
    fields: [{ key: "B", value: "2" }],
  });
  hHigh.element.offsetHeight = 200;
  hLow.element.offsetHeight = 200;

  let roDisconnected = false;
  let roCb = null;
  const mockWin = {
    ResizeObserver: class MockRO {
      constructor(cb) {
        roCb = cb;
      }
      observe() {}
      disconnect() {
        roDisconnected = true;
      }
    },
  };

  const events = [];
  const ctrl = attachAutoCollapse(stack, {
    gap: 16,
    window: mockWin,
    onAutoChange: (e) => events.push(e),
  });

  ctrl.evaluate();
  assert.equal(hHigh.element.getAttribute("data-cards-collapsed"), null);
  assert.equal(hLow.element.getAttribute("data-cards-collapsed"), "true");
  assert.equal(hLow.element.getAttribute("data-cards-auto-collapsed"), "true");
  assert.equal(hLow.element.querySelector(".cards-card__collapse")?.getAttribute("aria-expanded"), "false");
  assert.deepEqual(events, [{ cardId: "c-low", collapsed: true, reason: "auto-fit" }]);

  // Simulate user clicking collapse toggle on c-low -> becomes userPinned, never overridden
  hLow.element.querySelector(".cards-card__collapse").click();
  assert.equal(hLow.element.getAttribute("data-cards-collapsed"), null);
  assert.equal(hLow.element.getAttribute("data-cards-auto-collapsed"), null);

  // Resize again while tight -> user-pinned card MUST stay open
  roCb();
  assert.equal(hLow.element.getAttribute("data-cards-collapsed"), null);

  // resetUserPins() lets engine resume managing it
  ctrl.resetUserPins();
  ctrl.evaluate();
  assert.equal(hLow.element.getAttribute("data-cards-collapsed"), "true");

  // Grow container with headroom -> auto-restores
  hLow.element.offsetHeight = 52;
  stack.clientHeight = 500;
  ctrl.evaluate();
  assert.equal(hLow.element.getAttribute("data-cards-collapsed"), null);
  assert.equal(events[events.length - 1]?.reason, "auto-restore");

  ctrl.destroy();
  assert.equal(roDisconnected, true);
  hHigh.destroy();
  hLow.destroy();
});

test("11. Tooltips (iOS-safe), Quick List Filter (accent-insensitive), and Preferences storage resilience", () => {
  const doc = createMockDocument();
  const trigger = doc.createElement("button");
  doc.body.appendChild(trigger);

  const tipCtrl = attachTooltip(trigger, "Token contrast telemetry", {
    id: "tip-telemetry",
    document: doc,
  });
  const tipEl = doc.body.querySelector(".cards-tooltip");
  assert.ok(tipEl);
  assert.equal(tipEl.getAttribute("role"), "tooltip");
  assert.equal(tipEl.hasAttribute("hidden"), true);

  // Hover & focus open tooltip and wire aria-describedby
  trigger.dispatchEvent({ type: "mouseenter" });
  assert.equal(tipEl.hasAttribute("hidden"), false);
  assert.equal(trigger.getAttribute("aria-describedby"), "tip-telemetry");
  trigger.dispatchEvent({ type: "mouseleave" });
  assert.equal(tipEl.hasAttribute("hidden"), true);
  assert.equal(trigger.getAttribute("aria-describedby"), null);

  // Touch tap: pointerdown(touch) suppresses synthetic mouseenter, click toggles cleanly
  trigger.dispatchEvent({ type: "pointerdown", pointerType: "touch" });
  trigger.dispatchEvent({ type: "mouseenter" });
  assert.equal(tipEl.hasAttribute("hidden"), true);
  trigger.click();
  assert.equal(tipEl.hasAttribute("hidden"), false);
  assert.equal(trigger.getAttribute("aria-describedby"), "tip-telemetry");

  // Escape dismisses tooltip
  doc.dispatchEvent({ type: "keydown", key: "Escape" });
  assert.equal(tipEl.hasAttribute("hidden"), true);
  assert.equal(trigger.getAttribute("aria-describedby"), null);

  // Click opens again, outside pointerdown dismisses
  trigger.click();
  assert.equal(tipEl.hasAttribute("hidden"), false);
  const outside = doc.createElement("div");
  doc.body.appendChild(outside);
  doc.dispatchEvent({ type: "pointerdown", target: outside });
  assert.equal(tipEl.hasAttribute("hidden"), true);

  tipCtrl.destroy();
  assert.equal(doc.body.querySelector(".cards-tooltip"), null);
  assert.equal(trigger.listenerCount(), 0);
  assert.equal(doc.listenerCount(), 0);

  // Quick List Filter (Unicode NFD accent-insensitive)
  const listHost = doc.createElement("div");
  const listHandle = mountCard(listHost, {
    id: "f-list",
    type: "list",
    header: { title: "Stations" },
    items: [
      { id: "r1", title: "Estaci\u00f3n Calle 72", subtitle: "Feeder C15" },
      { id: "r2", title: "Portal Norte", subtitle: "Express B18" },
      { id: "r3", title: "Estaci\u00f3n H\u00e9roes", subtitle: "Corridor" },
    ],
  });
  const input = doc.createElement("input");
  const counts = [];
  const filterHandle = attachListFilter(listHandle.element, input, {
    onFilter: (v, t) => counts.push([v, t]),
  });

  // Accent-insensitive query: "estacion" matches both "Estación" rows
  input.value = "estacion";
  input.dispatchEvent({ type: "input" });
  const rows = listHandle.element.querySelectorAll(".cards-list__row");
  assert.equal(rows[0].hasAttribute("hidden"), false);
  assert.equal(rows[1].hasAttribute("hidden"), true);
  assert.equal(rows[2].hasAttribute("hidden"), false);
  assert.deepEqual(counts[0], [2, 3]);
  assert.equal(listHandle.element.querySelector(".cards-list__empty")?.hasAttribute("hidden"), true);

  // Zero-match query reveals empty-match hint
  assert.equal(filterHandle.filter("zzzz-none"), 0);
  assert.equal(listHandle.element.querySelector(".cards-list__empty")?.hasAttribute("hidden"), false);

  // clear() restores all rows and hides empty hint
  filterHandle.clear();
  assert.equal(input.value, "");
  assert.equal(rows.filter((r) => !r.hasAttribute("hidden")).length, 3);
  assert.equal(listHandle.element.querySelector(".cards-list__empty")?.hasAttribute("hidden"), true);

  filterHandle.destroy();
  assert.equal(listHandle.element.querySelector(".cards-list__empty"), null);
  assert.equal(input.listenerCount(), 0);
  listHandle.destroy();

  // Preferences persistence + Storage resilience
  const storeMap = new Map();
  const mockStorage = {
    getItem: (k) => storeMap.get(k) ?? null,
    setItem: (k, v) => storeMap.set(k, v),
    removeItem: (k) => storeMap.delete(k),
  };

  const rootA = doc.createElement("html");
  const prefsA = createCardsPreferences(rootA, {
    storageKey: "cards.test.prefs",
    storage: mockStorage,
    defaults: { theme: "dark", accent: "signal", density: "comfortable", canvas: "fluid" },
  });
  assert.equal(rootA.getAttribute("data-cards-theme"), "dark");
  assert.equal(rootA.getAttribute("data-cards-canvas"), "fluid");

  prefsA.set({ theme: "light", accent: "transit", canvas: "viewport" });
  assert.equal(rootA.getAttribute("data-cards-theme"), "light");
  assert.equal(rootA.getAttribute("data-cards-accent"), "transit");
  assert.equal(rootA.getAttribute("data-cards-canvas"), "viewport");

  // Reload from same storage restores persisted values
  const rootB = doc.createElement("html");
  const prefsB = createCardsPreferences(rootB, {
    storageKey: "cards.test.prefs",
    storage: mockStorage,
  });
  assert.deepEqual(prefsB.get(), {
    theme: "light",
    accent: "transit",
    density: "comfortable",
    canvas: "viewport",
  });
  assert.equal(rootB.getAttribute("data-cards-accent"), "transit");

  // Reset restores defaults and clears storage
  prefsB.reset();
  assert.equal(rootB.getAttribute("data-cards-theme"), "dark");
  assert.equal(storeMap.has("cards.test.prefs"), false);

  // Broken storage (private browsing / quota throw) never throws
  const brokenStorage = {
    getItem: () => {
      throw new Error("SecurityError");
    },
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
    removeItem: () => {
      throw new Error("SecurityError");
    },
  };
  const rootC = doc.createElement("html");
  const prefsC = createCardsPreferences(rootC, { storage: brokenStorage });
  assert.equal(prefsC.set({ density: "compact" }).density, "compact");
  assert.equal(rootC.getAttribute("data-cards-density"), "compact");
  assert.equal(prefsC.reset().density, "comfortable");
});

test("12. Static security gate: zero innerHTML / outerHTML / insertAdjacentHTML across all packages/vanilla/src/** files", () => {
  const tsFiles = listTsFiles(srcDir);
  assert.ok(tsFiles.length >= 9, `Expected >= 9 TS files in packages/vanilla/src, found ${tsFiles.length}`);
  for (const file of tsFiles) {
    const content = readFileSync(file, "utf8");
    assert.equal(
      /\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b/.test(content),
      false,
      `Forbidden HTML sink found in ${file}`,
    );
  }
});
