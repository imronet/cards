import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h, useRef } from "react";
import { renderToString } from "react-dom/server";
import {
  CardsCheckbox,
  CardsCombobox,
  CardsLightbox,
  CardsMap,
  CardsOverlay,
  CardsSelect,
  CardsSlider,
  CardsSwitch,
  CardsTabs,
  CardsToastRegion,
  CardsToolbar,
  clampSliderValue,
  filterComboboxOptions,
  getNextEnabledIndex,
  isApplePlatform,
  isCooperativeZoomModifier,
  normalizeQuery,
  reduceToastQueue,
  reduceTooltipInteraction,
  reduceTransientSlot,
  resolveMapZoomHint,
  shouldDismissOutsideTarget,
  useAutoCollapse,
  useCardsOverlay,
  useCardsToast,
  useCardsTooltip,
  useMapCooperativeZoom,
  useScrollSpy,
  useTransientSlot,
} from "../dist/index.js";

const TRANSIT_OPTIONS = [
  {
    value: "est-norte",
    label: "Estaci\u00f3n Norte",
    code: "B18-EXP",
    meta: "Troncal Norte",
    keywords: ["Portal", "Autopista"],
  },
  {
    value: "est-calle-26",
    label: "Estaci\u00f3n Calle 26",
    code: "K23",
    meta: "Avenida El Dorado",
    keywords: ["Aeropuerto"],
  },
  {
    value: "est-disabled",
    label: "Estaci\u00f3n Cerrada",
    code: "X00",
    disabled: true,
  },
  {
    value: "est-sur",
    label: "Portal del Sur",
    code: "G45",
    meta: "Soacha",
    keywords: ["Alimentador", "C\u00e9ntrico"],
  },
];

test("normalizeQuery and filterComboboxOptions perform accent-insensitive, case-insensitive matching", () => {
  assert.equal(normalizeQuery("  Estaci\u00f3n   Norte  "), "estacion norte");
  assert.equal(normalizeQuery("B18-EXP"), "b18-exp");
  assert.equal(normalizeQuery("\u00c1\u00e9\u00cd\u00f3\u00da \u00d1\u00fc"), "aeiou nu");

  const byAccent = filterComboboxOptions(TRANSIT_OPTIONS, "estacion");
  assert.deepEqual(
    byAccent.map((o) => o.value),
    ["est-norte", "est-calle-26", "est-disabled"],
  );

  const byExactName = filterComboboxOptions(TRANSIT_OPTIONS, "estacion norte");
  assert.deepEqual(
    byExactName.map((o) => o.value),
    ["est-norte"],
  );

  const byCode = filterComboboxOptions(TRANSIT_OPTIONS, "b18");
  assert.deepEqual(
    byCode.map((o) => o.value),
    ["est-norte"],
  );

  const byKeywordAccent = filterComboboxOptions(TRANSIT_OPTIONS, "centrico");
  assert.deepEqual(
    byKeywordAccent.map((o) => o.value),
    ["est-sur"],
  );

  const noMatch = filterComboboxOptions(TRANSIT_OPTIONS, "nonexistent-route");
  assert.deepEqual(noMatch, []);
});

test("getNextEnabledIndex cycles keyboard indices and skips disabled items", () => {
  const items = [
    { disabled: false },
    { disabled: true },
    { disabled: false },
    { disabled: false },
  ];

  // From -1
  assert.equal(getNextEnabledIndex(items, -1, "ArrowDown"), 0);
  assert.equal(getNextEnabledIndex(items, -1, "ArrowUp"), 3);

  // Forward skips index 1 (disabled) and wraps 3 -> 0
  assert.equal(getNextEnabledIndex(items, 0, "ArrowDown"), 2);
  assert.equal(getNextEnabledIndex(items, 2, "ArrowRight"), 3);
  assert.equal(getNextEnabledIndex(items, 3, "ArrowDown"), 0);

  // Backward skips index 1 (disabled) and wraps 0 -> 3
  assert.equal(getNextEnabledIndex(items, 2, "ArrowUp"), 0);
  assert.equal(getNextEnabledIndex(items, 0, "ArrowLeft"), 3);

  // Home / End
  assert.equal(getNextEnabledIndex(items, 2, "Home"), 0);
  assert.equal(getNextEnabledIndex(items, 0, "End"), 3);

  // All disabled returns -1
  assert.equal(
    getNextEnabledIndex([{ disabled: true }, { disabled: true }], 0, "ArrowDown"),
    -1,
  );
  assert.equal(getNextEnabledIndex([], 0, "Home"), -1);
});

test("clampSliderValue snaps cleanly to step and bounds without floating-point drift", () => {
  assert.equal(clampSliderValue(-10, 0, 100, 5), 0);
  assert.equal(clampSliderValue(150, 0, 100, 5), 100);
  assert.equal(clampSliderValue(23, 0, 100, 5), 25);
  assert.equal(clampSliderValue(0.30000000000000004, 0, 1, 0.1), 0.3);
  assert.equal(clampSliderValue(Number.NaN, 10, 50, 5), 10);
});

test("tooltip interaction reducer handles desktop hover/focus, iOS touch tap, Escape, and outside dismissal", () => {
  const init = { open: false, pinned: false, touch: false };

  // Desktop hover opens and mouseleave closes
  let s = reduceTooltipInteraction(init, { type: "mouseenter" });
  assert.equal(s.open, true);
  assert.equal(s.pinned, false);
  s = reduceTooltipInteraction(s, { type: "mouseleave" });
  assert.equal(s.open, false);

  // Keyboard focus opens and blur closes
  s = reduceTooltipInteraction(init, { type: "focus" });
  assert.equal(s.open, true);
  s = reduceTooltipInteraction(s, { type: "blur" });
  assert.equal(s.open, false);

  // iOS touch tap: pointerdown(touch) suppresses stuck mouseenter/focus, click pins open, second click closes
  s = reduceTooltipInteraction(init, { type: "pointerdown", pointerType: "touch" });
  assert.equal(s.touch, true);
  s = reduceTooltipInteraction(s, { type: "mouseenter" });
  assert.equal(s.open, false);
  s = reduceTooltipInteraction(s, { type: "focus" });
  assert.equal(s.open, false);
  s = reduceTooltipInteraction(s, { type: "click" });
  assert.equal(s.open, true);
  assert.equal(s.pinned, true);

  // Pinned tooltip stays open on mouseleave/blur
  s = reduceTooltipInteraction(s, { type: "mouseleave" });
  assert.equal(s.open, true);
  s = reduceTooltipInteraction(s, { type: "blur" });
  assert.equal(s.open, true);

  // Escape dismisses and unpins
  const afterEsc = reduceTooltipInteraction(s, { type: "escape" });
  assert.equal(afterEsc.open, false);
  assert.equal(afterEsc.pinned, false);

  // Outside pointerdown dismisses and unpins
  const afterOutside = reduceTooltipInteraction(s, { type: "outside-pointerdown" });
  assert.equal(afterOutside.open, false);
  assert.equal(afterOutside.pinned, false);

  // Outside target helper
  const child = { contains: () => false };
  const trigger = { contains: (node) => node === trigger || node === child };
  const outside = { contains: () => false };
  assert.equal(shouldDismissOutsideTarget(trigger, [trigger]), false);
  assert.equal(shouldDismissOutsideTarget(child, [trigger]), false);
  assert.equal(shouldDismissOutsideTarget(outside, [trigger]), true);
  assert.equal(shouldDismissOutsideTarget(null, [trigger]), false);
});

test("reduceTransientSlot enforces single-active slot isolation and keyed close", () => {
  let slot = null;
  slot = reduceTransientSlot(slot, {
    type: "open",
    key: "route-details",
    payload: { route: "B18" },
  });
  assert.deepEqual(slot, { key: "route-details", payload: { route: "B18" } });

  // Closing a different key does NOT close the active slot
  slot = reduceTransientSlot(slot, { type: "close", key: "other-panel" });
  assert.equal(slot?.key, "route-details");

  // Opening a second slot replaces the first deterministically
  slot = reduceTransientSlot(slot, {
    type: "open",
    key: "fare-simulator",
    payload: { fare: 2950 },
  });
  assert.deepEqual(slot, { key: "fare-simulator", payload: { fare: 2950 } });

  // Closing the matching key closes it
  slot = reduceTransientSlot(slot, { type: "close", key: "fare-simulator" });
  assert.equal(slot, null);

  // Clear unconditionally resets
  slot = reduceTransientSlot(slot, { type: "open", key: "temp", payload: 1 });
  slot = reduceTransientSlot(slot, { type: "clear" });
  assert.equal(slot, null);
});

test("reduceToastQueue enforces bounded capacity, deduplication, dismissal, and clear", () => {
  let q = [];
  q = reduceToastQueue(q, { type: "push", item: { id: "t1", message: "One" } }, 2);
  q = reduceToastQueue(q, { type: "push", item: { id: "t2", message: "Two" } }, 2);
  q = reduceToastQueue(q, { type: "push", item: { id: "t3", message: "Three" } }, 2);
  assert.deepEqual(
    q.map((t) => t.id),
    ["t2", "t3"],
  );

  q = reduceToastQueue(q, { type: "dismiss", id: "t2" }, 2);
  assert.deepEqual(
    q.map((t) => t.id),
    ["t3"],
  );

  q = reduceToastQueue(q, { type: "clear" }, 2);
  assert.deepEqual(q, []);
});

test("SSR renderToString renders every new control cleanly with full ARIA wiring and URL sanitization", () => {
  const comboboxHtml = renderToString(
    h(CardsCombobox, {
      id: "route-combo",
      label: "Route Selector",
      options: TRANSIT_OPTIONS,
      defaultValue: "est-norte",
      placeholder: "Search route...",
      emptyLabel: "No routes found",
    }),
  );
  assert.ok(comboboxHtml.includes('role="combobox"'));
  assert.ok(comboboxHtml.includes('aria-expanded="false"'));
  assert.ok(comboboxHtml.includes('aria-controls="route-combo-listbox"'));
  assert.ok(comboboxHtml.includes('role="listbox"'));
  assert.ok(comboboxHtml.includes('role="option"'));
  assert.ok(comboboxHtml.includes("Estaci\u00f3n Norte"));
  assert.ok(comboboxHtml.includes("B18-EXP"));

  const sliderHtml = renderToString(
    h(CardsSlider, {
      id: "trips-slider",
      label: "Trips per week",
      min: 0,
      max: 20,
      step: 2,
      defaultValue: 10,
      formatValue: (n) => `${n} trips`,
      presets: [
        { value: 6, label: "3 days" },
        { value: 10, label: "5 days" },
      ],
    }),
  );
  assert.ok(sliderHtml.includes('class="cards-slider"'));
  assert.ok(sliderHtml.includes('type="range"'));
  assert.ok(sliderHtml.includes('class="cards-slider__value"'));
  assert.ok(sliderHtml.includes("10 trips"));
  assert.ok(sliderHtml.includes("3 days"));
  assert.ok(sliderHtml.includes('aria-pressed="true"'));

  const tabsHtml = renderToString(
    h(CardsTabs, {
      id: "sim-tabs",
      ariaLabel: "Simulator Views",
      defaultActiveId: "monthly",
      items: [
        { id: "weekly", label: "Weekly", badge: 5, panel: h("p", null, "Weekly breakdown") },
        { id: "monthly", label: "Monthly", panel: h("p", null, "Monthly breakdown") },
        { id: "annual", label: "Annual", disabled: true, panel: h("p", null, "Disabled") },
      ],
    }),
  );
  assert.ok(tabsHtml.includes('role="tablist"'));
  assert.ok(tabsHtml.includes('role="tab"'));
  assert.ok(tabsHtml.includes('role="tabpanel"'));
  assert.ok(tabsHtml.includes('id="sim-tabs-tab-monthly"'));
  assert.ok(tabsHtml.includes('aria-controls="sim-tabs-panel-monthly"'));
  assert.ok(tabsHtml.includes('aria-labelledby="sim-tabs-tab-monthly"'));
  assert.ok(tabsHtml.includes('aria-selected="true"'));
  assert.ok(tabsHtml.includes("Monthly breakdown"));

  const switchHtml = renderToString(
    h(CardsSwitch, {
      label: "Off-peak discount",
      description: "Apply valley fare tier",
      defaultChecked: true,
    }),
  );
  assert.ok(switchHtml.includes('role="switch"'));
  assert.ok(switchHtml.includes('aria-checked="true"'));
  assert.ok(switchHtml.includes("Apply valley fare tier"));

  const checkboxHtml = renderToString(
    h(CardsCheckbox, {
      label: "Select all routes",
      indeterminate: true,
    }),
  );
  assert.ok(checkboxHtml.includes('class="cards-checkbox"'));
  assert.ok(checkboxHtml.includes('class="cards-checkbox__input"'));
  assert.ok(checkboxHtml.includes('aria-checked="mixed"'));

  const selectHtml = renderToString(
    h(CardsSelect, {
      label: "Zone",
      placeholder: "Choose a zone",
      invalid: true,
      options: [
        { value: "norte", label: "Norte" },
        { value: "sur", label: "Sur" },
      ],
    }),
  );
  assert.ok(selectHtml.includes("cards-select is-invalid"));
  assert.ok(selectHtml.includes('class="cards-select__native"'));
  assert.ok(selectHtml.includes('aria-invalid="true"'));
  assert.ok(selectHtml.includes("Choose a zone"));

  const toastHtml = renderToString(
    h(CardsToastRegion, {
      toasts: [
        {
          id: "ok-1",
          title: "Saved",
          message: "Plan synced",
          variant: "success",
          durationMs: 4000,
        },
        {
          id: "err-1",
          message: "Connection lost",
          variant: "danger",
          durationMs: 0,
        },
      ],
      onDismiss: () => {},
    }),
  );
  assert.ok(toastHtml.includes('class="cards-toast-region"'));
  assert.ok(toastHtml.includes('class="cards-toast cards-toast--success"'));
  assert.ok(toastHtml.includes('role="status"'));
  assert.ok(toastHtml.includes('aria-live="polite"'));
  assert.ok(toastHtml.includes('class="cards-toast cards-toast--danger"'));
  assert.ok(toastHtml.includes('role="alert"'));
  assert.ok(toastHtml.includes('aria-live="assertive"'));

  const toolbarHtml = renderToString(
    h(CardsToolbar, {
      mobileOnly: true,
      items: [
        { id: "home", label: "Routes", href: "/routes", active: true, badge: 3 },
        { id: "ext", label: "Docs", href: "https://cards.ronet.site" },
        { id: "xss", label: "Evil", href: "javascript:alert(1)" },
      ],
    }),
  );
  assert.ok(toolbarHtml.includes("cards-toolbar cards-toolbar--mobile-only"));
  assert.ok(toolbarHtml.includes('href="/routes"'));
  assert.ok(toolbarHtml.includes('aria-current="page"'));
  assert.ok(toolbarHtml.includes('href="https://cards.ronet.site"'));
  assert.ok(toolbarHtml.includes('rel="noopener noreferrer"'));
  assert.equal(toolbarHtml.includes("javascript:"), false);
});

test("SSR renderToString executes all interactive hooks safely without DOM globals", () => {
  function HooksHarness() {
    const navRef = useRef(null);
    const contentRef = useRef(null);
    const containerRef = useRef(null);

    const overlay = useCardsOverlay();
    const spy = useScrollSpy({ navRef, contentRef, initialActiveId: "day-1" });
    const collapse = useAutoCollapse({ containerRef, activeOnlyInViewport: true });
    const tip = useCardsTooltip("Tooltip info", { id: "tip-ssr", defaultOpen: true });
    const slot = useTransientSlot({ key: "panel-a", payload: "Active Slot" });
    const toast = useCardsToast({ maxVisible: 3 });

    return h(
      "div",
      { ref: containerRef },
      h("nav", { ref: navRef }, spy.activeId),
      h("main", { ref: contentRef }, collapse.lastEvent ? "changed" : "idle"),
      h("button", { type: "button", ...tip.triggerProps }, "Info"),
      h("span", tip.tooltipProps, tip.text),
      h("div", { "data-slot": slot.activeKey ?? "none" }, slot.isOpen("panel-a") ? slot.payload : ""),
      h(CardsOverlay, overlay.getOverlayProps(), "Hidden on SSR"),
      h(CardsLightbox, overlay.getLightboxProps()),
      h(CardsToastRegion, { toasts: toast.toasts, onDismiss: toast.dismiss }),
    );
  }

  const html = renderToString(h(HooksHarness));
  assert.ok(html.includes("day-1"));
  assert.ok(html.includes('id="tip-ssr"'));
  assert.ok(html.includes('role="tooltip"'));
  assert.ok(html.includes('aria-describedby="tip-ssr"'));
  assert.ok(html.includes('data-slot="panel-a"'));
  assert.ok(html.includes("Active Slot"));
  assert.ok(html.includes('class="cards-toast-region"'));
});

test("useMapCooperativeZoom and CardsMap cooperativeZoom render safely on SSR and resolve EN/ES copy", () => {
  assert.equal(
    resolveMapZoomHint({ locale: "en", isMac: false }),
    "Use Ctrl + scroll to zoom the map",
  );
  assert.equal(
    resolveMapZoomHint({ locale: "en", isMac: true }),
    "Use Cmd + scroll to zoom the map",
  );
  assert.equal(
    resolveMapZoomHint({ locale: "es", isMac: false }),
    "Usa Ctrl + scroll para hacer zoom",
  );
  assert.equal(
    resolveMapZoomHint({ locale: "es", isMac: true }),
    "Usa Cmd + scroll para hacer zoom",
  );
  assert.equal(isCooperativeZoomModifier({ ctrlKey: true }), true);
  assert.equal(isCooperativeZoomModifier({ metaKey: true }), true);
  assert.equal(isCooperativeZoomModifier({ ctrlKey: false, metaKey: false }), false);
  assert.equal(isApplePlatform("MacIntel"), true);
  assert.equal(isApplePlatform("Win32"), false);

  function MapHookHarness() {
    const zoom = useMapCooperativeZoom({ locale: "es", isMac: true });
    return h(
      "div",
      { ref: zoom.containerRef, ...zoom.containerProps },
      h("div", zoom.hintProps, h("span", { className: "cards-map__zoom-hint-label" }, zoom.hintText)),
    );
  }

  const hookHtml = renderToString(h(MapHookHarness));
  assert.ok(hookHtml.includes('data-cards-cooperative-zoom="true"'));
  assert.ok(hookHtml.includes('data-cards-zoom-active="false"'));
  assert.ok(hookHtml.includes('class="cards-map__zoom-hint"'));
  assert.ok(hookHtml.includes('role="status"'));
  assert.ok(hookHtml.includes('aria-live="polite"'));
  assert.ok(hookHtml.includes('aria-atomic="true"'));
  assert.ok(hookHtml.includes('data-visible="false"'));
  assert.ok(hookHtml.includes("Usa Cmd + scroll para hacer zoom"));

  const mapHtml = renderToString(
    h(CardsMap, {
      cardId: "ssr-coop-map",
      title: { en: "Signal Corridor Waypoints", es: "Puntos del corredor" },
      place: { en: "Signal Hub", es: "Nodo Signal" },
      lat: 0.12,
      lng: -0.24,
      locale: "en",
      cooperativeZoom: true,
    }),
  );
  assert.ok(mapHtml.includes('data-cards-cooperative-zoom="true"'));
  assert.ok(mapHtml.includes('data-cards-zoom-active="false"'));
  assert.ok(mapHtml.includes('class="cards-map__zoom-hint"'));
  assert.ok(mapHtml.includes('class="cards-map__zoom-hint-label"'));
});
