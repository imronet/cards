import "@cards/css";
import "./style.css";
import heroPortraitUrl from "./res/pic.png";
import candelariaPhotoUrl from "./res/la-candelaria-botero.jpg";
import colpatriaPhotoUrl from "./res/mirador-colpatria.jpg";
import madRadioPhotoUrl from "./res/mad-radio-bogota.jpg";
import tornamesaPhotoUrl from "./res/tornamesa-libros-vinilos.jpg";
import videoClubPhotoUrl from "./res/video-club-bogota.jpg";
import calle8PhotoUrl from "./res/calle-8-sur-literario.jpg";

interface GalleryItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  sector: string;
  dayLabel: string;
  alt: string;
  src: string;
}

const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    id: "candelaria-botero",
    index: "01",
    title: "La Candelaria y Museo Botero",
    subtitle: "Arquitectura colonial y salas de arte",
    sector: "Centro Histórico",
    dayLabel: "MIÉ 16 DIC",
    alt: "Patio interior colonial del Museo Botero en La Candelaria, Bogotá",
    src: candelariaPhotoUrl,
  },
  {
    id: "colpatria-ph",
    index: "02",
    title: "Mirador Colpatria PH",
    subtitle: "Horizonte 2.600 m + pista en helipuerto",
    sector: "Centro Internacional",
    dayLabel: "VIE 18 DIC",
    alt: "Vista de la Torre Colpatria sobre el horizonte del Centro Internacional de Bogotá",
    src: colpatriaPhotoUrl,
  },
  {
    id: "mad-radio",
    index: "03",
    title: "Mad Radio Bogotá",
    subtitle: "Bar-estudio de electrónica y house",
    sector: "Chapinero",
    dayLabel: "VIE 18 DIC",
    alt: "Cabina y consola de mezcla para sesiones de electrónica y house",
    src: madRadioPhotoUrl,
  },
  {
    id: "tornamesa",
    index: "04",
    title: "Tornamesa",
    subtitle: "Librería independiente, vinilos y café",
    sector: "Zona G / Av. Chile",
    dayLabel: "SÁB 19 DIC",
    alt: "Colección de discos en vinilo y ambiente de tienda independiente",
    src: tornamesaPhotoUrl,
  },
  {
    id: "video-club",
    index: "05",
    title: "Video Club",
    subtitle: "Dos salas + terraza nocturna",
    sector: "Chapinero",
    dayLabel: "SÁB 19 DIC",
    alt: "Pista nocturna iluminada con luces de club de música electrónica",
    src: videoClubPhotoUrl,
  },
  {
    id: "calle-8-sur",
    index: "06",
    title: "Calle 8 Sur",
    subtitle: "Universos literarios: Alicia y El Principito",
    sector: "Calle 8 Sur",
    dayLabel: "LUN 21 · MIÉ 23",
    alt: "Interior cálido de inspiración literaria rodeado de libros y café",
    src: calle8PhotoUrl,
  },
];

type ThemeName = "dark" | "light";
type StatusTone = "accent" | "success" | "warning" | "danger" | "info";
type TornamesaId = "zona-g" | "av-chile";
type Calle8Mode = "ambos" | "uno-outdoor";
type MapStopId =
  | "candelaria-botero"
  | "colpatria"
  | "mad-radio"
  | "tornamesa-zona-g"
  | "tornamesa-av-chile"
  | "video-club"
  | "calle-8-sur";

interface ExpandedCardSpec {
  kicker: string;
  title: string;
  badge?: HTMLElement;
  footerLeft: string;
  buildContent: () => HTMLElement;
  onKeyDown?: (event: KeyboardEvent) => void;
}

interface CalloutSpec {
  tone: "info" | "warning" | "success" | "danger";
  kicker: string;
  body: string;
}

interface MetaStripItem {
  label: string;
  value: string;
  accent?: boolean;
}

interface StopBlock {
  name: string;
  meta: readonly MetaStripItem[];
  mapStopId: MapStopId;
  description: string;
  callouts?: readonly CalloutSpec[];
}

interface DaySpec {
  id: string;
  dayNumber: number;
  index: string;
  dateLabel: string;
  title: string;
  shortTitle: string;
  venueSubtitle: string;
  tag: string;
  tagTone: StatusTone;
  statusPill: string;
  statusTone: StatusTone;
  summary: string;
  isRest?: boolean;
  needsReservation?: boolean;
  restTag?: string;
  restMeta?: string;
  restMessage?: string;
  stops?: readonly StopBlock[];
  hasTornamesaToggle?: boolean;
}

interface MapWaypoint {
  id: MapStopId;
  index: string;
  name: string;
  sector: string;
  lat: number;
  lon: number;
}

const SVG_NS = "http://www.w3.org/2000/svg";

const THEMES: readonly { value: ThemeName; label: string }[] = [
  { value: "dark", label: "Oscuro" },
  { value: "light", label: "Claro" },
];

const MAP_WAYPOINTS: readonly MapWaypoint[] = [
  {
    id: "candelaria-botero",
    index: "01",
    name: "La Candelaria y Museo Botero",
    sector: "Centro Histórico",
    lat: 4.5968,
    lon: -74.0731,
  },
  {
    id: "colpatria",
    index: "02",
    name: "Mirador Torre Colpatria PH",
    sector: "Centro Internacional",
    lat: 4.611,
    lon: -74.0703,
  },
  {
    id: "mad-radio",
    index: "03",
    name: "Mad Radio Bogotá",
    sector: "Chapinero",
    lat: 4.6515,
    lon: -74.058,
  },
  {
    id: "tornamesa-zona-g",
    index: "04",
    name: "Tornamesa Zona G",
    sector: "Chapinero",
    lat: 4.6525,
    lon: -74.0566,
  },
  {
    id: "tornamesa-av-chile",
    index: "05",
    name: "Tornamesa Av. Chile",
    sector: "Sector 72",
    lat: 4.6578,
    lon: -74.0585,
  },
  {
    id: "video-club",
    index: "06",
    name: "Video Club",
    sector: "Chapinero",
    lat: 4.6512,
    lon: -74.0642,
  },
  {
    id: "calle-8-sur",
    index: "07",
    name: "Circuito Calle 8 Sur",
    sector: "Alicia y El Principito",
    lat: 4.5965,
    lon: -74.104,
  },
];

const TORNAMESA_OPTIONS: Record<
  TornamesaId,
  {
    title: string;
    meta: string;
    stop: StopBlock;
  }
> = {
  "zona-g": {
    title: "Tornamesa Zona G",
    meta: "4.8 | LIBRERÍA + VINILOS + CAFÉ | HASTA 19:00",
    stop: {
      name: "Tornamesa Zona G",
      mapStopId: "tornamesa-zona-g",
      meta: [
        { label: "RATING", value: "4.8", accent: true },
        { label: "TIPO", value: "Librería, vinilos y café" },
        { label: "HORARIO", value: "Hasta 19:00" },
      ],
      description:
        "Librería independiente, discos en vinilo y café de especialidad en un mismo espacio para perderse la tarde entera.",
    },
  },
  "av-chile": {
    title: "Tornamesa Av. Chile",
    meta: "4.8 | SECTOR 72 | HASTA 19:00",
    stop: {
      name: "Tornamesa Av. Chile",
      mapStopId: "tornamesa-av-chile",
      meta: [
        { label: "RATING", value: "4.8", accent: true },
        { label: "TIPO", value: "Librería y vinilos · Sector 72" },
        { label: "HORARIO", value: "Hasta 19:00" },
      ],
      description:
        "Alternativa en el sector de la 72 con la misma mezcla de libros, música y café si queda mejor por ruta.",
    },
  },
};

const DAYS: readonly DaySpec[] = [
  {
    id: "day-01",
    dayNumber: 16,
    index: "01",
    dateLabel: "MIÉRCOLES 16 DIC",
    title: "Centro histórico y arte",
    shortTitle: "Centro histórico",
    venueSubtitle: "La Candelaria + Museo Botero",
    tag: "CULTURA",
    tagTone: "success",
    statusPill: "CULTURA",
    statusTone: "success",
    summary: "La Candelaria + Museo Botero",
    stops: [
      {
        name: "La Candelaria",
        mapStopId: "candelaria-botero",
        meta: [
          { label: "TIPO", value: "Recorrido a pie" },
          { label: "ACCESO", value: "Entrada libre", accent: true },
          { label: "SECTOR", value: "Centro Histórico" },
        ],
        description:
          "Caminata tranquila entre arquitectura colonial, murales y cafés independientes para arrancar la semana con la esencia clásica de Bogotá.",
      },
      {
        name: "Museo Botero",
        mapStopId: "candelaria-botero",
        meta: [
          { label: "RATING", value: "4.8", accent: true },
          { label: "TIPO", value: "Museo de arte · Entrada libre" },
          { label: "HORARIO", value: "Mié–Sáb hasta 19:00" },
        ],
        description:
          "Parada clásica a pocos pasos, ideal para recorrer con calma y conversar entre salas.",
      },
    ],
  },
  {
    id: "day-02",
    dayNumber: 17,
    index: "02",
    dateLabel: "JUEVES 17 DIC",
    title: "Día libre",
    shortTitle: "Día libre",
    venueSubtitle: "Descanso o plan espontáneo",
    tag: "PAUSA",
    tagTone: "info",
    statusPill: "LIBRE",
    statusTone: "info",
    summary: "Pausa abierta en medio de la semana",
    isRest: true,
    restTag: "PAUSA",
    restMeta: "SIN HORARIOS FIJOS",
    restMessage:
      "Día abierto para descansar, hacer planes espontáneos o acomodar el concierto si coincide en estas fechas.",
  },
  {
    id: "day-03",
    dayNumber: 18,
    index: "03",
    dateLabel: "VIERNES 18 DIC",
    title: "Atardecer en las alturas y música chill",
    shortTitle: "Colpatria + Mad Radio",
    venueSubtitle: "Mirador PH + Bar / Estudio",
    tag: "TARDE / NOCHE",
    tagTone: "accent",
    statusPill: "NOCHE",
    statusTone: "accent",
    summary: "Mirador Colpatria PH + Mad Radio Bogotá",
    stops: [
      {
        name: "Mirador Edificio Colpatria PH",
        mapStopId: "colpatria",
        meta: [
          { label: "RATING", value: "4.7", accent: true },
          { label: "TIPO", value: "Mirador panorámico" },
          { label: "HORARIO", value: "Vie 17:00–21:00" },
        ],
        description:
          "Vista panorámica de la ciudad al atardecer desde uno de los puntos más emblemáticos del Centro Internacional.",
        callouts: [
          {
            tone: "info",
            kicker: "EXTRA DE DICIEMBRE // HELIPUERTO",
            body: "En temporada decembrina habilitan una pista de patinaje sobre hielo sintético en el helipuerto del mirador.",
          },
          {
            tone: "warning",
            kicker: "RECOMENDACIÓN DE CLIMA",
            body: "Llevar buena chaqueta abrigada porque el viento en la terraza pega fuerte al caer la tarde.",
          },
        ],
      },
      {
        name: "Mad Radio Bogotá",
        mapStopId: "mad-radio",
        meta: [
          { label: "RATING", value: "4.4", accent: true },
          { label: "TIPO", value: "Bar / Estudio" },
          { label: "HORARIO", value: "Mié–Sáb desde 20:00" },
        ],
        description:
          "Curaduría de electrónica y house en un formato bar-estudio perfecto para tomar algo, escuchar buena música y conversar cómodos.",
      },
    ],
  },
  {
    id: "day-04",
    dayNumber: 19,
    index: "04",
    dateLabel: "SÁBADO 19 DIC",
    title: "Libros, vinilos y noche de electrónica",
    shortTitle: "Tornamesa + Video Club",
    venueSubtitle: "Zona G / Av. Chile + Chapinero",
    tag: "VINILOS / CLUB",
    tagTone: "warning",
    statusPill: "CLUB",
    statusTone: "warning",
    summary: "Tornamesa + Video Club",
    hasTornamesaToggle: true,
    stops: [
      {
        name: "Video Club",
        mapStopId: "video-club",
        meta: [
          { label: "RATING", value: "4.3", accent: true },
          { label: "TIPO", value: "Club · 2 salas + terraza" },
          { label: "HORARIO", value: "Desde 21:00" },
        ],
        description:
          "Dos salas con electrónica, house e indie dance, más terraza al aire libre para salir a tomar aire entre sets.",
      },
    ],
  },
  {
    id: "day-05",
    dayNumber: 20,
    index: "05",
    dateLabel: "DOMINGO 20 DIC",
    title: "Día libre",
    shortTitle: "Domingo tranquilo",
    venueSubtitle: "Sin agenda fija",
    tag: "DESCANSO",
    tagTone: "info",
    statusPill: "LIBRE",
    statusTone: "info",
    summary: "Descanso sin afán después del sábado",
    isRest: true,
    restTag: "DESCANSO",
    restMeta: "RITMO TRANQUILO",
    restMessage:
      "Jornada tranquila para dormir hasta tarde, almorzar sin afán y recuperar fuerzas después del sábado.",
  },
  {
    id: "day-06",
    dayNumber: 21,
    index: "06",
    dateLabel: "LUNES 21 DIC",
    title: "Primera parada temática en la 8va Sur",
    shortTitle: "Universo de Alicia",
    venueSubtitle: "Calle 8 Sur // Reservar mesa",
    tag: "RESERVAR",
    tagTone: "danger",
    statusPill: "RESERVAR",
    statusTone: "danger",
    summary: "El universo de Alicia y su conejo",
    needsReservation: true,
    stops: [
      {
        name: "Restaurante El universo de Alicia y su conejo",
        mapStopId: "calle-8-sur",
        meta: [
          { label: "RATING", value: "4.9", accent: true },
          { label: "TIPO", value: "Restaurante temático" },
          { label: "HORARIO", value: "Desde 12:00" },
        ],
        description:
          "Ambientación completa en blanco y negro estilo libro ilustrado, cócteles de autor y carta variada para disfrutar sin prisa.",
        callouts: [
          {
            tone: "warning",
            kicker: "RESERVA PREVIA RECOMENDADA",
            body: "Conviene reservar mesa con anticipación, especialmente en la semana previa a Navidad.",
          },
        ],
      },
    ],
  },
  {
    id: "day-07",
    dayNumber: 22,
    index: "07",
    dateLabel: "MARTES 22 DIC",
    title: "Día libre",
    shortTitle: "Pausa en la semana",
    venueSubtitle: "Tarde abierta o café pendiente",
    tag: "PAUSA",
    tagTone: "info",
    statusPill: "LIBRE",
    statusTone: "info",
    summary: "Espacio libre antes de los días navideños",
    isRest: true,
    restTag: "PAUSA",
    restMeta: "TARDE ABIERTA",
    restMessage:
      "Espacio libre antes de los días navideños para bajar el ritmo o improvisar algún café pendiente.",
  },
  {
    id: "day-08",
    dayNumber: 23,
    index: "08",
    dateLabel: "MIÉRCOLES 23 DIC",
    title: "Cierre literario en la 8va Sur",
    shortTitle: "Universo del Principito",
    venueSubtitle: "Calle 8 Sur // Reservar mesa",
    tag: "RESERVAR",
    tagTone: "danger",
    statusPill: "RESERVAR",
    statusTone: "danger",
    summary: "El universo del principito",
    needsReservation: true,
    stops: [
      {
        name: "Restaurante el universo del principito",
        mapStopId: "calle-8-sur",
        meta: [
          { label: "RATING", value: "4.9", accent: true },
          { label: "TIPO", value: "Cocina ecléctica" },
          { label: "HORARIO", value: "Desde 12:00" },
        ],
        description:
          "Cierre acogedor de inspiración literaria con cocina internacional y asiática, pensado para fotos y sobremesa larga.",
        callouts: [
          {
            tone: "warning",
            kicker: "RESERVA PREVIA RECOMENDADA",
            body: "Asegurar mesa antes de ir para evitar esperas en víspera de Nochebuena.",
          },
        ],
      },
    ],
  },
];

const DAY_BY_NUMBER = new Map<number, DaySpec>(
  DAYS.map((day) => [day.dayNumber, day]),
);

function createIconSvg(kind: "plus" | "close" | "chevron" | "external"): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  if (kind === "chevron") {
    const polyline = document.createElementNS(SVG_NS, "polyline");
    polyline.setAttribute("points", "4 6 8 10 12 6");
    svg.appendChild(polyline);
    return svg;
  }

  if (kind === "external") {
    const box = document.createElementNS(SVG_NS, "polyline");
    box.setAttribute("points", "9 3 13 3 13 7");
    const line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", "7");
    line.setAttribute("y1", "9");
    line.setAttribute("x2", "13");
    line.setAttribute("y2", "3");
    const frame = document.createElementNS(SVG_NS, "path");
    frame.setAttribute("d", "M12 9.5V13H3V4H6.5");
    svg.appendChild(box);
    svg.appendChild(line);
    svg.appendChild(frame);
    return svg;
  }

  const lines: readonly [string, string, string, string][] =
    kind === "plus"
      ? [
          ["3", "8", "13", "8"],
          ["8", "3", "8", "13"],
        ]
      : [
          ["3.5", "3.5", "12.5", "12.5"],
          ["12.5", "3.5", "3.5", "12.5"],
        ];

  for (const [x1, y1, x2, y2] of lines) {
    const line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);
    svg.appendChild(line);
  }

  return svg;
}

function createBadge(text: string, tone?: StatusTone): HTMLSpanElement {
  const badge = document.createElement("span");
  badge.className = "cards-card__badge";
  if (tone) {
    badge.setAttribute("data-cards-status", tone);
  }
  badge.textContent = text;
  return badge;
}

function createStatusPill(text: string, tone: StatusTone): HTMLSpanElement {
  const pill = document.createElement("span");
  pill.className = "cards-card__status";
  pill.setAttribute("data-cards-status", tone);

  const dot = document.createElement("span");
  dot.className = "cards-status-dot";
  dot.setAttribute("aria-hidden", "true");

  const label = document.createElement("span");
  label.textContent = text;

  pill.appendChild(dot);
  pill.appendChild(label);
  return pill;
}

function createSummaryTag(text: string): HTMLSpanElement {
  const summary = document.createElement("span");
  summary.className = "cards-card__summary";
  summary.textContent = text;
  return summary;
}

function createCollapsibleSection(...children: HTMLElement[]): HTMLDivElement {
  const outer = document.createElement("div");
  outer.className = "cards-card__collapsible";

  const inner = document.createElement("div");
  inner.className = "cards-card__collapsible-inner";
  for (const child of children) {
    inner.appendChild(child);
  }

  outer.appendChild(inner);
  return outer;
}

interface CollapseHandle {
  button: HTMLButtonElement;
  setCollapsed: (collapsed: boolean) => void;
  isCollapsed: () => boolean;
}

function createCollapseTrigger(
  card: HTMLElement,
  collapsible: HTMLElement,
  title: string,
): CollapseHandle {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "cards-card__collapse";
  btn.appendChild(createIconSvg("chevron"));

  const applyState = (collapsed: boolean) => {
    if (collapsed) {
      card.setAttribute("data-cards-collapsed", "true");
    } else {
      card.removeAttribute("data-cards-collapsed");
    }
    collapsible.inert = collapsed;
    btn.setAttribute("aria-expanded", String(!collapsed));
    const label = collapsed ? `Expandir ${title}` : `Colapsar ${title}`;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  };

  applyState(false);

  btn.addEventListener("click", () => {
    const next = card.getAttribute("data-cards-collapsed") !== "true";
    applyState(next);
  });

  return {
    button: btn,
    setCollapsed: applyState,
    isCollapsed: () => card.getAttribute("data-cards-collapsed") === "true",
  };
}

function createExpandTrigger(
  label: string,
  onExpand: () => void,
): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "cards-card__expand";
  btn.setAttribute("aria-label", label);
  btn.setAttribute("title", label);
  btn.appendChild(createIconSvg("plus"));
  btn.addEventListener("click", onExpand);
  return btn;
}

function createHeaderActions(...buttons: HTMLElement[]): HTMLDivElement {
  const actions = document.createElement("div");
  actions.className = "cards-card__actions";
  for (const btn of buttons) {
    actions.appendChild(btn);
  }
  return actions;
}

function createHeaderTools(...items: HTMLElement[]): HTMLDivElement {
  const wrap = document.createElement("div");
  wrap.className = "cards-card__header-tools";
  for (const item of items) {
    wrap.appendChild(item);
  }
  return wrap;
}

function createCardHeader(
  kickerText: string,
  titleText: string,
  summary?: HTMLElement,
  trailing?: HTMLElement,
): HTMLElement {
  const header = document.createElement("header");
  header.className = "cards-card__header";

  const heading = document.createElement("div");
  heading.className = "cards-card__heading";

  const kicker = document.createElement("p");
  kicker.className = "cards-card__kicker";
  kicker.textContent = kickerText;

  const title = document.createElement("h2");
  title.className = "cards-card__title";
  title.textContent = titleText;

  heading.appendChild(kicker);
  heading.appendChild(title);
  header.appendChild(heading);

  if (summary) {
    header.appendChild(summary);
  }

  if (trailing) {
    header.appendChild(trailing);
  }
  return header;
}

function createFooter(leftText: string, rightText: string): HTMLElement {
  const footer = document.createElement("footer");
  footer.className = "cards-card__footer";

  const left = document.createElement("span");
  left.textContent = leftText;

  const right = document.createElement("span");
  right.textContent = rightText;

  footer.appendChild(left);
  footer.appendChild(right);
  return footer;
}

interface OverlayController {
  open: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void;
  close: () => void;
}

function createOverlayController(
  appRoot: HTMLElement,
  overlayRoot: HTMLElement,
  skipLink: HTMLElement | null,
): OverlayController {
  let activeTrigger: HTMLButtonElement | null = null;
  let keydownHandler: ((event: KeyboardEvent) => void) | null = null;

  const close = () => {
    if (keydownHandler) {
      document.removeEventListener("keydown", keydownHandler);
      keydownHandler = null;
    }

    overlayRoot.replaceChildren();
    appRoot.inert = false;
    if (skipLink) {
      skipLink.inert = false;
    }
    document.body.classList.remove("ori-overlay-open");

    if (activeTrigger) {
      const target = activeTrigger;
      activeTrigger = null;
      target.focus();
    }
  };

  const open = (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => {
    close();
    activeTrigger = trigger;

    const backdrop = document.createElement("div");
    backdrop.className = "cards-overlay-backdrop";

    const dialog = document.createElement("div");
    dialog.className = "cards-overlay-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "cards-overlay-title");
    dialog.setAttribute("data-cards-expanded", "true");
    dialog.tabIndex = -1;

    const header = document.createElement("header");
    header.className = "cards-overlay-dialog__header";

    const heading = document.createElement("div");
    heading.className = "cards-card__heading";

    const kicker = document.createElement("p");
    kicker.className = "cards-card__kicker";
    kicker.textContent = spec.kicker;

    const title = document.createElement("h2");
    title.id = "cards-overlay-title";
    title.className = "cards-card__title";
    title.textContent = spec.title;

    heading.appendChild(kicker);
    heading.appendChild(title);
    header.appendChild(heading);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "cards-card__expand";
    closeBtn.setAttribute("aria-label", `Cerrar vista ampliada de ${spec.title}`);
    closeBtn.setAttribute("title", "Cerrar (Esc)");
    closeBtn.appendChild(createIconSvg("close"));
    closeBtn.addEventListener("click", close);

    const actionWrap = createHeaderActions(closeBtn);
    const tools = spec.badge
      ? createHeaderTools(spec.badge, actionWrap)
      : createHeaderTools(actionWrap);
    header.appendChild(tools);

    const body = document.createElement("div");
    body.className = "cards-overlay-dialog__body";
    body.appendChild(spec.buildContent());

    const footer = document.createElement("footer");
    footer.className = "cards-overlay-dialog__footer";

    const footerLeft = document.createElement("span");
    footerLeft.textContent = spec.footerLeft;

    const footerRight = document.createElement("span");
    footerRight.textContent = "ESC O FONDO PARA CERRAR";

    footer.appendChild(footerLeft);
    footer.appendChild(footerRight);

    dialog.appendChild(header);
    dialog.appendChild(body);
    dialog.appendChild(footer);
    backdrop.appendChild(dialog);

    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) {
        close();
      }
    });

    keydownHandler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      spec.onKeyDown?.(event);
    };
    document.addEventListener("keydown", keydownHandler);

    overlayRoot.replaceChildren(backdrop);
    appRoot.inert = true;
    if (skipLink) {
      skipLink.inert = true;
    }
    document.body.classList.add("ori-overlay-open");

    closeBtn.focus();
  };

  return { open, close };
}

function createToggleGroup<T extends string>(
  label: string,
  options: readonly { value: T; label: string }[],
  initial: T,
  onChange: (value: T) => void,
): HTMLDivElement {
  const group = document.createElement("div");
  group.className = "ori-control-group";

  const labelEl = document.createElement("span");
  labelEl.className = "ori-control-label";
  labelEl.textContent = label;

  const row = document.createElement("div");
  row.className = "ori-button-row";

  const buttons = new Map<T, HTMLButtonElement>();

  const apply = (next: T) => {
    for (const [val, btn] of buttons) {
      btn.setAttribute("aria-pressed", String(val === next));
    }
    onChange(next);
  };

  for (const opt of options) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-button cards-button--sm";
    btn.textContent = opt.label;
    btn.setAttribute("aria-pressed", String(opt.value === initial));
    btn.addEventListener("click", () => apply(opt.value));
    buttons.set(opt.value, btn);
    row.appendChild(btn);
  }

  group.appendChild(labelEl);
  group.appendChild(row);
  return group;
}

function createCallout(spec: CalloutSpec): HTMLDivElement {
  const box = document.createElement("div");
  box.className = `cards-callout cards-callout--${spec.tone}`;

  const kicker = document.createElement("p");
  kicker.className = "cards-callout__kicker";
  kicker.textContent = spec.kicker;

  const body = document.createElement("p");
  body.className = "cards-callout__body";
  body.textContent = spec.body;

  box.appendChild(kicker);
  box.appendChild(body);
  return box;
}

function createMetaStrip(
  items: readonly MetaStripItem[],
  onViewMap: () => void,
): HTMLDivElement {
  const strip = document.createElement("div");
  strip.className = "cards-meta-strip";

  for (const entry of items) {
    const item = document.createElement("span");
    item.className = "cards-meta-strip__item";

    const label = document.createElement("span");
    label.className = "cards-meta-strip__label";
    label.textContent = entry.label;

    const value = document.createElement("span");
    value.className = entry.accent
      ? "cards-meta-strip__value cards-meta-strip__value--accent"
      : "cards-meta-strip__value";
    value.textContent = entry.value;

    item.appendChild(label);
    item.appendChild(value);
    strip.appendChild(item);
  }

  const action = document.createElement("button");
  action.type = "button";
  action.className = "cards-meta-strip__action";
  action.textContent = "Ver en mapa";
  action.addEventListener("click", onViewMap);
  strip.appendChild(action);

  return strip;
}

function buildStopBlock(
  stop: StopBlock,
  onFocusMap: (stopId: MapStopId) => void,
): HTMLDivElement {
  const nested = document.createElement("div");
  nested.className = "cards-step__nested";

  const header = document.createElement("div");
  header.className = "ori-stop__header";

  const title = document.createElement("h3");
  title.className = "ori-stop__title";
  title.textContent = stop.name;
  header.appendChild(title);

  const metaStrip = createMetaStrip(stop.meta, () => onFocusMap(stop.mapStopId));

  const note = document.createElement("p");
  note.className = "ori-stop__note cards-prose";
  note.textContent = stop.description;

  nested.appendChild(header);
  nested.appendChild(metaStrip);
  nested.appendChild(note);

  if (stop.callouts) {
    for (const callout of stop.callouts) {
      nested.appendChild(createCallout(callout));
    }
  }

  return nested;
}

function buildRestNoteBlock(
  tagText: string,
  message: string,
  metaText: string,
): HTMLDivElement {
  const note = document.createElement("div");
  note.className = "cards-note";

  const tag = document.createElement("span");
  tag.className = "cards-note__tag";
  tag.textContent = tagText;

  const text = document.createElement("p");
  text.className = "cards-note__text";
  text.textContent = message;

  const meta = document.createElement("span");
  meta.className = "cards-note__meta";
  meta.textContent = metaText;

  note.appendChild(tag);
  note.appendChild(text);
  note.appendChild(meta);
  return note;
}

function buildHeroCard(): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-hero cards-stack__fit";

  const body = document.createElement("div");
  body.className = "cards-card__body";

  const top = document.createElement("div");
  top.className = "cards-hero__top";

  const emblem = document.createElement("div");
  emblem.className = "cards-hero__emblem";
  const emblemImg = document.createElement("img");
  emblemImg.src = heroPortraitUrl;
  emblemImg.alt = "Portada del itinerario";
  emblemImg.decoding = "async";
  emblem.appendChild(emblemImg);

  const content = document.createElement("div");
  content.className = "cards-hero__content";

  const kicker = document.createElement("p");
  kicker.className = "cards-card__kicker";
  kicker.textContent = "BOGOTÁ // 16 AL 23 DE DICIEMBRE";

  const title = document.createElement("h1");
  title.className = "cards-hero__title";
  title.textContent = "Ruta Bogotá: Cultura, Música y Cafés";

  const subtitle = document.createElement("p");
  subtitle.className = "cards-card__subtitle cards-prose";
  subtitle.textContent =
    "Una semana intercalando recorridos históricos, miradores, vinilos, electrónica y cenas temáticas, dejando días libres en el medio para disfrutar cada plan sin afán.";

  const meta = document.createElement("div");
  meta.className = "cards-hero__meta";
  meta.appendChild(createBadge("8 DÍAS", "accent"));
  meta.appendChild(createBadge("5 JORNADAS", "success"));
  meta.appendChild(createBadge("3 DÍAS LIBRES", "info"));
  meta.appendChild(createBadge("5 SECTORES"));

  content.appendChild(kicker);
  content.appendChild(title);
  content.appendChild(subtitle);
  content.appendChild(meta);

  top.appendChild(emblem);
  top.appendChild(content);
  body.appendChild(top);

  const footer = createFooter("GUÍA DE VIAJE // BOGOTÁ", "16 - 23 DE DICIEMBRE");

  card.appendChild(body);
  card.appendChild(footer);
  return card;
}

function buildDossierContent(): HTMLDivElement {
  const wrap = document.createElement("div");
  wrap.className = "cards-stack";

  const grid = document.createElement("dl");
  grid.className = "cards-dossier__grid";

  const entries: readonly [string, string][] = [
    ["FECHAS", "16 dic -> 23 dic"],
    ["RITMO", "Planes + días libres intercalados"],
    ["AMBIENTE", "Arte, vinilos, electrónica y café"],
    ["RESERVAS", "2 restaurantes por agendar"],
    ["RECOMENDACIÓN", "Chaqueta abrigada para el mirador"],
    ["CIUDAD", "Bogotá D.C. (2.600 m)"],
  ];

  for (const [key, value] of entries) {
    const cell = document.createElement("div");
    cell.className = "cards-dossier__cell";

    const dt = document.createElement("dt");
    dt.className = "cards-dossier__key";
    dt.textContent = key;

    const dd = document.createElement("dd");
    dd.className = "cards-dossier__value";
    dd.textContent = value;

    cell.appendChild(dt);
    cell.appendChild(dd);
    grid.appendChild(cell);
  }

  const chips = document.createElement("ul");
  chips.className = "cards-chip-list";
  const zones = [
    "La Candelaria",
    "Centro",
    "Zona G / Av. Chile",
    "Chapinero",
    "Calle 8 Sur",
  ];
  for (const zone of zones) {
    const li = document.createElement("li");
    li.className = "cards-chip";
    li.textContent = zone;
    chips.appendChild(li);
  }

  wrap.appendChild(grid);
  wrap.appendChild(chips);
  return wrap;
}

function buildDossierCard(
  onExpand: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void,
): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-dossier cards-stack__fit";

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(buildDossierContent());

  const footer = createFooter("RESUMEN DEL PLAN", "5 SECTORES DE BOGOTÁ");
  const collapsible = createCollapsibleSection(body, footer);
  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Detalles del recorrido",
  );

  const expandBtn = createExpandTrigger("Ampliar Detalles del recorrido", () => {
    onExpand(
      {
        kicker: "RESUMEN DEL PLAN",
        title: "Detalles del recorrido",
        badge: createBadge("GUÍA", "accent"),
        footerLeft: "RESUMEN DEL PLAN // 5 SECTORES",
        buildContent: buildDossierContent,
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "RESUMEN DEL PLAN",
    "Detalles del recorrido",
    createSummaryTag("16-23 dic | 5 sectores | 2 reservas"),
    createHeaderTools(
      createBadge("GUÍA", "accent"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return card;
}

function buildOsmEmbedUrl(lat: number, lon: number): string {
  const dLon = 0.006;
  const dLat = 0.004;
  const left = (lon - dLon).toFixed(4);
  const bottom = (lat - dLat).toFixed(4);
  const right = (lon + dLon).toFixed(4);
  const top = (lat + dLat).toFixed(4);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat.toFixed(4)}%2C${lon.toFixed(4)}`;
}

function buildGoogleMapsUrl(lat: number, lon: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(4)},${lon.toFixed(4)}`;
}

function formatCoords(lat: number, lon: number): string {
  return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
}

interface MapCardController {
  element: HTMLElement;
  collapse: CollapseHandle;
  selectStop: (stopId: MapStopId) => void;
}

function buildMapContent(
  initialStopId: MapStopId,
  onSelectChange?: (stopId: MapStopId) => void,
): { container: HTMLDivElement; applyStop: (stopId: MapStopId) => void } {
  const container = document.createElement("div");
  container.className = "cards-stack";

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
  const extText = document.createElement("span");
  extText.textContent = "Abrir en Google Maps";
  external.appendChild(extText);
  external.appendChild(createIconSvg("external"));

  mapHeader.appendChild(meta);
  mapHeader.appendChild(external);

  const frame = document.createElement("div");
  frame.className = "cards-map__frame";

  const iframe = document.createElement("iframe");
  iframe.className = "cards-map__embed";
  iframe.loading = "lazy";
  iframe.referrerPolicy = "no-referrer";
  iframe.setAttribute("data-cards-map-filter", "adaptive");
  frame.appendChild(iframe);

  const waypointsList = document.createElement("ul");
  waypointsList.className = "cards-map__waypoints";
  waypointsList.setAttribute("aria-label", "Paradas del recorrido");

  const buttons = new Map<MapStopId, HTMLButtonElement>();

  const applyStop = (stopId: MapStopId) => {
    const wp =
      MAP_WAYPOINTS.find((item) => item.id === stopId) ?? MAP_WAYPOINTS[0];
    if (!wp) {
      return;
    }

    place.textContent = `${wp.name} · ${wp.sector}`;
    coords.textContent = formatCoords(wp.lat, wp.lon);
    external.href = buildGoogleMapsUrl(wp.lat, wp.lon);
    iframe.title = `Mapa de ${wp.name} en ${wp.sector}`;
    iframe.src = buildOsmEmbedUrl(wp.lat, wp.lon);

    for (const [id, btn] of buttons) {
      const selected = id === wp.id;
      btn.setAttribute("aria-pressed", String(selected));
      if (selected) {
        btn.setAttribute("data-selected", "true");
      } else {
        btn.removeAttribute("data-selected");
      }
    }
  };

  for (const wp of MAP_WAYPOINTS) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-map__waypoint";

    const idx = document.createElement("span");
    idx.className = "cards-map__waypoint-index";
    idx.textContent = wp.index;

    const label = document.createElement("span");
    label.textContent = wp.name;

    btn.appendChild(idx);
    btn.appendChild(label);
    btn.addEventListener("click", () => {
      applyStop(wp.id);
      onSelectChange?.(wp.id);
    });

    buttons.set(wp.id, btn);
    li.appendChild(btn);
    waypointsList.appendChild(li);
  }

  applyStop(initialStopId);

  container.appendChild(mapHeader);
  container.appendChild(frame);
  container.appendChild(waypointsList);
  return { container, applyStop };
}

function buildMapCard(
  onExpand: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void,
): MapCardController {
  const card = document.createElement("article");
  card.id = "route-map";
  card.className = "cards-card cards-map cards-stack__fit";

  let currentStopId: MapStopId = MAP_WAYPOINTS[0]?.id ?? "candelaria-botero";

  const mainView = buildMapContent(currentStopId, (nextId) => {
    currentStopId = nextId;
  });

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(mainView.container);

  const footer = createFooter("UBICACIONES // BOGOTÁ", "7 PARADAS EN RUTA");
  const collapsible = createCollapsibleSection(body, footer);
  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Mapa de sectores y paradas",
  );

  const expandBtn = createExpandTrigger(
    "Ampliar Mapa de sectores y paradas",
    () => {
      onExpand(
        {
          kicker: "UBICACIONES // BOGOTÁ",
          title: "Mapa de sectores y paradas",
          badge: createBadge("7 PARADAS", "accent"),
          footerLeft: "UBICACIONES // OPENSTREETMAP + GOOGLE MAPS",
          buildContent: () =>
            buildMapContent(currentStopId, (nextId) => {
              currentStopId = nextId;
              mainView.applyStop(nextId);
            }).container,
        },
        expandBtn,
      );
    },
  );

  const header = createCardHeader(
    "UBICACIONES // BOGOTÁ",
    "Mapa de sectores y paradas",
    createSummaryTag("7 paradas | Centro, Chapinero y 8va Sur"),
    createHeaderTools(
      createBadge("7 PARADAS", "accent"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);

  return {
    element: card,
    collapse,
    selectStop: (stopId: MapStopId) => {
      currentStopId = stopId;
      mainView.applyStop(stopId);
    },
  };
}

function openGalleryLightbox(
  items: readonly GalleryItem[],
  startIndex: number,
  trigger: HTMLButtonElement,
  onExpand: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void,
): void {
  let index = startIndex;

  const figure = document.createElement("figure");
  figure.className = "cards-lightbox__figure";

  const img = document.createElement("img");
  img.className = "cards-lightbox__img";
  img.decoding = "async";

  const caption = document.createElement("figcaption");
  caption.className = "cards-lightbox__caption";

  const captionTitle = document.createElement("p");
  captionTitle.className = "cards-lightbox__title";

  const captionMeta = document.createElement("p");
  captionMeta.className = "cards-lightbox__meta";

  caption.appendChild(captionTitle);
  caption.appendChild(captionMeta);

  const nav = document.createElement("div");
  nav.className = "ori-lightbox-nav";

  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.className = "cards-button cards-button--sm";
  prevBtn.textContent = "Anterior";

  const counter = document.createElement("span");
  counter.className = "ori-lightbox-counter";

  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "cards-button cards-button--sm";
  nextBtn.textContent = "Siguiente";

  const renderItem = (nextIndex: number) => {
    const total = items.length;
    index = ((nextIndex % total) + total) % total;
    const item = items[index];
    if (!item) {
      return;
    }
    img.src = item.src;
    img.alt = item.alt;
    captionTitle.textContent = `${item.title} — ${item.subtitle}`;
    captionMeta.textContent = `${item.sector} · ${item.dayLabel}`;
    counter.textContent = `${item.index} / 0${total}`;
  };

  prevBtn.addEventListener("click", () => renderItem(index - 1));
  nextBtn.addEventListener("click", () => renderItem(index + 1));

  nav.appendChild(prevBtn);
  nav.appendChild(counter);
  nav.appendChild(nextBtn);

  figure.appendChild(img);
  figure.appendChild(caption);
  figure.appendChild(nav);

  renderItem(startIndex);

  const initialItem = items[startIndex] ?? items[0];

  onExpand(
    {
      kicker: "POSTALES DEL RECORRIDO",
      title: initialItem ? initialItem.title : "Postales del recorrido",
      badge: createBadge("6 POSTALES", "accent"),
      footerLeft: "FLECHAS IZQUIERDA / DERECHA PARA NAVEGAR",
      buildContent: () => figure,
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          renderItem(index - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          renderItem(index + 1);
        }
      },
    },
    trigger,
  );
}

function buildGalleryGrid(
  onExpand: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void,
): HTMLDivElement {
  const grid = document.createElement("div");
  grid.className = "cards-gallery__grid";

  GALLERY_ITEMS.forEach((photo, idx) => {
    const item = document.createElement("figure");
    item.className = "cards-gallery__item";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "cards-gallery__trigger";
    trigger.setAttribute("aria-label", `Abrir postal: ${photo.title}`);

    const img = document.createElement("img");
    img.className = "cards-gallery__media";
    img.src = photo.src;
    img.alt = photo.alt;
    img.loading = "lazy";
    img.decoding = "async";

    const caption = document.createElement("figcaption");
    caption.className = "cards-gallery__caption";

    const title = document.createElement("p");
    title.className = "cards-gallery__title";
    title.textContent = photo.title;

    const meta = document.createElement("p");
    meta.className = "cards-gallery__meta";
    meta.textContent = `${photo.dayLabel} · ${photo.sector}`;

    caption.appendChild(title);
    caption.appendChild(meta);

    trigger.appendChild(img);
    trigger.appendChild(caption);
    trigger.addEventListener("click", () => {
      openGalleryLightbox(GALLERY_ITEMS, idx, trigger, onExpand);
    });

    item.appendChild(trigger);
    grid.appendChild(item);
  });

  return grid;
}

function buildGalleryCard(
  onExpand: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void,
): HTMLElement {
  const card = document.createElement("article");
  card.id = "route-gallery";
  card.className = "cards-card cards-gallery cards-stack__fit";

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(buildGalleryGrid(onExpand));

  const footer = createFooter("POSTALES // BOGOTÁ", "TOCA CUALQUIER POSTAL PARA AMPLIAR");
  const collapsible = createCollapsibleSection(body, footer);
  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Postales del recorrido",
  );

  const expandBtn = createExpandTrigger("Ampliar Postales del recorrido", () => {
    onExpand(
      {
        kicker: "POSTALES // BOGOTÁ",
        title: "Postales del recorrido",
        badge: createBadge("6 POSTALES", "accent"),
        footerLeft: "POSTALES DEL RECORRIDO // 6 ESCENAS",
        buildContent: () => buildGalleryGrid(onExpand),
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "POSTALES // BOGOTÁ",
    "Postales del recorrido",
    createSummaryTag("6 escenas ilustradas de la semana"),
    createHeaderTools(
      createBadge("6 POSTALES", "accent"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return card;
}

function buildDayCard(
  day: DaySpec,
  getTornamesa: () => TornamesaId,
  setTornamesa: (next: TornamesaId) => void,
  onFocusMap: (stopId: MapStopId) => void,
  onExpand: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void,
): { element: HTMLElement; collapse: CollapseHandle } {
  const card = document.createElement("article");
  card.id = day.id;
  card.className = "cards-card cards-step cards-stack__fit";

  const buildDayBodyContent = (): HTMLDivElement => {
    const container = document.createElement("div");
    container.className = "cards-stack";

    if (day.restMessage) {
      container.appendChild(
        buildRestNoteBlock(
          day.restTag ?? "PAUSA",
          day.restMessage,
          day.restMeta ?? "DÍA LIBRE",
        ),
      );
      return container;
    }

    if (day.hasTornamesaToggle) {
      const choiceGrid = document.createElement("div");
      choiceGrid.className = "cards-choice-grid";
      choiceGrid.setAttribute("role", "group");
      choiceGrid.setAttribute("aria-label", "Seleccionar sede de Tornamesa");

      const detailHost = document.createElement("div");
      const buttons = new Map<TornamesaId, HTMLButtonElement>();

      const renderSelected = (selected: TornamesaId) => {
        for (const [id, btn] of buttons) {
          btn.setAttribute("aria-pressed", String(id === selected));
        }
        detailHost.replaceChildren(
          buildStopBlock(TORNAMESA_OPTIONS[selected].stop, onFocusMap),
        );
      };

      for (const id of ["zona-g", "av-chile"] as const) {
        const opt = TORNAMESA_OPTIONS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cards-choice";

        const optTitle = document.createElement("span");
        optTitle.className = "cards-choice__title";
        optTitle.textContent = opt.title;

        const optMeta = document.createElement("span");
        optMeta.className = "cards-choice__meta";
        optMeta.textContent = opt.meta;

        btn.appendChild(optTitle);
        btn.appendChild(optMeta);
        btn.addEventListener("click", () => {
          setTornamesa(id);
          renderSelected(id);
        });
        buttons.set(id, btn);
        choiceGrid.appendChild(btn);
      }

      renderSelected(getTornamesa());
      container.appendChild(choiceGrid);
      container.appendChild(detailHost);
    }

    if (day.stops) {
      for (const stop of day.stops) {
        container.appendChild(buildStopBlock(stop, onFocusMap));
      }
    }

    return container;
  };

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(buildDayBodyContent());

  const footer = createFooter(
    `DÍA ${day.index} // ${day.dateLabel}`,
    day.venueSubtitle,
  );
  const collapsible = createCollapsibleSection(body, footer);
  const collapse = createCollapseTrigger(
    card,
    collapsible,
    `Día ${day.index}: ${day.title}`,
  );

  const expandBtn = createExpandTrigger(
    `Ampliar Día ${day.index}: ${day.title}`,
    () => {
      onExpand(
        {
          kicker: `DÍA ${day.index} // ${day.dateLabel}`,
          title: day.title,
          badge: createBadge(day.tag, day.tagTone),
          footerLeft: `DÍA ${day.index} // ${day.dateLabel}`,
          buildContent: buildDayBodyContent,
        },
        expandBtn,
      );
    },
  );

  const header = createCardHeader(
    `DÍA ${day.index} // ${day.dateLabel}`,
    day.title,
    createSummaryTag(day.summary),
    createHeaderTools(
      createBadge(day.tag, day.tagTone),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return { element: card, collapse };
}

function buildCalibrationCard(): HTMLElement {
  const card = document.createElement("article");
  card.id = "calibration";
  card.className = "cards-card cards-step cards-stack__fit";

  const body = document.createElement("div");
  body.className = "cards-card__body";

  const fields = document.createElement("div");
  fields.className = "cards-step__fields";

  const textQuestions: readonly { id: string; label: string; placeholder: string }[] = [
    {
      id: "cal-concierto",
      label: "1. Fecha y lugar del concierto",
      placeholder: "Ej. Jueves 17 — para acomodar el día libre",
    },
    {
      id: "cal-salida",
      label: "2. Último día en Bogotá / vuelo de regreso",
      placeholder: "Ej. Jueves 24 en la tarde",
    },
    {
      id: "cal-horarios",
      label: "3. Horarios disponibles entre semana",
      placeholder: "Ej. Tardes y noches libres, o salida después de las 17:00",
    },
  ];

  for (const q of textQuestions) {
    const field = document.createElement("div");
    field.className = "cards-field";

    const label = document.createElement("label");
    label.className = "cards-label";
    label.htmlFor = q.id;
    label.textContent = q.label;

    const input = document.createElement("input");
    input.id = q.id;
    input.type = "text";
    input.className = "cards-input";
    input.placeholder = q.placeholder;

    field.appendChild(label);
    field.appendChild(input);
    fields.appendChild(field);
  }

  const choiceField = document.createElement("div");
  choiceField.className = "cards-field";

  const choiceLabel = document.createElement("span");
  choiceLabel.className = "cards-label";
  choiceLabel.textContent = "4. Plan en la Calle 8 Sur";

  const choiceGrid = document.createElement("div");
  choiceGrid.className = "cards-choice-grid";
  choiceGrid.setAttribute("role", "group");
  choiceGrid.setAttribute("aria-label", "Preferencia para Calle 8 Sur");

  let calle8Mode: Calle8Mode = "ambos";
  const modeButtons = new Map<Calle8Mode, HTMLButtonElement>();
  const modeReadout = document.createElement("p");
  modeReadout.className = "ori-stop__note cards-prose";

  const applyMode = (next: Calle8Mode) => {
    calle8Mode = next;
    for (const [id, btn] of modeButtons) {
      btn.setAttribute("aria-pressed", String(id === calle8Mode));
    }
    modeReadout.textContent =
      calle8Mode === "ambos"
        ? "Plan seleccionado: Alicia el lunes 21 y El Principito el miércoles 23, con el martes 22 libre en el medio."
        : "Plan seleccionado: elegir uno de los dos restaurantes y aprovechar el otro día para un plan al aire libre.";
  };

  const calle8Options: readonly { id: Calle8Mode; title: string; meta: string }[] = [
    {
      id: "ambos",
      title: "Los dos restaurantes en días separados",
      meta: "Alicia (Lun 21) + día libre + Principito (Mié 23)",
    },
    {
      id: "uno-outdoor",
      title: "Elegir uno + sumar un plan al aire libre",
      meta: "Deja un día abierto para caminata o parque",
    },
  ];

  for (const opt of calle8Options) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-choice";

    const title = document.createElement("span");
    title.className = "cards-choice__title";
    title.textContent = opt.title;

    const meta = document.createElement("span");
    meta.className = "cards-choice__meta";
    meta.textContent = opt.meta;

    btn.appendChild(title);
    btn.appendChild(meta);
    btn.addEventListener("click", () => applyMode(opt.id));
    modeButtons.set(opt.id, btn);
    choiceGrid.appendChild(btn);
  }

  applyMode("ambos");

  choiceField.appendChild(choiceLabel);
  choiceField.appendChild(choiceGrid);
  choiceField.appendChild(modeReadout);

  body.appendChild(fields);
  body.appendChild(choiceField);

  const footer = createFooter("NOTAS COMPARTIDAS", "DETALLES POR CONFIRMAR");
  const collapsible = createCollapsibleSection(body, footer);
  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Detalles por coordinar",
  );

  const header = createCardHeader(
    "POR COORDINAR // DETALLES ABIERTOS",
    "Detalles por coordinar",
    createSummaryTag("Concierto, regreso, horarios y Calle 8 Sur"),
    createHeaderTools(
      createBadge("FLEXIBLE", "info"),
      createHeaderActions(collapse.button),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return card;
}

interface CalendarController {
  element: HTMLElement;
  setActiveDay: (dayId: string) => void;
}

function buildCalendarContent(
  onSelectDay: (dayId: string) => void,
  activeDayId: () => string,
  registerDayButton?: (dayId: string, button: HTMLButtonElement) => void,
): HTMLDivElement {
  const wrap = document.createElement("div");
  wrap.className = "cards-stack";

  const calHeader = document.createElement("div");
  calHeader.className = "cards-calendar__header";

  const month = document.createElement("p");
  month.className = "cards-calendar__month";
  month.textContent = "Diciembre 2026";

  const range = document.createElement("span");
  range.className = "cards-calendar__range";
  range.textContent = "16 - 23 DIC";

  calHeader.appendChild(month);
  calHeader.appendChild(range);

  const weekdaysRow = document.createElement("div");
  weekdaysRow.className = "cards-calendar__weekdays";
  weekdaysRow.setAttribute("aria-hidden", "true");

  const weekdays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  for (const wd of weekdays) {
    const cell = document.createElement("span");
    cell.className = "cards-calendar__weekday";
    cell.textContent = wd;
    weekdaysRow.appendChild(cell);
  }

  const grid = document.createElement("div");
  grid.className = "cards-calendar__grid";
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "Calendario de diciembre 2026");

  // Dec 1, 2026 is Tuesday -> 1 leading outside-month cell (Nov 30)
  const leadingOutside = [30];
  for (const num of leadingOutside) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-calendar__day";
    btn.setAttribute("data-cards-day", "outside");
    btn.disabled = true;
    btn.textContent = String(num);
    grid.appendChild(btn);
  }

  for (let dayNum = 1; dayNum <= 31; dayNum += 1) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-calendar__day";

    const numSpan = document.createElement("span");
    numSpan.textContent = String(dayNum);
    btn.appendChild(numSpan);

    const daySpec = DAY_BY_NUMBER.get(dayNum);
    if (daySpec) {
      const baseState = daySpec.isRest ? "rest" : "active";
      const isSelected = daySpec.id === activeDayId();
      btn.setAttribute("data-cards-day", isSelected ? "selected" : baseState);
      btn.setAttribute("aria-pressed", String(isSelected));
      btn.setAttribute(
        "aria-label",
        `${dayNum} de diciembre: ${daySpec.shortTitle}`,
      );

      if (daySpec.needsReservation) {
        const dots = document.createElement("span");
        dots.className = "cards-calendar__dots";
        dots.setAttribute("aria-hidden", "true");

        const dot = document.createElement("span");
        dot.className = "cards-calendar__dot";
        dot.setAttribute("data-cards-status", "warning");
        dots.appendChild(dot);
        btn.appendChild(dots);
      }

      btn.addEventListener("click", () => onSelectDay(daySpec.id));
      registerDayButton?.(daySpec.id, btn);
    } else {
      btn.disabled = true;
      btn.setAttribute("aria-label", `${dayNum} de diciembre`);
    }

    grid.appendChild(btn);
  }

  // Dec 31, 2026 is Thursday -> 3 trailing outside-month cells (Jan 1, 2, 3)
  const trailingOutside = [1, 2, 3];
  for (const num of trailingOutside) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-calendar__day";
    btn.setAttribute("data-cards-day", "outside");
    btn.disabled = true;
    btn.textContent = String(num);
    grid.appendChild(btn);
  }

  const legend = document.createElement("div");
  legend.className = "cards-calendar__legend";

  const legendItems: readonly { swatchClass: string; label: string; isDot?: boolean }[] = [
    { swatchClass: "cards-calendar__swatch cards-calendar__swatch--active", label: "Con plan" },
    { swatchClass: "cards-calendar__swatch cards-calendar__swatch--rest", label: "Día libre" },
    { swatchClass: "cards-calendar__dot", label: "Reserva previa", isDot: true },
  ];

  for (const entry of legendItems) {
    const item = document.createElement("span");
    item.className = "cards-calendar__legend-item";

    const swatch = document.createElement("span");
    swatch.className = entry.swatchClass;
    swatch.setAttribute("aria-hidden", "true");
    if (entry.isDot) {
      swatch.setAttribute("data-cards-status", "warning");
    }

    const text = document.createElement("span");
    text.textContent = entry.label;

    item.appendChild(swatch);
    item.appendChild(text);
    legend.appendChild(item);
  }

  wrap.appendChild(calHeader);
  wrap.appendChild(weekdaysRow);
  wrap.appendChild(grid);
  wrap.appendChild(legend);
  return wrap;
}

function buildCalendarCard(
  onSelectDay: (dayId: string) => void,
  activeDayId: () => string,
  onExpand: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void,
): CalendarController {
  const card = document.createElement("article");
  card.className = "cards-card cards-calendar cards-stack__fit";

  const dayButtons = new Map<string, HTMLButtonElement>();

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(
    buildCalendarContent(onSelectDay, activeDayId, (dayId, button) => {
      dayButtons.set(dayId, button);
    }),
  );

  const footer = createFooter("DICIEMBRE 2026 // AGENDA", "5 PLANES · 3 LIBRES");
  const collapsible = createCollapsibleSection(body, footer);
  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Diciembre 2026 // Agenda",
  );

  const expandBtn = createExpandTrigger("Ampliar Diciembre 2026 // Agenda", () => {
    onExpand(
      {
        kicker: "DICIEMBRE 2026 // AGENDA",
        title: "Calendario del recorrido",
        badge: createBadge("16 - 23 DIC", "accent"),
        footerLeft: "DICIEMBRE 2026 // TOCA UN DÍA PARA IR DIRECTO",
        buildContent: () => buildCalendarContent(onSelectDay, activeDayId),
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "DICIEMBRE 2026 // AGENDA",
    "Calendario del recorrido",
    createSummaryTag("16-23 dic | 2 reservas previas"),
    createHeaderTools(
      createBadge("16 - 23 DIC", "accent"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);

  return {
    element: card,
    setActiveDay: (selectedId: string) => {
      for (const day of DAYS) {
        const btn = dayButtons.get(day.id);
        if (!btn) {
          continue;
        }
        const isSelected = day.id === selectedId;
        const baseState = day.isRest ? "rest" : "active";
        btn.setAttribute("data-cards-day", isSelected ? "selected" : baseState);
        btn.setAttribute("aria-pressed", String(isSelected));
      }
    },
  };
}

function buildTimelineList(
  onSelectDay: (dayId: string) => void,
  activeDayId: () => string,
  registerRow?: (dayId: string, row: HTMLLIElement) => void,
): HTMLUListElement {
  const list = document.createElement("ul");
  list.className = "cards-list__items";
  list.setAttribute("data-cards-scroll", "internal");

  for (const day of DAYS) {
    const row = document.createElement("li");
    row.className = "cards-list__row cards-list__row--interactive";
    row.tabIndex = 0;
    if (day.id === activeDayId()) {
      row.setAttribute("data-active", "true");
    }

    const lead = document.createElement("span");
    lead.className = "cards-list__lead";
    lead.textContent = day.index;

    const main = document.createElement("div");
    main.className = "cards-list__main";

    const title = document.createElement("p");
    title.className = "cards-list__title";
    title.textContent = day.shortTitle;

    const meta = document.createElement("p");
    meta.className = "cards-list__meta";
    meta.textContent = day.venueSubtitle;

    main.appendChild(title);
    main.appendChild(meta);

    const trail = document.createElement("div");
    trail.className = "cards-list__trail";
    trail.appendChild(createStatusPill(day.statusPill, day.statusTone));

    const dateTag = document.createElement("span");
    dateTag.className = "cards-list__time";
    dateTag.textContent = day.dateLabel.replace(" DIC", "");
    trail.appendChild(dateTag);

    row.appendChild(lead);
    row.appendChild(main);
    row.appendChild(trail);

    const activate = () => onSelectDay(day.id);
    row.addEventListener("click", activate);
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });

    registerRow?.(day.id, row);
    list.appendChild(row);
  }

  return list;
}

function buildTimelineCard(
  onSelectDay: (dayId: string) => void,
  activeDayId: () => string,
  registerRow: (dayId: string, row: HTMLLIElement) => void,
  onExpand: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void,
): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-list cards-stack__fill";

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(buildTimelineList(onSelectDay, activeDayId, registerRow));

  const footer = createFooter("MAPA DE DÍAS", "16 - 23 DE DICIEMBRE");
  const collapsible = createCollapsibleSection(body, footer);
  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Agenda 16 - 23 Dic",
  );

  const expandBtn = createExpandTrigger("Ampliar Agenda 16 - 23 Dic", () => {
    onExpand(
      {
        kicker: "MAPA DE DÍAS // 8 JORNADAS",
        title: "Agenda 16 - 23 Dic",
        badge: createBadge("8 DÍAS", "accent"),
        footerLeft: "MAPA DE DÍAS // 16 - 23 DE DICIEMBRE",
        buildContent: () => buildTimelineList(onSelectDay, activeDayId),
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "MAPA DE DÍAS // 8 JORNADAS",
    "Agenda 16 - 23 Dic",
    createSummaryTag("Toca cualquier día para ir directo"),
    createHeaderTools(
      createBadge("8 DÍAS", "accent"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return card;
}

function bootstrap(): void {
  const appRoot = document.getElementById("app");
  const overlayRoot = document.getElementById("overlay-root");
  const skipLink = document.getElementById("skip-link");

  if (!appRoot || !overlayRoot) {
    return;
  }

  const rootEl = document.documentElement;
  const overlay = createOverlayController(appRoot, overlayRoot, skipLink);

  let selectedTornamesa: TornamesaId = "zona-g";
  let activeDayId = DAYS[0]?.id ?? "day-01";
  const dayHandles = new Map<
    string,
    { element: HTMLElement; collapse: CollapseHandle }
  >();
  const timelineRows = new Map<string, HTMLLIElement>();
  let calendarController: CalendarController | null = null;

  const mapCard = buildMapCard(overlay.open);

  const focusMapStop = (stopId: MapStopId) => {
    overlay.close();
    mapCard.selectStop(stopId);
    if (mapCard.collapse.isCollapsed()) {
      mapCard.collapse.setCollapsed(false);
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mapCard.element.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  };

  const setActiveDayUI = (dayId: string) => {
    activeDayId = dayId;
    for (const [id, row] of timelineRows) {
      if (id === dayId) {
        row.setAttribute("data-active", "true");
      } else {
        row.removeAttribute("data-active");
      }
    }
    calendarController?.setActiveDay(dayId);
  };

  const selectDay = (dayId: string) => {
    overlay.close();
    setActiveDayUI(dayId);
    const target = dayHandles.get(dayId);
    if (!target) {
      return;
    }
    if (target.collapse.isCollapsed()) {
      target.collapse.setCollapsed(false);
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.element.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  };

  // Minimal top bar
  const topbar = document.createElement("header");
  topbar.className = "cards-surface ori-topbar";

  const brand = document.createElement("div");
  brand.className = "ori-topbar__brand";

  const wordmark = document.createElement("p");
  wordmark.className = "ori-topbar__wordmark";
  wordmark.textContent = "BOGOTÁ // 16 - 23 DIC";

  brand.appendChild(wordmark);

  const controls = document.createElement("div");
  controls.className = "ori-topbar__controls";

  controls.appendChild(
    createToggleGroup("Tema", THEMES, "dark", (theme) => {
      rootEl.setAttribute("data-cards-theme", theme);
    }),
  );

  const batchGroup = document.createElement("div");
  batchGroup.className = "ori-control-group";

  const batchRow = document.createElement("div");
  batchRow.className = "ori-button-row";

  const expandAllBtn = document.createElement("button");
  expandAllBtn.type = "button";
  expandAllBtn.className = "cards-button cards-button--sm";
  expandAllBtn.textContent = "Expandir todo";
  expandAllBtn.addEventListener("click", () => {
    for (const handle of dayHandles.values()) {
      handle.collapse.setCollapsed(false);
    }
  });

  const collapseAllBtn = document.createElement("button");
  collapseAllBtn.type = "button";
  collapseAllBtn.className = "cards-button cards-button--sm";
  collapseAllBtn.textContent = "Colapsar todo";
  collapseAllBtn.addEventListener("click", () => {
    for (const handle of dayHandles.values()) {
      handle.collapse.setCollapsed(true);
    }
  });

  batchRow.appendChild(expandAllBtn);
  batchRow.appendChild(collapseAllBtn);
  batchGroup.appendChild(batchRow);
  controls.appendChild(batchGroup);

  topbar.appendChild(brand);
  topbar.appendChild(controls);

  // Primary & Secondary Workspace
  const workspace = document.createElement("main");
  workspace.id = "workspace";
  workspace.className = "cards-workspace";

  const primary = document.createElement("section");
  primary.className = "cards-workspace__primary cards-stack";
  primary.setAttribute("aria-label", "Itinerario día por día");

  primary.appendChild(buildHeroCard());
  primary.appendChild(buildDossierCard(overlay.open));
  primary.appendChild(mapCard.element);
  primary.appendChild(buildGalleryCard(overlay.open));

  for (const day of DAYS) {
    const handle = buildDayCard(
      day,
      () => selectedTornamesa,
      (next) => {
        selectedTornamesa = next;
      },
      focusMapStop,
      overlay.open,
    );
    dayHandles.set(day.id, handle);
    primary.appendChild(handle.element);
  }

  primary.appendChild(buildCalibrationCard());

  const secondary = document.createElement("aside");
  secondary.className = "cards-workspace__secondary cards-stack";
  secondary.setAttribute("aria-label", "Calendario y agenda de días");

  calendarController = buildCalendarCard(
    selectDay,
    () => activeDayId,
    overlay.open,
  );
  secondary.appendChild(calendarController.element);
  secondary.appendChild(
    buildTimelineCard(
      selectDay,
      () => activeDayId,
      (dayId, row) => {
        timelineRows.set(dayId, row);
      },
      overlay.open,
    ),
  );

  workspace.appendChild(primary);
  workspace.appendChild(secondary);

  appRoot.replaceChildren(topbar, workspace);
}

bootstrap();
