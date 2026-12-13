import "@cards/css";
import "./style.css";
import { createCardsPreferences } from "@cards/vanilla";
import { attachMapCooperativeZoom } from "@cards/vanilla/extended";
import heroPortraitUrl from "./res/pic.png";

type BlockId = "b1" | "b2" | "b3";
type FilterMode = "all" | "outings";
type IconKind =
  | "sun"
  | "moon"
  | "chevron"
  | "music"
  | "walk"
  | "vinyl"
  | "sparkle"
  | "museum"
  | "sunset"
  | "peak"
  | "pin"
  | "external";

type MapStopId =
  | "septimazo"
  | "tornamesa"
  | "video-club"
  | "alicia"
  | "museo-del-oro"
  | "colpatria"
  | "mad-radio"
  | "monserrate"
  | "principito";

type TagTone = "accent" | "warning" | "info" | undefined;

interface ChapterSpec {
  id: BlockId;
  anchorId: string;
  code: string;
  title: string;
  shortLabel: string;
  span: string;
}

interface OutingEntry {
  id: string;
  date: string;
  block: BlockId;
  hidden?: false;
  kind: "outing";
  dateLabel: string;
  title: string;
  tags: readonly string[];
  summary: string;
  note?: string;
  icon: IconKind;
  mapStopId?: MapStopId;
}

interface RestEntry {
  id: string;
  date: string;
  block: BlockId;
  hidden?: false;
  kind: "rest";
  dateLabel: string;
  title: "Descanso";
  summary: string;
}

interface HiddenDateStub {
  id: string;
  date: string;
  block: BlockId;
  hidden: true;
}

type ItineraryEntry = OutingEntry | RestEntry | HiddenDateStub;
type VisibleItineraryEntry = OutingEntry | RestEntry;

interface MapStop {
  id: MapStopId;
  index: string;
  name: string;
  sector: string;
  dayHint: string;
  lat: number;
  lon: number;
}

const SVG_NS = "http://www.w3.org/2000/svg";

const CHAPTERS: readonly ChapterSpec[] = [
  {
    id: "b1",
    anchorId: "capitulo-01",
    code: "Capítulo 01",
    title: "Arranque suave",
    shortLabel: "Arranque",
    span: "16 – 18 dic",
  },
  {
    id: "b2",
    anchorId: "capitulo-02",
    code: "Capítulo 02",
    title: "Música, magia y ciudad",
    shortLabel: "Ciudad",
    span: "19 – 27 dic",
  },
  {
    id: "b3",
    anchorId: "capitulo-03",
    code: "Capítulo 03",
    title: "Las alturas y el cierre",
    shortLabel: "Alturas",
    span: "28 dic – 3 ene",
  },
];

// To activate a hidden date later, flip hidden to false and add kind, dateLabel, title, summary, and optional tags/note.
const ITINERARY_ENTRIES: readonly ItineraryEntry[] = [
  // Capítulo 01 // Arranque suave (16 – 18 dic)
  {
    id: "2026-12-16",
    date: "2026-12-16",
    block: "b1",
    kind: "outing",
    dateLabel: "Mié 16 dic",
    title: "Concierto de Oriana",
    tags: ["Música"],
    summary: "Noche reservada para el toque.",
    icon: "music",
  },
  {
    id: "2026-12-17",
    date: "2026-12-17",
    block: "b1",
    kind: "rest",
    dateLabel: "Jue 17 dic",
    title: "Descanso",
    summary: "Recuperación post-concierto.",
  },
  {
    id: "2026-12-18",
    date: "2026-12-18",
    block: "b1",
    kind: "outing",
    dateLabel: "Vie 18 dic",
    title: "Septimazo + Museo opcional",
    tags: ["Carrera 7ma", "Caminata"],
    summary:
      "Tarde por la séptima peatonal entre música callejera, cafés, librerías y ambiente decembrino.",
    note:
      "Ruta sugerida: empezar por Av. Jiménez / Parque Santander y subir con calma hasta la Calle 26. Museo opcional: Botero o Museo Nacional (sobre la 7ma con 28). Ideal salir temprano en la tarde, antes de las 4:30 p. m., para disfrutar el corredor con calma.",
    icon: "walk",
    mapStopId: "septimazo",
  },

  // Capítulo 02 // Música, magia y ciudad (19 – 27 dic)
  {
    id: "2026-12-19",
    date: "2026-12-19",
    block: "b2",
    kind: "outing",
    dateLabel: "Sáb 19 dic",
    title: "Tornamesa + Rave #1",
    tags: ["Vinilos", "Electrónica"],
    summary:
      "Tarde de libros, vinilos y café; en la noche, Video Club o Proyecto Kinder.",
    note: "Elegimos club según el mejor lineup de la noche.",
    icon: "vinyl",
    mapStopId: "tornamesa",
  },
  {
    id: "2026-12-20",
    date: "2026-12-20",
    block: "b2",
    kind: "rest",
    dateLabel: "Dom 20 dic",
    title: "Descanso",
    summary: "Recuperación post-rave.",
  },
  {
    id: "2026-12-21",
    date: "2026-12-21",
    block: "b2",
    kind: "outing",
    dateLabel: "Lun 21 dic",
    title: "El Universo de Alicia y su conejo",
    tags: ["8va Sur", "Reserva"],
    summary:
      "Parada temática inspirada en Alicia para arrancar la semana sin afán.",
    note: "Ideal para un lunes tranquilo en la ciudad. Requiere reserva previa.",
    icon: "sparkle",
    mapStopId: "alicia",
  },
  {
    id: "2026-12-22",
    date: "2026-12-22",
    block: "b2",
    kind: "rest",
    dateLabel: "Mar 22 dic",
    title: "Descanso",
    summary: "Pausa en la semana.",
  },
  {
    id: "2026-12-23",
    date: "2026-12-23",
    block: "b2",
    kind: "outing",
    dateLabel: "Mié 23 dic",
    title: "Museo del Oro",
    tags: ["Cultura", "Día"],
    summary: "Recorrido diurno y tranquilo por un clásico de Bogotá.",
    icon: "museum",
    mapStopId: "museo-del-oro",
  },
  { id: "2026-12-24", date: "2026-12-24", block: "b2", hidden: true },
  {
    id: "2026-12-25",
    date: "2026-12-25",
    block: "b2",
    kind: "rest",
    dateLabel: "Vie 25 dic",
    title: "Descanso",
    summary: "Día tranquilo de pelis o caminata corta sin afán.",
  },
  {
    id: "2026-12-26",
    date: "2026-12-26",
    block: "b2",
    kind: "outing",
    dateLabel: "Sáb 26 dic",
    title: "Mirador Torre Colpatria + Mad Radio",
    tags: ["Atardecer", "House"],
    summary:
      "Atardecer sobre Bogotá y cierre chill de electrónica/house en Mad Radio.",
    icon: "sunset",
    mapStopId: "colpatria",
  },
  {
    id: "2026-12-27",
    date: "2026-12-27",
    block: "b2",
    kind: "rest",
    dateLabel: "Dom 27 dic",
    title: "Descanso",
    summary: "Recarga antes de subir el cerro.",
  },

  // Capítulo 03 // Las alturas y el cierre (28 dic – 3 ene)
  {
    id: "2026-12-28",
    date: "2026-12-28",
    block: "b3",
    kind: "outing",
    dateLabel: "Lun 28 dic",
    title: "Monserrate",
    tags: ["Mirador", "Tiquetes"],
    summary: "Atardecer y alumbrados navideños desde el cerro.",
    note:
      "Conviene comprar tiquetes online con anticipación y llevar algo abrigado para la bajada.",
    icon: "peak",
    mapStopId: "monserrate",
  },
  {
    id: "2026-12-29",
    date: "2026-12-29",
    block: "b3",
    kind: "rest",
    dateLabel: "Mar 29 dic",
    title: "Descanso",
    summary: "Pausa post-cerro.",
  },
  {
    id: "2026-12-30",
    date: "2026-12-30",
    block: "b3",
    kind: "outing",
    dateLabel: "Mié 30 dic",
    title: "El Universo del Principito",
    tags: ["8va Sur", "Reserva"],
    summary:
      "Una pausa temática más, nueve días después de Alicia, para variar el plan.",
    note: "Ubicado en la 8va Sur. Requiere reserva previa.",
    icon: "sparkle",
    mapStopId: "principito",
  },
  { id: "2026-12-31", date: "2026-12-31", block: "b3", hidden: true },
  {
    id: "2027-01-01",
    date: "2027-01-01",
    block: "b3",
    kind: "rest",
    dateLabel: "Vie 1 ene",
    title: "Descanso",
    summary: "Primer día del año en modo pausa.",
  },
  {
    id: "2027-01-02",
    date: "2027-01-02",
    block: "b3",
    kind: "outing",
    dateLabel: "Sáb 2 ene",
    title: "Rave #2",
    tags: ["Electrónica"],
    summary:
      "Proyecto Kinder o Video Club: el pendiente del 19 para cerrar las vacaciones.",
    icon: "music",
    mapStopId: "video-club",
  },
  {
    id: "2027-01-03",
    date: "2027-01-03",
    block: "b3",
    kind: "rest",
    dateLabel: "Dom 3 ene",
    title: "Descanso",
    summary: "Día suave antes de retomar el lunes 4.",
  },
];

const VISIBLE_ENTRIES: readonly VisibleItineraryEntry[] = ITINERARY_ENTRIES.filter(
  (item): item is VisibleItineraryEntry => !item.hidden,
);

const MAP_STOPS: readonly MapStop[] = [
  {
    id: "septimazo",
    index: "01",
    name: "Septimazo · Carrera 7ma",
    sector: "Av. Jiménez a Calle 26",
    dayHint: "Vie 18 dic",
    lat: 4.6031,
    lon: -74.0721,
  },
  {
    id: "tornamesa",
    index: "02",
    name: "Tornamesa",
    sector: "Zona G · Chapinero",
    dayHint: "Sáb 19 dic",
    lat: 4.6525,
    lon: -74.0566,
  },
  {
    id: "video-club",
    index: "03",
    name: "Video Club",
    sector: "Chapinero",
    dayHint: "Sáb 19 dic · Sáb 2 ene",
    lat: 4.6512,
    lon: -74.0642,
  },
  {
    id: "alicia",
    index: "04",
    name: "El Universo de Alicia y su conejo",
    sector: "8va Sur",
    dayHint: "Lun 21 dic",
    lat: 4.5965,
    lon: -74.104,
  },
  {
    id: "museo-del-oro",
    index: "05",
    name: "Museo del Oro",
    sector: "Parque Santander",
    dayHint: "Mié 23 dic",
    lat: 4.6019,
    lon: -74.0721,
  },
  {
    id: "colpatria",
    index: "06",
    name: "Mirador Torre Colpatria",
    sector: "Centro Internacional",
    dayHint: "Sáb 26 dic",
    lat: 4.611,
    lon: -74.0703,
  },
  {
    id: "mad-radio",
    index: "07",
    name: "Mad Radio Bogotá",
    sector: "Chapinero",
    dayHint: "Sáb 26 dic",
    lat: 4.6515,
    lon: -74.058,
  },
  {
    id: "monserrate",
    index: "08",
    name: "Monserrate",
    sector: "Cerros Orientales",
    dayHint: "Lun 28 dic",
    lat: 4.6057,
    lon: -74.0555,
  },
  {
    id: "principito",
    index: "09",
    name: "El Universo del Principito",
    sector: "8va Sur",
    dayHint: "Mié 30 dic",
    lat: 4.5965,
    lon: -74.104,
  },
];

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, v);
  }
  return node;
}

function createIcon(kind: IconKind, extraClass?: string): SVGSVGElement {
  const svg = svgEl("svg", {
    viewBox: "0 0 16 16",
    "aria-hidden": "true",
    focusable: "false",
    class: extraClass ? `ori-icon ${extraClass}` : "ori-icon",
  });

  switch (kind) {
    case "sun": {
      svg.appendChild(svgEl("circle", { cx: "8", cy: "8", r: "2.8" }));
      const rays: readonly [string, string, string, string][] = [
        ["8", "1.7", "8", "3.2"],
        ["8", "12.8", "8", "14.3"],
        ["1.7", "8", "3.2", "8"],
        ["12.8", "8", "14.3", "8"],
        ["3.5", "3.5", "4.6", "4.6"],
        ["11.4", "11.4", "12.5", "12.5"],
        ["12.5", "3.5", "11.4", "4.6"],
        ["4.6", "11.4", "3.5", "12.5"],
      ];
      for (const [x1, y1, x2, y2] of rays) {
        svg.appendChild(svgEl("line", { x1, y1, x2, y2 }));
      }
      break;
    }
    case "moon":
      svg.appendChild(
        svgEl("path", {
          d: "M12.8 9.6A5.2 5.2 0 0 1 6.4 3.2a5.2 5.2 0 1 0 6.4 6.4Z",
        }),
      );
      break;
    case "chevron":
      svg.appendChild(svgEl("polyline", { points: "4 6 8 10 12 6" }));
      break;
    case "music":
      svg.appendChild(svgEl("path", { d: "M6.5 11.8V4.2l6-1.4v7.6" }));
      svg.appendChild(svgEl("circle", { cx: "4.8", cy: "11.8", r: "1.7" }));
      svg.appendChild(svgEl("circle", { cx: "10.8", cy: "10.4", r: "1.7" }));
      break;
    case "walk":
      svg.appendChild(svgEl("circle", { cx: "8", cy: "8", r: "5.7" }));
      svg.appendChild(svgEl("polygon", { points: "10.5 5.5 8.8 8.8 5.5 10.5 7.2 7.2 10.5 5.5" }));
      break;
    case "vinyl":
      svg.appendChild(svgEl("circle", { cx: "8", cy: "8", r: "5.7" }));
      svg.appendChild(svgEl("circle", { cx: "8", cy: "8", r: "1.8" }));
      break;
    case "sparkle":
      svg.appendChild(
        svgEl("path", {
          d: "M8 2.2 9.4 6.6 13.8 8 9.4 9.4 8 13.8 6.6 9.4 2.2 8 6.6 6.6 8 2.2Z",
        }),
      );
      break;
    case "museum":
      svg.appendChild(svgEl("path", { d: "M2.5 6.2 8 2.8l5.5 3.4" }));
      svg.appendChild(svgEl("line", { x1: "3.5", y1: "6.2", x2: "12.5", y2: "6.2" }));
      svg.appendChild(svgEl("line", { x1: "4.8", y1: "6.2", x2: "4.8", y2: "12.5" }));
      svg.appendChild(svgEl("line", { x1: "8", y1: "6.2", x2: "8", y2: "12.5" }));
      svg.appendChild(svgEl("line", { x1: "11.2", y1: "6.2", x2: "11.2", y2: "12.5" }));
      svg.appendChild(svgEl("line", { x1: "2.5", y1: "12.5", x2: "13.5", y2: "12.5" }));
      break;
    case "sunset":
      svg.appendChild(svgEl("path", { d: "M4.2 10.5a3.8 3.8 0 0 1 7.6 0" }));
      svg.appendChild(svgEl("line", { x1: "2", y1: "10.5", x2: "14", y2: "10.5" }));
      svg.appendChild(svgEl("line", { x1: "4", y1: "13", x2: "12", y2: "13" }));
      svg.appendChild(svgEl("line", { x1: "8", y1: "3", x2: "8", y2: "4.6" }));
      break;
    case "peak":
      svg.appendChild(svgEl("path", { d: "M2 12.6 6.6 5.2l2.8 4.4 1.6-2.3 3 5.3H2Z" }));
      break;
    case "pin":
      svg.appendChild(
        svgEl("path", {
          d: "M8 14s4.2-3.6 4.2-7.1a4.2 4.2 0 1 0-8.4 0C3.8 10.4 8 14 8 14Z",
        }),
      );
      svg.appendChild(svgEl("circle", { cx: "8", cy: "6.9", r: "1.4" }));
      break;
    case "external":
      svg.appendChild(svgEl("polyline", { points: "9 3 13 3 13 7" }));
      svg.appendChild(svgEl("line", { x1: "7", y1: "9", x2: "13", y2: "3" }));
      svg.appendChild(svgEl("path", { d: "M12 9.5V13H3V4H6.5" }));
      break;
  }

  return svg;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function resolveTagTone(tag: string): TagTone {
  if (tag === "Reserva" || tag === "Tiquetes") {
    return "warning";
  }
  if (tag === "Música" || tag === "Electrónica" || tag === "House" || tag === "Atardecer") {
    return "accent";
  }
  return undefined;
}

function createBadge(text: string, tone?: TagTone): HTMLSpanElement {
  const badge = document.createElement("span");
  badge.className = "cards-card__badge";
  if (tone) {
    badge.setAttribute("data-cards-status", tone);
  }
  badge.textContent = text;
  return badge;
}

function buildOsmEmbedUrl(lat: number, lon: number): string {
  const dLon = 0.0065;
  const dLat = 0.0045;
  const left = (lon - dLon).toFixed(4);
  const bottom = (lat - dLat).toFixed(4);
  const right = (lon + dLon).toFixed(4);
  const top = (lat + dLat).toFixed(4);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat.toFixed(4)}%2C${lon.toFixed(4)}`;
}

function buildGoogleMapsUrl(lat: number, lon: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(4)},${lon.toFixed(4)}`;
}

function buildTopbar(
  initialTheme: "dark" | "light",
  onToggleTheme: () => "dark" | "light",
): HTMLElement {
  const header = document.createElement("header");
  header.className = "ori-topbar";

  const brand = document.createElement("p");
  brand.className = "ori-topbar__brand";

  const dot = document.createElement("span");
  dot.className = "ori-topbar__dot";
  dot.setAttribute("aria-hidden", "true");

  const brandText = document.createElement("span");
  brandText.textContent = "Bogotá · Oriana";

  brand.appendChild(dot);
  brand.appendChild(brandText);

  const themeBtn = document.createElement("button");
  themeBtn.type = "button";
  themeBtn.className = "ori-theme-toggle";

  const renderThemeButton = (theme: "dark" | "light") => {
    const nextLabel = theme === "dark" ? "Modo claro" : "Modo oscuro";
    themeBtn.setAttribute("aria-label", `Cambiar a ${nextLabel.toLowerCase()}`);
    themeBtn.setAttribute("aria-pressed", String(theme === "light"));

    const label = document.createElement("span");
    label.textContent = theme === "dark" ? "Claro" : "Oscuro";
    themeBtn.replaceChildren(createIcon(theme === "dark" ? "sun" : "moon"), label);
  };

  renderThemeButton(initialTheme);
  themeBtn.addEventListener("click", () => {
    const updated = onToggleTheme();
    renderThemeButton(updated);
  });

  header.appendChild(brand);
  header.appendChild(themeBtn);
  return header;
}

function buildHero(outingCount: number, restCount: number): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-hero ori-hero";

  const top = document.createElement("div");
  top.className = "cards-hero__top ori-hero__top";

  const emblem = document.createElement("div");
  emblem.className = "cards-hero__emblem ori-hero__emblem";
  const img = document.createElement("img");
  img.src = heroPortraitUrl;
  img.alt = "Portada del itinerario en Bogotá";
  img.decoding = "async";
  emblem.appendChild(img);

  const content = document.createElement("div");
  content.className = "cards-hero__content";

  const kicker = document.createElement("p");
  kicker.className = "cards-card__kicker ori-hero__kicker";
  kicker.textContent = "16 dic 2026 - 3 ene 2027 · Bogotá";

  const title = document.createElement("h1");
  title.className = "cards-hero__title";
  title.textContent = "Bogotá para Oriana";

  const subtitle = document.createElement("p");
  subtitle.className = "ori-hero__subtitle cards-prose";
  subtitle.textContent =
    "Música, miradores, vinilos, historias y pausas sin afán para cerrar el año.";

  content.appendChild(kicker);
  content.appendChild(title);
  content.appendChild(subtitle);

  top.appendChild(emblem);
  top.appendChild(content);

  const meta = document.createElement("div");
  meta.className = "ori-hero__meta";

  const metaDot = document.createElement("span");
  metaDot.className = "ori-hero__meta-dot";
  metaDot.setAttribute("aria-hidden", "true");

  const metaText = document.createElement("span");
  metaText.textContent = `${outingCount} salidas · ${restCount} días de pausa`;

  meta.appendChild(metaDot);
  meta.appendChild(metaText);

  card.appendChild(top);
  card.appendChild(meta);
  return card;
}

function buildToolbar(
  initialFilter: FilterMode,
  onFilterChange: (mode: FilterMode) => void,
  onJump: (targetId: string) => void,
): HTMLElement {
  const bar = document.createElement("div");
  bar.className = "ori-toolbar";

  const filterGroup = document.createElement("div");
  filterGroup.className = "ori-filter-pills";
  filterGroup.setAttribute("role", "group");
  filterGroup.setAttribute("aria-label", "Filtrar días del itinerario");

  const filterOptions: readonly { mode: FilterMode; label: string }[] = [
    { mode: "all", label: "Ruta completa" },
    { mode: "outings", label: "Solo salidas" },
  ];

  const buttons = new Map<FilterMode, HTMLButtonElement>();

  const applyFilter = (next: FilterMode) => {
    for (const [mode, btn] of buttons) {
      btn.setAttribute("aria-pressed", String(mode === next));
    }
    onFilterChange(next);
  };

  for (const opt of filterOptions) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ori-pill";
    btn.textContent = opt.label;
    btn.setAttribute("aria-pressed", String(opt.mode === initialFilter));
    btn.addEventListener("click", () => applyFilter(opt.mode));
    buttons.set(opt.mode, btn);
    filterGroup.appendChild(btn);
  }

  const nav = document.createElement("nav");
  nav.className = "ori-anchors";
  nav.setAttribute("aria-label", "Saltar a un capítulo");

  const anchorSpecs: readonly { targetId: string; num: string; label: string }[] = [
    { targetId: "capitulo-01", num: "01", label: "Arranque" },
    { targetId: "capitulo-02", num: "02", label: "Ciudad" },
    { targetId: "capitulo-03", num: "03", label: "Alturas" },
    { targetId: "mapa", num: "·", label: "Mapa" },
  ];

  for (const item of anchorSpecs) {
    const link = document.createElement("a");
    link.className = "ori-anchor";
    link.href = `#${item.targetId}`;

    const num = document.createElement("span");
    num.className = "ori-anchor__num";
    num.textContent = item.num;

    const text = document.createElement("span");
    text.textContent = item.label;

    link.appendChild(num);
    link.appendChild(text);
    link.addEventListener("click", (event) => {
      event.preventDefault();
      onJump(item.targetId);
    });
    nav.appendChild(link);
  }

  bar.appendChild(filterGroup);
  bar.appendChild(nav);
  return bar;
}

function buildOutingCard(
  entry: OutingEntry,
  outingOrder: number,
  onFocusMap: (stopId: MapStopId) => void,
): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card ori-outing";
  card.setAttribute("data-ori-kind", "outing");
  card.setAttribute("data-ori-date", entry.date);

  const meta = document.createElement("div");
  meta.className = "ori-outing__meta";

  const dateWrap = document.createElement("div");
  dateWrap.className = "ori-outing__date-wrap";
  dateWrap.appendChild(createIcon(entry.icon));

  const dateText = document.createElement("p");
  dateText.className = "ori-outing__date";
  const orderCode = String(outingOrder).padStart(2, "0");
  dateText.textContent = `${orderCode} · ${entry.dateLabel}`;
  dateWrap.appendChild(dateText);

  const tagsWrap = document.createElement("div");
  tagsWrap.className = "ori-outing__tags";
  for (const tag of entry.tags) {
    tagsWrap.appendChild(createBadge(tag, resolveTagTone(tag)));
  }

  meta.appendChild(dateWrap);
  meta.appendChild(tagsWrap);

  const body = document.createElement("div");
  body.className = "ori-outing__body";

  const title = document.createElement("h3");
  title.className = "ori-outing__title";
  title.textContent = entry.title;

  const summary = document.createElement("p");
  summary.className = "ori-outing__summary cards-prose";
  summary.textContent = entry.summary;

  body.appendChild(title);
  body.appendChild(summary);

  card.appendChild(meta);
  card.appendChild(body);

  if (entry.note || entry.mapStopId) {
    const footer = document.createElement("div");
    footer.className = "ori-outing__footer";

    let drawer: HTMLDivElement | null = null;

    if (entry.note) {
      const drawerId = `nota-${entry.id}`;
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "ori-drawer__trigger";
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("aria-controls", drawerId);

      const triggerLabel = document.createElement("span");
      triggerLabel.textContent = "Nota práctica";

      trigger.appendChild(createIcon("chevron", "ori-drawer__chevron"));
      trigger.appendChild(triggerLabel);

      drawer = document.createElement("div");
      drawer.id = drawerId;
      drawer.className = "ori-drawer";
      drawer.setAttribute("data-open", "false");

      const inner = document.createElement("div");
      inner.className = "ori-drawer__inner";
      inner.inert = true;

      const content = document.createElement("div");
      content.className = "ori-drawer__content";

      const noteEl = document.createElement("p");
      noteEl.className = "ori-drawer__note cards-prose";
      noteEl.textContent = entry.note;

      content.appendChild(noteEl);
      inner.appendChild(content);
      drawer.appendChild(inner);

      trigger.addEventListener("click", () => {
        const isOpen = drawer!.getAttribute("data-open") === "true";
        const nextOpen = !isOpen;
        drawer!.setAttribute("data-open", String(nextOpen));
        inner.inert = !nextOpen;
        trigger.setAttribute("aria-expanded", String(nextOpen));
        triggerLabel.textContent = nextOpen ? "Ocultar nota" : "Nota práctica";
      });

      footer.appendChild(trigger);
    }

    if (entry.mapStopId) {
      const stopId = entry.mapStopId;
      const mapBtn = document.createElement("button");
      mapBtn.type = "button";
      mapBtn.className = "ori-map-link";

      const mapLabel = document.createElement("span");
      mapLabel.textContent = "Ver en mapa";
      mapBtn.appendChild(createIcon("pin"));
      mapBtn.appendChild(mapLabel);
      mapBtn.addEventListener("click", () => onFocusMap(stopId));

      footer.appendChild(mapBtn);
    }

    card.appendChild(footer);
    if (drawer) {
      card.appendChild(drawer);
    }
  }

  return card;
}

function buildRestStrip(entry: RestEntry): HTMLElement {
  const strip = document.createElement("div");
  strip.className = "ori-rest";
  strip.setAttribute("data-ori-kind", "rest");
  strip.setAttribute("data-ori-date", entry.date);

  const leadLine = document.createElement("span");
  leadLine.className = "ori-rest__line ori-rest__line--lead";
  leadLine.setAttribute("aria-hidden", "true");

  const content = document.createElement("div");
  content.className = "ori-rest__content";

  const date = document.createElement("span");
  date.className = "ori-rest__date";
  date.textContent = entry.dateLabel;

  const sep1 = document.createElement("span");
  sep1.className = "ori-rest__sep";
  sep1.setAttribute("aria-hidden", "true");
  sep1.textContent = "·";

  const label = document.createElement("span");
  label.className = "ori-rest__label";
  label.textContent = entry.title;

  const sep2 = document.createElement("span");
  sep2.className = "ori-rest__sep";
  sep2.setAttribute("aria-hidden", "true");
  sep2.textContent = "—";

  const summary = document.createElement("p");
  summary.className = "ori-rest__summary";
  summary.textContent = entry.summary;

  content.appendChild(date);
  content.appendChild(sep1);
  content.appendChild(label);
  content.appendChild(sep2);
  content.appendChild(summary);

  const trailLine = document.createElement("span");
  trailLine.className = "ori-rest__line";
  trailLine.setAttribute("aria-hidden", "true");

  strip.appendChild(leadLine);
  strip.appendChild(content);
  strip.appendChild(trailLine);
  return strip;
}

interface MapSectionController {
  element: HTMLElement;
  selectStop: (stopId: MapStopId) => void;
}

function buildMapSection(): MapSectionController {
  const section = document.createElement("section");
  section.id = "mapa";
  section.className = "ori-map-section";
  section.setAttribute("aria-labelledby", "mapa-heading");

  const header = document.createElement("header");
  header.className = "ori-chapter__header";

  const eyebrow = document.createElement("p");
  eyebrow.className = "ori-chapter__eyebrow";
  eyebrow.textContent = "Referencia · Bogotá";

  const titleRow = document.createElement("div");
  titleRow.className = "ori-chapter__title-row";

  const heading = document.createElement("h2");
  heading.id = "mapa-heading";
  heading.className = "ori-chapter__title";
  heading.textContent = "Mapa de paradas";

  const span = document.createElement("span");
  span.className = "ori-chapter__span";
  span.textContent = `${MAP_STOPS.length} lugares`;

  titleRow.appendChild(heading);
  titleRow.appendChild(span);
  header.appendChild(eyebrow);
  header.appendChild(titleRow);

  const card = document.createElement("article");
  card.className = "cards-card cards-map cards-map--compact ori-map";

  const mapHeader = document.createElement("div");
  mapHeader.className = "cards-map__header";

  const meta = document.createElement("div");
  meta.className = "cards-map__meta";

  const place = document.createElement("p");
  place.className = "cards-map__place";

  const coords = document.createElement("p");
  coords.className = "cards-map__coords";

  meta.appendChild(place);
  meta.appendChild(coords);

  const external = document.createElement("a");
  external.className = "cards-map__external";
  external.target = "_blank";
  external.rel = "noopener noreferrer";

  const extLabel = document.createElement("span");
  extLabel.textContent = "Google Maps";
  external.appendChild(extLabel);
  external.appendChild(createIcon("external"));

  mapHeader.appendChild(meta);
  mapHeader.appendChild(external);

  const frame = document.createElement("div");
  frame.className = "cards-map__frame ori-map__frame";

  const iframe = document.createElement("iframe");
  iframe.className = "cards-map__embed";
  iframe.loading = "lazy";
  iframe.referrerPolicy = "no-referrer";
  iframe.setAttribute("data-cards-map-filter", "adaptive");
  frame.appendChild(iframe);

  attachMapCooperativeZoom(frame, {
    locale: "es",
  });

  const hintCaption = document.createElement("p");
  hintCaption.className = "ori-map__hint-caption";
  hintCaption.textContent =
    "Usa Ctrl / Cmd + rueda para acercar el mapa; el scroll de la página sigue libre.";

  const waypointsList = document.createElement("ul");
  waypointsList.className = "cards-map__waypoints";
  waypointsList.setAttribute("aria-label", "Paradas del itinerario");

  const buttons = new Map<MapStopId, HTMLButtonElement>();

  const selectStop = (stopId: MapStopId) => {
    const stop = MAP_STOPS.find((item) => item.id === stopId) ?? MAP_STOPS[0];
    if (!stop) {
      return;
    }

    place.textContent = `${stop.name} · ${stop.sector}`;
    coords.textContent = `${stop.dayHint} · ${stop.lat.toFixed(4)}, ${stop.lon.toFixed(4)}`;
    external.href = buildGoogleMapsUrl(stop.lat, stop.lon);
    iframe.title = `Mapa de ${stop.name}`;
    iframe.src = buildOsmEmbedUrl(stop.lat, stop.lon);

    for (const [id, btn] of buttons) {
      const selected = id === stop.id;
      btn.setAttribute("aria-pressed", String(selected));
      if (selected) {
        btn.setAttribute("data-selected", "true");
      } else {
        btn.removeAttribute("data-selected");
      }
    }
  };

  for (const stop of MAP_STOPS) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-map__waypoint";

    const idx = document.createElement("span");
    idx.className = "cards-map__waypoint-index";
    idx.textContent = stop.index;

    const label = document.createElement("span");
    label.textContent = stop.name;

    btn.appendChild(idx);
    btn.appendChild(label);
    btn.addEventListener("click", () => selectStop(stop.id));

    buttons.set(stop.id, btn);
    li.appendChild(btn);
    waypointsList.appendChild(li);
  }

  selectStop(MAP_STOPS[0]!.id);

  card.appendChild(mapHeader);
  card.appendChild(frame);
  card.appendChild(hintCaption);
  card.appendChild(waypointsList);

  section.appendChild(header);
  section.appendChild(card);

  return {
    element: section,
    selectStop,
  };
}

function buildFooter(): HTMLElement {
  const footer = document.createElement("footer");
  footer.className = "ori-footer";

  const left = document.createElement("span");
  left.textContent = "Bogotá · 16 dic 2026 - 3 ene 2027";

  const right = document.createElement("span");
  right.textContent = "Hecho para Oriana";

  footer.appendChild(left);
  footer.appendChild(right);
  return footer;
}

function bootstrap(): void {
  const appRoot = document.getElementById("app");
  if (!appRoot) {
    return;
  }

  const prefs = createCardsPreferences(document.documentElement, {
    storageKey: "cards.oritinerary.preferences",
    defaults: {
      theme: "dark",
      accent: "signal",
      density: "comfortable",
      canvas: "contained",
    },
  });

  const outingCount = VISIBLE_ENTRIES.filter((item) => item.kind === "outing").length;
  const restCount = VISIBLE_ENTRIES.filter((item) => item.kind === "rest").length;

  const restNodes: HTMLElement[] = [];
  const mapSection = buildMapSection();

  const scrollToElement = (target: HTMLElement) => {
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  };

  const focusMapStop = (stopId: MapStopId) => {
    mapSection.selectStop(stopId);
    scrollToElement(mapSection.element);
  };

  const jumpToAnchor = (targetId: string) => {
    const target = document.getElementById(targetId);
    if (target) {
      scrollToElement(target);
    }
  };

  const applyFilter = (mode: FilterMode) => {
    const hideRest = mode === "outings";
    for (const node of restNodes) {
      node.hidden = hideRest;
    }
  };

  const topbar = buildTopbar(prefs.get().theme, () => {
    const nextTheme = prefs.get().theme === "dark" ? "light" : "dark";
    return prefs.set({ theme: nextTheme }).theme;
  });

  const main = document.createElement("main");
  main.id = "itinerario";
  main.className = "ori-main";

  const hero = buildHero(outingCount, restCount);
  const toolbar = buildToolbar("all", applyFilter, jumpToAnchor);

  const chaptersWrap = document.createElement("div");
  chaptersWrap.className = "ori-chapters";

  let outingOrder = 0;

  for (const chapter of CHAPTERS) {
    const section = document.createElement("section");
    section.id = chapter.anchorId;
    section.className = "ori-chapter";
    section.setAttribute("aria-labelledby", `${chapter.anchorId}-heading`);

    const header = document.createElement("header");
    header.className = "ori-chapter__header";

    const eyebrow = document.createElement("p");
    eyebrow.className = "ori-chapter__eyebrow";
    eyebrow.textContent = `${chapter.code} // ${chapter.span}`;

    const titleRow = document.createElement("div");
    titleRow.className = "ori-chapter__title-row";

    const heading = document.createElement("h2");
    heading.id = `${chapter.anchorId}-heading`;
    heading.className = "ori-chapter__title";
    heading.textContent = chapter.title;

    titleRow.appendChild(heading);
    header.appendChild(eyebrow);
    header.appendChild(titleRow);

    const list = document.createElement("div");
    list.className = "ori-chapter__list";

    const chapterEntries = VISIBLE_ENTRIES.filter((entry) => entry.block === chapter.id);
    for (const entry of chapterEntries) {
      if (entry.kind === "outing") {
        outingOrder += 1;
        list.appendChild(buildOutingCard(entry, outingOrder, focusMapStop));
      } else {
        const strip = buildRestStrip(entry);
        restNodes.push(strip);
        list.appendChild(strip);
      }
    }

    section.appendChild(header);
    section.appendChild(list);
    chaptersWrap.appendChild(section);
  }

  main.appendChild(hero);
  main.appendChild(toolbar);
  main.appendChild(chaptersWrap);
  main.appendChild(mapSection.element);

  const footer = buildFooter();

  appRoot.replaceChildren(topbar, main, footer);
}

bootstrap();
