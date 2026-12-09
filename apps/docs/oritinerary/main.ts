import "@cards/css";
import "./style.css";

type ThemeName = "dark" | "light";
type StatusTone = "accent" | "success" | "warning" | "danger" | "info";
type TornamesaId = "zona-g" | "av-chile";
type Calle8Mode = "ambos" | "uno-outdoor";

interface ExpandedCardSpec {
  kicker: string;
  title: string;
  badge?: HTMLElement;
  footerLeft: string;
  buildContent: () => HTMLElement;
}

interface StopBlock {
  name: string;
  badges: readonly { label: string; tone?: StatusTone }[];
  description: string;
}

interface DaySpec {
  id: string;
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
  restMessage?: string;
  stops?: readonly StopBlock[];
  hasTornamesaToggle?: boolean;
}

const SVG_NS = "http://www.w3.org/2000/svg";

const THEMES: readonly { value: ThemeName; label: string }[] = [
  { value: "dark", label: "Oscuro" },
  { value: "light", label: "Claro" },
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
      badges: [
        { label: "4.8", tone: "success" },
        { label: "LIBRERÍA + VINILOS + CAFÉ", tone: "accent" },
        { label: "HASTA 19:00" },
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
      badges: [
        { label: "4.8", tone: "success" },
        { label: "LIBRERÍA + VINILOS", tone: "accent" },
        { label: "SECTOR 72" },
        { label: "HASTA 19:00" },
      ],
      description:
        "Alternativa en el sector de la 72 con la misma mezcla de libros, música y café si queda mejor por ruta.",
    },
  },
};

const DAYS: readonly DaySpec[] = [
  {
    id: "day-01",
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
        badges: [
          { label: "RECORRIDO" },
          { label: "ENTRADA LIBRE", tone: "success" },
        ],
        description:
          "Caminata tranquila entre arquitectura colonial, murales y cafés independientes para arrancar la semana con la esencia clásica de Bogotá.",
      },
      {
        name: "Museo Botero",
        badges: [
          { label: "4.8", tone: "success" },
          { label: "MUSEO DE ARTE", tone: "accent" },
          { label: "ENTRADA LIBRE", tone: "success" },
          { label: "MIÉ-SÁB HASTA 19:00" },
        ],
        description:
          "Parada clásica a pocos pasos, ideal para recorrer con calma y conversar entre salas.",
      },
    ],
  },
  {
    id: "day-02",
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
    restMessage:
      "Día abierto para descansar, hacer planes espontáneos o acomodar el concierto si coincide en estas fechas.",
  },
  {
    id: "day-03",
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
        badges: [
          { label: "4.7", tone: "success" },
          { label: "MIRADOR", tone: "accent" },
          { label: "JUE-DOM" },
          { label: "VIE 17:00-21:00" },
        ],
        description:
          "Vista panorámica de la ciudad al atardecer. Dato especial de diciembre: pista de patinaje sobre hielo sintético en el helipuerto. Nota: llevar buena chaqueta porque el viento pega fuerte arriba.",
      },
      {
        name: "Mad Radio Bogotá",
        badges: [
          { label: "4.4", tone: "info" },
          { label: "BAR / ESTUDIO", tone: "accent" },
          { label: "MIÉ-SÁB DESDE 20:00" },
        ],
        description:
          "Curaduría de electrónica y house en un formato bar-estudio perfecto para tomar algo, escuchar buena música y conversar cómodos.",
      },
    ],
  },
  {
    id: "day-04",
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
        badges: [
          { label: "4.3", tone: "info" },
          { label: "CLUB", tone: "warning" },
          { label: "DESDE 21:00" },
        ],
        description:
          "Dos salas con electrónica, house e indie dance, más terraza al aire libre para salir a tomar aire entre sets.",
      },
    ],
  },
  {
    id: "day-05",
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
    restMessage:
      "Jornada tranquila para dormir hasta tarde, almorzar sin afán y recargar energías después del sábado.",
  },
  {
    id: "day-06",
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
    stops: [
      {
        name: "Restaurante El universo de Alicia y su conejo",
        badges: [
          { label: "4.9", tone: "success" },
          { label: "TEMÁTICO", tone: "accent" },
          { label: "DESDE 12:00" },
        ],
        description:
          "Ambientación completa en blanco y negro estilo libro ilustrado, cócteles de autor y carta variada. Recomendación: reservar mesa con anticipación.",
      },
    ],
  },
  {
    id: "day-07",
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
    restMessage:
      "Espacio libre antes de los días navideños para bajar el ritmo o improvisar algún café pendiente.",
  },
  {
    id: "day-08",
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
    stops: [
      {
        name: "Restaurante el universo del principito",
        badges: [
          { label: "4.9", tone: "success" },
          { label: "COCINA ECLÉCTICA", tone: "accent" },
          { label: "DESDE 12:00" },
        ],
        description:
          "Cierre acogedor de inspiración literaria con cocina internacional y asiática, pensado para fotos y sobremesa larga. Recomendación: reservar mesa antes de ir.",
      },
    ],
  },
];

function createIconSvg(kind: "plus" | "close" | "chevron"): SVGSVGElement {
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
  let escapeHandler: ((event: KeyboardEvent) => void) | null = null;

  const close = () => {
    if (escapeHandler) {
      document.removeEventListener("keydown", escapeHandler);
      escapeHandler = null;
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

    escapeHandler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", escapeHandler);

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

function buildStopBlock(stop: StopBlock): HTMLDivElement {
  const nested = document.createElement("div");
  nested.className = "cards-step__nested";

  const header = document.createElement("div");
  header.className = "ori-stop__header";

  const title = document.createElement("h3");
  title.className = "ori-stop__title";
  title.textContent = stop.name;

  const badges = document.createElement("div");
  badges.className = "ori-stop__badges";
  for (const b of stop.badges) {
    badges.appendChild(createBadge(b.label, b.tone));
  }

  header.appendChild(title);
  header.appendChild(badges);

  const note = document.createElement("p");
  note.className = "ori-stop__note cards-prose";
  note.textContent = stop.description;

  nested.appendChild(header);
  nested.appendChild(note);
  return nested;
}

function buildRestEmptyBlock(message: string): HTMLDivElement {
  const empty = document.createElement("div");
  empty.className = "cards-empty";

  const title = document.createElement("p");
  title.className = "cards-empty__title";
  title.textContent = "DÍA LIBRE // SIN HORARIOS FIJOS";

  const desc = document.createElement("p");
  desc.className = "cards-empty__description cards-prose";
  desc.textContent = message;

  empty.appendChild(title);
  empty.appendChild(desc);
  return empty;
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
  emblem.setAttribute("aria-hidden", "true");
  emblem.textContent = "08";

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

function buildDayCard(
  day: DaySpec,
  getTornamesa: () => TornamesaId,
  setTornamesa: (next: TornamesaId) => void,
  onExpand: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void,
): { element: HTMLElement; collapse: CollapseHandle } {
  const card = document.createElement("article");
  card.id = day.id;
  card.className = "cards-card cards-step cards-stack__fit";

  const buildDayBodyContent = (): HTMLDivElement => {
    const container = document.createElement("div");
    container.className = "cards-stack";

    if (day.restMessage) {
      container.appendChild(buildRestEmptyBlock(day.restMessage));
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
          buildStopBlock(TORNAMESA_OPTIONS[selected].stop),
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
        container.appendChild(buildStopBlock(stop));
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
  const collapse = createCollapseTrigger(card, collapsible, "Notas del viaje");

  const header = createCardHeader(
    "POR COORDINAR // DETALLES ABIERTOS",
    "Notas del viaje",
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

function buildTelemetryContent(): HTMLDivElement {
  const wrap = document.createElement("div");
  wrap.className = "cards-stack";

  const kpiRow = document.createElement("div");
  kpiRow.className = "cards-kpi-row";

  const kpis: readonly {
    label: string;
    value: string;
    delta: string;
    accent?: boolean;
    tone?: StatusTone;
  }[] = [
    {
      label: "JORNADAS CON PLAN",
      value: "5 / 8",
      delta: "3 días libres",
      accent: true,
      tone: "success",
    },
    {
      label: "CALIFICACIÓN MEDIA",
      value: "4.7",
      delta: "7 lugares seleccionados",
      tone: "info",
    },
  ];

  for (const item of kpis) {
    const kpi = document.createElement("div");
    kpi.className = "cards-kpi";

    const label = document.createElement("span");
    label.className = "cards-kpi__label";
    label.textContent = item.label;

    const value = document.createElement("span");
    value.className = item.accent
      ? "cards-kpi__value cards-kpi__value--accent"
      : "cards-kpi__value";
    value.textContent = item.value;

    const delta = document.createElement("span");
    delta.className = "cards-kpi__delta";
    if (item.tone) {
      delta.setAttribute("data-cards-status", item.tone);
    }
    delta.textContent = item.delta;

    kpi.appendChild(label);
    kpi.appendChild(value);
    kpi.appendChild(delta);
    kpiRow.appendChild(kpi);
  }

  const meters: readonly {
    label: string;
    readout: string;
    percent: number;
    tone: StatusTone;
  }[] = [
    {
      label: "Días libres",
      readout: "3 / 8 días (38%)",
      percent: 38,
      tone: "info",
    },
    {
      label: "Lugares con reserva",
      readout: "2 / 8 paradas (25%)",
      percent: 25,
      tone: "warning",
    },
  ];

  wrap.appendChild(kpiRow);

  for (const m of meters) {
    const meter = document.createElement("div");
    meter.className = "cards-meter";
    meter.setAttribute("data-cards-status", m.tone);

    const header = document.createElement("div");
    header.className = "cards-meter__header";

    const label = document.createElement("span");
    label.className = "cards-meter__label";
    label.textContent = m.label;

    const readout = document.createElement("span");
    readout.className = "cards-meter__readout";
    readout.textContent = m.readout;

    header.appendChild(label);
    header.appendChild(readout);

    const track = document.createElement("div");
    track.className = "cards-meter__track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", m.label);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", String(m.percent));

    const fill = document.createElement("div");
    fill.className = "cards-meter__fill";
    fill.style.setProperty("--cards-meter-value", `${m.percent}%`);

    track.appendChild(fill);
    meter.appendChild(header);
    meter.appendChild(track);
    wrap.appendChild(meter);
  }

  const subgrid = document.createElement("div");
  subgrid.className = "cards-telemetry__grid";

  const nodes: readonly {
    label: string;
    value: string;
    meta: string;
    tone?: StatusTone;
  }[] = [
    {
      label: "ENTRADA LIBRE",
      value: "2 paradas",
      meta: "Candelaria + Botero",
      tone: "success",
    },
    {
      label: "CON RESERVA",
      value: "2 cenas",
      meta: "Alicia + Principito",
      tone: "warning",
    },
    {
      label: "MÚSICA Y NOCHE",
      value: "2 paradas",
      meta: "Mad Radio + Video Club",
    },
    {
      label: "EXTRA DICIEMBRE",
      value: "Helipuerto",
      meta: "Pista de hielo Colpatria",
      tone: "info",
    },
  ];

  for (const n of nodes) {
    const node = document.createElement("div");
    node.className = "cards-node";
    if (n.tone) {
      node.setAttribute("data-cards-status", n.tone);
    }

    const label = document.createElement("span");
    label.className = "cards-node__label";
    label.textContent = n.label;

    const value = document.createElement("span");
    value.className = "cards-node__value";
    value.textContent = n.value;

    const meta = document.createElement("span");
    meta.className = "cards-node__meta";
    meta.textContent = n.meta;

    node.appendChild(label);
    node.appendChild(value);
    node.appendChild(meta);
    subgrid.appendChild(node);
  }

  wrap.appendChild(subgrid);
  return wrap;
}

function buildTelemetryCard(
  onExpand: (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void,
): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-telemetry cards-stack__fit";

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(buildTelemetryContent());

  const footer = createFooter("RITMO DE LA SEMANA", "5 JORNADAS / 3 LIBRES");
  const collapsible = createCollapsibleSection(body, footer);
  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Balance del itinerario",
  );

  const expandBtn = createExpandTrigger("Ampliar Balance del itinerario", () => {
    onExpand(
      {
        kicker: "RITMO DE LA SEMANA",
        title: "Balance del itinerario",
        badge: createBadge("4.7 MEDIA", "success"),
        footerLeft: "RITMO DE LA SEMANA // 16 - 23 DIC",
        buildContent: buildTelemetryContent,
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "RITMO DE LA SEMANA",
    "Balance del itinerario",
    createSummaryTag("5 jornadas | 3 días libres | 4.7"),
    createHeaderTools(
      createBadge("4.7 MEDIA", "success"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return card;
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

  const setActiveTimelineRow = (dayId: string) => {
    activeDayId = dayId;
    for (const [id, row] of timelineRows) {
      if (id === dayId) {
        row.setAttribute("data-active", "true");
      } else {
        row.removeAttribute("data-active");
      }
    }
  };

  const selectDay = (dayId: string) => {
    overlay.close();
    setActiveTimelineRow(dayId);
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

  // 65 / 35 Fluid Workspace
  const workspace = document.createElement("main");
  workspace.id = "workspace";
  workspace.className = "cards-workspace";

  const primary = document.createElement("section");
  primary.className = "cards-workspace__primary cards-stack";
  primary.setAttribute("aria-label", "Itinerario día por día");

  primary.appendChild(buildHeroCard());
  primary.appendChild(buildDossierCard(overlay.open));

  for (const day of DAYS) {
    const handle = buildDayCard(
      day,
      () => selectedTornamesa,
      (next) => {
        selectedTornamesa = next;
      },
      overlay.open,
    );
    dayHandles.set(day.id, handle);
    primary.appendChild(handle.element);
  }

  primary.appendChild(buildCalibrationCard());

  const secondary = document.createElement("aside");
  secondary.className = "cards-workspace__secondary cards-stack";
  secondary.setAttribute("aria-label", "Resumen y mapa de días");

  secondary.appendChild(buildTelemetryCard(overlay.open));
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
