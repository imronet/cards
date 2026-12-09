import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { CARDS_VERSION, mountCard } from "../dist/index.js";
import { createMockDocument } from "./dom-shim.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(__dirname, "..", "src");

test("1. All 8 archetypes mount cleanly with @cards/css classes, attributes, and EN/ES i18n", () => {
  const doc = createMockDocument();

  // 1a. Hero (text emblem + badges + actions + bilingual)
  const heroHost = doc.createElement("div");
  const heroEvents = [];
  const heroHandle = mountCard(
    heroHost,
    {
      id: "hero-1",
      type: "hero",
      priority: "high",
      tile: "wide",
      density: "compact",
      tone: "elevated",
      collapsible: true,
      collapsedSummary: { en: "READY", es: "LISTO" },
      expandable: true,
      header: {
        kicker: { en: "HORIZON", es: "HORIZONTE" },
        title: { en: "System Cockpit", es: "Cabina del Sistema" },
        subtitle: { en: "Zero bloat runtime", es: "Runtime sin sobrecarga" },
        status: { label: { en: "ONLINE", es: "EN LINEA" }, variant: "success", pulse: true },
        badge: { label: "v0.4", variant: "accent" },
      },
      emblem: { kind: "text", value: "02" },
      badges: [{ label: { en: "WCAG AA", es: "WCAG AA" }, variant: "info" }],
      actions: [
        { id: "launch", label: { en: "Launch", es: "Iniciar" }, variant: "primary" },
        { id: "docs", label: "Docs", href: "https://cards.ronet.site/" },
      ],
      metaStrip: [
        { label: { en: "BUILD", es: "COMPILACION" }, value: "PASS", accent: true },
        { value: "Specs", href: "https://cards.ronet.site/specs" },
      ],
      callouts: [{ variant: "info", title: "NOTE", text: { en: "English", es: "Espanol" } }],
      note: { kicker: "INFO", text: { en: "Buffer note", es: "Nota breve" } },
      footer: {
        left: { en: "LEFT", es: "IZQUIERDA" },
        right: "RIGHT",
        actions: [{ id: "reset", label: "Reset", variant: "ghost" }],
      },
    },
    { locale: "es", fallbackLocale: "en", onAction: (e) => heroEvents.push(e) },
  );

  const heroEl = heroHandle.element;
  assert.ok(heroEl.classList.contains("cards-surface"));
  assert.ok(heroEl.classList.contains("cards-card"));
  assert.ok(heroEl.classList.contains("cards-hero"));
  assert.ok(heroEl.classList.contains("cards-card--elevated"));
  assert.equal(heroEl.getAttribute("data-cards-card-id"), "hero-1");
  assert.equal(heroEl.getAttribute("data-cards-type"), "hero");
  assert.equal(heroEl.getAttribute("data-cards-priority"), "high");
  assert.equal(heroEl.getAttribute("data-cards-tile"), "wide");
  assert.equal(heroEl.getAttribute("data-cards-density"), "compact");
  assert.equal(heroEl.getAttribute("data-cards-tone"), "elevated");
  assert.equal(heroEl.querySelector(".cards-card__title")?.textContent, "Cabina del Sistema");
  assert.equal(heroEl.querySelector(".cards-card__kicker")?.textContent, "HORIZONTE");
  assert.equal(heroEl.querySelector(".cards-hero__emblem")?.textContent, "02");
  assert.equal(heroEl.querySelector(".cards-card__summary")?.textContent, "LISTO");
  assert.ok(heroEl.querySelector(".cards-status-dot--pulse"));
  assert.ok(heroEl.querySelector(".cards-meta-strip"));
  assert.ok(heroEl.querySelector(".cards-callout--info"));
  assert.ok(heroEl.querySelector(".cards-note"));
  assert.ok(heroEl.querySelector(".cards-card__footer"));

  const externalDocsLink = heroEl.querySelector("a.cards-button");
  assert.equal(externalDocsLink?.getAttribute("href"), "https://cards.ronet.site/");
  assert.equal(externalDocsLink?.getAttribute("target"), "_blank");
  assert.equal(externalDocsLink?.getAttribute("rel"), "noopener noreferrer");

  heroEl.querySelector("button.cards-button--primary")?.click();
  assert.deepEqual(heroEvents[0], { type: "card-action", cardId: "hero-1", actionId: "launch" });

  // 1b. Hero with image emblem
  const heroImgHost = doc.createElement("div");
  const heroImgHandle = mountCard(heroImgHost, {
    id: "hero-img",
    type: "hero",
    header: { title: "Portrait Hero" },
    emblem: { kind: "image", src: "./avatar.png", alt: { en: "Avatar", es: "Retrato" } },
  });
  const embImg = heroImgHandle.element.querySelector(".cards-hero__emblem--media img");
  assert.equal(embImg?.getAttribute("src"), "./avatar.png");
  assert.equal(embImg?.getAttribute("alt"), "Avatar");

  // 2. Telemetry
  const telHost = doc.createElement("div");
  const telHandle = mountCard(telHost, {
    id: "tel-1",
    type: "telemetry",
    header: { title: "Host Metrics" },
    kpis: [{ label: "CPU", value: "34%", delta: "-2%", variant: "accent" }],
    meters: [{ label: "NVME", used: 740, total: 1000, unit: "GB", variant: "warning" }],
    nodes: [{ label: "GATEWAY", value: "12ms", meta: "HTTP/3", variant: "success" }],
  });
  assert.ok(telHandle.element.classList.contains("cards-telemetry"));
  assert.ok(telHandle.element.querySelector(".cards-kpi-row .cards-kpi"));
  const meter = telHandle.element.querySelector(".cards-meter");
  assert.equal(meter?.style.getPropertyValue("--cards-meter-value"), "74%");
  assert.equal(meter?.getAttribute("data-cards-status"), "warning");
  assert.ok(telHandle.element.querySelector(".cards-telemetry__grid .cards-node"));

  // 3. Dossier
  const dosHost = doc.createElement("div");
  const dosHandle = mountCard(dosHost, {
    id: "dos-1",
    type: "dossier",
    header: { title: "Subject" },
    fields: [
      { key: "PKG", value: "@cards/vanilla" },
      { key: "VER", value: CARDS_VERSION, mono: true },
    ],
    bio: "Compact key-value matrix.",
    chips: ["zero-deps", "cqi"],
  });
  assert.ok(dosHandle.element.classList.contains("cards-dossier"));
  assert.equal(dosHandle.element.querySelectorAll(".cards-dossier__cell").length, 2);
  assert.equal(dosHandle.element.querySelectorAll(".cards-chip").length, 2);

  // 4. List
  const listHost = doc.createElement("div");
  const listHandle = mountCard(listHost, {
    id: "list-1",
    type: "list",
    header: { title: "Feed" },
    items: [
      {
        id: "ev-1",
        index: "01",
        title: "Event One",
        subtitle: "node://alpha",
        badge: { label: "OK", variant: "success" },
        meta: "14:00",
        actionId: "open-ev-1",
        active: true,
      },
    ],
  });
  assert.ok(listHandle.element.classList.contains("cards-list"));
  assert.equal(
    listHandle.element.querySelector(".cards-list__items")?.getAttribute("data-cards-scroll"),
    "internal",
  );
  assert.equal(listHandle.element.querySelectorAll(".cards-list__row").length, 1);

  // 5. Step
  const stepHost = doc.createElement("div");
  const stepHandle = mountCard(stepHost, {
    id: "step-1",
    type: "step",
    stepNumber: "01",
    tag: { label: "FORM", variant: "accent" },
    header: { title: "Route Builder" },
    sections: [
      {
        title: "Segment",
        body: "Configure commute.",
        metaStrip: [{ label: "ETA", value: "22m" }],
        callouts: [{ variant: "warning", text: "Peak window" }],
      },
    ],
    fields: [{ id: "origin", label: "Origin", value: "Portal Norte", placeholder: "Station" }],
    choices: [
      {
        id: "mode",
        label: "Mode",
        options: [
          { value: "express", title: "Express", description: "0 transfers", selected: true },
          { value: "feeder", title: "Feeder", description: "1 transfer" },
        ],
      },
    ],
  });
  assert.ok(stepHandle.element.classList.contains("cards-step"));
  assert.equal(stepHandle.element.querySelector(".cards-step__index")?.textContent, "01");
  assert.ok(stepHandle.element.querySelector(".cards-step__nested .cards-meta-strip"));
  assert.ok(stepHandle.element.querySelector(".cards-step__nested .cards-callout--warning"));
  assert.equal(stepHandle.element.querySelectorAll(".cards-choice").length, 2);
  assert.equal(stepHandle.element.querySelectorAll(".cards-input").length, 1);

  // 6. Gallery (strip + 4:5 aspect ratio)
  const galHost = doc.createElement("div");
  const galHandle = mountCard(galHost, {
    id: "gal-1",
    type: "gallery",
    layout: "strip",
    aspectRatio: "4:5",
    header: { title: "Plates" },
    items: [
      { id: "p1", src: "./plate-1.jpg", alt: "Plate 1", title: "Plate 01", meta: "4:5" },
    ],
  });
  assert.ok(galHandle.element.classList.contains("cards-gallery"));
  assert.ok(galHandle.element.classList.contains("cards-gallery--strip"));
  assert.ok(galHandle.element.classList.contains("cards-gallery--portrait"));
  assert.ok(galHandle.element.querySelector(".cards-gallery__grid--strip"));
  const galImg = galHandle.element.querySelector(".cards-gallery__trigger img.cards-gallery__media");
  assert.equal(galImg?.getAttribute("loading"), "lazy");
  assert.equal(galImg?.getAttribute("src"), "./plate-1.jpg");

  // 7. Map (iframe embed + adaptive filter + waypoints)
  const mapHost = doc.createElement("div");
  const mapHandle = mountCard(mapHost, {
    id: "map-1",
    type: "map",
    header: { title: "Corridor" },
    place: "Bogota Hub",
    sector: "North",
    lat: 4.7547,
    lng: -74.0461,
    externalUrl: "https://www.openstreetmap.org/",
    embedUrl: "https://www.openstreetmap.org/export/embed.html",
    adaptiveFilter: true,
    waypoints: [
      { id: "wp1", label: "Portal Norte", lat: 4.7547, lng: -74.0461 },
      {
        id: "wp2",
        label: "Heroes",
        lat: 4.6683,
        lng: -74.0604,
        externalUrl: "https://maps.example.com/heroes",
        embedUrl: "https://maps.example.com/embed/heroes",
      },
    ],
  });
  assert.ok(mapHandle.element.classList.contains("cards-map"));
  assert.equal(mapHandle.element.querySelector(".cards-map__coords")?.textContent, "4.7547 N, 74.0461 W");
  const iframe = mapHandle.element.querySelector("iframe.cards-map__embed");
  assert.equal(iframe?.getAttribute("loading"), "lazy");
  assert.equal(iframe?.getAttribute("data-cards-map-filter"), "adaptive");
  assert.equal(mapHandle.element.querySelectorAll(".cards-map__waypoint").length, 2);

  // 8. Calendar (sunday week start + Spanish locale)
  const calHost = doc.createElement("div");
  const calHandle = mountCard(
    calHost,
    {
      id: "cal-1",
      type: "calendar",
      header: { title: "Schedule" },
      year: 2026,
      month: 12,
      weekStartsOn: "sunday",
      days: [
        { date: "2026-12-01", status: "active", marker: true, actionId: "day-1" },
        { date: "2026-12-02", status: "rest" },
        { date: "2026-12-09", status: "today", marker: true },
        { date: "2026-11-30", status: "outside" },
      ],
      legend: [
        { label: "Active", variant: "active" },
        { label: "Marker", variant: "marker" },
      ],
    },
    { locale: "es" },
  );
  assert.ok(calHandle.element.classList.contains("cards-calendar"));
  assert.equal(calHandle.element.querySelector(".cards-calendar__month")?.textContent, "DICIEMBRE 2026");
  const weekdays = calHandle.element.querySelectorAll(".cards-calendar__weekday");
  assert.equal(weekdays.length, 7);
  assert.equal(weekdays[0]?.textContent, "DOM");
  assert.equal(calHandle.element.querySelectorAll(".cards-calendar__day").length, 4);
  assert.equal(calHandle.element.querySelectorAll(".cards-calendar__dot").length, 3);
  assert.ok(calHandle.element.querySelector(".cards-calendar__legend"));
});

test("2. Operational states: loading, empty, and disabled", () => {
  const doc = createMockDocument();

  const loadingHost = doc.createElement("div");
  const loadingHandle = mountCard(loadingHost, {
    id: "st-load",
    type: "dossier",
    state: "loading",
    header: { title: "Loading Card" },
    fields: [{ key: "A", value: "B" }],
  });
  assert.ok(loadingHandle.element.querySelector(".cards-skeleton"));
  assert.equal(loadingHandle.element.querySelector(".cards-dossier__grid"), null);

  const emptyHost = doc.createElement("div");
  const events = [];
  const emptyHandle = mountCard(
    emptyHost,
    {
      id: "st-empty",
      type: "list",
      state: "empty",
      header: { title: "Empty Card" },
      items: [{ id: "x", title: "Hidden" }],
      emptyState: {
        code: "EMPTY_00",
        message: "No records yet.",
        actionLabel: "Retry",
        actionId: "retry-feed",
      },
    },
    { onAction: (e) => events.push(e) },
  );
  assert.ok(emptyHandle.element.querySelector(".cards-empty"));
  assert.equal(emptyHandle.element.querySelector(".cards-empty__code")?.textContent, "EMPTY_00");
  assert.equal(
    emptyHandle.element.querySelector(".cards-empty__message")?.textContent,
    "No records yet.",
  );
  emptyHandle.element.querySelector(".cards-empty__actions button")?.click();
  assert.deepEqual(events, [{ type: "card-action", cardId: "st-empty", actionId: "retry-feed" }]);

  const disabledHost = doc.createElement("div");
  const disabledHandle = mountCard(disabledHost, {
    id: "st-dis",
    type: "hero",
    state: "disabled",
    header: { title: "Locked" },
  });
  assert.equal(disabledHandle.element.getAttribute("aria-disabled"), "true");
  assert.ok(disabledHandle.element.classList.contains("is-disabled"));
});

test("3. XSS safety: untrusted HTML strings stay literal textContent, unsafe URLs blocked, zero innerHTML in src", () => {
  const doc = createMockDocument();
  const payload = "<img src=x onerror=alert(1)><script>alert(1)</script>";
  const host = doc.createElement("div");

  const handle = mountCard(
    host,
    {
      id: "xss-card",
      type: "gallery",
      header: { title: payload, subtitle: payload },
      note: { kicker: payload, text: payload },
      callouts: [{ variant: "danger", title: payload, text: payload }],
      items: [
        {
          id: "g1",
          src: "javascript:alert(1)",
          alt: payload,
          title: payload,
          caption: payload,
        },
      ],
      footer: {
        actions: [{ id: "bad-link", label: "Click", href: "javascript:alert(1)" }],
      },
    },
    { validate: false },
  );

  assert.equal(handle.element.querySelector(".cards-card__title")?.textContent, payload);
  assert.equal(handle.element.querySelector(".cards-note__text")?.textContent, payload);
  assert.equal(handle.element.querySelector(".cards-gallery__title")?.textContent, payload);
  // Zero injected <img> or <script> elements (unsafe gallery src was also dropped by sanitizeUrl!)
  assert.equal(handle.element.querySelectorAll("img").length, 0);
  assert.equal(handle.element.querySelectorAll("script").length, 0);
  // Unsafe action href fell back to button without href attribute
  const footerAction = handle.element.querySelector(".cards-card__footer .cards-button");
  assert.equal(footerAction?.tagName, "BUTTON");
  assert.equal(footerAction?.getAttribute("href"), null);

  // Static check: zero unsafe HTML sinks anywhere in packages/vanilla/src/
  const files = readdirSync(srcDir).filter((f) => f.endsWith(".ts"));
  assert.ok(files.length >= 5);
  for (const file of files) {
    const content = readFileSync(resolve(srcDir, file), "utf8");
    assert.equal(
      /\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b/.test(content),
      false,
      `Forbidden HTML sink found in packages/vanilla/src/${file}`,
    );
  }
});

test("4. Named slots mount Node + callback cleanly, run cleanup on update/destroy, and leak zero listeners", () => {
  const doc = createMockDocument();
  const host = doc.createElement("div");
  const headerNode = doc.createElement("span");
  headerNode.className = "custom-header-pill";
  headerNode.textContent = "SLOT";

  let bodyCleanupCount = 0;
  let footerCleanupCount = 0;

  const baseSpec = {
    id: "slot-card",
    type: "map",
    collapsible: true,
    expandable: true,
    slots: {
      "header-actions": "hdr-slot",
      "body-inject": "body-slot",
      footer: "ftr-slot",
      "map-canvas": "canvas-slot",
    },
    header: { title: "Slot Map" },
    place: "Hub",
    lat: 4.6,
    lng: -74.0,
    waypoints: [{ id: "w1", label: "W1", lat: 4.6, lng: -74.0 }],
  };

  const mapNode = doc.createElement("div");
  mapNode.className = "custom-map-canvas";

  const handle = mountCard(host, baseSpec, {
    slots: {
      "hdr-slot": headerNode,
      "canvas-slot": mapNode,
      "body-slot": (container) => {
        const el = doc.createElement("p");
        el.className = "injected-body";
        el.textContent = "Injected";
        container.appendChild(el);
        return () => {
          bodyCleanupCount += 1;
        };
      },
      "ftr-slot": (container) => {
        const el = doc.createElement("span");
        el.className = "injected-footer";
        container.appendChild(el);
        return () => {
          footerCleanupCount += 1;
        };
      },
    },
  });

  assert.ok(handle.element.querySelector(".custom-header-pill"));
  assert.ok(handle.element.querySelector(".custom-map-canvas"));
  assert.ok(handle.element.querySelector(".injected-body"));
  assert.ok(handle.element.querySelector(".injected-footer"));
  assert.ok(handle.element.totalListenerCount() > 0);

  const prevEl = handle.element;
  handle.update({ ...baseSpec, header: { title: "Updated Slot Map" } });
  assert.equal(bodyCleanupCount, 1);
  assert.equal(footerCleanupCount, 1);
  assert.equal(prevEl.totalListenerCount(), 0);
  assert.equal(handle.element.querySelector(".cards-card__title")?.textContent, "Updated Slot Map");

  const liveEl = handle.element;
  handle.destroy();
  assert.equal(bodyCleanupCount, 2);
  assert.equal(footerCleanupCount, 2);
  assert.equal(liveEl.totalListenerCount(), 0);
  assert.equal(host.children.length, 0);
});

test("5. Interactivity hooks emit exact typed payloads and validation rejects invalid specs", () => {
  const doc = createMockDocument();
  const events = [];
  const onAction = (e) => events.push(e);

  // Invalid spec throws clear validation Error
  const badHost = doc.createElement("div");
  assert.throws(
    () => mountCard(badHost, { id: "bad", type: "hero" }),
    /header|Invalid CardSpec/i,
  );

  // Collapse & expand
  const h1 = mountCard(
    doc.createElement("div"),
    {
      id: "c-ctrl",
      type: "hero",
      collapsible: true,
      defaultCollapsed: false,
      expandable: true,
      header: { title: "Controls" },
    },
    { onAction },
  );
  const collapseBtn = h1.element.querySelector(".cards-card__collapse");
  const expandBtn = h1.element.querySelector(".cards-card__expand");
  collapseBtn?.click();
  assert.equal(h1.element.getAttribute("data-cards-collapsed"), "true");
  assert.equal(collapseBtn?.getAttribute("aria-expanded"), "false");
  collapseBtn?.click();
  assert.equal(h1.element.getAttribute("data-cards-collapsed"), null);
  assert.equal(collapseBtn?.getAttribute("aria-expanded"), "true");
  expandBtn?.click();

  // List select
  const h2 = mountCard(
    doc.createElement("div"),
    {
      id: "c-list",
      type: "list",
      header: { title: "List" },
      items: [{ id: "item-a", title: "Alpha", actionId: "act-a" }],
    },
    { onAction },
  );
  h2.element.querySelector(".cards-list__row")?.click();

  // Step choice-change + field-input
  const h3 = mountCard(
    doc.createElement("div"),
    {
      id: "c-step",
      type: "step",
      stepNumber: "02",
      header: { title: "Step" },
      fields: [{ id: "route", label: "Route", value: "B18" }],
      choices: [
        {
          id: "tier",
          label: "Tier",
          options: [
            { value: "fast", title: "Fast", selected: true },
            { value: "eco", title: "Eco" },
          ],
        },
      ],
    },
    { onAction },
  );
  const choices = h3.element.querySelectorAll(".cards-choice");
  choices[1]?.click();
  assert.equal(choices[0]?.getAttribute("aria-pressed"), "false");
  assert.equal(choices[1]?.getAttribute("aria-pressed"), "true");
  assert.equal(choices[1]?.getAttribute("data-selected"), "true");
  const input = h3.element.querySelector(".cards-input");
  input.value = "G45";
  input.dispatchEvent({ type: "input" });

  // Gallery open
  const h4 = mountCard(
    doc.createElement("div"),
    {
      id: "c-gal",
      type: "gallery",
      header: { title: "Gallery" },
      items: [{ id: "img-1", src: "./a.jpg", alt: "A" }],
    },
    { onAction },
  );
  const galTrigger = h4.element.querySelector(".cards-gallery__trigger");
  galTrigger?.click();

  // Map waypoint select
  const h5 = mountCard(
    doc.createElement("div"),
    {
      id: "c-map",
      type: "map",
      header: { title: "Map" },
      place: "Start",
      lat: 4.7,
      lng: -74.0,
      embedUrl: "https://maps.example.com/start",
      waypoints: [
        { id: "wp-1", label: "Start", lat: 4.7, lng: -74.0 },
        {
          id: "wp-2",
          label: "End",
          lat: 4.6,
          lng: -74.1,
          externalUrl: "https://maps.example.com/end",
          embedUrl: "https://maps.example.com/embed/end",
        },
      ],
    },
    { onAction },
  );
  const wps = h5.element.querySelectorAll(".cards-map__waypoint");
  wps[1]?.click();
  assert.equal(h5.element.querySelector(".cards-map__coords")?.textContent, "4.6000 N, 74.1000 W");
  assert.equal(
    h5.element.querySelector("iframe.cards-map__embed")?.getAttribute("src"),
    "https://maps.example.com/embed/end",
  );
  assert.equal(
    h5.element.querySelector("a.cards-map__external")?.getAttribute("href"),
    "https://maps.example.com/end",
  );

  // Calendar select
  const h6 = mountCard(
    doc.createElement("div"),
    {
      id: "c-cal",
      type: "calendar",
      header: { title: "Cal" },
      year: 2026,
      month: 12,
      days: [{ date: "2026-12-09", status: "active", actionId: "open-day" }],
    },
    { onAction },
  );
  h6.element.querySelector(".cards-calendar__day")?.click();

  assert.deepEqual(events, [
    { type: "collapse-toggle", cardId: "c-ctrl", collapsed: true },
    { type: "collapse-toggle", cardId: "c-ctrl", collapsed: false },
    { type: "expand-request", cardId: "c-ctrl", trigger: expandBtn },
    { type: "list-select", cardId: "c-list", itemId: "item-a", actionId: "act-a" },
    { type: "choice-change", cardId: "c-step", groupId: "tier", value: "eco" },
    { type: "field-input", cardId: "c-step", fieldId: "route", value: "G45" },
    { type: "gallery-open", cardId: "c-gal", itemId: "img-1", index: 0, trigger: galTrigger },
    { type: "waypoint-select", cardId: "c-map", waypointId: "wp-2", lat: 4.6, lng: -74.1 },
    { type: "calendar-select", cardId: "c-cal", date: "2026-12-09", actionId: "open-day" },
  ]);
});
