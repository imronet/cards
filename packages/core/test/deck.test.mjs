import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  CARD_SCHEMA_DRAFT,
  DECK_CANVAS_MODES,
  DECK_LAYOUTS,
  DECK_SCHEMA_ID,
  assertDeckSpec,
  validateDeckSpec,
} from "../dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DECK_SCHEMA_PATH = resolve(__dirname, "../schemas/v1/deck.schema.json");

function makeMinimalHeroCard(id) {
  return {
    id,
    type: "hero",
    header: {
      title: `Hero ${id}`,
    },
  };
}

// ============================================================================
// 1. Realistic 100% synthetic DeckSpec fixtures
// ============================================================================

const HOMELAB_COCKPIT_DECK = {
  $schema: DECK_SCHEMA_ID,
  id: "homelab-cockpit",
  layout: "workspace-65-35",
  title: "Homelab Operations Cockpit",
  description: "Synthetic cluster telemetry and companion event feed.",
  canvas: "viewport",
  theme: "dark",
  accent: "signal",
  density: "comfortable",
  locale: "en",
  fallbackLocale: "en",
  zones: {
    primary: [
      {
        id: "hl-hero",
        type: "hero",
        tile: "wide",
        header: {
          kicker: "CLUSTER // LAB-01",
          title: "Northstar Homelab",
          subtitle: "3-node Proxmox + container host",
          status: { label: "ONLINE", variant: "success", pulse: true },
        },
        emblem: { kind: "text", value: "NS" },
        badges: [
          { label: "3 NODES", variant: "info" },
          { label: "UPS OK", variant: "success" },
        ],
      },
      {
        id: "hl-telemetry",
        type: "telemetry",
        tile: "2x1",
        header: {
          kicker: "TELEMETRY",
          title: "Cluster Load",
        },
        kpis: [
          { label: "CPU", value: "28%", delta: "-4%", variant: "success" },
          { label: "RAM", value: "62%", delta: "+2%", variant: "info" },
        ],
        meters: [
          { label: "NVMe Pool", used: 1.4, total: 4.0, unit: "TB", variant: "accent" },
        ],
        nodes: [
          { label: "node-alpha", value: "41C", meta: "14d uptime", variant: "success" },
          { label: "node-beta", value: "44C", meta: "14d uptime", variant: "success" },
        ],
      },
      {
        id: "hl-dossier",
        type: "dossier",
        tile: "2x1",
        header: {
          kicker: "SPEC",
          title: "Network & Storage",
        },
        fields: [
          { key: "Gateway", value: "10.0.10.1", mono: true },
          { key: "Subnet", value: "10.0.10.0/24", mono: true },
          { key: "Hypervisor", value: "SyntheticOS 8.2" },
        ],
        chips: ["ZFS", "WireGuard", "VLAN-10"],
      },
    ],
    secondary: [
      {
        id: "hl-events",
        type: "list",
        header: {
          kicker: "FEED",
          title: "Recent Events",
        },
        scrollable: true,
        maxVisible: 5,
        items: [
          {
            id: "evt-1",
            index: "01",
            title: "Nightly snapshot completed",
            subtitle: "pool-nvme -> offsite-01",
            badge: { label: "OK", variant: "success" },
            meta: "02:14",
          },
          {
            id: "evt-2",
            index: "02",
            title: "Certificate renewed",
            subtitle: "internal-ingress",
            badge: { label: "TLS", variant: "info" },
            meta: "01:05",
          },
        ],
      },
      {
        id: "hl-backup-state",
        type: "telemetry",
        state: "empty",
        header: {
          kicker: "ALERTS",
          title: "Active Incidents",
        },
        emptyState: {
          code: "ALL_CLEAR",
          message: "No active incidents across cluster nodes.",
        },
      },
    ],
  },
};

const DEVELOPER_PORTFOLIO_BENTO = {
  $schema: DECK_SCHEMA_ID,
  id: "dev-portfolio-bento",
  layout: "bento",
  title: "Alex Rivera — Systems & UI Engineering",
  canvas: "contained",
  theme: "dark",
  accent: "signal",
  density: "comfortable",
  packing: "dense",
  columns: 3,
  cards: [
    {
      id: "pf-hero",
      type: "hero",
      tile: "2x1",
      header: {
        kicker: "PROFILE",
        title: "Alex Rivera",
        subtitle: "Design Systems & Zero-Bloat Web Architecture",
      },
      emblem: { kind: "text", value: "AR" },
      actions: [
        { id: "act-gh", label: "GitHub", variant: "primary", href: "https://example.com/alex" },
      ],
    },
    {
      id: "pf-dossier",
      type: "dossier",
      tile: "1x1",
      header: {
        kicker: "STACK",
        title: "Core Capabilities",
      },
      fields: [
        { key: "Focus", value: "CSS Container Queries" },
        { key: "Runtime", value: "Vanilla ESM + TypeScript", mono: true },
      ],
      chips: ["HTML5", "CSS Layers", "A11y"],
    },
    {
      id: "pf-gallery",
      type: "gallery",
      tile: "2x1",
      header: {
        kicker: "WORK",
        title: "Selected Interfaces",
      },
      layout: "grid",
      aspectRatio: "16:10",
      lightbox: true,
      items: [
        {
          id: "shot-1",
          src: "https://example.com/media/cockpit.webp",
          alt: "Telemetry cockpit preview",
          title: "Signal Cockpit",
        },
        {
          id: "shot-2",
          src: "/assets/transit-ui.webp",
          alt: "Transit planner interface",
          title: "Metro Planner",
        },
      ],
    },
    {
      id: "pf-writing",
      type: "list",
      tile: "1x1",
      header: {
        kicker: "NOTES",
        title: "Recent Articles",
      },
      items: [
        {
          id: "post-1",
          title: "Container Queries over Viewport Breakpoints",
          meta: "2026-11",
        },
        {
          id: "post-2",
          title: "Zero-Dependency Schema Validation",
          meta: "2026-10",
        },
      ],
    },
  ],
};

const TRANSIT_PLANNER_WORKSPACE = {
  $schema: DECK_SCHEMA_ID,
  id: "transit-planner-workspace",
  layout: "workspace-65-35",
  title: "Metro Line 4 Transit Planner",
  canvas: "fluid",
  theme: "light",
  accent: "transit",
  density: "comfortable",
  locale: "en",
  zones: {
    primary: [
      {
        id: "tr-step",
        type: "step",
        stepNumber: "01",
        header: {
          kicker: "ROUTE SETUP",
          title: "Choose Departure & Mode",
        },
        fields: [
          { id: "dep-time", label: "Departure", value: "08:30", kind: "time" },
        ],
        choices: [
          {
            id: "route-pref",
            label: "Preference",
            options: [
              { value: "fastest", title: "Fastest", selected: true },
              { value: "accessible", title: "Step-Free" },
            ],
          },
        ],
      },
      {
        id: "tr-map",
        type: "map",
        header: {
          kicker: "CORRIDOR",
          title: "Central Transfer Hub",
        },
        place: "Central Station",
        sector: "Zone A",
        lat: 40.4168,
        lng: -3.7038,
        externalUrl: "https://example.com/maps/central",
        adaptiveFilter: true,
        waypoints: [
          {
            id: "wp-north",
            label: "North Terminal",
            lat: 40.465,
            lng: -3.688,
          },
        ],
      },
    ],
    secondary: [
      {
        id: "tr-departures",
        type: "list",
        header: {
          kicker: "LIVE",
          title: "Next Departures",
        },
        items: [
          {
            id: "dep-1",
            index: "L4",
            title: "North Terminal Express",
            badge: { label: "3 MIN", variant: "success" },
          },
          {
            id: "dep-2",
            index: "L4",
            title: "Harbor Loop",
            badge: { label: "9 MIN", variant: "info" },
          },
        ],
      },
      {
        id: "tr-calendar",
        type: "calendar",
        header: {
          kicker: "SCHEDULE",
          title: "Service Calendar",
        },
        year: 2026,
        month: 12,
        weekStartsOn: "monday",
        days: [
          { date: "2026-12-09", status: "today", marker: true, label: "Regular service" },
          { date: "2026-12-10", status: "active", label: "Peak frequency" },
        ],
      },
    ],
  },
};

const BILINGUAL_CITY_ITINERARY_DECK = {
  $schema: DECK_SCHEMA_ID,
  id: "bilingual-city-itinerary",
  layout: "workspace-65-35",
  title: { en: "3-Day Coastal City Guide", es: "Guia Costera de 3 Dias" },
  description: {
    en: "Synthetic bilingual itinerary deck for EN/ES rendering.",
    es: "Mazo sintetico bilingue de itinerario para renderizado EN/ES.",
  },
  canvas: "fluid",
  theme: "dark",
  accent: "signal",
  locale: "es",
  fallbackLocale: "en",
  zones: {
    primary: [
      {
        id: "it-hero",
        type: "hero",
        header: {
          kicker: { en: "ITINERARY", es: "ITINERARIO" },
          title: { en: "Port Aurelia", es: "Puerto Aurelia" },
          subtitle: { en: "Architecture, transit & coastline", es: "Arquitectura, transporte y costa" },
        },
      },
      {
        id: "it-map",
        type: "map",
        header: {
          title: { en: "Old Harbor District", es: "Distrito del Puerto Viejo" },
        },
        place: { en: "Old Harbor", es: "Puerto Viejo" },
        lat: 36.7213,
        lng: -4.4214,
      },
      {
        id: "it-gallery",
        type: "gallery",
        header: {
          title: { en: "Landmarks", es: "Puntos de Interes" },
        },
        items: [
          {
            id: "lm-1",
            src: "https://example.com/photos/lighthouse.jpg",
            alt: { en: "Stone lighthouse at dusk", es: "Faro de piedra al atardecer" },
            caption: { en: "East Pier", es: "Muelle Este" },
          },
        ],
      },
      {
        id: "it-steps",
        type: "step",
        stepNumber: "01",
        header: {
          title: { en: "Day 1 Walking Loop", es: "Recorrido a Pie Dia 1" },
        },
        sections: [
          {
            title: { en: "Morning Coffee & Market", es: "Cafe Matutino y Mercado" },
            body: { en: "Start at the central plaza.", es: "Comienza en la plaza central." },
          },
        ],
      },
    ],
    secondary: [
      {
        id: "it-calendar",
        type: "calendar",
        header: {
          title: { en: "Trip Dates", es: "Fechas del Viaje" },
        },
        year: 2026,
        month: 12,
        days: [
          { date: "2026-12-11", status: "selected", label: { en: "Arrival", es: "Llegada" } },
          { date: "2026-12-12", status: "active", label: { en: "Harbor Tour", es: "Tour Puerto" } },
        ],
      },
      {
        id: "it-checklist",
        type: "list",
        header: {
          title: { en: "Transit Passes", es: "Pases de Transporte" },
        },
        items: [
          {
            id: "pass-1",
            title: { en: "72h Metro Card", es: "Tarjeta Metro 72h" },
            badge: { label: { en: "READY", es: "LISTO" }, variant: "success" },
          },
        ],
      },
    ],
  },
};

test("validateDeckSpec accepts all 4 realistic synthetic fixtures", () => {
  const fixtures = [
    ["Homelab Cockpit", HOMELAB_COCKPIT_DECK],
    ["Developer Portfolio Bento", DEVELOPER_PORTFOLIO_BENTO],
    ["Transit Planner Workspace", TRANSIT_PLANNER_WORKSPACE],
    ["Bilingual City Itinerary", BILINGUAL_CITY_ITINERARY_DECK],
  ];

  for (const [name, deck] of fixtures) {
    const result = validateDeckSpec(deck);
    assert.equal(
      result.valid,
      true,
      `${name} should be valid, got errors: ${JSON.stringify(result.errors)}`,
    );
    assert.deepEqual(result.errors, []);
    assert.equal(assertDeckSpec(deck).id, deck.id);
  }
});

test("validateDeckSpec accepts stack layout and workspace with empty secondary zone", () => {
  const stackDeck = {
    id: "minimal-stack",
    layout: "stack",
    cards: [makeMinimalHeroCard("card-a")],
  };
  assert.equal(validateDeckSpec(stackDeck).valid, true);

  const emptySecondaryWorkspace = {
    id: "primary-only-workspace",
    layout: "workspace-65-35",
    zones: {
      primary: [makeMinimalHeroCard("card-p1")],
      secondary: [],
    },
  };
  assert.equal(validateDeckSpec(emptySecondaryWorkspace).valid, true);
});

// ============================================================================
// 2. Negative & EP/BVA tests
// ============================================================================

test("validateDeckSpec rejects non-object root inputs", () => {
  for (const bad of [null, undefined, "deck", 42, [], true]) {
    const res = validateDeckSpec(bad);
    assert.equal(res.valid, false);
    assert.equal(res.errors[0].path, "$");
    assert.equal(res.errors[0].code, "INVALID_TYPE");
  }
});

test("validateDeckSpec rejects invalid layout, canvas, theme, accent, density, packing, and columns", () => {
  const res = validateDeckSpec({
    id: "bad-enums",
    layout: "masonry",
    canvas: "fullscreen",
    theme: "sepia",
    accent: "neon",
    density: "ultra",
    packing: "loose",
    columns: 4,
    locale: "english",
    cards: [makeMinimalHeroCard("c1")],
  });

  assert.equal(res.valid, false);
  const byPath = new Map(res.errors.map((e) => [e.path, e.code]));
  assert.equal(byPath.get("$.layout"), "INVALID_ENUM");
  assert.equal(byPath.get("$.canvas"), "INVALID_ENUM");
  assert.equal(byPath.get("$.theme"), "INVALID_ENUM");
  assert.equal(byPath.get("$.accent"), "INVALID_ENUM");
  assert.equal(byPath.get("$.density"), "INVALID_ENUM");
  assert.equal(byPath.get("$.packing"), "INVALID_ENUM");
  assert.equal(byPath.get("$.columns"), "INVALID_ENUM");
  assert.equal(byPath.get("$.locale"), "INVALID_LOCALE");
});

test("validateDeckSpec rejects cards on workspace-65-35 and zones on bento/stack", () => {
  const workspaceWithCards = validateDeckSpec({
    id: "ws-wrong-prop",
    layout: "workspace-65-35",
    cards: [makeMinimalHeroCard("c1")],
  });
  assert.equal(workspaceWithCards.valid, false);
  assert.ok(
    workspaceWithCards.errors.some((e) => e.path === "$.cards" && e.code === "UNKNOWN_PROPERTY"),
  );
  assert.ok(
    workspaceWithCards.errors.some((e) => e.path === "$.zones" && e.code === "REQUIRED_FIELD"),
  );

  const bentoWithZones = validateDeckSpec({
    id: "bento-wrong-prop",
    layout: "bento",
    zones: {
      primary: [makeMinimalHeroCard("c1")],
      secondary: [],
    },
  });
  assert.equal(bentoWithZones.valid, false);
  assert.ok(
    bentoWithZones.errors.some((e) => e.path === "$.zones" && e.code === "UNKNOWN_PROPERTY"),
  );
  assert.ok(
    bentoWithZones.errors.some((e) => e.path === "$.cards" && e.code === "REQUIRED_FIELD"),
  );
});

test("validateDeckSpec rejects empty zones.primary and empty cards array", () => {
  const emptyPrimary = validateDeckSpec({
    id: "ws-empty-primary",
    layout: "workspace-65-35",
    zones: {
      primary: [],
      secondary: [makeMinimalHeroCard("c1")],
    },
  });
  assert.equal(emptyPrimary.valid, false);
  assert.ok(
    emptyPrimary.errors.some((e) => e.path === "$.zones.primary" && e.code === "EMPTY_ARRAY"),
  );

  const emptyCards = validateDeckSpec({
    id: "bento-empty-cards",
    layout: "bento",
    cards: [],
  });
  assert.equal(emptyCards.valid, false);
  assert.ok(emptyCards.errors.some((e) => e.path === "$.cards" && e.code === "EMPTY_ARRAY"));
});

test("validateDeckSpec propagates nested card errors with exact prefixed paths", () => {
  const deck = {
    id: "nested-unsafe-url",
    layout: "workspace-65-35",
    zones: {
      primary: [
        {
          id: "gal-1",
          type: "gallery",
          header: { title: "Media" },
          items: [
            {
              id: "img-1",
              src: "javascript:alert(1)",
              alt: "Bad image",
            },
          ],
        },
      ],
      secondary: [],
    },
  };

  const res = validateDeckSpec(deck);
  assert.equal(res.valid, false);
  assert.ok(
    res.errors.some(
      (e) => e.path === "$.zones.primary[0].items[0].src" && e.code === "UNSAFE_URL",
    ),
    `Expected prefixed UNSAFE_URL error, got: ${JSON.stringify(res.errors)}`,
  );
});

test("validateDeckSpec detects duplicate card IDs within an array and across workspace zones", () => {
  const dupInFlat = validateDeckSpec({
    id: "dup-flat",
    layout: "bento",
    cards: [makeMinimalHeroCard("dup-id"), makeMinimalHeroCard("dup-id")],
  });
  assert.equal(dupInFlat.valid, false);
  assert.ok(
    dupInFlat.errors.some(
      (e) => e.path === "$.cards[1].id" && e.field === "id" && e.code === "DUPLICATE_CARD_ID",
    ),
  );

  const dupAcrossZones = validateDeckSpec({
    id: "dup-zones",
    layout: "workspace-65-35",
    zones: {
      primary: [makeMinimalHeroCard("shared-id")],
      secondary: [makeMinimalHeroCard("shared-id")],
    },
  });
  assert.equal(dupAcrossZones.valid, false);
  assert.ok(
    dupAcrossZones.errors.some(
      (e) =>
        e.path === "$.zones.secondary[0].id" &&
        e.field === "id" &&
        e.code === "DUPLICATE_CARD_ID",
    ),
  );
});

test("validateDeckSpec rejects unknown extra property typos at deck root", () => {
  const res = validateDeckSpec({
    id: "typo-deck",
    layout: "stack",
    canvass: "fluid",
    cards: [makeMinimalHeroCard("c1")],
  });
  assert.equal(res.valid, false);
  assert.ok(
    res.errors.some((e) => e.path === "$.canvass" && e.code === "UNKNOWN_PROPERTY"),
  );
});

test("assertDeckSpec throws a descriptive error on invalid input", () => {
  assert.throws(
    () => assertDeckSpec({ id: "bad", layout: "stack", cards: [] }),
    /Invalid DeckSpec: \$\.cards \[EMPTY_ARRAY\]/,
  );
});

// ============================================================================
// 3. JSON Schema integrity test
// ============================================================================

test("deck.schema.json parses cleanly, targets Draft 2020-12, and references card.schema.json", () => {
  const raw = readFileSync(DECK_SCHEMA_PATH, "utf8");
  const schema = JSON.parse(raw);

  assert.equal(schema.$schema, CARD_SCHEMA_DRAFT);
  assert.equal(schema.$id, DECK_SCHEMA_ID);
  assert.deepEqual(schema.$defs.DeckLayout.enum, [...DECK_LAYOUTS]);
  assert.deepEqual(schema.$defs.DeckCanvas.enum, [...DECK_CANVAS_MODES]);
  assert.equal(schema.$defs.DeckZones.properties.primary.items.$ref, "./card.schema.json");
  assert.equal(schema.$defs.DeckZones.properties.secondary.items.$ref, "./card.schema.json");
  assert.equal(schema.$defs.FlatDeck.properties.cards.items.$ref, "./card.schema.json");
  assert.equal(schema.$defs.WorkspaceDeck.additionalProperties, false);
  assert.equal(schema.$defs.FlatDeck.additionalProperties, false);
  assert.equal(schema.$defs.DeckZones.additionalProperties, false);
});
