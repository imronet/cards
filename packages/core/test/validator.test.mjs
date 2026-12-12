import test from "node:test";
import assert from "node:assert/strict";
import {
  CARD_SCHEMA_ID,
  CARD_ARCHETYPES,
  assertCardSpec,
  isValidIsoDate,
  validateCardSpec,
} from "../dist/index.js";

function makeValidFixtures() {
  return {
    hero: {
      $schema: CARD_SCHEMA_ID,
      id: "portfolio-hero-01",
      type: "hero",
      zone: "primary",
      tile: "full",
      density: "comfortable",
      tone: "elevated",
      priority: "high",
      collapsible: false,
      expandable: true,
      state: "ready",
      header: {
        kicker: "PORTFOLIO // RONET.SITE",
        title: "Rafael Chirinos",
        subtitle: "Systems-minded frontend engineer building resilient vanilla web interfaces.",
        badge: { label: "AVAILABLE", variant: "success" },
        status: { label: "ONLINE", variant: "accent", pulse: true },
      },
      emblem: {
        kind: "image",
        src: "/assets/portrait-ronet.webp",
        alt: "Portrait of Rafael Chirinos",
      },
      badges: [
        { label: "TYPESCRIPT", variant: "accent" },
        { label: "CSS LAYERS", variant: "info" },
      ],
      actions: [
        { id: "open-cv", label: "Download Dossier", variant: "primary", href: "/dossier.pdf" },
        { id: "contact-me", label: "Contact", variant: "ghost" },
      ],
      metaStrip: [
        { label: "LOCATION", value: "BOGOTA, CO" },
        { label: "TIMEZONE", value: "UTC-5", accent: true },
      ],
      footer: {
        left: "SIGNAL PACK // ACTIVE",
        right: "REV 2026.12",
      },
    },
    telemetry: {
      $schema: CARD_SCHEMA_ID,
      id: "cerberoni_telemetry-01",
      type: "telemetry",
      zone: "primary",
      tile: "2x1",
      density: "compact",
      tone: "neutral",
      priority: "high",
      collapsible: true,
      defaultCollapsed: false,
      collapsedSummary: "CPU 42% // 3/3 NODES NOMINAL",
      expandable: true,
      state: "ready",
      header: {
        kicker: "CERBERONI // EDGE TELEMETRY",
        title: "Cluster Health & Quota",
        status: { label: "NOMINAL", variant: "success", pulse: true },
      },
      kpis: [
        { label: "P95 LATENCY", value: "18 ms", delta: "-4 ms", variant: "success" },
        { label: "ERROR RATE", value: "0.02%", delta: "0.00%", variant: "info" },
      ],
      meters: [
        { label: "MEMORY POOL", used: 6.4, total: 16, unit: "GiB", variant: "accent" },
        { label: "NVME CACHE", used: 0, total: 1, unit: "TiB", variant: "neutral" },
      ],
      nodes: [
        { label: "NODE-BOG-01", value: "UP 48d", meta: "LOAD 0.42", variant: "success" },
        { label: "NODE-MIA-02", value: "UP 19d", meta: "LOAD 0.78", variant: "warning" },
      ],
      callouts: [
        {
          variant: "info",
          title: "AUTOSCALE GUARD",
          text: "Failover threshold armed at 85% memory utilization.",
        },
      ],
    },
    dossier: {
      id: "portfolio-dossier-01",
      type: "dossier",
      zone: "primary",
      tile: "1x1",
      tone: "subtle",
      header: {
        kicker: "DOSSIER // PROFILE",
        title: "Engineering Matrix",
      },
      fields: [
        { key: "FOCUS", value: "Design Systems & Vanilla Runtime", mono: false },
        { key: "STACK", value: "TS 5.8 / CSS4 / Node 22", mono: true },
        { key: "ACCESSIBILITY", value: "WCAG 2.1 AA", mono: true },
      ],
      bio: "Architect of C.A.R.D.S., focused on zero-dependency runtime ergonomics and container-first CSS.",
      chips: ["Container Queries", "JSON Schema 2020-12", "Zero Runtime Bloat"],
      note: {
        kicker: "NOTE",
        text: "All benchmarks verified under reduced-motion and 320px narrow containers.",
      },
    },
    list: {
      id: "transmitracker-arrivals",
      type: "list",
      zone: "secondary",
      tile: "1x2",
      density: "compact",
      collapsible: true,
      collapsedSummary: "3 ROUTES ACTIVE",
      header: {
        kicker: "TRANSMITRACKER // LIVE FEED",
        title: "Estacion Calle 72",
        subtitle: "Northbound trunk corridor arrivals",
        badge: { label: "LIVE", variant: "accent" },
      },
      items: [
        {
          id: "route-b12",
          index: "B12",
          title: "Portal Norte Express",
          subtitle: "Wagon 2 // Articulated",
          badge: { label: "2 MIN", variant: "success" },
          meta: "OCC 68%",
          actionId: "track-b12",
          active: true,
        },
        {
          id: "route-b75",
          index: "B75",
          title: "Portal del Norte",
          subtitle: "Wagon 1 // Bi-Articulated",
          badge: { label: "5 MIN", variant: "info" },
          meta: "OCC 82%",
          actionId: "track-b75",
          active: false,
        },
      ],
      scrollable: true,
      maxVisible: 6,
      emptyState: {
        code: "TR-000",
        message: "No departures scheduled in the next 30 minutes.",
        actionLabel: "Refresh Feed",
        actionId: "refresh-arrivals",
      },
      footer: {
        left: "GTFS-RT SYNC",
        actions: [{ id: "refresh", label: "Sync Now", variant: "default" }],
      },
    },
    step: {
      id: "bogota-itinerary-day-01",
      type: "step",
      zone: "primary",
      tile: "wide",
      header: {
        kicker: "BOGOTA ITINERARY // DAY 01",
        title: "La Candelaria & Monserrate Ascent",
      },
      stepNumber: "01",
      tag: { label: "MORNING", variant: "accent" },
      sections: [
        {
          title: "Cerro de Monserrate Cable Car",
          body: "Arrive before 08:30 to beat weekend queues and capture crisp Andean visibility.",
          metaStrip: [
            { label: "ALTITUDE", value: "3,152 m", accent: true },
            { label: "DURATION", value: "2.5 h" },
            { value: "TICKETS", href: "https://monserrate.co" },
          ],
          callouts: [
            {
              variant: "warning",
              title: "ALTITUDE ADVISORY",
              text: "Hydrate and bring a windbreaker; summit gusts drop temperature rapidly.",
            },
          ],
        },
      ],
      choices: [
        {
          id: "ascent-mode",
          label: "Ascent Mode",
          options: [
            { value: "teleferico", title: "Teleferico", description: "Panoramic cable car", selected: true },
            { value: "funicular", title: "Funicular", description: "Rail incline through tunnel", selected: false },
          ],
        },
      ],
      fields: [
        { id: "departure-time", label: "Departure Time", placeholder: "08:00", value: "08:15", kind: "time" },
        { id: "party-size", label: "Travelers", value: "2", kind: "number" },
        { id: "notes", label: "Packing Note", placeholder: "Optional note", value: "", kind: "text" },
      ],
    },
    gallery: {
      id: "bogota-gallery-01",
      type: "gallery",
      zone: "primary",
      tile: "2x1",
      header: {
        kicker: "BOGOTA ITINERARY // VISUALS",
        title: "Historic Center Highlights",
      },
      layout: "grid",
      aspectRatio: "16:10",
      lightbox: true,
      items: [
        {
          id: "photo-plaza",
          src: "/media/plaza-bolivar.webp",
          alt: "Plaza de Bolivar colonial facades at dawn",
          title: "Plaza de Bolivar",
          caption: "Morning golden light across the Capitolio Nacional.",
          meta: "07:10 COT",
        },
        {
          id: "photo-gold",
          src: "/media/museo-oro.webp",
          alt: "Muisca raft goldwork exhibit inside Museo del Oro",
          title: "Museo del Oro",
          meta: "GALLERY 03",
        },
      ],
    },
    map: {
      id: "bogota-map-candelaria",
      type: "map",
      zone: "primary",
      tile: "2x1",
      header: {
        kicker: "BOGOTA ITINERARY // NAVIGATION",
        title: "Candelaria Walking Loop",
      },
      place: "Plaza de Bolivar, Bogota",
      sector: "La Candelaria",
      lat: 4.5981,
      lng: -74.076,
      externalUrl: "https://www.openstreetmap.org/?mlat=4.5981&mlon=-74.0760",
      embedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-74.08,4.59,-74.07,4.61",
      adaptiveFilter: true,
      waypoints: [
        {
          id: "wp-monserrate",
          label: "Monserrate Base Station",
          sector: "Santa Fe",
          lat: 4.6057,
          lng: -74.0555,
          externalUrl: "https://www.openstreetmap.org/?mlat=4.6057&mlon=-74.0555",
        },
        {
          id: "wp-museo-oro",
          label: "Museo del Oro",
          lat: 4.6019,
          lng: -74.0721,
        },
      ],
    },
    calendar: {
      id: "bogota-trip-calendar",
      type: "calendar",
      zone: "secondary",
      tile: "1x1",
      header: {
        kicker: "BOGOTA ITINERARY // SCHEDULE",
        title: "December 2026",
      },
      year: 2026,
      month: 12,
      weekStartsOn: "monday",
      legend: [
        { label: "Active Tour", variant: "active" },
        { label: "Rest Buffer", variant: "rest" },
        { label: "Selected", variant: "selected" },
        { label: "Reservation", variant: "marker" },
      ],
      days: [
        { date: "2026-11-30", status: "outside" },
        { date: "2026-12-09", status: "today", marker: true, label: "Arrival", actionId: "day-09" },
        { date: "2026-12-10", status: "selected", marker: true, label: "Candelaria", actionId: "day-10" },
        { date: "2026-12-11", status: "active", label: "Zipaquira", actionId: "day-11" },
        { date: "2026-12-12", status: "rest", label: "Coffee & Rest" },
        { date: "2026-12-13", status: "default" },
      ],
    },
  };
}

test("all 8 archetype fixtures pass validateCardSpec() and assertCardSpec() with zero errors", () => {
  const fixtures = makeValidFixtures();

  for (const [archetype, spec] of Object.entries(fixtures)) {
    const result = validateCardSpec(spec);
    assert.equal(
      result.valid,
      true,
      `Expected valid fixture for "${archetype}", got errors: ${JSON.stringify(result.errors)}`,
    );
    assert.deepEqual(result.errors, []);
    assert.equal(result.value.type, archetype);

    const asserted = assertCardSpec(spec);
    assert.equal(asserted.id, spec.id);
  }
});

test("EP: rejects non-object inputs, primitives, arrays, empty object, and unknown archetype type", () => {
  const invalidRoots = [null, undefined, "hero", 42, true, [], new Date()];

  for (const input of invalidRoots) {
    const res = validateCardSpec(input);
    assert.equal(res.valid, false);
    assert.equal(res.errors[0]?.path, "$");
    assert.equal(res.errors[0]?.code, "INVALID_TYPE");
  }

  const emptyRes = validateCardSpec({});
  assert.equal(emptyRes.valid, false);
  const emptyPaths = emptyRes.errors.map((e) => e.path);
  assert.ok(emptyPaths.includes("$.id"));
  assert.ok(emptyPaths.includes("$.type"));
  assert.ok(emptyPaths.includes("$.header"));

  const unknownTypeRes = validateCardSpec({
    id: "card-01",
    type: "kanban",
    header: { title: "Board" },
  });
  assert.equal(unknownTypeRes.valid, false);
  assert.ok(
    unknownTypeRes.errors.some((e) => e.path === "$.type" && e.code === "INVALID_ENUM"),
  );
});

test("EP/BVA: card id pattern boundaries (1..64 chars, leading alphanumeric)", () => {
  const base = makeValidFixtures().hero;

  // Lower boundary: 1 char (pass)
  assert.equal(validateCardSpec({ ...base, id: "A" }).valid, true);
  // Upper boundary: 64 chars (pass)
  assert.equal(validateCardSpec({ ...base, id: `a${"b".repeat(63)}` }).valid, true);
  // Upper boundary + 1: 65 chars (fail)
  const tooLong = validateCardSpec({ ...base, id: `a${"b".repeat(64)}` });
  assert.equal(tooLong.valid, false);
  assert.ok(tooLong.errors.some((e) => e.path === "$.id" && e.code === "INVALID_PATTERN"));

  // Invalid leading hyphen, space, empty
  for (const badId of ["-bad", "_bad", "bad id", "bad/id"]) {
    const res = validateCardSpec({ ...base, id: badId });
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.path === "$.id" && e.code === "INVALID_PATTERN"));
  }

  const emptyId = validateCardSpec({ ...base, id: "" });
  assert.equal(emptyId.valid, false);
  assert.ok(emptyId.errors.some((e) => e.path === "$.id" && e.code === "EMPTY_STRING"));
});

test("BVA: map coordinates and waypoint coordinates (lat [-90, 90], lng [-180, 180], NaN/Infinity)", () => {
  const baseMap = makeValidFixtures().map;

  // Exact boundaries PASS
  assert.equal(validateCardSpec({ ...baseMap, lat: -90, lng: -180 }).valid, true);
  assert.equal(validateCardSpec({ ...baseMap, lat: 90, lng: 180 }).valid, true);
  assert.equal(validateCardSpec({ ...baseMap, lat: 0, lng: 0 }).valid, true);

  // Just outside boundaries FAIL
  for (const [field, patch] of [
    ["lat", { lat: -90.0001 }],
    ["lat", { lat: 90.0001 }],
    ["lng", { lng: -180.0001 }],
    ["lng", { lng: 180.1 }],
  ]) {
    const res = validateCardSpec({ ...baseMap, ...patch });
    assert.equal(res.valid, false);
    assert.ok(
      res.errors.some((e) => e.path === `$.${field}` && e.code === "OUT_OF_RANGE"),
      `Expected OUT_OF_RANGE at $.${field}`,
    );
  }

  // Non-finite numbers FAIL
  for (const [field, patch] of [
    ["lat", { lat: Number.NaN }],
    ["lng", { lng: Number.POSITIVE_INFINITY }],
    ["lng", { lng: Number.NEGATIVE_INFINITY }],
  ]) {
    const res = validateCardSpec({ ...baseMap, ...patch });
    assert.equal(res.valid, false);
    assert.ok(
      res.errors.some((e) => e.path === `$.${field}` && e.code === "INVALID_NUMBER"),
      `Expected INVALID_NUMBER at $.${field}`,
    );
  }

  // Waypoint out-of-range coordinate FAIL with exact indexed path
  const badWp = validateCardSpec({
    ...baseMap,
    waypoints: [{ id: "wp-bad", label: "South Pole+", lat: -90.5, lng: 0 }],
  });
  assert.equal(badWp.valid, false);
  assert.ok(
    badWp.errors.some((e) => e.path === "$.waypoints[0].lat" && e.code === "OUT_OF_RANGE"),
  );
});

test("BVA: telemetry meter math (used >= 0, total > 0, finite numbers)", () => {
  const baseTelemetry = makeValidFixtures().telemetry;

  // Boundary PASS: used=0, total=1 and small positive total
  assert.equal(
    validateCardSpec({
      ...baseTelemetry,
      meters: [{ label: "QUOTA", used: 0, total: 1 }],
    }).valid,
    true,
  );
  assert.equal(
    validateCardSpec({
      ...baseTelemetry,
      meters: [{ label: "QUOTA", used: 0.001, total: 0.001 }],
    }).valid,
    true,
  );

  // used = -1 FAIL
  const negUsed = validateCardSpec({
    ...baseTelemetry,
    meters: [{ label: "QUOTA", used: -1, total: 100 }],
  });
  assert.equal(negUsed.valid, false);
  assert.ok(negUsed.errors.some((e) => e.path === "$.meters[0].used" && e.code === "OUT_OF_RANGE"));

  // total = 0 FAIL
  const zeroTotal = validateCardSpec({
    ...baseTelemetry,
    meters: [{ label: "QUOTA", used: 0, total: 0 }],
  });
  assert.equal(zeroTotal.valid, false);
  assert.ok(
    zeroTotal.errors.some((e) => e.path === "$.meters[0].total" && e.code === "OUT_OF_RANGE"),
  );

  // Infinity and NaN FAIL
  const infMeter = validateCardSpec({
    ...baseTelemetry,
    meters: [{ label: "QUOTA", used: Number.NaN, total: Number.POSITIVE_INFINITY }],
  });
  assert.equal(infMeter.valid, false);
  assert.ok(
    infMeter.errors.some((e) => e.path === "$.meters[0].used" && e.code === "INVALID_NUMBER"),
  );
  assert.ok(
    infMeter.errors.some((e) => e.path === "$.meters[0].total" && e.code === "INVALID_NUMBER"),
  );
});

test("BVA: calendar year, month, and leap-year-aware YYYY-MM-DD date boundaries", () => {
  const baseCal = makeValidFixtures().calendar;

  // Year and Month boundaries PASS
  assert.equal(validateCardSpec({ ...baseCal, year: 1970, month: 1 }).valid, true);
  assert.equal(validateCardSpec({ ...baseCal, year: 2100, month: 12 }).valid, true);

  // Year and Month out-of-range FAIL
  for (const [field, patch] of [
    ["year", { year: 1969 }],
    ["year", { year: 2101 }],
    ["month", { month: 0 }],
    ["month", { month: 13 }],
  ]) {
    const res = validateCardSpec({ ...baseCal, ...patch });
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.path === `$.${field}` && e.code === "OUT_OF_RANGE"));
  }

  // Non-integer month FAIL
  const floatMonth = validateCardSpec({ ...baseCal, month: 6.5 });
  assert.equal(floatMonth.valid, false);
  assert.ok(floatMonth.errors.some((e) => e.path === "$.month" && e.code === "INVALID_INTEGER"));

  // Valid calendar dates PASS (non-leap Feb 28, leap Feb 29, century leap Feb 29)
  assert.equal(isValidIsoDate("2026-02-28"), true);
  assert.equal(isValidIsoDate("2024-02-29"), true);
  assert.equal(isValidIsoDate("2000-02-29"), true);

  assert.equal(
    validateCardSpec({
      ...baseCal,
      year: 2026,
      month: 2,
      days: [{ date: "2026-02-28", status: "active" }],
    }).valid,
    true,
  );
  assert.equal(
    validateCardSpec({
      ...baseCal,
      year: 2024,
      month: 2,
      days: [{ date: "2024-02-29", status: "active" }],
    }).valid,
    true,
  );

  // Invalid calendar dates FAIL (non-leap Feb 29, Feb 30, Apr 31, century non-leap 1900-02-29, bad format)
  for (const badDate of [
    "2026-02-29",
    "2026-02-30",
    "2026-04-31",
    "1900-02-29",
    "2026-13-01",
    "2026-00-10",
    "2026-2-08",
  ]) {
    const res = validateCardSpec({
      ...baseCal,
      days: [{ date: badDate, status: "default" }],
    });
    assert.equal(res.valid, false, `Expected "${badDate}" to fail validation`);
    assert.ok(
      res.errors.some((e) => e.path === "$.days[0].date" && e.code === "INVALID_DATE"),
      `Expected INVALID_DATE for "${badDate}"`,
    );
  }
});

test("unknown property typo detection reports exact JSONPath at root and nested levels", () => {
  const hero = makeValidFixtures().hero;

  const rootTypo = validateCardSpec({ ...hero, colapsible: true });
  assert.equal(rootTypo.valid, false);
  assert.ok(
    rootTypo.errors.some(
      (e) => e.path === "$.colapsible" && e.field === "colapsible" && e.code === "UNKNOWN_PROPERTY",
    ),
  );

  const nestedTypo = validateCardSpec({
    ...hero,
    header: { ...hero.header, subTitle: "Typo casing" },
  });
  assert.equal(nestedTypo.valid, false);
  assert.ok(
    nestedTypo.errors.some(
      (e) => e.path === "$.header.subTitle" && e.code === "UNKNOWN_PROPERTY",
    ),
  );

  // Archetype-specific field placed on wrong archetype is rejected
  const crossArchetype = validateCardSpec({
    ...hero,
    lat: 4.5981,
  });
  assert.equal(crossArchetype.valid, false);
  assert.ok(crossArchetype.errors.some((e) => e.path === "$.lat" && e.code === "UNKNOWN_PROPERTY"));
});

test("Hero emblem polymorphic validation (text vs image, rejects mixed/empty/unknown)", () => {
  const hero = makeValidFixtures().hero;

  // Text emblem PASS
  assert.equal(
    validateCardSpec({
      ...hero,
      emblem: { kind: "text", value: "RC" },
    }).valid,
    true,
  );

  // Image emblem PASS
  assert.equal(
    validateCardSpec({
      ...hero,
      emblem: { kind: "image", src: "/img/logo.svg", alt: "Ronet logo" },
    }).valid,
    true,
  );

  // Mixed text emblem with image property FAIL
  const mixedText = validateCardSpec({
    ...hero,
    emblem: { kind: "text", value: "RC", src: "/img/logo.svg" },
  });
  assert.equal(mixedText.valid, false);
  assert.ok(
    mixedText.errors.some((e) => e.path === "$.emblem.src" && e.code === "UNKNOWN_PROPERTY"),
  );

  // Empty text value FAIL
  const emptyText = validateCardSpec({
    ...hero,
    emblem: { kind: "text", value: "   " },
  });
  assert.equal(emptyText.valid, false);
  assert.ok(emptyText.errors.some((e) => e.path === "$.emblem.value" && e.code === "EMPTY_STRING"));

  // Image missing alt FAIL
  const missingAlt = validateCardSpec({
    ...hero,
    emblem: { kind: "image", src: "/img/logo.svg" },
  });
  assert.equal(missingAlt.valid, false);
  assert.ok(missingAlt.errors.some((e) => e.path === "$.emblem.alt" && e.code === "REQUIRED_FIELD"));

  // Unknown emblem kind FAIL
  const badKind = validateCardSpec({
    ...hero,
    emblem: { kind: "svg", value: "<svg/>" },
  });
  assert.equal(badKind.valid, false);
  assert.ok(badKind.errors.some((e) => e.path === "$.emblem.kind" && e.code === "INVALID_ENUM"));
});

test("empty required arrays and list.maxVisible boundaries are enforced", () => {
  const fixtures = makeValidFixtures();

  const emptyDossier = validateCardSpec({ ...fixtures.dossier, fields: [] });
  assert.equal(emptyDossier.valid, false);
  assert.ok(emptyDossier.errors.some((e) => e.path === "$.fields" && e.code === "EMPTY_ARRAY"));

  const emptyList = validateCardSpec({ ...fixtures.list, items: [] });
  assert.equal(emptyList.valid, false);
  assert.ok(emptyList.errors.some((e) => e.path === "$.items" && e.code === "EMPTY_ARRAY"));

  const emptyGallery = validateCardSpec({ ...fixtures.gallery, items: [] });
  assert.equal(emptyGallery.valid, false);
  assert.ok(emptyGallery.errors.some((e) => e.path === "$.items" && e.code === "EMPTY_ARRAY"));

  const emptyCalendar = validateCardSpec({ ...fixtures.calendar, days: [] });
  assert.equal(emptyCalendar.valid, false);
  assert.ok(emptyCalendar.errors.some((e) => e.path === "$.days" && e.code === "EMPTY_ARRAY"));

  const emptyOptions = validateCardSpec({
    ...fixtures.step,
    choices: [{ id: "mode", label: "Mode", options: [] }],
  });
  assert.equal(emptyOptions.valid, false);
  assert.ok(
    emptyOptions.errors.some((e) => e.path === "$.choices[0].options" && e.code === "EMPTY_ARRAY"),
  );

  // maxVisible boundaries
  assert.equal(validateCardSpec({ ...fixtures.list, maxVisible: 1 }).valid, true);
  const zeroMax = validateCardSpec({ ...fixtures.list, maxVisible: 0 });
  assert.equal(zeroMax.valid, false);
  assert.ok(zeroMax.errors.some((e) => e.path === "$.maxVisible" && e.code === "OUT_OF_RANGE"));

  const floatMax = validateCardSpec({ ...fixtures.list, maxVisible: 3.5 });
  assert.equal(floatMax.valid, false);
  assert.ok(
    floatMax.errors.some((e) => e.path === "$.maxVisible" && e.code === "INVALID_INTEGER"),
  );
});

test("table validation covers localized cells, minimums, keyed uniqueness, and closed objects", () => {
  const table = {
    type: "table",
    id: "ledger",
    header: { title: { en: "Ledger", es: "Libro contable" } },
    caption: { en: "December", es: "Diciembre" },
    columns: [
      { key: "name", label: { en: "Name", es: "Nombre" } },
      { key: "total", label: "Total", align: "right", mono: true },
    ],
    rows: [
      {
        id: "deposit",
        cells: {
          name: { en: "Deposit", es: "Depósito" },
          total: { text: "$42.00", badge: { label: "Posted", variant: "success" }, tone: "success" },
        },
        detail: { en: "Cleared", es: "Confirmado" },
        selected: true,
      },
      { id: "withdrawal", cells: { total: { text: "-$1.00", tone: "danger" } } },
    ],
    selectable: true,
    bulkActions: [{ id: "review", label: "Review" }],
  };
  assert.equal(validateCardSpec(table).valid, true);
  assert.equal(validateCardSpec({ ...table, columns: table.columns.slice(0, 1), rows: [] }).valid, true);
  for (const [overrides, errorPath, code] of [
    [{ columns: [] }, "$.columns", "EMPTY_ARRAY"],
    [{ columns: [...table.columns, { key: "total", label: "Duplicate" }] }, "$.columns[2].key", "DUPLICATE_COLUMN_KEY"],
    [{ rows: [...table.rows, { id: "deposit", cells: {} }] }, "$.rows[2].id", "DUPLICATE_ROW_ID"],
    [{ selectible: true }, "$.selectible", "UNKNOWN_PROPERTY"],
    [{ columns: [{ key: "total", label: "Total", aling: "right" }] }, "$.columns[0].aling", "UNKNOWN_PROPERTY"],
    [{ rows: [{ id: "row", cells: { total: { text: "10", tones: "success" } } }] }, "$.rows[0].cells.total.tones", "UNKNOWN_PROPERTY"],
  ]) {
    const result = validateCardSpec({ ...table, ...overrides });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((error) => error.path === errorPath && error.code === code), JSON.stringify(result.errors));
  }
});

test("media validates both variants, all cover shapes, and playback states", () => {
  const spec = {
    id: "catalog",
    type: "media",
    header: { title: "Catalog" },
    items: [{
      id: "episode", title: { en: "Episode", es: "Episodio" }, subtitle: "Series",
      meta: "02:10", coverUrl: "/episode.jpg", coverAlt: "Cover",
      badge: { label: "New", variant: "accent" }, playable: true, playbackState: "loading",
      actionLabel: "Open episode", actionId: "open-episode", externalUrl: "https://example.test/episode",
    }],
  };
  assert.equal(validateCardSpec(spec).valid, true);
  assert.equal(validateCardSpec({ ...spec, items: [] }).valid, true);
  for (const variant of ["grid-2x2", "list-compact"]) {
    for (const aspectRatio of ["1:1", "2:3", "16:9"]) {
      for (const playbackState of ["idle", "loading", "playing"]) {
        const result = validateCardSpec({
          ...spec, variant, aspectRatio, maxItems: 1, items: [{ ...spec.items[0], playbackState }],
        });
        assert.deepEqual(result.errors, []);
      }
    }
  }
});

test("media rejects unsafe URLs, duplicate IDs, and invalid item limits at exact paths", () => {
  const item = { id: "episode", title: "Episode" };
  const spec = { id: "catalog", type: "media", header: { title: "Catalog" }, items: [item] };
  const cases = [
    [{ maxItems: 0 }, "$.maxItems", "OUT_OF_RANGE"],
    [{ maxItems: -1 }, "$.maxItems", "OUT_OF_RANGE"],
    [{ maxItems: 1.5 }, "$.maxItems", "INVALID_INTEGER"],
    [{ items: [item, { ...item, title: "Different title" }] }, "$.items[1].id", "DUPLICATE_ITEM_ID"],
  ];
  for (const url of ["javascript:void(0)", "data:text/plain,example", "//example.test/media"]) {
    cases.push(
      [{ items: [{ ...item, coverUrl: url }] }, "$.items[0].coverUrl", "UNSAFE_URL"],
      [{ items: [{ ...item, externalUrl: url }] }, "$.items[0].externalUrl", "UNSAFE_URL"],
    );
  }
  for (const [overrides, path, code] of cases) {
    const result = validateCardSpec({ ...spec, ...overrides });
    assert.equal(result.valid, false);
    assert.deepEqual(result.errors.map(({ path, code }) => [path, code]), [[path, code]]);
  }
});

const streamCard = (turns = []) => ({
  id: "chat", type: "stream", header: { title: "Conversation" }, turns,
  composer: { placeholder: { en: "Ask", es: "Pregunta" }, enabled: true, streaming: false },
});

const streamTurn = (id, overrides = {}) => ({ id, role: "assistant", content: "Response", ...overrides });

test("stream accepts an empty feed and every prior archetype as a grounded card", () => {
  const grounded = {
    ...makeValidFixtures(),
    table: { id: "table", type: "table", header: { title: "Results" }, columns: [{ key: "score", label: "Score" }], rows: [] },
    media: { id: "media", type: "media", header: { title: "Recordings" }, items: [{ id: "audio", title: "Audio" }] },
  };
  assert.deepEqual(Object.keys(grounded).sort(), CARD_ARCHETYPES.filter((type) => type !== "stream").sort());
  assert.equal(validateCardSpec(streamCard()).valid, true);
  const tool = { id: "search", label: { en: "Search" }, status: "done", detail: "Fetched results" };
  const spec = streamCard([
    streamTurn("first", { role: "user", content: "Search", toolEvents: [tool] }),
    streamTurn("second", { status: "streaming", toolEvents: [tool], groundedCards: Object.values(grounded) }),
  ]);
  assert.deepEqual(validateCardSpec(spec), { valid: true, value: spec, errors: [] });
});

test("stream rejects nested streams, including self-reference, and prefixes every grounded validation error", () => {
  const outer = streamCard([streamTurn("first"), streamTurn("second")]);
  outer.turns[1].groundedCards = [
    { id: "media", type: "media", header: { title: 42 }, items: [{ id: "audio", title: "Audio", coverUrl: "javascript:void(0)" }] },
    outer,
    null,
  ];
  const result = validateCardSpec(outer);
  assert.equal(result.valid, false);
  assert.deepEqual(result.errors.map(({ path, code }) => [path, code]), [
    ["$.turns[1].groundedCards[0].header.title", "INVALID_TYPE"],
    ["$.turns[1].groundedCards[0].items[0].coverUrl", "UNSAFE_URL"],
    ["$.turns[1].groundedCards[1].type", "NESTED_STREAM_FORBIDDEN"],
    ["$.turns[1].groundedCards[2]", "INVALID_TYPE"],
  ]);
});

test("stream rejects duplicate turn and per-turn tool IDs and reports malformed fields deterministically", () => {
  const result = validateCardSpec({
    ...streamCard([
      streamTurn("same"),
      streamTurn("same", {
        role: "unknown",
        toolEvents: [
          { id: "fetch", label: "Fetch", status: "running" },
          { id: "fetch", label: "Retry", status: "error" },
        ],
      }),
    ]),
    composer: { enabled: "yes" },
  });
  assert.equal(result.valid, false);
  assert.deepEqual(result.errors.map(({ path, code }) => [path, code]), [
    ["$.turns[1].id", "DUPLICATE_ITEM_ID"],
    ["$.turns[1].role", "INVALID_ENUM"],
    ["$.turns[1].toolEvents[1].id", "DUPLICATE_ITEM_ID"],
    ["$.composer.enabled", "INVALID_TYPE"],
  ]);
  assert.equal(validateCardSpec({ ...streamCard(), turns: undefined }).valid, false);
  const { turns, ...missingTurns } = streamCard();
  assert.deepEqual(validateCardSpec(missingTurns).errors.map(({ path, code }) => [path, code]), [
    ["$.turns", "REQUIRED_FIELD"],
  ]);
});

test("assertCardSpec() throws formatted Error listing all validation issues", () => {
  assert.throws(
    () => {
      assertCardSpec({
        id: "-bad",
        type: "map",
        header: { title: "Bad Map" },
        place: "Nowhere",
        lat: 99,
        lng: -200,
        colapsible: true,
      });
    },
    (err) => {
      assert.ok(err instanceof Error);
      assert.match(err.message, /Invalid C\.A\.R\.D\.S\. CardSpec/);
      assert.match(err.message, /\$\.id \[INVALID_PATTERN\]/);
      assert.match(err.message, /\$\.lat \[OUT_OF_RANGE\]/);
      assert.match(err.message, /\$\.lng \[OUT_OF_RANGE\]/);
      assert.match(err.message, /\$\.colapsible \[UNKNOWN_PROPERTY\]/);
      return true;
    },
  );
});
