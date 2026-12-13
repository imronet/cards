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
  archetypeTable: string;
  archetypeMedia: string;
  archetypeStream: string;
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
  controlsKicker: string;
  controlsTitle: string;
  controlsSubtitle: string;
  controlsStatus: string;
  controlsBadge: string;
  controlsSummary: string;
  controlsTabsHeading: string;
  controlsTabsAria: string;
  controlsTabTrunk: string;
  controlsTabFares: string;
  controlsTabAlerts: string;
  controlsTabTrunkBody: string;
  controlsTabTrunkMeta: string;
  controlsTabFaresBody: string;
  controlsTabFaresMeta: string;
  controlsTabAlertsBody: string;
  controlsTabAlertsMeta: string;
  controlsComboboxLabel: string;
  controlsComboboxPlaceholder: string;
  controlsComboboxToggleAria: string;
  controlsComboboxListboxAria: string;
  controlsComboboxEmpty: string;
  controlsComboboxSelected: string;
  controlsComboboxNone: string;
  controlsSliderLabel: string;
  controlsSliderUnit: string;
  controlsSelectLabel: string;
  controlsSelectExpress: string;
  controlsSelectFeeder: string;
  controlsSelectNight: string;
  controlsSwitchLabel: string;
  controlsSwitchOn: string;
  controlsSwitchOff: string;
  controlsCheckboxLabel: string;
  controlsToastHeading: string;
  controlsToastTrigger: string;
  controlsToastRegionAria: string;
  controlsToastDismissAria: string;
  controlsToastTitle: string;
  controlsToastMessage: string;
  controlsToastStatusIdle: string;
  controlsToastStatusPushed: string;
  controlsToolbarHeading: string;
  controlsToolbarAria: string;
  controlsToolbarHome: string;
  controlsToolbarRoutes: string;
  controlsToolbarAlerts: string;
  controlsToolbarProfile: string;
  controlsToolbarActivePrefix: string;
  controlsFooterLeft: string;
  controlsFooterRight: string;
  liveActionControls: string;
  catalogTabsAria: string;
  catalogTabCore: string;
  catalogTabData: string;
  catalogTabAgentic: string;
  catalogTabCqi: string;
  liveActionCatalogTab: string;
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
    archetypeTable: "Data Table",
    archetypeMedia: "Media Tile & Grid",
    archetypeStream: "Stream & Anchored Composer",
    archetypeList: "List",
    footerContract: "MYTHIC SIGNAL 02 // 100% JSON-DRIVEN VIA @cards/vanilla",
    footerSchemasLabel: "LIVE SCHEMAS",
    footerCardSchema: "card.schema.json",
    footerDeckSchema: "deck.schema.json",
    footerOritinerary: "Oritinerary Demo",
    footerLiveStatus: "READY // 11 ARCHETYPES VALIDATED",
    liveActionReset: "RESET // CANVAS DEFAULTS RESTORED",
    liveActionChoice: "STRATEGY // {value}",
    liveActionWaypoint: "WAYPOINT // {value}",
    liveActionCalendar: "DATE // {value}",
    liveActionList: "INDEX // {value}",
    liveActionState: "STATE PREVIEW // {value}",
    controlsKicker: "M5 CONTROLS // @CARDS/CSS + @CARDS/VANILLA/EXTENDED",
    controlsTitle: "Form & Navigation Controls",
    controlsSubtitle:
      "Accessible tabs, accent-insensitive combobox, range slider, switch, checkbox, select, live toast queue, and contained mobile toolbar.",
    controlsStatus: "INTERACTIVE",
    controlsBadge: "M5 // EXTENDED",
    controlsSummary: "TABS // COMBOBOX // SLIDER // TOAST // TOOLBAR",
    controlsTabsHeading: "Navigation Tabs (.cards-tabs)",
    controlsTabsAria: "Transit telemetry views",
    controlsTabTrunk: "Trunk Lines",
    controlsTabFares: "Fare Matrix",
    controlsTabAlerts: "Service Alerts",
    controlsTabTrunkBody:
      "Active trunk corridors calibrated against live GPS beacons with sub-minute headway alignment.",
    controlsTabTrunkMeta: "CORRIDORS: 12 ACTIVE // HEADWAY: 03:20",
    controlsTabFaresBody:
      "Unified TuLlave fare tier with automatic 110-minute transfer window across trunk and zonal feeders.",
    controlsTabFaresMeta: "TARIFF: 3,200 COP // TRANSFER WINDOW: 110 MIN",
    controlsTabAlertsBody:
      "Zero critical trunk incidents reported. Scheduled night maintenance on Trunk A between 23:30 and 04:00.",
    controlsTabAlertsMeta: "SEVERITY: NOMINAL // ADVISORIES: 1 SCHEDULED",
    controlsComboboxLabel: "Station Search (.cards-combobox — accent-insensitive)",
    controlsComboboxPlaceholder: "Try relay or meridion...",
    controlsComboboxToggleAria: "Toggle station options",
    controlsComboboxListboxAria: "Matching transit stations",
    controlsComboboxEmpty: "No matching stations.",
    controlsComboboxSelected: "SELECTED // {label} ({code})",
    controlsComboboxNone: "SELECTED // NONE",
    controlsSliderLabel: "Alert Lead Window (.cards-slider)",
    controlsSliderUnit: "min",
    controlsSelectLabel: "Routing Mode (.cards-select)",
    controlsSelectExpress: "Express Trunk",
    controlsSelectFeeder: "Zonal Feeder",
    controlsSelectNight: "Night Corridor",
    controlsSwitchLabel: "Live GPS calibration (.cards-switch)",
    controlsSwitchOn: "ON",
    controlsSwitchOff: "OFF",
    controlsCheckboxLabel: "Include accessible step-free transfers (.cards-checkbox)",
    controlsToastHeading: "Live Toast Queue (.cards-toast)",
    controlsToastTrigger: "Trigger Toast",
    controlsToastRegionAria: "Catalog control notifications",
    controlsToastDismissAria: "Dismiss notification",
    controlsToastTitle: "SIGNAL DISPATCHED",
    controlsToastMessage: "Route preference synced ({mode}, {minutes} min lead).",
    controlsToastStatusIdle: "QUEUE // READY",
    controlsToastStatusPushed: "QUEUE // DISPATCHED #{count}",
    controlsToolbarHeading: "Contained Mobile PWA Toolbar (.cards-toolbar)",
    controlsToolbarAria: "Mobile preview navigation bar",
    controlsToolbarHome: "Home",
    controlsToolbarRoutes: "Routes",
    controlsToolbarAlerts: "Alerts",
    controlsToolbarProfile: "Profile",
    controlsToolbarActivePrefix: "ACTIVE VIEW // {value}",
    controlsFooterLeft: "SAFE DOM API // KEYBOARD + COARSE POINTER >= 44PX",
    controlsFooterRight: "@CARDS/VANILLA/EXTENDED + @CARDS/CSS",
    liveActionControls: "CONTROLS // {value}",
    catalogTabsAria: "Catalog sections",
    catalogTabCore: "Core & Layout",
    catalogTabData: "Data & Media",
    catalogTabAgentic: "Agentic & Forms",
    catalogTabCqi: "CQI Lab",
    liveActionCatalogTab: "CATALOG TAB // {value}",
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
    archetypeTable: "Tabla de datos",
    archetypeMedia: "Mosaico y cuadrícula multimedia",
    archetypeStream: "Flujo y editor anclado",
    archetypeList: "Lista",
    footerContract: "MYTHIC SIGNAL 02 // 100% GUIADO POR JSON CON @cards/vanilla",
    footerSchemasLabel: "ESQUEMAS EN VIVO",
    footerCardSchema: "card.schema.json",
    footerDeckSchema: "deck.schema.json",
    footerOritinerary: "Demo Oritinerary",
    footerLiveStatus: "LISTO // 11 ARQUETIPOS VALIDADOS",
    liveActionReset: "REINICIO // VALORES POR DEFECTO RESTAURADOS",
    liveActionChoice: "ESTRATEGIA // {value}",
    liveActionWaypoint: "PUNTO // {value}",
    liveActionCalendar: "FECHA // {value}",
    liveActionList: "ÍNDICE // {value}",
    liveActionState: "VISTA DE ESTADO // {value}",
    controlsKicker: "CONTROLES M5 // @CARDS/CSS + @CARDS/VANILLA/EXTENDED",
    controlsTitle: "Controles de Formulario y Navegación",
    controlsSubtitle:
      "Pestañas accesibles, combobox sin acentos, deslizador, interruptor, casilla, selector, cola de notificaciones y barra móvil contenida.",
    controlsStatus: "INTERACTIVO",
    controlsBadge: "M5 // EXTENDED",
    controlsSummary: "PESTAÑAS // COMBOBOX // SLIDER // TOAST // BARRA",
    controlsTabsHeading: "Pestañas de Navegación (.cards-tabs)",
    controlsTabsAria: "Vistas de telemetría de tránsito",
    controlsTabTrunk: "Troncales",
    controlsTabFares: "Tarifas",
    controlsTabAlerts: "Alertas",
    controlsTabTrunkBody:
      "Corredores troncales activos calibrados con balizas GPS en vivo e intervalos menores a un minuto.",
    controlsTabTrunkMeta: "CORREDORES: 12 ACTIVOS // INTERVALO: 03:20",
    controlsTabFaresBody:
      "Tarifa unificada TuLlave con ventana automática de transbordo de 110 minutos entre troncales y zonales.",
    controlsTabFaresMeta: "TARIFA: 3,200 COP // VENTANA TRANSBORDO: 110 MIN",
    controlsTabAlertsBody:
      "Cero incidentes críticos en troncales. Mantenimiento nocturno programado en la Troncal A entre 23:30 y 04:00.",
    controlsTabAlertsMeta: "SEVERIDAD: NOMINAL // AVISOS: 1 PROGRAMADO",
    controlsComboboxLabel: "Buscador de Estación (.cards-combobox — sin acentos)",
    controlsComboboxPlaceholder: "Prueba relevo o meridion...",
    controlsComboboxToggleAria: "Alternar opciones de estación",
    controlsComboboxListboxAria: "Estaciones de tránsito coincidentes",
    controlsComboboxEmpty: "Sin estaciones coincidentes.",
    controlsComboboxSelected: "SELECCIONADA // {label} ({code})",
    controlsComboboxNone: "SELECCIONADA // NINGUNA",
    controlsSliderLabel: "Ventana de Aviso (.cards-slider)",
    controlsSliderUnit: "min",
    controlsSelectLabel: "Modo de Ruta (.cards-select)",
    controlsSelectExpress: "Troncal Expresa",
    controlsSelectFeeder: "Alimentador Zonal",
    controlsSelectNight: "Corredor Nocturno",
    controlsSwitchLabel: "Calibración GPS en vivo (.cards-switch)",
    controlsSwitchOn: "ACTIVO",
    controlsSwitchOff: "INACTIVO",
    controlsCheckboxLabel: "Incluir transbordos accesibles sin escalones (.cards-checkbox)",
    controlsToastHeading: "Cola de Notificaciones (.cards-toast)",
    controlsToastTrigger: "Lanzar Notificación",
    controlsToastRegionAria: "Notificaciones de controles del catálogo",
    controlsToastDismissAria: "Descartar notificación",
    controlsToastTitle: "SEÑAL ENVIADA",
    controlsToastMessage: "Preferencia sincronizada ({mode}, aviso {minutes} min).",
    controlsToastStatusIdle: "COLA // LISTA",
    controlsToastStatusPushed: "COLA // ENVIADA #{count}",
    controlsToolbarHeading: "Vista Contenida de Barra PWA Móvil (.cards-toolbar)",
    controlsToolbarAria: "Barra de navegación móvil de vista previa",
    controlsToolbarHome: "Inicio",
    controlsToolbarRoutes: "Rutas",
    controlsToolbarAlerts: "Alertas",
    controlsToolbarProfile: "Perfil",
    controlsToolbarActivePrefix: "VISTA ACTIVA // {value}",
    controlsFooterLeft: "DOM SEGURO // TECLADO + TOQUE >= 44PX",
    controlsFooterRight: "@CARDS/VANILLA/EXTENDED + @CARDS/CSS",
    liveActionControls: "CONTROLES // {value}",
    catalogTabsAria: "Secciones del catálogo",
    catalogTabCore: "Núcleo y Diseño",
    catalogTabData: "Datos y Medios",
    catalogTabAgentic: "Agentes y Formularios",
    catalogTabCqi: "Laboratorio CQI",
    liveActionCatalogTab: "PESTAÑA CATÁLOGO // {value}",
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
    case "table":
      return copy.archetypeTable;
    case "media":
      return copy.archetypeMedia;
    case "stream":
      return copy.archetypeStream;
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
