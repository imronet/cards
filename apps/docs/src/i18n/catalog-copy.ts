import type { CardArchetype } from "@cards/core";

export const CATALOG_LOCALES = ["en", "es"] as const;
export type CatalogLocale = (typeof CATALOG_LOCALES)[number];
export const DEFAULT_LOCALE: CatalogLocale = "en";

export interface CatalogCopy {
  pageTitle: string;
  playgroundPageTitle: string;
  manualPageTitle: string;
  skipToWorkspace: string;
  brandWordmark: string;
  brandInfoAria: string;
  brandInfoTooltip: string;
  navAria: string;
  navCatalog: string;
  navPlayground: string;
  navManual: string;
  topbarAria: string;
  workspaceAria: string;
  playgroundWorkspaceAria: string;
  manualWorkspaceAria: string;
  canvasLabel: string;
  canvasFluid: string;
  canvasViewport: string;
  canvasContained: string;
  themeLabel: string;
  themeDark: string;
  themeLight: string;
  accentLabel: string;
  accentSignal: string;
  accentTransit: string;
  accentMonochrome: string;
  densityLabel: string;
  densityComfortable: string;
  densityCompact: string;
  localeLabel: string;
  localeEn: string;
  localeEs: string;
  telemetryTooltipAria: string;
  telemetryTooltipText: string;
  filterPlaceholder: string;
  filterAria: string;
  filterEmpty: string;
  filterCountAll: string;
  filterCountFiltered: string;
  statesControlsLabel: string;
  stateReady: string;
  stateLoading: string;
  stateEmpty: string;
  stateDisabled: string;
  statesActivePrefix: string;
  cqiKicker: string;
  cqiTitle: string;
  cqiSubtitle: string;
  cqiWidthLabel: string;
  cqiArchetypeLabel: string;
  cqiReadoutPrefix: string;
  cqiBandNarrow: string;
  cqiBandMedium: string;
  cqiBandWide: string;
  cqiTooltipAria: string;
  cqiTooltipText: string;
  cqiFooterLeft: string;
  cqiFooterRight: string;
  archetypeHero: string;
  archetypeTelemetry: string;
  archetypeDossier: string;
  archetypeStep: string;
  archetypeGallery: string;
  archetypeMap: string;
  archetypeCalendar: string;
  archetypeList: string;
  footerContract: string;
  footerSchemasLabel: string;
  footerCardSchema: string;
  footerDeckSchema: string;
  footerOritinerary: string;
  footerLiveStatus: string;
  liveActionReset: string;
  liveActionChoice: string;
  liveActionWaypoint: string;
  liveActionCalendar: string;
  liveActionList: string;
  liveActionState: string;
}

export const CATALOG_COPY: Record<CatalogLocale, CatalogCopy> = {
  en: {
    pageTitle: "C.A.R.D.S. — Interactive UI Catalog",
    playgroundPageTitle: "C.A.R.D.S. — Live JSON Playground",
    manualPageTitle: "C.A.R.D.S. — Open-Source Manual",
    skipToWorkspace: "Skip to main workspace",
    brandWordmark: "C.A.R.D.S.",
    brandInfoAria: "About catalog controls and persistence",
    brandInfoTooltip:
      "Canvas, theme, accent, density, and language persist locally. Viewport mode locks the 65/35 cockpit and auto-collapses lower-priority cards.",
    navAria: "Primary documentation views",
    navCatalog: "Catalog",
    navPlayground: "Playground",
    navManual: "Manual",
    topbarAria: "Catalog display controls",
    workspaceAria: "C.A.R.D.S. Interactive UI Catalog Workspace",
    playgroundWorkspaceAria: "C.A.R.D.S. Live JSON Playground Workspace",
    manualWorkspaceAria: "C.A.R.D.S. Open-Source Manual",
    canvasLabel: "Canvas",
    canvasFluid: "Fluid",
    canvasViewport: "Viewport",
    canvasContained: "Contained",
    themeLabel: "Theme",
    themeDark: "Dark",
    themeLight: "Light",
    accentLabel: "Accent",
    accentSignal: "Signal",
    accentTransit: "Transit",
    accentMonochrome: "Monochrome",
    densityLabel: "Density",
    densityComfortable: "Comfortable",
    densityCompact: "Compact",
    localeLabel: "Lang",
    localeEn: "EN",
    localeEs: "ES",
    telemetryTooltipAria: "Telemetry container query behavior",
    telemetryTooltipText:
      "KPIs, quota meters, and service subgrid nodes adapt via @container cards-surface with tabular-nums alignment.",
    filterPlaceholder: "Filter catalog index (accent-insensitive)...",
    filterAria: "Filter catalog archetype index",
    filterEmpty: "No matching archetypes or modules.",
    filterCountAll: "{total} ITEMS",
    filterCountFiltered: "{visible} / {total} ITEMS",
    statesControlsLabel: "Operational state",
    stateReady: "Ready",
    stateLoading: "Loading",
    stateEmpty: "Empty",
    stateDisabled: "Disabled",
    statesActivePrefix: "ACTIVE STATE",
    cqiKicker: "CONTAINER QUERY LAB // @CONTAINER CARDS-SURFACE",
    cqiTitle: "Container Query Width Resizer",
    cqiSubtitle:
      "Resize the live container frame across 320px, 480px, 768px, and 100% and switch archetypes to observe real mountCard() adaptation without viewport media queries.",
    cqiWidthLabel: "Frame width",
    cqiArchetypeLabel: "Archetype",
    cqiReadoutPrefix: "INLINE SIZE",
    cqiBandNarrow: "< 26rem // STACKED",
    cqiBandMedium: ">= 26rem // 2-COL SPLIT",
    cqiBandWide: ">= 44rem // FULL ASYMMETRIC",
    cqiTooltipAria: "About the container query resizer",
    cqiTooltipText:
      "Each preview card is a real @cards/vanilla mountCard() instance responding strictly to its parent frame width via CSS Container Queries (cqi).",
    cqiFooterLeft: "PURE CSS @CONTAINER CARDS-SURFACE // ZERO JS BREAKPOINTS",
    cqiFooterRight: "LIVE mountCard() INSTANCE",
    archetypeHero: "Hero",
    archetypeTelemetry: "Telemetry",
    archetypeDossier: "Dossier",
    archetypeStep: "Step",
    archetypeGallery: "Gallery",
    archetypeMap: "Map",
    archetypeCalendar: "Calendar",
    archetypeList: "List",
    footerContract: "MYTHIC SIGNAL 02 // 100% JSON-DRIVEN VIA @cards/vanilla",
    footerSchemasLabel: "LIVE SCHEMAS",
    footerCardSchema: "card.schema.json",
    footerDeckSchema: "deck.schema.json",
    footerOritinerary: "Oritinerary Demo",
    footerLiveStatus: "READY // 8 ARCHETYPES VALIDATED",
    liveActionReset: "RESET // CANVAS DEFAULTS RESTORED",
    liveActionChoice: "STRATEGY // {value}",
    liveActionWaypoint: "WAYPOINT // {value}",
    liveActionCalendar: "DATE // {value}",
    liveActionList: "INDEX // {value}",
    liveActionState: "STATE PREVIEW // {value}",
  },
  es: {
    pageTitle: "C.A.R.D.S. — Catálogo Interactivo de Interfaz",
    playgroundPageTitle: "C.A.R.D.S. — Playground JSON en Vivo",
    manualPageTitle: "C.A.R.D.S. — Manual Open-Source",
    skipToWorkspace: "Saltar al espacio de trabajo principal",
    brandWordmark: "C.A.R.D.S.",
    brandInfoAria: "Información sobre controles y persistencia del catálogo",
    brandInfoTooltip:
      "El lienzo, tema, acento, densidad e idioma se guardan localmente. El modo Viewport bloquea el panel 65/35 y colapsa tarjetas de menor prioridad.",
    navAria: "Vistas principales de documentación",
    navCatalog: "Catálogo",
    navPlayground: "Playground",
    navManual: "Manual",
    topbarAria: "Controles de visualización del catálogo",
    workspaceAria: "Espacio de trabajo del Catálogo Interactivo C.A.R.D.S.",
    playgroundWorkspaceAria: "Espacio de trabajo del Playground JSON en Vivo C.A.R.D.S.",
    manualWorkspaceAria: "Manual Open-Source de C.A.R.D.S.",
    canvasLabel: "Lienzo",
    canvasFluid: "Fluido",
    canvasViewport: "Viewport",
    canvasContained: "Contenido",
    themeLabel: "Tema",
    themeDark: "Oscuro",
    themeLight: "Claro",
    accentLabel: "Acento",
    accentSignal: "Signal",
    accentTransit: "Transit",
    accentMonochrome: "Monocromo",
    densityLabel: "Densidad",
    densityComfortable: "Cómodo",
    densityCompact: "Compacto",
    localeLabel: "Idioma",
    localeEn: "EN",
    localeEs: "ES",
    telemetryTooltipAria: "Comportamiento de Container Queries en telemetría",
    telemetryTooltipText:
      "Los KPIs, medidores de cuota y nodos de servicio se adaptan con @container cards-surface y alineación tabular-nums.",
    filterPlaceholder: "Filtrar índice del catálogo (sin acentos)...",
    filterAria: "Filtrar el índice de arquetipos del catálogo",
    filterEmpty: "Sin arquetipos ni módulos coincidentes.",
    filterCountAll: "{total} ELEMENTOS",
    filterCountFiltered: "{visible} / {total} ELEMENTOS",
    statesControlsLabel: "Estado operativo",
    stateReady: "Listo",
    stateLoading: "Cargando",
    stateEmpty: "Vacío",
    stateDisabled: "Deshabilitado",
    statesActivePrefix: "ESTADO ACTIVO",
    cqiKicker: "LABORATORIO CQI // @CONTAINER CARDS-SURFACE",
    cqiTitle: "Simulador de Ancho con Container Queries",
    cqiSubtitle:
      "Ajusta el marco contenedor entre 320px, 480px, 768px y 100% y cambia de arquetipo para observar cómo se adapta mountCard() sin media queries de viewport.",
    cqiWidthLabel: "Ancho del marco",
    cqiArchetypeLabel: "Arquetipo",
    cqiReadoutPrefix: "ANCHO INTERNO",
    cqiBandNarrow: "< 26rem // APILADO",
    cqiBandMedium: ">= 26rem // 2 COLUMNAS",
    cqiBandWide: ">= 44rem // ASIMÉTRICO COMPLETO",
    cqiTooltipAria: "Acerca del simulador de Container Queries",
    cqiTooltipText:
      "Cada tarjeta de vista previa es una instancia real de mountCard() de @cards/vanilla que responde solo al ancho de su contenedor mediante CSS Container Queries (cqi).",
    cqiFooterLeft: "CSS PURO @CONTAINER CARDS-SURFACE // CERO BREAKPOINTS JS",
    cqiFooterRight: "INSTANCIA REAL mountCard()",
    archetypeHero: "Hero",
    archetypeTelemetry: "Telemetría",
    archetypeDossier: "Dossier",
    archetypeStep: "Paso",
    archetypeGallery: "Galería",
    archetypeMap: "Mapa",
    archetypeCalendar: "Calendario",
    archetypeList: "Lista",
    footerContract: "MYTHIC SIGNAL 02 // 100% GUIADO POR JSON CON @cards/vanilla",
    footerSchemasLabel: "ESQUEMAS EN VIVO",
    footerCardSchema: "card.schema.json",
    footerDeckSchema: "deck.schema.json",
    footerOritinerary: "Demo Oritinerary",
    footerLiveStatus: "LISTO // 8 ARQUETIPOS VALIDADOS",
    liveActionReset: "REINICIO // VALORES POR DEFECTO RESTAURADOS",
    liveActionChoice: "ESTRATEGIA // {value}",
    liveActionWaypoint: "PUNTO // {value}",
    liveActionCalendar: "FECHA // {value}",
    liveActionList: "ÍNDICE // {value}",
    liveActionState: "VISTA DE ESTADO // {value}",
  },
};

export function isCatalogLocale(value: unknown): value is CatalogLocale {
  return value === "en" || value === "es";
}

export function getCatalogCopy(locale: CatalogLocale): CatalogCopy {
  return CATALOG_COPY[locale];
}

export function getArchetypeLabel(
  copy: CatalogCopy,
  archetype: CardArchetype,
): string {
  switch (archetype) {
    case "hero":
      return copy.archetypeHero;
    case "telemetry":
      return copy.archetypeTelemetry;
    case "dossier":
      return copy.archetypeDossier;
    case "step":
      return copy.archetypeStep;
    case "gallery":
      return copy.archetypeGallery;
    case "map":
      return copy.archetypeMap;
    case "calendar":
      return copy.archetypeCalendar;
    case "list":
      return copy.archetypeList;
  }
}

export function formatTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, key: string) =>
    key in values ? String(values[key]) : "",
  );
}
