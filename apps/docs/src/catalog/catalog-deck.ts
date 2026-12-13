import {
  assertCardSpec,
  assertDeckSpec,
  CARDS_VERSION,
  DECK_SCHEMA_ID,
} from "@cards/core";
import type {
  CalendarCardSpec,
  CalendarDay,
  CardArchetype,
  CardSpec,
  CardState,
  DeckSpec,
  DossierCardSpec,
  GalleryCardSpec,
  HeroCardSpec,
  ListCardSpec,
  MapCardSpec,
  StepCardSpec,
  TelemetryCardSpec,
  WorkspaceDeckSpec,
} from "@cards/core";
import { LEDGER_CARD, MEDIA_CARD, STREAM_CARD } from "../extended-specs.js";

export const CATALOG_CARD_IDS = {
  hero: "catalog-hero",
  telemetry: "catalog-telemetry",
  dossier: "catalog-dossier",
  step: "catalog-step",
  gallery: "catalog-gallery",
  map: "catalog-map",
  states: "catalog-states",
  calendar: "catalog-calendar",
  list: "catalog-list",
} as const;

export const CATALOG_ACTION_IDS = {
  resetDefaults: "reset-defaults",
  openCardSchema: "open-card-schema",
  openDeckSchema: "open-deck-schema",
  retryEmptyState: "retry-empty-state",
} as const;

const DECEMBER_2026_DAYS: CalendarDay[] = [
  { date: "2026-11-30", status: "outside", label: { en: "November 30", es: "30 de noviembre" } },
  { date: "2026-12-01", status: "active", marker: true, label: { en: "Token parity seal", es: "Cierre de paridad de tokens" } },
  { date: "2026-12-02", status: "default", label: { en: "Layout checks", es: "Revisión de layouts" } },
  { date: "2026-12-03", status: "active", marker: true, label: { en: "Core schema v1", es: "Esquema core v1" } },
  { date: "2026-12-04", status: "default", label: { en: "Validator matrix", es: "Matriz de validación" } },
  { date: "2026-12-05", status: "rest", label: { en: "Buffer day", es: "Día de pausa" } },
  { date: "2026-12-06", status: "rest", label: { en: "Buffer day", es: "Día de pausa" } },
  { date: "2026-12-07", status: "active", marker: true, label: { en: "Vanilla mountCard", es: "mountCard en vanilla" } },
  { date: "2026-12-08", status: "active", marker: true, label: { en: "Overlay and scroll-spy", es: "Overlay y scroll-spy" } },
  { date: "2026-12-09", status: "today", marker: true, label: { en: "RC1 Interactive UI Catalog", es: "RC1 Catálogo Interactivo UI" } },
  { date: "2026-12-10", status: "selected", marker: true, label: { en: "JSON Playground sprint", es: "Sprint del Playground JSON" } },
  { date: "2026-12-11", status: "active", label: { en: "Bilingual manual", es: "Manual bilingüe" } },
  { date: "2026-12-12", status: "rest", label: { en: "Buffer day", es: "Día de pausa" } },
  { date: "2026-12-13", status: "rest", label: { en: "Buffer day", es: "Día de pausa" } },
  { date: "2026-12-14", status: "active", marker: true, label: { en: "Playwright and axe QA", es: "QA Playwright y axe" } },
  { date: "2026-12-15", status: "active", marker: true, label: { en: "v1.0.0 release candidate sign-off", es: "Aprobación candidata v1.0.0" } },
  { date: "2026-12-16", status: "default", label: { en: "Bundle audit", es: "Auditoría de paquetes" } },
  { date: "2026-12-17", status: "default", label: { en: "Changelog verification", es: "Verificación de changelog" } },
  { date: "2026-12-18", status: "active", marker: true, label: { en: "v1.0.0 GA publish", es: "Publicación GA v1.0.0" } },
  { date: "2026-12-19", status: "rest", label: { en: "Buffer day", es: "Día de pausa" } },
  { date: "2026-12-20", status: "rest", label: { en: "Buffer day", es: "Día de pausa" } },
  { date: "2026-12-21", status: "default", label: { en: "Post-release telemetry", es: "Telemetría post-lanzamiento" } },
  { date: "2026-12-22", status: "default", label: { en: "Community feedback", es: "Comentarios de comunidad" } },
  { date: "2026-12-23", status: "default", label: { en: "Docs polish", es: "Ajustes de documentación" } },
  { date: "2026-12-24", status: "rest", label: { en: "Maintenance freeze", es: "Congelación de mantenimiento" } },
  { date: "2026-12-25", status: "rest", label: { en: "Maintenance freeze", es: "Congelación de mantenimiento" } },
  { date: "2026-12-26", status: "rest", label: { en: "Buffer day", es: "Día de pausa" } },
  { date: "2026-12-27", status: "rest", label: { en: "Buffer day", es: "Día de pausa" } },
  { date: "2026-12-28", status: "default", label: { en: "Backlog triage", es: "Priorización de pendientes" } },
  { date: "2026-12-29", status: "default", label: { en: "Schema v1 review", es: "Revisión esquema v1" } },
  { date: "2026-12-30", status: "default", label: { en: "Accessibility check", es: "Verificación de accesibilidad" } },
  { date: "2026-12-31", status: "rest", label: { en: "Year-end freeze", es: "Cierre de fin de año" } },
  { date: "2027-01-01", status: "outside", label: { en: "January 1", es: "1 de enero" } },
  { date: "2027-01-02", status: "outside", label: { en: "January 2", es: "2 de enero" } },
  { date: "2027-01-03", status: "outside", label: { en: "January 3", es: "3 de enero" } },
];

const HERO_CARD: HeroCardSpec = {
  id: CATALOG_CARD_IDS.hero,
  type: "hero",
  zone: "primary",
  priority: "high",
  emblem: {
    kind: "text",
    value: "02",
  },
  header: {
    kicker: {
      en: "ARCHETYPE 01 // HERO // JSON-DRIVEN CATALOG",
      es: "ARQUETIPO 01 // HERO // CATÁLOGO GUIADO POR JSON",
    },
    title: {
      en: "C.A.R.D.S. Interactive UI Catalog",
      es: "Catálogo Interactivo de Interfaz C.A.R.D.S.",
    },
    subtitle: {
      en: "100% schema-validated DeckSpec rendered directly through @cards/vanilla. Container Queries first, explicit 5-layer CSS cascade, Mythic Signal 02 tokens, and bilingual EN/ES parity.",
      es: "DeckSpec 100% validado por esquema y renderizado directamente con @cards/vanilla. Container Queries primero, cascada CSS de 5 capas, tokens Mythic Signal 02 y paridad bilingüe EN/ES.",
    },
    status: {
      label: { en: "ONLINE", es: "EN LÍNEA" },
      variant: "success",
      pulse: true,
    },
    badge: {
      label: { en: `v${CARDS_VERSION}`, es: `v${CARDS_VERSION}` },
      variant: "accent",
    },
  },
  badges: [
    { label: { en: "8 ARCHETYPES", es: "8 ARQUETIPOS" }, variant: "accent" },
    { label: { en: "65/35 WORKSPACE", es: "ESPACIO 65/35" }, variant: "info" },
    { label: { en: "WCAG AA", es: "WCAG AA" }, variant: "success" },
    { label: { en: "CQI FIRST", es: "CQI PRIMERO" }, variant: "neutral" },
  ],
  actions: [
    {
      id: CATALOG_ACTION_IDS.resetDefaults,
      label: { en: "Reset Canvas Defaults", es: "Restaurar Valores por Defecto" },
      variant: "primary",
    },
    {
      id: CATALOG_ACTION_IDS.openCardSchema,
      label: { en: "Card Schema v1", es: "Esquema Card v1" },
      variant: "default",
      href: "/schemas/v1/card.schema.json",
    },
    {
      id: CATALOG_ACTION_IDS.openDeckSchema,
      label: { en: "Deck Schema v1", es: "Esquema Deck v1" },
      variant: "ghost",
      href: "/schemas/v1/deck.schema.json",
    },
  ],
  callouts: [
    {
      variant: "info",
      title: { en: "DOGFOOD CONTRACT", es: "CONTRATO DE AUTO-USO" },
      text: {
        en: "Every card in this 65/35 workspace is declared in catalog-deck.ts, verified by assertDeckSpec(), and mounted with mountDeck() without hand-coded card markup.",
        es: "Cada tarjeta de este espacio 65/35 está declarada en catalog-deck.ts, verificada con assertDeckSpec() y montada con mountDeck() sin HTML manual.",
      },
    },
  ],
  footer: {
    left: {
      en: "MYTHIC SIGNAL 02 // FLUID + VIEWPORT + CONTAINED",
      es: "MYTHIC SIGNAL 02 // FLUIDO + VIEWPORT + CONTENIDO",
    },
    right: {
      en: "ZERO RUNTIME BLOAT",
      es: "CERO SOBRECARGA DE RUNTIME",
    },
  },
};

const TELEMETRY_CARD: TelemetryCardSpec = {
  id: CATALOG_CARD_IDS.telemetry,
  type: "telemetry",
  zone: "primary",
  priority: "normal",
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: "34.2% CPU // 74% NVME // NOMINAL",
    es: "34.2% CPU // 74% NVME // NOMINAL",
  },
  slots: {
    "header-actions": "telemetry-help",
  },
  header: {
    kicker: {
      en: "ARCHETYPE 02 // TELEMETRY",
      es: "ARQUETIPO 02 // TELEMETRÍA",
    },
    title: {
      en: "Host Node: The Beast",
      es: "Nodo Anfitrión: The Beast",
    },
    subtitle: {
      en: "Synthetic homelab telemetry with tabular-nums KPIs, quota meter, and a 2x2 service subgrid.",
      es: "Telemetría sintética de homelab con KPIs tabular-nums, medidor de cuota y subrejilla de servicios 2x2.",
    },
    status: {
      label: { en: "NOMINAL", es: "NOMINAL" },
      variant: "success",
      pulse: true,
    },
  },
  kpis: [
    {
      label: { en: "CPU LOAD", es: "CARGA CPU" },
      value: { en: "34.2%", es: "34.2%" },
      delta: { en: "-2.1% / 5M", es: "-2.1% / 5M" },
      variant: "accent",
    },
    {
      label: { en: "MEMORY", es: "MEMORIA" },
      value: { en: "18.4 GB", es: "18.4 GB" },
      delta: { en: "57.5% OF 32 GB", es: "57.5% DE 32 GB" },
      variant: "info",
    },
    {
      label: { en: "P99 LATENCY", es: "LATENCIA P99" },
      value: { en: "14.2 ms", es: "14.2 ms" },
      delta: { en: "SLO < 25 ms", es: "SLO < 25 ms" },
      variant: "success",
    },
  ],
  meters: [
    {
      label: { en: "NVME QUOTA /DATA", es: "CUOTA NVME /DATA" },
      used: 740,
      total: 1000,
      unit: { en: "GB", es: "GB" },
      variant: "warning",
    },
  ],
  nodes: [
    {
      label: { en: "GATEWAY", es: "PASARELA" },
      value: { en: "12 ms", es: "12 ms" },
      meta: { en: "HTTP/3 EDGE", es: "BORDE HTTP/3" },
      variant: "success",
    },
    {
      label: { en: "POSTGRES", es: "POSTGRES" },
      value: { en: "48 conn", es: "48 con." },
      meta: { en: "PRIMARY RW", es: "PRIMARIO L/E" },
      variant: "success",
    },
    {
      label: { en: "REDIS", es: "REDIS" },
      value: { en: "99.4%", es: "99.4%" },
      meta: { en: "CACHE HIT", es: "ACIERTO CACHÉ" },
      variant: "info",
    },
    {
      label: { en: "WORKER", es: "TRABAJADOR" },
      value: { en: "03 JOBS", es: "03 TAREAS" },
      meta: { en: "QUEUED", es: "EN COLA" },
      variant: "warning",
    },
  ],
  footer: {
    left: { en: "POLL 5000MS // EDGE-BOG-01", es: "SONDEO 5000MS // EDGE-BOG-01" },
    right: { en: "UPTIME 42D 11H", es: "ACTIVO 42D 11H" },
  },
};

const DOSSIER_CARD: DossierCardSpec = {
  id: CATALOG_CARD_IDS.dossier,
  type: "dossier",
  zone: "primary",
  priority: "normal",
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: `v${CARDS_VERSION} // 5 LAYERS // < 10 KB GZIP`,
    es: `v${CARDS_VERSION} // 5 CAPAS // < 10 KB GZIP`,
  },
  header: {
    kicker: {
      en: "ARCHETYPE 03 // DOSSIER",
      es: "ARQUETIPO 03 // DOSSIER",
    },
    title: {
      en: "System Specification Matrix",
      es: "Matriz de Especificación del Sistema",
    },
    subtitle: {
      en: "Dense key-value architecture specification paired with prose context, semantic chips, and live schema metadata.",
      es: "Especificación compacta clave-valor con prosa técnica, etiquetas semánticas y metadatos del esquema en vivo.",
    },
    badge: {
      label: { en: "DRAFT 2020-12", es: "BORRADOR 2020-12" },
      variant: "info",
    },
  },
  metaStrip: [
    {
      label: { en: "VERSION", es: "VERSIÓN" },
      value: { en: CARDS_VERSION, es: CARDS_VERSION },
      accent: true,
    },
    {
      label: { en: "CASCADE", es: "CASCADA" },
      value: { en: "5 @LAYERS", es: "5 @CAPAS" },
    },
    {
      label: { en: "XSS SINKS", es: "INYECCIÓN" },
      value: { en: "0", es: "0" },
    },
    {
      value: { en: "card.schema.json", es: "card.schema.json" },
      href: "/schemas/v1/card.schema.json",
    },
  ],
  fields: [
    {
      key: { en: "CORE PACKAGE", es: "PAQUETE CORE" },
      value: { en: "@cards/core (0 deps)", es: "@cards/core (0 deps)" },
    },
    {
      key: { en: "DOM ADAPTER", es: "ADAPTADOR DOM" },
      value: { en: "@cards/vanilla (9.93 KB gz)", es: "@cards/vanilla (9.93 KB gz)" },
    },
    {
      key: { en: "LAYER ORDER", es: "ORDEN DE CAPAS" },
      value: {
        en: "tokens > base > layout > components > utilities",
        es: "tokens > base > layout > components > utilities",
      },
    },
    {
      key: { en: "RESPONSIVE MODEL", es: "MODELO RESPONSIVO" },
      value: { en: "@container cards-surface (cqi)", es: "@container cards-surface (cqi)" },
    },
    {
      key: { en: "ACCENT PACKS", es: "PAQUETES DE ACENTO" },
      value: { en: "signal / transit / monochrome", es: "signal / transit / monochrome" },
    },
    {
      key: { en: "MOTION POLICY", es: "POLÍTICA DE MOVIMIENTO" },
      value: { en: "Pure CSS + reduced-motion safe", es: "CSS puro + reduced-motion seguro" },
      mono: false,
    },
  ],
  bio: {
    en: "C.A.R.D.S. enforces strict JSON Schema validation and safe DOM construction via createElement and textContent, ensuring every card degrades gracefully from 2560px ultrawide cockpits down to 320px narrow containers.",
    es: "C.A.R.D.S. aplica validación estricta con JSON Schema y construcción segura del DOM mediante createElement y textContent, garantizando que cada tarjeta se adapte desde paneles de 2560px hasta contenedores de 320px.",
  },
  chips: [
    { en: "@cards/css", es: "@cards/css" },
    { en: "@cards/core", es: "@cards/core" },
    { en: "@cards/vanilla", es: "@cards/vanilla" },
    { en: "JSON Schema v1", es: "JSON Schema v1" },
    { en: "Container Queries", es: "Container Queries" },
    { en: "WCAG AA", es: "WCAG AA" },
  ],
  footer: {
    left: { en: "KEY-VALUE MATRIX // CQI ADAPTIVE", es: "MATRIZ CLAVE-VALOR // CQI ADAPTATIVA" },
    right: { en: "MONO + PROSE", es: "MONO + PROSA" },
  },
};

const STEP_CARD: StepCardSpec = {
  id: CATALOG_CARD_IDS.step,
  type: "step",
  zone: "primary",
  priority: "normal",
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: "STEP 04 // ROLLOUT CONFIGURATION",
    es: "PASO 04 // CONFIGURACIÓN DE DESPLIEGUE",
  },
  stepNumber: "04",
  tag: {
    label: { en: "INTERACTIVE FORM", es: "FORMULARIO ACTIVO" },
    variant: "accent",
  },
  header: {
    kicker: {
      en: "ARCHETYPE 04 // STEP & WORKFLOW FORM",
      es: "ARQUETIPO 04 // PASO Y FORMULARIO OPERATIVO",
    },
    title: {
      en: "Release Window & Rollout Strategy",
      es: "Ventana de Lanzamiento y Estrategia",
    },
    subtitle: {
      en: "Structured workflow step combining nested prose sections, callouts, typed inputs, and segmented radio-card choices.",
      es: "Paso operativo estructurado que combina secciones anidadas, avisos, campos tipados y opciones segmentadas tipo tarjeta.",
    },
  },
  sections: [
    {
      title: {
        en: "PRE-FLIGHT VERIFICATION CHECK",
        es: "VERIFICACIÓN PREVIA AL DESPLIEGUE",
      },
      body: {
        en: "Confirm target cluster, maintenance window, and traffic ramp policy before promoting the release candidate to edge nodes.",
        es: "Confirma el clúster objetivo, la ventana de mantenimiento y la política de tráfico antes de promover la versión candidata a los nodos de borde.",
      },
      metaStrip: [
        {
          label: { en: "CLUSTER", es: "CLÚSTER" },
          value: { en: "BOG-EDGE-01", es: "BOG-EDGE-01" },
          accent: true,
        },
        {
          label: { en: "CHECKS", es: "CONTROLES" },
          value: { en: "4 / 4 GREEN", es: "4 / 4 VERDES" },
        },
      ],
      callouts: [
        {
          variant: "warning",
          title: { en: "CUTOVER GUARD", es: "RESGUARDO DE CAMBIO" },
          text: {
            en: "Canary rollout monitors P99 latency for 15 minutes before routing 100% of production traffic.",
            es: "El despliegue canario supervisa la latencia P99 durante 15 minutos antes de enrutar el 100% del tráfico productivo.",
          },
        },
      ],
    },
  ],
  fields: [
    {
      id: "deploy-target",
      label: { en: "Deployment Target", es: "Destino de Despliegue" },
      placeholder: { en: "cards.ronet.site", es: "cards.ronet.site" },
      value: "cards.ronet.site",
      kind: "text",
    },
    {
      id: "cutover-window",
      label: { en: "Cutover Time (UTC)", es: "Hora de Cambio (UTC)" },
      value: "02:30",
      kind: "time",
    },
    {
      id: "replica-count",
      label: { en: "Edge Replicas", es: "Réplicas de Borde" },
      value: "3",
      kind: "number",
    },
  ],
  choices: [
    {
      id: "rollout-strategy",
      label: { en: "Rollout Strategy", es: "Estrategia de Despliegue" },
      options: [
        {
          value: "canary",
          title: { en: "Canary 10%", es: "Canario 10%" },
          description: {
            en: "Gradual weighted traffic shift with automatic rollback.",
            es: "Cambio gradual de tráfico con reversión automática.",
          },
          selected: true,
        },
        {
          value: "blue-green",
          title: { en: "Blue / Green", es: "Azul / Verde" },
          description: {
            en: "Instant atomic switch across mirrored static builds.",
            es: "Cambio atómico instantáneo entre compilaciones espejo.",
          },
        },
        {
          value: "rolling",
          title: { en: "Rolling Wave", es: "Olas Progresivas" },
          description: {
            en: "Sequential node drain across regional PoPs.",
            es: "Drenado secuencial de nodos en puntos regionales.",
          },
        },
      ],
    },
  ],
  footer: {
    left: { en: "LIVE EVENTS // FIELD-INPUT + CHOICE-CHANGE", es: "EVENTOS EN VIVO // FIELD-INPUT + CHOICE-CHANGE" },
    right: { en: "KEYBOARD ACCESSIBLE", es: "ACCESIBLE POR TECLADO" },
  },
};

const GALLERY_CARD: GalleryCardSpec = {
  id: CATALOG_CARD_IDS.gallery,
  type: "gallery",
  zone: "primary",
  priority: "low",
  collapsible: true,
  expandable: true,
  layout: "grid",
  aspectRatio: "16:10",
  lightbox: true,
  collapsedSummary: {
    en: "3 ARCHITECTURAL PLATES // LIGHTBOX READY",
    es: "3 LÁMINAS DE ARQUITECTURA // VISOR LISTO",
  },
  header: {
    kicker: {
      en: "ARCHETYPE 05 // GALLERY & LIGHTBOX",
      es: "ARQUETIPO 05 // GALERÍA Y VISOR",
    },
    title: {
      en: "Architecture Specification Plates",
      es: "Láminas de Especificación de Arquitectura",
    },
    subtitle: {
      en: "Self-contained local SVG plates with container-responsive columns and accessible keyboard lightbox navigation.",
      es: "Láminas SVG locales autocontenidas con columnas responsivas al contenedor y visor accesible con teclado.",
    },
    badge: {
      label: { en: "16:10 // 3 PLATES", es: "16:10 // 3 LÁMINAS" },
      variant: "accent",
    },
  },
  items: [
    {
      id: "plate-01",
      src: "/plates/plate-01.svg",
      alt: {
        en: "Bento grid topology diagram showing dense multi-tile tracks",
        es: "Diagrama de topología de rejilla bento con pistas densas de múltiples módulos",
      },
      title: {
        en: "Plate 01 // Bento Topology",
        es: "Lámina 01 // Topología Bento",
      },
      caption: {
        en: "Dense tile packing with container-safe span clamping.",
        es: "Empaquetado denso de módulos con sujeción segura de columnas.",
      },
      meta: { en: "SVG // 16:10", es: "SVG // 16:10" },
    },
    {
      id: "plate-02",
      src: "/plates/plate-02.svg",
      alt: {
        en: "Container query signal radar illustrating inline-size thresholds",
        es: "Radar de señal de Container Queries ilustrando umbrales de ancho interno",
      },
      title: {
        en: "Plate 02 // CQI Signal Radar",
        es: "Lámina 02 // Radar de Señal CQI",
      },
      caption: {
        en: "Inline-size container thresholds at 22rem, 26rem, 40rem, and 44rem.",
        es: "Umbrales de contenedor en 22rem, 26rem, 40rem y 44rem.",
      },
      meta: { en: "SVG // 16:10", es: "SVG // 16:10" },
    },
    {
      id: "plate-03",
      src: "/plates/plate-03.svg",
      alt: {
        en: "Five-layer CSS cascade stack from tokens to utilities",
        es: "Pila de cascada CSS de cinco capas desde tokens hasta utilidades",
      },
      title: {
        en: "Plate 03 // 5-Layer Cascade",
        es: "Lámina 03 // Cascada de 5 Capas",
      },
      caption: {
        en: "Explicit @layer contract preventing specificity collisions.",
        es: "Contrato explícito @layer que evita colisiones de especificidad.",
      },
      meta: { en: "SVG // 16:10", es: "SVG // 16:10" },
    },
  ],
  footer: {
    left: { en: "CLICK ANY PLATE FOR LIGHTBOX", es: "PULSA CUALQUIER LÁMINA PARA ABRIR EL VISOR" },
    right: { en: "ARROW KEYS + ESCAPE", es: "FLECHAS + ESCAPE" },
  },
};

const MAP_CARD: MapCardSpec = {
  id: CATALOG_CARD_IDS.map,
  type: "map",
  zone: "primary",
  priority: "low",
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: "SIGNAL // 3 SYNTHETIC WAYPOINTS",
    es: "SIGNAL // 3 PUNTOS SINTÉTICOS",
  },
  header: {
    kicker: {
      en: "ARCHETYPE 06 // MAP & LOCATION",
      es: "ARQUETIPO 06 // MAPA Y UBICACIÓN",
    },
    title: {
      en: "Signal Corridor Waypoints",
      es: "Puntos del corredor Signal",
    },
    subtitle: {
      en: "Local route diagram with tabular coordinates and selectable waypoints.",
      es: "Diagrama de ruta local con coordenadas tabulares y puntos seleccionables.",
    },
    badge: {
      label: { en: "SYNTHETIC ROUTE", es: "RUTA SINTÉTICA" },
      variant: "info",
    },
  },
  place: {
    en: "Signal Hub",
    es: "Nodo Signal",
  },
  sector: {
    en: "SIGNAL CENTRAL CORRIDOR",
    es: "CORREDOR CENTRAL SIGNAL",
  },
  lat: 0.12,
  lng: -0.24,
  slots: { "map-canvas": "demo-map" },
  waypoints: [
    {
      id: "wp-signal",
      label: { en: "Signal Hub", es: "Nodo Signal" },
      sector: { en: "SECTOR 01 // SIGNAL", es: "SECTOR 01 // SIGNAL" },
      lat: 0.12,
      lng: -0.24,
    },
    {
      id: "wp-relay",
      label: { en: "Relay Station", es: "Estación Relevo" },
      sector: { en: "SECTOR 02 // RELAY", es: "SECTOR 02 // RELAY" },
      lat: 0.18,
      lng: -0.16,
    },
    {
      id: "wp-phase",
      label: { en: "Phase Terminal", es: "Terminal Fase" },
      sector: { en: "SECTOR 03 // PHASE", es: "SECTOR 03 // FASE" },
      lat: 0.24,
      lng: -0.08,
    },
  ],
  footer: {
    left: { en: "LOCAL DIAGRAM // MAP-CANVAS SLOT", es: "DIAGRAMA LOCAL // SLOT MAP-CANVAS" },
    right: { en: "WGS84 TABULAR-NUMS", es: "WGS84 TABULAR-NUMS" },
  },
};

const STATES_CARD: DossierCardSpec = {
  id: CATALOG_CARD_IDS.states,
  type: "dossier",
  zone: "primary",
  priority: "low",
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: "CALLOUTS + META STRIP + LIVE STATE SLOT",
    es: "AVISOS + FRANJA META + SLOT DE ESTADOS",
  },
  slots: {
    "body-inject": "states-sandbox",
  },
  header: {
    kicker: {
      en: "MICRO-PRIMITIVES & OPERATIONAL STATES",
      es: "MICRO-PRIMITIVAS Y ESTADOS OPERATIVOS",
    },
    title: {
      en: "Callouts, Meta Strip, Note & State Sandbox",
      es: "Avisos, Franja Meta, Nota y Laboratorio de Estados",
    },
    subtitle: {
      en: "Demonstrates shared micro-primitives alongside a live mountCard() sub-card injected through the body-inject named slot.",
      es: "Demuestra las micro-primitivas compartidas junto con una sub-tarjeta real mountCard() inyectada en el slot body-inject.",
    },
    badge: {
      label: { en: "4 STATES", es: "4 ESTADOS" },
      variant: "success",
    },
  },
  metaStrip: [
    {
      label: { en: "PRIMITIVES", es: "PRIMITIVAS" },
      value: { en: "CALLOUT / META / NOTE", es: "AVISO / META / NOTA" },
      accent: true,
    },
    {
      label: { en: "SLOT", es: "SLOT" },
      value: { en: "body-inject", es: "body-inject" },
    },
    {
      label: { en: "REDUCED MOTION", es: "MOVIMIENTO REDUCIDO" },
      value: { en: "HONORED", es: "RESPETADO" },
    },
  ],
  fields: [
    {
      key: { en: "READY", es: "LISTO" },
      value: { en: "Full interactive archetype surface", es: "Superficie interactiva completa" },
      mono: false,
    },
    {
      key: { en: "LOADING", es: "CARGANDO" },
      value: { en: "Reduced-motion-safe skeleton placeholders", es: "Esqueletos seguros para movimiento reducido" },
      mono: false,
    },
    {
      key: { en: "EMPTY", es: "VACÍO" },
      value: { en: "Structured empty code, message, and retry action", es: "Código vacío, mensaje y acción de reintento" },
      mono: false,
    },
    {
      key: { en: "DISABLED", es: "DESHABILITADO" },
      value: { en: "aria-disabled + inert interactive controls", es: "aria-disabled y controles inactivos" },
      mono: false,
    },
  ],
  callouts: [
    {
      variant: "info",
      title: { en: "INFO CALLOUT", es: "AVISO INFORMATIVO" },
      text: {
        en: "Shared callouts render inside any archetype using token-driven left rails and WCAG AA foreground contrast.",
        es: "Los avisos compartidos se renderizan en cualquier arquetipo con bordes por tokens y contraste WCAG AA.",
      },
    },
    {
      variant: "warning",
      title: { en: "WARNING CALLOUT", es: "AVISO DE ADVERTENCIA" },
      text: {
        en: "Quota thresholds above 70% surface non-blocking operational notices before saturation.",
        es: "Los umbrales de cuota sobre el 70% muestran avisos operativos no bloqueantes antes de la saturación.",
      },
    },
    {
      variant: "success",
      title: { en: "SUCCESS CALLOUT", es: "AVISO DE ÉXITO" },
      text: {
        en: "Named slots isolate custom controls while preserving deterministic listener cleanup on update() and destroy().",
        es: "Los slots nombrados aíslan controles propios y conservan limpieza determinista en update() y destroy().",
      },
    },
  ],
  note: {
    kicker: { en: "COMPACT NOTE", es: "NOTA COMPACTA" },
    text: {
      en: "Switch the live operational state below to inspect how mountCard() transitions between ready, loading, empty, and disabled.",
      es: "Cambia el estado operativo debajo para inspeccionar cómo mountCard() alterna entre listo, cargando, vacío y deshabilitado.",
    },
  },
  footer: {
    left: { en: "NAMED SLOT // body-inject", es: "SLOT NOMBRADO // body-inject" },
    right: { en: "LIVE mountCard() SUB-SURFACE", es: "SUB-SUPERFICIE REAL mountCard()" },
  },
};

const CALENDAR_CARD: CalendarCardSpec = {
  id: CATALOG_CARD_IDS.calendar,
  type: "calendar",
  zone: "secondary",
  priority: "high",
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: "DEC 2026 // RC1 SCHEDULE",
    es: "DIC 2026 // AGENDA RC1",
  },
  header: {
    kicker: {
      en: "ARCHETYPE 07 // CALENDAR",
      es: "ARQUETIPO 07 // CALENDARIO",
    },
    title: {
      en: "Release & Ops Calendar",
      es: "Calendario de Lanzamiento",
    },
    badge: {
      label: { en: "7-COL CQI", es: "7-COL CQI" },
      variant: "accent",
    },
  },
  year: 2026,
  month: 12,
  weekStartsOn: "monday",
  days: DECEMBER_2026_DAYS,
  legend: [
    { label: { en: "ACTIVE", es: "ACTIVO" }, variant: "active" },
    { label: { en: "SELECTED", es: "SELECCIÓN" }, variant: "selected" },
    { label: { en: "REST", es: "PAUSA" }, variant: "rest" },
    { label: { en: "MILESTONE", es: "HITO" }, variant: "marker" },
  ],
  note: {
    kicker: { en: "MILESTONE 4", es: "HITO 4" },
    text: {
      en: "Select any active day to inspect release milestones. Collapse this card to expand the index rail below.",
      es: "Selecciona cualquier día activo para consultar los hitos. Colapsa esta tarjeta para ampliar el índice inferior.",
    },
  },
  footer: {
    left: { en: "TABULAR-NUMS // 320PX SAFE", es: "TABULAR-NUMS // SEGURO EN 320PX" },
    right: { en: "CLICK DATE", es: "PULSA FECHA" },
  },
};

const LIST_CARD: ListCardSpec = {
  id: CATALOG_CARD_IDS.list,
  type: "list",
  zone: "secondary",
  priority: "high",
  scrollable: true,
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: "7 MODULES // SCROLL-SPY + FILTER",
    es: "7 MÓDULOS // SCROLL-SPY + FILTRO",
  },
  slots: {
    "body-inject": "catalog-list-filter",
  },
  header: {
    kicker: {
      en: "ARCHETYPE 08 // LIST & SCROLL-SPY",
      es: "ARQUETIPO 08 // LISTA Y SCROLL-SPY",
    },
    title: {
      en: "Archetype Index & Activity",
      es: "Índice de Arquetipos y Actividad",
    },
    badge: {
      label: { en: "7 ITEMS", es: "7 ELEMENTOS" },
      variant: "info",
    },
  },
  items: [
    {
      id: CATALOG_CARD_IDS.hero,
      index: "01",
      title: { en: "Hero Command Header", es: "Encabezado Hero de Comando" },
      subtitle: { en: "type: hero // emblem + badges + actions", es: "type: hero // emblema + insignias + acciones" },
      badge: { label: { en: "HIGH", es: "ALTA" }, variant: "accent" },
      meta: { en: "PRIMARY", es: "PRIMARIA" },
      active: true,
    },
    {
      id: CATALOG_CARD_IDS.telemetry,
      index: "02",
      title: { en: "Host Node Telemetry", es: "Telemetría de Nodo Anfitrión" },
      subtitle: { en: "type: telemetry // KPIs + meter + 2x2 nodes", es: "type: telemetry // KPIs + medidor + nodos 2x2" },
      badge: { label: { en: "LIVE", es: "ACTIVO" }, variant: "success" },
      meta: { en: "34.2% CPU", es: "34.2% CPU" },
    },
    {
      id: CATALOG_CARD_IDS.dossier,
      index: "03",
      title: { en: "System Specification Dossier", es: "Dossier de Especificación" },
      subtitle: { en: "type: dossier // key-value matrix + bio + chips", es: "type: dossier // matriz clave-valor + bio + chips" },
      badge: { label: { en: "SPEC", es: "ESPEC" }, variant: "info" },
      meta: { en: "DRAFT 2020-12", es: "BORRADOR" },
    },
    {
      id: CATALOG_CARD_IDS.step,
      index: "04",
      title: { en: "Operational Workflow Step", es: "Paso de Flujo Operativo" },
      subtitle: { en: "type: step // inputs + segmented radio choices", es: "type: step // campos + opciones segmentadas" },
      badge: { label: { en: "FORM", es: "FORM" }, variant: "warning" },
      meta: { en: "STEP 04", es: "PASO 04" },
    },
    {
      id: CATALOG_CARD_IDS.gallery,
      index: "05",
      title: { en: "Architecture Plates Gallery", es: "Galería de Láminas de Arquitectura" },
      subtitle: { en: "type: gallery // local SVG plates + lightbox", es: "type: gallery // láminas SVG locales + visor" },
      badge: { label: { en: "3 SVG", es: "3 SVG" }, variant: "accent" },
      meta: { en: "16:10", es: "16:10" },
    },
    {
      id: CATALOG_CARD_IDS.map,
      index: "06",
      title: { en: "Signal Corridor Map", es: "Mapa del corredor Signal" },
      subtitle: { en: "type: map // OSM embed + adaptive filter + waypoints", es: "type: map // mapa OSM + filtro adaptativo + puntos" },
      badge: { label: { en: "GEO", es: "GEO" }, variant: "info" },
      meta: { en: "0.1200 N", es: "0.1200 N" },
    },
    {
      id: CATALOG_CARD_IDS.states,
      index: "07",
      title: { en: "Operational States & Primitives", es: "Estados Operativos y Primitivas" },
      subtitle: { en: "callouts + metaStrip + note + mountCard() slot", es: "avisos + franja meta + nota + slot mountCard()" },
      badge: { label: { en: "STATES", es: "ESTADOS" }, variant: "success" },
      meta: { en: "4 MODES", es: "4 MODOS" },
    },
  ],
  footer: {
    left: { en: "SCROLL-SPY // CLICK TO JUMP", es: "SCROLL-SPY // PULSA PARA IR" },
    right: { en: "ACCENT-INSENSITIVE FILTER", es: "FILTRO SIN ACENTOS" },
  },
};

const RAW_CATALOG_DECK_SPEC: WorkspaceDeckSpec = {
  $schema: DECK_SCHEMA_ID,
  id: "cards-interactive-catalog",
  title: {
    en: "C.A.R.D.S. Interactive UI Catalog",
    es: "Catálogo Interactivo de Interfaz C.A.R.D.S.",
  },
  description: {
    en: "Live 65/35 workspace showcasing all 11 C.A.R.D.S. archetypes, micro-primitives, and operational states.",
    es: "Espacio de trabajo 65/35 en vivo con los 11 arquetipos, micro-primitivas y estados operativos de C.A.R.D.S.",
  },
  layout: "workspace-65-35",
  locale: "en",
  fallbackLocale: "en",
  zones: {
    primary: [
      HERO_CARD,
      TELEMETRY_CARD,
      DOSSIER_CARD,
      STEP_CARD,
      GALLERY_CARD,
      MAP_CARD,
      STATES_CARD,
      LEDGER_CARD,
      MEDIA_CARD,
      STREAM_CARD,
    ],
    secondary: [CALENDAR_CARD, LIST_CARD],
  },
};

// Fail fast if schema drift ever occurs
export const CATALOG_DECK_SPEC: WorkspaceDeckSpec = assertDeckSpec(
  RAW_CATALOG_DECK_SPEC,
) as WorkspaceDeckSpec;

export const CATALOG_TAB_IDS = ["core", "data", "agentic", "cqi"] as const;
export type CatalogTabId = (typeof CATALOG_TAB_IDS)[number];

function createFilteredListCard(
  itemIds: readonly string[],
  countEn: string,
  countEs: string,
): ListCardSpec {
  const idSet = new Set(itemIds);
  const items = LIST_CARD.items
    .filter((item) => idSet.has(item.id))
    .map((item, idx) => ({
      ...item,
      index: String(idx + 1).padStart(2, "0"),
      active: idx === 0,
    }));
  return {
    ...LIST_CARD,
    collapsedSummary: {
      en: `${countEn} // SCROLL-SPY + FILTER`,
      es: `${countEs} // SCROLL-SPY + FILTRO`,
    },
    header: {
      ...LIST_CARD.header,
      badge: {
        label: { en: countEn, es: countEs },
        variant: "info",
      },
    },
    items,
  };
}

export const CATALOG_CORE_DECK_SPEC: WorkspaceDeckSpec = assertDeckSpec({
  ...RAW_CATALOG_DECK_SPEC,
  id: "cards-catalog-core",
  zones: {
    primary: [HERO_CARD, DOSSIER_CARD, STEP_CARD, STATES_CARD],
    secondary: [
      CALENDAR_CARD,
      createFilteredListCard(
        [
          CATALOG_CARD_IDS.hero,
          CATALOG_CARD_IDS.dossier,
          CATALOG_CARD_IDS.step,
          CATALOG_CARD_IDS.states,
        ],
        "4 ITEMS",
        "4 ELEMENTOS",
      ),
    ],
  },
}) as WorkspaceDeckSpec;

const DATA_LIST_ITEMS: ListCardSpec["items"] = [
  {
    id: CATALOG_CARD_IDS.telemetry,
    index: "01",
    title: { en: "Host Node Telemetry", es: "Telemetría de Nodo Anfitrión" },
    subtitle: { en: "type: telemetry // KPIs + meter + 2x2 nodes", es: "type: telemetry // KPIs + medidor + nodos 2x2" },
    badge: { label: { en: "LIVE", es: "ACTIVO" }, variant: "success" },
    meta: { en: "34.2% CPU", es: "34.2% CPU" },
    active: true,
  },
  {
    id: LEDGER_CARD.id,
    index: "02",
    title: { en: "Financial Ledger", es: "Registro Financiero" },
    subtitle: { en: "type: table // selection + bulk actions + modal", es: "type: table // selección + acciones en lote + modal" },
    badge: { label: { en: "TABLE", es: "TABLA" }, variant: "info" },
    meta: { en: "3 ROWS", es: "3 FILAS" },
  },
  {
    id: CATALOG_CARD_IDS.gallery,
    index: "03",
    title: { en: "Architecture Plates Gallery", es: "Galería de Láminas de Arquitectura" },
    subtitle: { en: "type: gallery // themed SVG plates + lightbox", es: "type: gallery // láminas SVG + visor" },
    badge: { label: { en: "3 SVG", es: "3 SVG" }, variant: "accent" },
    meta: { en: "16:10", es: "16:10" },
  },
  {
    id: MEDIA_CARD.id,
    index: "04",
    title: { en: "Signal Media", es: "Archivo Multimedia Signal" },
    subtitle: { en: "type: media // 2x2 grid + compact list + playback", es: "type: media // rejilla 2x2 + lista compacta + audio" },
    badge: { label: { en: "MEDIA", es: "MEDIOS" }, variant: "accent" },
    meta: { en: "5 ITEMS", es: "5 ELEMENTOS" },
  },
  {
    id: CATALOG_CARD_IDS.map,
    index: "05",
    title: { en: "Signal Corridor Map", es: "Mapa del corredor Signal" },
    subtitle: { en: "type: map // cooperative zoom + waypoints", es: "type: map // zoom cooperativo + puntos" },
    badge: { label: { en: "GEO", es: "GEO" }, variant: "info" },
    meta: { en: "0.1200 N", es: "0.1200 N" },
  },
];

export const CATALOG_DATA_DECK_SPEC: WorkspaceDeckSpec = assertDeckSpec({
  ...RAW_CATALOG_DECK_SPEC,
  id: "cards-catalog-data",
  zones: {
    primary: [TELEMETRY_CARD, LEDGER_CARD, GALLERY_CARD, MEDIA_CARD, MAP_CARD],
    secondary: [
      {
        ...LIST_CARD,
        collapsedSummary: {
          en: "5 ITEMS // SCROLL-SPY + FILTER",
          es: "5 ELEMENTOS // SCROLL-SPY + FILTRO",
        },
        header: {
          ...LIST_CARD.header,
          badge: {
            label: { en: "5 ITEMS", es: "5 ELEMENTOS" },
            variant: "info",
          },
        },
        items: DATA_LIST_ITEMS,
      },
    ],
  },
}) as WorkspaceDeckSpec;

export const CATALOG_AGENTIC_DECK_SPEC: DeckSpec = assertDeckSpec({
  $schema: DECK_SCHEMA_ID,
  id: "cards-catalog-agentic",
  title: {
    en: "Agentic Stream & Controls",
    es: "Flujo de Agente y Controles",
  },
  layout: "stack",
  locale: "en",
  fallbackLocale: "en",
  cards: [STREAM_CARD],
});

export function createStatePreviewSpec(state: CardState): TelemetryCardSpec {
  const spec: TelemetryCardSpec = {
    id: "catalog-state-preview",
    type: "telemetry",
    tone: "inset",
    priority: "low",
    state,
    header: {
      kicker: {
        en: "LIVE SUB-CARD // mountCard()",
        es: "SUB-TARJETA EN VIVO // mountCard()",
      },
      title: {
        en: "Edge Telemetry Probe",
        es: "Sonda de Telemetría de Borde",
      },
      subtitle: {
        en: "Rendered through @cards/vanilla using safe DOM node APIs.",
        es: "Renderizada con @cards/vanilla mediante APIs seguras del DOM.",
      },
      status: {
        label:
          state === "ready"
            ? { en: "READY", es: "LISTO" }
            : state === "loading"
              ? { en: "LOADING", es: "CARGANDO" }
              : state === "empty"
                ? { en: "EMPTY", es: "VACÍO" }
                : { en: "DISABLED", es: "DESHABILITADO" },
        variant:
          state === "ready"
            ? "success"
            : state === "loading"
              ? "info"
              : state === "empty"
                ? "warning"
                : "neutral",
        pulse: state === "ready",
      },
    },
    kpis: [
      {
        label: { en: "THROUGHPUT", es: "RENDIMIENTO" },
        value: { en: "1.42k rps", es: "1.42k rps" },
        delta: { en: "+4.8% / 1M", es: "+4.8% / 1M" },
        variant: "accent",
      },
      {
        label: { en: "ERROR RATE", es: "TASA DE ERROR" },
        value: { en: "0.02%", es: "0.02%" },
        delta: { en: "WITHIN SLO", es: "DENTRO DE SLO" },
        variant: "success",
      },
    ],
    meters: [
      {
        label: { en: "BUFFER POOL", es: "MEMORIA BÚFER" },
        used: 62,
        total: 100,
        unit: { en: "%", es: "%" },
        variant: "info",
      },
    ],
    emptyState: {
      code: "NO_SAMPLES_204",
      message: {
        en: "No telemetry samples arrived during the last polling window.",
        es: "No llegaron muestras de telemetría durante la última ventana de sondeo.",
      },
      actionLabel: {
        en: "Restore Ready State",
        es: "Restaurar Estado Listo",
      },
      actionId: CATALOG_ACTION_IDS.retryEmptyState,
    },
    footer: {
      left: { en: "STATE CONTRACT // V1", es: "CONTRATO DE ESTADO // V1" },
      right: {
        en: `MODE: ${state.toUpperCase()}`,
        es: `MODO: ${state.toUpperCase()}`,
      },
    },
  };

  return assertCardSpec(spec) as TelemetryCardSpec;
}

export type SimulatorArchetype = Exclude<CardArchetype, "table" | "media" | "stream">;

export function createSimulatorCardSpec(archetype: SimulatorArchetype): CardSpec {
  const sourceByType: Record<SimulatorArchetype, CardSpec> = {
    hero: HERO_CARD,
    telemetry: TELEMETRY_CARD,
    dossier: DOSSIER_CARD,
    step: STEP_CARD,
    gallery: GALLERY_CARD,
    map: MAP_CARD,
    calendar: CALENDAR_CARD,
    list: LIST_CARD,
  };

  const base = sourceByType[archetype];
  const cloned = structuredClone(base);
  cloned.id = `sim-${archetype}`;
  cloned.collapsible = false;
  cloned.defaultCollapsed = false;
  cloned.expandable = true;
  delete cloned.slots;
  if (cloned.type === "list") {
    cloned.scrollable = false;
  }

  return assertCardSpec(cloned);
}
