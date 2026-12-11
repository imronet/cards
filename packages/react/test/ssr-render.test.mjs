import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import {
  CardView,
  CardsBento,
  CardsCalendar,
  CardsCallout,
  CardsCard,
  CardsDossier,
  CardsGallery,
  CardsHeader,
  CardsHero,
  CardsLightbox,
  CardsList,
  CardsMap,
  CardsMetaStrip,
  CardsNote,
  CardsOverlay,
  CardsStack,
  CardsStackFill,
  CardsStackFit,
  CardsStep,
  CardsSurface,
  CardsTelemetry,
  CardsWorkspace,
  DeckView,
} from "../dist/index.js";

function makeAllArchetypeSpecs() {
  const hero = {
    id: "hero-ops",
    type: "hero",
    tile: "wide",
    priority: "high",
    collapsible: true,
    expandable: true,
    collapsedSummary: { en: "Online", es: "En linea" },
    header: {
      kicker: { en: "SYSTEM", es: "SISTEMA" },
      title: { en: "Control Plane", es: "Plano de Control" },
      subtitle: { en: "Primary cluster status", es: "Estado del cluster principal" },
      status: { label: { en: "LIVE", es: "ACTIVO" }, variant: "success", pulse: true },
      badge: { label: { en: "V1", es: "V1" }, variant: "accent" },
    },
    emblem: { kind: "text", value: "CP" },
    badges: [{ label: { en: "ZERO-DEP", es: "CERO-DEP" }, variant: "info" }],
    actions: [
      { id: "open-docs", label: { en: "Docs", es: "Documentos" }, variant: "primary", href: "https://cards.ronet.site" },
      { id: "refresh", label: { en: "Refresh", es: "Actualizar" }, variant: "ghost" },
    ],
    metaStrip: [
      { label: { en: "REGION", es: "REGION" }, value: "US-EAST-1", accent: true },
      { value: { en: "Inspect", es: "Inspeccionar" }, actionId: "inspect-region" },
    ],
    callouts: [
      {
        variant: "info",
        title: { en: "NOTICE", es: "AVISO" },
        text: { en: "All nodes nominal.", es: "Todos los nodos nominales." },
      },
    ],
    note: {
      kicker: { en: "NOTE", es: "NOTA" },
      text: { en: "Maintained automatically.", es: "Mantenido automaticamente." },
    },
    footer: {
      left: { en: "Updated now", es: "Actualizado ahora" },
      right: "12:00 UTC",
    },
  };

  const telemetry = {
    id: "tel-core",
    type: "telemetry",
    header: { title: { en: "Node Telemetry", es: "Telemetria de Nodo" } },
    kpis: [
      { label: { en: "Latency", es: "Latencia" }, value: "14 ms", delta: "-2 ms", variant: "success" },
      { label: { en: "Load", es: "Carga" }, value: "68%", variant: "accent" },
    ],
    meters: [
      { label: { en: "Memory", es: "Memoria" }, used: 24, total: 32, unit: "GB", variant: "warning" },
    ],
    nodes: [
      { label: "NODE-01", value: "99.9%", meta: "42 C", variant: "success" },
    ],
  };

  const dossier = {
    id: "dos-profile",
    type: "dossier",
    header: { title: { en: "Operator Dossier", es: "Expediente de Operador" } },
    fields: [
      { key: { en: "Role", es: "Rol" }, value: { en: "Architect", es: "Arquitecto" } },
      { key: { en: "Notes", es: "Notas" }, value: { en: "Prose value", es: "Valor prosa" }, mono: false },
    ],
    bio: { en: "Builds resilient systems.", es: "Construye sistemas resilientes." },
    chips: ["TypeScript", { en: "Accessibility", es: "Accesibilidad" }],
  };

  const list = {
    id: "list-feed",
    type: "list",
    scrollable: true,
    maxVisible: 5,
    header: { title: { en: "Activity Feed", es: "Flujo de Actividad" } },
    items: [
      {
        id: "evt-1",
        index: "01",
        title: { en: "Deploy succeeded", es: "Despliegue exitoso" },
        subtitle: { en: "Edge cluster", es: "Cluster de borde" },
        badge: { label: "OK", variant: "success" },
        meta: "10:15",
        active: true,
      },
      {
        id: "evt-2",
        index: "02",
        title: { en: "Snapshot archived", es: "Copia archivada" },
        meta: "09:40",
      },
    ],
  };

  const step = {
    id: "step-route",
    type: "step",
    stepNumber: "01",
    tag: { label: { en: "REQUIRED", es: "REQUERIDO" }, variant: "accent" },
    header: { title: { en: "Configure Route", es: "Configurar Ruta" } },
    sections: [
      {
        title: { en: "Parameters", es: "Parametros" },
        body: { en: "Choose mode and origin.", es: "Elija modo y origen." },
        metaStrip: [{ label: "SLA", value: "99.9%" }],
        callouts: [{ variant: "warning", text: { en: "Verify schedule.", es: "Verifique horario." } }],
      },
    ],
    fields: [
      {
        id: "origin",
        label: { en: "Origin", es: "Origen" },
        placeholder: { en: "Enter station", es: "Ingrese estacion" },
        value: "Portal Norte",
        kind: "text",
      },
    ],
    choices: [
      {
        id: "mode",
        label: { en: "Service Mode", es: "Modo de Servicio" },
        options: [
          { value: "express", title: { en: "Express", es: "Expreso" }, description: "Fastest", selected: true },
          { value: "local", title: { en: "Local", es: "Local" }, description: "All stops" },
        ],
      },
    ],
  };

  const gallery = {
    id: "gal-plates",
    type: "gallery",
    layout: "grid",
    aspectRatio: "16:10",
    lightbox: true,
    header: { title: { en: "Field Plates", es: "Placas de Campo" } },
    items: [
      {
        id: "img-1",
        src: "https://cards.ronet.site/plate-1.png",
        alt: { en: "Station exterior", es: "Exterior de estacion" },
        title: { en: "Plate 01", es: "Placa 01" },
        meta: "16:10",
      },
      {
        id: "img-2",
        src: "/assets/plate-2.svg",
        alt: { en: "Schematic", es: "Esquema" },
        caption: { en: "Diagram", es: "Diagrama" },
      },
    ],
  };

  const map = {
    id: "map-bogota",
    type: "map",
    header: { title: { en: "Transit Map", es: "Mapa de Transito" } },
    place: { en: "Calle 72", es: "Calle 72" },
    sector: { en: "Chapinero", es: "Chapinero" },
    lat: 4.6584,
    lng: -74.0616,
    externalUrl: "https://www.openstreetmap.org/?mlat=4.6584&mlon=-74.0616",
    embedUrl: "https://www.openstreetmap.org/export/embed.html",
    adaptiveFilter: true,
    waypoints: [
      { id: "wp-1", label: { en: "North Gate", es: "Puerta Norte" }, lat: 4.66, lng: -74.06 },
      { id: "wp-2", label: { en: "South Gate", es: "Puerta Sur" }, lat: 4.65, lng: -74.07 },
    ],
  };

  const calendar = {
    id: "cal-schedule",
    type: "calendar",
    header: { title: { en: "Maintenance Window", es: "Ventana de Mantenimiento" } },
    year: 2026,
    month: 12,
    weekStartsOn: "monday",
    legend: [
      { label: { en: "Active", es: "Activo" }, variant: "active" },
      { label: { en: "Marker", es: "Marcador" }, variant: "marker" },
    ],
    days: [
      { date: "2026-11-30", status: "outside" },
      { date: "2026-12-01", status: "active", marker: true, label: { en: "Release", es: "Lanzamiento" } },
      { date: "2026-12-02", status: "selected" },
      { date: "2026-12-11", status: "today" },
    ],
  };

  return { hero, telemetry, dossier, list, step, gallery, map, calendar };
}

test("all 8 archetypes render valid, deterministic HTML with exact @cards/css classes and zero React warnings", () => {
  const specs = makeAllArchetypeSpecs();
  const warnings = [];
  const origError = console.error;
  const origWarn = console.warn;
  console.error = (...args) => warnings.push(args.join(" "));
  console.warn = (...args) => warnings.push(args.join(" "));
  try {
  const expectations = [
    ["hero", ["cards-surface", "cards-card", "cards-hero", "cards-hero__top", "cards-hero__emblem", "cards-hero__title", "cards-hero__meta", "cards-hero__actions", "cards-meta-strip", "cards-callout--info", "cards-note", "cards-card__collapse", "cards-card__expand", "cards-card__summary", "cards-card__collapsible", "cards-card__footer"]],
    ["telemetry", ["cards-telemetry", "cards-kpi-row", "cards-kpi__value--accent", "cards-meter", "role=\"progressbar\"", "cards-telemetry__grid", "cards-node"]],
    ["dossier", ["cards-dossier", "cards-dossier__grid", "cards-dossier__key", "cards-dossier__value", "data-cards-mono=\"false\"", "cards-dossier__bio", "cards-chip-list", "cards-chip"]],
    ["list", ["cards-list", "cards-list__items", "data-cards-scroll=\"internal\"", "data-cards-max-visible=\"5\"", "cards-list__row", "cards-list__lead", "cards-list__title", "cards-list__trail", "aria-current=\"true\""]],
    ["step", ["cards-step", "cards-step__header", "cards-step__index", "cards-step__nested", "cards-step__fields", "cards-input", "cards-choice-grid", "cards-choice", "data-selected=\"true\""]],
    ["gallery", ["cards-gallery", "cards-gallery__grid", "cards-gallery__item", "cards-gallery__trigger", "cards-gallery__media", "cards-gallery__caption", "loading=\"lazy\""]],
    ["map", ["cards-map", "cards-map__header", "cards-map__place", "cards-map__coords", "cards-map__external", "cards-map__frame", "cards-map__embed", "data-cards-map-filter=\"adaptive\"", "cards-map__waypoints", "cards-map__waypoint"]],
    ["calendar", ["cards-calendar", "cards-calendar__header", "cards-calendar__month", "DECEMBER 2026", "cards-calendar__weekdays", "cards-calendar__grid", "cards-calendar__day", "cards-calendar__dot", "cards-calendar__legend", "aria-current=\"date\""]],
  ];

  for (const [key, tokens] of expectations) {
    const spec = specs[key];
    const html1 = renderToString(h(CardView, { spec, locale: "en" }));
    const html2 = renderToString(h(CardView, { spec, locale: "en" }));

    assert.equal(html1, html2, `Expected deterministic SSR output for ${key}`);
    for (const token of tokens) {
      assert.ok(html1.includes(token), `Expected ${key} SSR HTML to include ${token}`);
    }
  }
  assert.deepEqual(warnings, [], `Unexpected React SSR warnings: ${warnings.join(" | ")}`);
  } finally {
    console.error = origError;
    console.warn = origWarn;
  }
});

test("DeckView renders workspace-65-35, bento, and stack layouts deterministically", () => {
  const specs = makeAllArchetypeSpecs();

  const workspaceDeck = {
    id: "deck-ws",
    layout: "workspace-65-35",
    canvas: "fluid",
    theme: "dark",
    accent: "transit",
    density: "comfortable",
    zones: {
      primary: [specs.hero, specs.telemetry],
      secondary: [specs.list, specs.calendar],
    },
  };

  const wsHtml1 = renderToString(h(DeckView, { spec: workspaceDeck }));
  const wsHtml2 = renderToString(h(DeckView, { spec: workspaceDeck }));
  assert.equal(wsHtml1, wsHtml2);
  assert.ok(wsHtml1.includes("cards-deck"));
  assert.ok(wsHtml1.includes("data-cards-deck-id=\"deck-ws\""));
  assert.ok(wsHtml1.includes("data-cards-accent=\"transit\""));
  assert.ok(wsHtml1.includes("cards-workspace"));
  assert.ok(wsHtml1.includes("cards-workspace__primary"));
  assert.ok(wsHtml1.includes("cards-workspace__secondary"));
  assert.ok(wsHtml1.includes("cards-stack__fill"));
  assert.ok(wsHtml1.includes("cards-stack__fit"));

  const bentoDeck = {
    id: "deck-bento",
    layout: "bento",
    packing: "dense",
    columns: 3,
    cards: [specs.dossier, specs.gallery],
  };
  const bentoHtml = renderToString(h(DeckView, { spec: bentoDeck }));
  assert.ok(bentoHtml.includes("cards-bento cards-bento--dense"));
  assert.ok(bentoHtml.includes("data-cards-packing=\"dense\""));
  assert.ok(bentoHtml.includes("data-cards-cols=\"3\""));

  const stackDeck = {
    id: "deck-stack",
    layout: "stack",
    cards: [specs.step, specs.map],
  };
  const stackHtml = renderToString(h(DeckView, { spec: stackDeck }));
  assert.ok(stackHtml.includes("cards-stack"));
  assert.ok(stackHtml.includes("data-cards-card-id=\"step-route\""));
  assert.ok(stackHtml.includes("data-cards-card-id=\"map-bogota\""));
});

test("bilingual EN/ES LocalizedText resolution via locale and fallbackLocale props", () => {
  const specs = makeAllArchetypeSpecs();

  const enHero = renderToString(h(CardView, { spec: specs.hero, locale: "en" }));
  assert.ok(enHero.includes("Control Plane"));
  assert.ok(enHero.includes("Primary cluster status"));
  assert.ok(enHero.includes("All nodes nominal."));
  assert.equal(enHero.includes("Plano de Control"), false);

  const esHero = renderToString(h(CardView, { spec: specs.hero, locale: "es-CO" }));
  assert.ok(esHero.includes("Plano de Control"));
  assert.ok(esHero.includes("Estado del cluster principal"));
  assert.ok(esHero.includes("Todos los nodos nominales."));
  assert.equal(esHero.includes("Control Plane"), false);

  const esCalendar = renderToString(h(CardView, { spec: specs.calendar, locale: "es" }));
  assert.ok(esCalendar.includes("DICIEMBRE 2026"));
  assert.ok(esCalendar.includes("LUN"));
  assert.ok(esCalendar.includes("Ventana de Mantenimiento"));

  const fallbackDossier = renderToString(
    h(CardView, { spec: specs.dossier, locale: "fr", fallbackLocale: "es" }),
  );
  assert.ok(fallbackDossier.includes("Expediente de Operador"));
  assert.ok(fallbackDossier.includes("Arquitecto"));
});

test("ReactNode named slots render inside header-actions, body-inject, footer, and map-canvas", () => {
  const specs = makeAllArchetypeSpecs();
  const mapWithSlots = {
    ...specs.map,
    slots: {
      "header-actions": "map-hdr",
      "body-inject": "map-body",
      footer: "map-ftr",
      "map-canvas": "leaflet-canvas",
    },
  };

  const singleHtml = renderToString(
    h(CardView, {
      spec: mapWithSlots,
      slots: {
        "header-actions": h("span", { className: "custom-hdr-slot" }, "HDR-SLOT"),
        "body-inject": h("div", { className: "custom-body-slot" }, "BODY-SLOT"),
        footer: h("div", { className: "custom-footer-slot" }, "FOOTER-SLOT"),
        "map-canvas": h("div", { className: "custom-map-slot" }, "CUSTOM-MAP-CANVAS"),
      },
    }),
  );

  assert.ok(singleHtml.includes("data-cards-slot=\"header-actions\""));
  assert.ok(singleHtml.includes("HDR-SLOT"));
  assert.ok(singleHtml.includes("data-cards-slot=\"body-inject\""));
  assert.ok(singleHtml.includes("BODY-SLOT"));
  assert.ok(singleHtml.includes("data-cards-slot=\"footer\""));
  assert.ok(singleHtml.includes("FOOTER-SLOT"));
  assert.ok(singleHtml.includes("data-cards-slot=\"map-canvas\""));
  assert.ok(singleHtml.includes("CUSTOM-MAP-CANVAS"));
  assert.equal(singleHtml.includes("<iframe"), false, "map-canvas slot should replace fallback iframe");

  const deck = {
    id: "deck-slots",
    layout: "stack",
    cards: [specs.hero, mapWithSlots],
  };

  const deckHtml = renderToString(
    h(DeckView, {
      spec: deck,
      slots: {
        "hero-ops:header-actions": h("span", null, "SCOPED-HERO-HDR"),
        "map-bogota:map-canvas": h("div", null, "SCOPED-MAP-CANVAS"),
        footer: h("span", null, "GLOBAL-FOOTER"),
      },
    }),
  );

  assert.ok(deckHtml.includes("SCOPED-HERO-HDR"));
  assert.ok(deckHtml.includes("SCOPED-MAP-CANVAS"));
  assert.ok(deckHtml.includes("GLOBAL-FOOTER"));
});

test("composable primitives and archetype components merge className/style/id and support controlled collapsed state", () => {
  const html = renderToString(
    h(
      CardsWorkspace,
      {
        id: "ws-root",
        className: "extra-ws",
        style: { gap: "1rem" },
        primary: h(
          CardsBento,
          { dense: true, columns: 2, className: "extra-bento" },
          h(
            CardsSurface,
            {
              id: "card-collapsed",
              cardId: "card-collapsed",
              className: "extra-card",
              title: "Collapsible Surface",
              collapsible: true,
              collapsed: true,
              collapsedSummary: "3 KPIs",
              expandable: true,
            },
            h(CardsMetaStrip, { items: [{ label: "ENV", value: "PROD", accent: true }] }),
            h(CardsCallout, { variant: "success", title: "OK", text: "Healthy" }),
            h(CardsNote, { kicker: "INFO", text: "Compact note" }),
          ),
          h(CardsHero, {
            header: { title: "Portrait Hero" },
            emblem: { kind: "image", src: "/avatar.png", alt: "Avatar" },
          }),
          h(CardsCard, {
            header: { title: "Loading Card" },
            state: "loading",
          }),
          h(CardsCard, {
            header: { title: "Empty Card" },
            state: "empty",
            emptyState: { code: "E-00", message: "Nothing yet", actionLabel: "Retry" },
          }),
        ),
        secondary: h(
          CardsStack,
          { className: "extra-stack" },
          h(CardsStackFill, { className: "extra-fill" }, h("div", null, "Fill")),
          h(CardsStackFit, { className: "extra-fit" }, h("div", null, "Fit")),
        ),
      },
    ),
  );

  assert.ok(html.includes("cards-workspace extra-ws"));
  assert.ok(html.includes("id=\"ws-root\""));
  assert.ok(html.includes("cards-bento cards-bento--dense extra-bento"));
  assert.ok(html.includes("cards-surface cards-card extra-card"));
  assert.ok(html.includes("data-cards-collapsed=\"true\""));
  assert.ok(html.includes("aria-expanded=\"false\""));
  assert.ok(html.includes("cards-card__collapsible"));
  assert.ok(html.includes("inert=\"\""));
  assert.ok(html.includes("cards-card__summary"));
  assert.ok(html.includes("3 KPIs"));
  assert.ok(html.includes("cards-hero__emblem--media"));
  assert.ok(html.includes("cards-skeleton"));
  assert.ok(html.includes("cards-empty"));
  assert.ok(html.includes("cards-stack__fill extra-fill"));
  assert.ok(html.includes("cards-stack__fit extra-fit"));

  // Standalone composable checks for remaining archetypes & header
  const headerHtml = renderToString(h(CardsHeader, { title: "Standalone Header", kicker: "K" }));
  assert.ok(headerHtml.includes("cards-card__header"));

  const mapCanvasHtml = renderToString(
    h(CardsMap, {
      header: { title: "Custom Map" },
      place: "Bogota",
      lat: 4.711,
      lng: -74.0721,
      mapCanvas: h("div", { className: "leaflet-host" }, "LEAFLET"),
    }),
  );
  assert.ok(mapCanvasHtml.includes("leaflet-host"));
  assert.ok(mapCanvasHtml.includes("LEAFLET"));

  // Verify direct imports of all archetype components render cleanly
  assert.ok(renderToString(h(CardsTelemetry, { header: { title: "T" }, kpis: [{ label: "A", value: "1" }] })).includes("cards-telemetry"));
  assert.ok(renderToString(h(CardsDossier, { header: { title: "D" }, fields: [{ key: "K", value: "V" }] })).includes("cards-dossier"));
  assert.ok(renderToString(h(CardsList, { header: { title: "L" }, items: [{ id: "i1", title: "Row" }] })).includes("cards-list"));
  assert.ok(renderToString(h(CardsStep, { header: { title: "S" }, stepNumber: "01" })).includes("cards-step"));
  assert.ok(renderToString(h(CardsGallery, { header: { title: "G" }, items: [{ id: "g1", src: "/a.png", alt: "A" }] })).includes("cards-gallery"));
  assert.ok(renderToString(h(CardsCalendar, { header: { title: "C" }, year: 2026, month: 12, days: [{ date: "2026-12-01", status: "active" }] })).includes("cards-calendar"));
});

test("CardsOverlay and CardsLightbox return null cleanly during SSR without DOM globals", () => {
  assert.equal(typeof globalThis.window, "undefined");
  assert.equal(typeof globalThis.document, "undefined");

  const overlayHtml = renderToString(
    h(
      CardsOverlay,
      {
        open: true,
        onClose: () => {},
        title: "Expanded View",
      },
      h("p", null, "Modal Body"),
    ),
  );
  assert.equal(overlayHtml, "");

  const lightboxHtml = renderToString(
    h(CardsLightbox, {
      open: true,
      startIndex: 0,
      onClose: () => {},
      items: [
        { src: "https://cards.ronet.site/a.png", alt: "Slide A", title: "A" },
        { src: "https://cards.ronet.site/b.png", alt: "Slide B", title: "B" },
      ],
    }),
  );
  assert.equal(lightboxHtml, "");
});
