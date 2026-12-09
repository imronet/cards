import test from "node:test";
import assert from "node:assert/strict";
import {
  isLocalizedText,
  resolveLocalizedText,
  validateCardSpec,
} from "../dist/index.js";

test("resolveLocalizedText: plain string passthrough", () => {
  assert.equal(resolveLocalizedText("Plain Title"), "Plain Title");
  assert.equal(resolveLocalizedText("Plain Title", "es"), "Plain Title");
  assert.equal(resolveLocalizedText("Plain Title", "fr", "de"), "Plain Title");
});

test("resolveLocalizedText: exact match, case-insensitive normalization, and regional subtag fallback", () => {
  const bilingual = {
    en: "Cluster Health",
    es: "Salud del Clúster",
  };

  assert.equal(resolveLocalizedText(bilingual), "Cluster Health");
  assert.equal(resolveLocalizedText(bilingual, "en"), "Cluster Health");
  assert.equal(resolveLocalizedText(bilingual, "es"), "Salud del Clúster");

  // Regional subtag fallback
  assert.equal(resolveLocalizedText(bilingual, "es-CO"), "Salud del Clúster");
  assert.equal(resolveLocalizedText(bilingual, "en-US"), "Cluster Health");

  // Exact regional match preferred over base subtag (case-insensitive)
  const withRegion = {
    en: "Welcome",
    es: "Bienvenido",
    "es-CO": "Bienvenido a Bogotá",
  };
  assert.equal(resolveLocalizedText(withRegion, "es-CO"), "Bienvenido a Bogotá");
  assert.equal(resolveLocalizedText(withRegion, "ES-co"), "Bienvenido a Bogotá");
  assert.equal(resolveLocalizedText(withRegion, "es_CO"), "Bienvenido a Bogotá");
  assert.equal(resolveLocalizedText(withRegion, "es-MX"), "Bienvenido");
});

test("resolveLocalizedText: fallbackLocale and deterministic sorted key-order fallback", () => {
  const enEs = { en: "Arrival", es: "Llegada" };

  // Unmatched requested locale falls back to default fallbackLocale ("en")
  assert.equal(resolveLocalizedText(enEs, "fr"), "Arrival");
  assert.equal(resolveLocalizedText(enEs, "fr-CA"), "Arrival");

  // Explicit fallbackLocale with regional subtag fallback
  assert.equal(resolveLocalizedText(enEs, "fr", "es-CO"), "Llegada");

  // Deterministic sorted key-order fallback regardless of insertion order
  const dictA = { pt: "Chegada", de: "Ankunft", it: "Arrivo" };
  const dictB = { it: "Arrivo", pt: "Chegada", de: "Ankunft" };
  assert.equal(resolveLocalizedText(dictA, "fr", "en"), "Ankunft");
  assert.equal(resolveLocalizedText(dictB, "fr", "en"), "Ankunft");

  // Skips blank entries during lookup and returns "" when no non-empty value exists
  assert.equal(resolveLocalizedText({ en: "Fallback", es: "   " }, "es", "en"), "Fallback");
  assert.equal(resolveLocalizedText({ en: "", es: "   " }, "en"), "");
  assert.equal(resolveLocalizedText({}, "en"), "");
});

test("isLocalizedText: validates plain strings and BCP-47 locale dictionaries", () => {
  assert.equal(isLocalizedText("Hello"), true);
  assert.equal(isLocalizedText({ en: "Hello", es: "Hola" }), true);
  assert.equal(isLocalizedText({ "es-CO": "Hola" }), true);

  assert.equal(isLocalizedText(""), false);
  assert.equal(isLocalizedText("   "), false);
  assert.equal(isLocalizedText({}), false);
  assert.equal(isLocalizedText({ "123": "Bad" }), false);
  assert.equal(isLocalizedText({ EN: "Uppercase base" }), false);
  assert.equal(isLocalizedText({ "en-us": "Lowercase region" }), false);
  assert.equal(isLocalizedText({ en: "" }), false);
  assert.equal(isLocalizedText({ en: "Hello", es: "   " }), false);
  assert.equal(isLocalizedText({ en: 123 }), false);
  assert.equal(isLocalizedText(null), false);
  assert.equal(isLocalizedText(["en"]), false);
});

test("validateCardSpec: bilingual LocalizedText passes across hero, dossier, list, step, and callouts", () => {
  const bilingualCards = [
    {
      id: "hero-bilingual-01",
      type: "hero",
      collapsedSummary: { en: "Profile ready", es: "Perfil listo" },
      header: {
        kicker: { en: "PORTFOLIO", es: "PORTAFOLIO" },
        title: { en: "Rafael Chirinos", es: "Rafael Chirinos" },
        subtitle: {
          en: "Systems-minded frontend engineer.",
          es: "Ingeniero frontend enfocado en sistemas.",
        },
        badge: { label: { en: "AVAILABLE", es: "DISPONIBLE" }, variant: "success" },
        status: { label: { en: "ONLINE", es: "EN LÍNEA" }, variant: "accent", pulse: true },
      },
      emblem: {
        kind: "image",
        src: "/assets/portrait.webp",
        alt: { en: "Portrait photo", es: "Foto de retrato" },
      },
      badges: [{ label: { en: "TYPESCRIPT", es: "TYPESCRIPT" }, variant: "accent" }],
      actions: [
        {
          id: "download-cv",
          label: { en: "Download CV", es: "Descargar CV" },
          variant: "primary",
          href: "/cv.pdf",
        },
      ],
      callouts: [
        {
          variant: "info",
          title: { en: "AVAILABILITY", es: "DISPONIBILIDAD" },
          text: {
            en: "Open to remote systems architecture roles.",
            es: "Disponible para roles remotos de arquitectura.",
          },
        },
      ],
      footer: {
        left: { en: "UPDATED", es: "ACTUALIZADO" },
        right: { en: "DEC 2026", es: "DIC 2026" },
      },
    },
    {
      id: "dossier-bilingual-01",
      type: "dossier",
      header: { title: { en: "Engineering Matrix", es: "Matriz de Ingeniería" } },
      fields: [
        {
          key: { en: "FOCUS", es: "ENFOQUE" },
          value: { en: "Design Systems", es: "Sistemas de Diseño" },
        },
      ],
      bio: {
        en: "Zero-dependency vanilla components.",
        es: "Componentes vanilla sin dependencias.",
      },
      chips: [
        { en: "Container Queries", es: "Consultas de Contenedor" },
        "JSON Schema 2020-12",
      ],
      note: {
        kicker: { en: "NOTE", es: "NOTA" },
        text: { en: "WCAG AA verified.", es: "Verificado WCAG AA." },
      },
    },
    {
      id: "list-bilingual-01",
      type: "list",
      header: { title: { en: "Live Arrivals", es: "Llegadas en Vivo" } },
      items: [
        {
          id: "route-b12",
          index: "B12",
          title: { en: "North Express", es: "Expreso Norte" },
          subtitle: { en: "Articulated bus", es: "Bus articulado" },
          badge: { label: { en: "2 MIN", es: "2 MIN" }, variant: "success" },
          meta: { en: "Occupancy 68%", es: "Ocupación 68%" },
          actionId: "track-b12",
        },
      ],
      emptyState: {
        code: "TR-000",
        message: { en: "No departures.", es: "Sin salidas." },
        actionLabel: { en: "Refresh", es: "Actualizar" },
        actionId: "refresh-feed",
      },
    },
    {
      id: "step-bilingual-01",
      type: "step",
      header: { title: { en: "Day 01 Plan", es: "Plan Día 01" } },
      stepNumber: "01",
      tag: { label: { en: "MORNING", es: "MAÑANA" }, variant: "accent" },
      sections: [
        {
          title: { en: "Monserrate Ascent", es: "Ascenso a Monserrate" },
          body: { en: "Arrive early.", es: "Llega temprano." },
          metaStrip: [
            {
              label: { en: "ALTITUDE", es: "ALTITUD" },
              value: { en: "3,152 m", es: "3.152 m" },
            },
          ],
          callouts: [
            {
              variant: "warning",
              title: { en: "ADVISORY", es: "AVISO" },
              text: { en: "Bring a jacket.", es: "Lleva chaqueta." },
            },
          ],
        },
      ],
      choices: [
        {
          id: "mode",
          label: { en: "Transport Mode", es: "Modo de Transporte" },
          options: [
            {
              value: "cable-car",
              title: { en: "Cable Car", es: "Teleférico" },
              description: { en: "Panoramic views", es: "Vistas panorámicas" },
              selected: true,
            },
          ],
        },
      ],
      fields: [
        {
          id: "notes",
          label: { en: "Travel Note", es: "Nota de Viaje" },
          placeholder: { en: "Optional note", es: "Nota opcional" },
          value: "",
          kind: "text",
        },
      ],
    },
  ];

  for (const card of bilingualCards) {
    const res = validateCardSpec(card);
    assert.equal(
      res.valid,
      true,
      `Expected bilingual ${card.type} card to pass, got: ${JSON.stringify(res.errors)}`,
    );
  }
});

test("validateCardSpec: rejects empty locale objects, invalid locale keys, blank values, and localized machine identifiers", () => {
  // Empty locale object {}
  const emptyDictRes = validateCardSpec({
    id: "i18n-err-01",
    type: "hero",
    header: { title: {} },
  });
  assert.equal(emptyDictRes.valid, false);
  assert.ok(
    emptyDictRes.errors.some(
      (e) => e.path === "$.header.title" && e.code === "EMPTY_LOCALIZED_TEXT",
    ),
  );

  // Invalid locale keys ("123", "EN", "es_CO")
  const badKeyRes = validateCardSpec({
    id: "i18n-err-02",
    type: "hero",
    header: {
      title: {
        "123": "Numeric key",
        EN: "Uppercase base",
        es_CO: "Underscore separator",
      },
    },
  });
  assert.equal(badKeyRes.valid, false);
  assert.ok(
    badKeyRes.errors.some((e) => e.path === "$.header.title.123" && e.code === "INVALID_LOCALE"),
  );
  assert.ok(
    badKeyRes.errors.some((e) => e.path === "$.header.title.EN" && e.code === "INVALID_LOCALE"),
  );
  assert.ok(
    badKeyRes.errors.some((e) => e.path === "$.header.title.es_CO" && e.code === "INVALID_LOCALE"),
  );

  // Blank value inside valid locale key
  const blankValRes = validateCardSpec({
    id: "i18n-err-03",
    type: "dossier",
    header: { title: { en: "Matrix", es: "   " } },
    fields: [{ key: "Role", value: "Engineer" }],
  });
  assert.equal(blankValRes.valid, false);
  assert.ok(
    blankValRes.errors.some((e) => e.path === "$.header.title.es" && e.code === "EMPTY_STRING"),
  );

  // Machine identifiers must remain strict plain strings
  const localizedIdRes = validateCardSpec({
    id: { en: "hero-01" },
    type: "hero",
    header: { title: "Title" },
  });
  assert.equal(localizedIdRes.valid, false);
  assert.ok(localizedIdRes.errors.some((e) => e.path === "$.id" && e.code === "INVALID_TYPE"));

  const localizedStepRes = validateCardSpec({
    id: "step-01",
    type: "step",
    header: { title: "Step" },
    stepNumber: { en: "01", es: "01" },
    choices: [
      {
        id: "c1",
        label: "Choice",
        options: [{ value: { en: "opt1" }, title: "Option 1" }],
      },
    ],
  });
  assert.equal(localizedStepRes.valid, false);
  assert.ok(
    localizedStepRes.errors.some((e) => e.path === "$.stepNumber" && e.code === "INVALID_TYPE"),
  );
  assert.ok(
    localizedStepRes.errors.some(
      (e) => e.path === "$.choices[0].options[0].value" && e.code === "INVALID_TYPE",
    ),
  );
});
