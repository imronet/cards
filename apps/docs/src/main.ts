import "@cards/css";
import "./style.css";
import { CARDS_VERSION } from "@cards/core";
import type { CardSpec } from "@cards/core";
import { mountCard } from "@cards/vanilla";

type CanvasMode = "fluid" | "viewport" | "contained";
type ThemeName = "dark" | "light";
type AccentName = "signal" | "transit" | "monochrome";
type DensityName = "comfortable" | "compact";
type WidthPreset = "320px" | "480px" | "768px" | "100%";
type StatePreviewMode = "ready" | "loading" | "empty" | "disabled";
type StatusTone = "accent" | "success" | "warning" | "danger" | "info";

interface ExpandedCardSpec {
  kicker: string;
  title: string;
  badge?: HTMLElement;
  footerLeft: string;
  buildContent: () => HTMLElement;
}

type ExpandHandler = (spec: ExpandedCardSpec, trigger: HTMLButtonElement) => void;

const SVG_NS = "http://www.w3.org/2000/svg";

const CANVAS_MODES: readonly CanvasMode[] = ["fluid", "viewport", "contained"];
const THEMES: readonly ThemeName[] = ["dark", "light"];
const ACCENTS: readonly AccentName[] = ["signal", "transit", "monochrome"];
const DENSITIES: readonly DensityName[] = ["comfortable", "compact"];
const WIDTH_PRESETS: readonly WidthPreset[] = ["320px", "480px", "768px", "100%"];
const STATE_MODES: readonly StatePreviewMode[] = [
  "ready",
  "loading",
  "empty",
  "disabled",
];

interface ActivityItem {
  index: string;
  title: string;
  meta: string;
  status: string;
  tone: StatusTone;
  time: string;
}

const ACTIVITY_ITEMS: readonly ActivityItem[] = [
  {
    index: "01",
    title: "Gate Auth Handshake Verified",
    meta: "cerberoni://edge-bog-01/session-9041",
    status: "OK",
    tone: "success",
    time: "14:42:18",
  },
  {
    index: "02",
    title: "Portal Norte -> B18 Express",
    meta: "troncal-norte // platform 02 // headway 3m",
    status: "LIVE",
    tone: "accent",
    time: "14:41:05",
  },
  {
    index: "03",
    title: "NVMe Snapshot Quota Check",
    meta: "host://the-beast/vol-data0 // 740GB used",
    status: "WARN",
    tone: "warning",
    time: "14:38:51",
  },
  {
    index: "04",
    title: "Estacion Calle 72 Transfer",
    meta: "feeder-c15 // bay north-04 // load 61%",
    status: "INFO",
    tone: "info",
    time: "14:35:29",
  },
  {
    index: "05",
    title: "Cascade Layer Contract Pass",
    meta: "@cards/css // tokens->base->layout->components->utilities",
    status: "OK",
    tone: "success",
    time: "14:31:12",
  },
  {
    index: "06",
    title: "WCAG AA Token Audit Complete",
    meta: "6 theme/accent pairs >= 4.5:1 verified",
    status: "OK",
    tone: "success",
    time: "14:27:44",
  },
  {
    index: "07",
    title: "Estacion Heroes Feeder Sync",
    meta: "corridor-caracas // telemetry stream #07",
    status: "LIVE",
    tone: "accent",
    time: "14:22:09",
  },
  {
    index: "08",
    title: "Worker Queue Spike Detected",
    meta: "node://beast-wrk-03 // retry backoff 400ms",
    status: "WARN",
    tone: "warning",
    time: "14:18:33",
  },
  {
    index: "09",
    title: "Stale Route Cache Purged",
    meta: "cdn://cards.ronet.site/assets/cards.css",
    status: "INFO",
    tone: "info",
    time: "14:12:04",
  },
  {
    index: "10",
    title: "Replica Checksum Mismatch",
    meta: "replica://bog-dr-02 // auto-heal triggered",
    status: "ALERT",
    tone: "danger",
    time: "14:04:50",
  },
];

function createIconSvg(
  kind: "plus" | "close" | "chevron" | "external",
): SVGSVGElement {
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
    const corner = document.createElementNS(SVG_NS, "polyline");
    corner.setAttribute("points", "6 3 13 3 13 10");
    const shaft = document.createElementNS(SVG_NS, "line");
    shaft.setAttribute("x1", "13");
    shaft.setAttribute("y1", "3");
    shaft.setAttribute("x2", "3.5");
    shaft.setAttribute("y2", "12.5");
    svg.appendChild(corner);
    svg.appendChild(shaft);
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

interface CollapsibleTileHandle {
  element: HTMLElement;
  collapse: CollapseHandle;
  wasUserToggled: () => boolean;
  resetUserToggle: () => void;
}

function createCollapseTrigger(
  card: HTMLElement,
  collapsible: HTMLElement,
  title: string,
  onUserToggle?: (collapsed: boolean) => void,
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
    const label = collapsed ? `Expand ${title}` : `Collapse ${title}`;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  };

  applyState(false);

  btn.addEventListener("click", () => {
    const next = card.getAttribute("data-cards-collapsed") !== "true";
    applyState(next);
    onUserToggle?.(next);
  });

  return {
    button: btn,
    setCollapsed: applyState,
    isCollapsed: () => card.getAttribute("data-cards-collapsed") === "true",
  };
}

function createSummaryTag(text: string): HTMLSpanElement {
  const summary = document.createElement("span");
  summary.className = "cards-card__summary";
  summary.textContent = text;
  return summary;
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
    document.body.classList.remove("docs-overlay-open");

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
    closeBtn.setAttribute("aria-label", `Close expanded ${spec.title}`);
    closeBtn.setAttribute("title", "Close (Esc)");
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
    footerRight.textContent = "ESC OR BACKDROP TO CLOSE";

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
    document.body.classList.add("docs-overlay-open");

    closeBtn.focus();
  };

  return { open, close };
}

interface ToggleGroupHandle<T extends string> {
  element: HTMLDivElement;
  setValue: (next: T, emit?: boolean) => void;
}

function createToggleGroup<T extends string>(
  label: string,
  values: readonly T[],
  initial: T,
  onChange: (value: T) => void,
): ToggleGroupHandle<T> {
  const group = document.createElement("div");
  group.className = "docs-control-group";

  const labelEl = document.createElement("span");
  labelEl.className = "docs-control-label";
  labelEl.textContent = label;

  const row = document.createElement("div");
  row.className = "docs-button-row";

  const buttons = new Map<T, HTMLButtonElement>();

  const apply = (next: T, emit: boolean) => {
    for (const [val, btn] of buttons) {
      btn.setAttribute("aria-pressed", String(val === next));
    }
    if (emit) {
      onChange(next);
    }
  };

  for (const val of values) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-button cards-button--sm";
    btn.textContent = val;
    btn.setAttribute("aria-pressed", String(val === initial));
    btn.addEventListener("click", () => apply(val, true));
    buttons.set(val, btn);
    row.appendChild(btn);
  }

  group.appendChild(labelEl);
  group.appendChild(row);
  return {
    element: group,
    setValue: (next: T, emit = true) => apply(next, emit),
  };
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

function createStatusPill(
  text: string,
  tone: StatusTone,
  pulse = false,
): HTMLSpanElement {
  const pill = document.createElement("span");
  pill.className = "cards-card__status";
  pill.setAttribute("data-cards-status", tone);

  const dot = document.createElement("span");
  dot.className = pulse
    ? "cards-status-dot cards-status-dot--pulse"
    : "cards-status-dot";
  dot.setAttribute("aria-hidden", "true");

  const label = document.createElement("span");
  label.textContent = text;

  pill.appendChild(dot);
  pill.appendChild(label);
  return pill;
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

function createFooter(leftText: string, rightEl: string | HTMLElement): HTMLElement {
  const footer = document.createElement("footer");
  footer.className = "cards-card__footer";

  const left = document.createElement("span");
  left.textContent = leftText;
  footer.appendChild(left);

  if (typeof rightEl === "string") {
    const right = document.createElement("span");
    right.textContent = rightEl;
    footer.appendChild(right);
  } else {
    footer.appendChild(rightEl);
  }
  return footer;
}

function buildHeroTile(onResetDefaults: () => void): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-hero cards-stack__fit";

  const body = document.createElement("div");
  body.className = "cards-card__body";

  const top = document.createElement("div");
  top.className = "cards-hero__top";

  const emblem = document.createElement("div");
  emblem.className = "cards-hero__emblem";
  emblem.setAttribute("aria-hidden", "true");
  emblem.textContent = "02";

  const content = document.createElement("div");
  content.className = "cards-hero__content";

  const kicker = document.createElement("p");
  kicker.className = "cards-card__kicker";
  kicker.textContent = "HORIZON LAW // ARCHETYPE 01 // HERO";

  const title = document.createElement("h1");
  title.className = "cards-hero__title";
  title.textContent = "C.A.R.D.S. Viewport Tile System";

  const subtitle = document.createElement("p");
  subtitle.className = "cards-card__subtitle cards-prose";
  subtitle.textContent =
    "Zero-bloat CSS-first design system with 65/35 compartmentalized workspaces, hardened collapsible headers, vector-crisp pure CSS motion, Container Queries, and WCAG AA accessibility.";

  const meta = document.createElement("div");
  meta.className = "cards-hero__meta";
  meta.appendChild(createStatusPill("ONLINE", "success", true));
  meta.appendChild(createBadge(`v${CARDS_VERSION}`, "accent"));
  meta.appendChild(createBadge("65/35 ZONES"));
  meta.appendChild(createBadge("WCAG AA"));

  content.appendChild(kicker);
  content.appendChild(title);
  content.appendChild(subtitle);
  content.appendChild(meta);

  top.appendChild(emblem);
  top.appendChild(content);
  body.appendChild(top);

  const actions = document.createElement("div");
  actions.className = "cards-hero__actions";

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "cards-button cards-button--primary";
  resetBtn.textContent = "Reset Canvas Defaults";
  resetBtn.addEventListener("click", onResetDefaults);

  const runtimeBadge = createStatusPill(`@cards/vanilla ${CARDS_VERSION}`, "accent");

  actions.appendChild(resetBtn);
  actions.appendChild(runtimeBadge);

  const footer = createFooter("MYTHIC SIGNAL 02 // FLUID + VIEWPORT + CONTAINED", actions);

  card.appendChild(body);
  card.appendChild(footer);
  return card;
}

function buildActivityFeedElement(
  selectedReadout: HTMLSpanElement,
): HTMLUListElement {
  const list = document.createElement("ul");
  list.className = "cards-list__items";
  list.setAttribute("data-cards-scroll", "internal");

  for (const item of ACTIVITY_ITEMS) {
    const row = document.createElement("li");
    row.className = "cards-list__row cards-list__row--interactive";
    row.tabIndex = 0;

    const lead = document.createElement("span");
    lead.className = "cards-list__lead";
    lead.textContent = item.index;

    const main = document.createElement("div");
    main.className = "cards-list__main";

    const title = document.createElement("p");
    title.className = "cards-list__title";
    title.textContent = item.title;

    const meta = document.createElement("p");
    meta.className = "cards-list__meta";
    meta.textContent = item.meta;

    main.appendChild(title);
    main.appendChild(meta);

    const trail = document.createElement("div");
    trail.className = "cards-list__trail";

    const badge = createBadge(item.status, item.tone);

    const time = document.createElement("span");
    time.className = "cards-list__time";
    time.textContent = item.time;

    trail.appendChild(badge);
    trail.appendChild(time);

    row.appendChild(lead);
    row.appendChild(main);
    row.appendChild(trail);

    const selectRow = () => {
      selectedReadout.textContent = `SELECTED // ${item.index} ${item.status}`;
    };
    row.addEventListener("click", selectRow);
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectRow();
      }
    });

    list.appendChild(row);
  }

  return list;
}

function buildListTile(onExpand: ExpandHandler): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-list cards-stack__fill";

  const selectedReadout = document.createElement("span");
  selectedReadout.textContent = "SELECTED // 01";

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(buildActivityFeedElement(selectedReadout));

  const footer = createFooter("SCROLL-SAFE // INTERNAL OVERFLOW", selectedReadout);
  const collapsible = createCollapsibleSection(body, footer);

  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Recent Activity & Transit Stops",
  );
  const summary = createSummaryTag(`${ACTIVITY_ITEMS.length} EVENTS`);

  const expandBtn = createExpandTrigger(
    "Expand Recent Activity & Transit Stops",
    () => {
      onExpand(
        {
          kicker: "ARCHETYPE 04 // LIST & ACTIVITY // EXPANDED",
          title: "Recent Activity & Transit Stops",
          badge: createBadge(`${ACTIVITY_ITEMS.length} EVENTS`, "info"),
          footerLeft: "INTERNAL SCROLL FEED // TABULAR TIMESTAMPS",
          buildContent: () => {
            const wrap = document.createElement("div");
            wrap.className = "cards-list";
            const modalBody = document.createElement("div");
            modalBody.className = "cards-card__body";
            const modalSelection = document.createElement("p");
            modalSelection.className = "docs-nested-summary";
            modalSelection.textContent = selectedReadout.textContent;
            modalBody.appendChild(modalSelection);
            modalBody.appendChild(buildActivityFeedElement(modalSelection));
            wrap.appendChild(modalBody);
            return wrap;
          },
        },
        expandBtn,
      );
    },
  );

  const header = createCardHeader(
    "ARCHETYPE 04 // LIST & ACTIVITY",
    "Recent Activity & Transit Stops",
    summary,
    createHeaderTools(
      createBadge(`${ACTIVITY_ITEMS.length} EVENTS`, "info"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return card;
}

function buildTelemetryContent(expanded: boolean): HTMLDivElement {
  const body = document.createElement("div");
  body.className = "cards-card__body";

  const kpiRow = document.createElement("div");
  kpiRow.className = "cards-kpi-row";

  const kpis: {
    label: string;
    value: string;
    delta: string;
    tone: StatusTone;
    accent?: boolean;
  }[] = [
    {
      label: "CPU LOAD",
      value: "34.2%",
      delta: "-2.1% / 5M",
      tone: "success",
      accent: true,
    },
    {
      label: "MEMORY",
      value: "18.4 GB",
      delta: "57.5% OF 32 GB",
      tone: "info",
    },
  ];

  if (expanded) {
    kpis.push({
      label: "P99 LATENCY",
      value: "14.2 ms",
      delta: "SLO TARGET < 25ms",
      tone: "success",
    });
  }

  for (const item of kpis) {
    const kpi = document.createElement("div");
    kpi.className = "cards-kpi";

    const lbl = document.createElement("span");
    lbl.className = "cards-kpi__label";
    lbl.textContent = item.label;

    const val = document.createElement("span");
    val.className = item.accent
      ? "cards-kpi__value cards-kpi__value--accent"
      : "cards-kpi__value";
    val.textContent = item.value;

    const delta = document.createElement("span");
    delta.className = "cards-kpi__delta";
    delta.setAttribute("data-cards-status", item.tone);
    delta.textContent = item.delta;

    kpi.appendChild(lbl);
    kpi.appendChild(val);
    kpi.appendChild(delta);
    kpiRow.appendChild(kpi);
  }

  const meter = document.createElement("div");
  meter.className = "cards-meter";
  meter.setAttribute("data-cards-status", "warning");
  meter.style.setProperty("--cards-meter-value", "74%");

  const meterHeader = document.createElement("div");
  meterHeader.className = "cards-meter__header";

  const meterLabel = document.createElement("span");
  meterLabel.className = "cards-meter__label";
  meterLabel.textContent = "NVME QUOTA /DATA";

  const meterReadout = document.createElement("span");
  meterReadout.className = "cards-meter__readout";
  meterReadout.textContent = "740 / 1000 GB (74%)";

  meterHeader.appendChild(meterLabel);
  meterHeader.appendChild(meterReadout);

  const track = document.createElement("div");
  track.className = "cards-meter__track";
  track.setAttribute("role", "progressbar");
  track.setAttribute("aria-label", "NVMe quota usage");
  track.setAttribute("aria-valuenow", "74");
  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", "100");

  const fill = document.createElement("div");
  fill.className = "cards-meter__fill";
  track.appendChild(fill);

  meter.appendChild(meterHeader);
  meter.appendChild(track);

  const subgrid = document.createElement("div");
  subgrid.className = "cards-telemetry__grid";

  const nodes: readonly {
    label: string;
    value: string;
    meta: string;
    tone: StatusTone;
  }[] = [
    { label: "GATEWAY", value: "12 ms", meta: "HTTP/3", tone: "success" },
    { label: "POSTGRES", value: "48 conn", meta: "PRIMARY", tone: "success" },
    { label: "REDIS", value: "99.4%", meta: "HIT RATE", tone: "info" },
    { label: "WORKER", value: "03 JOBS", meta: "QUEUED", tone: "warning" },
  ];

  for (const n of nodes) {
    const node = document.createElement("div");
    node.className = "cards-node";
    node.setAttribute("data-cards-status", n.tone);

    const nHead = document.createElement("div");
    nHead.className = "cards-node__header";

    const nLabel = document.createElement("span");
    nLabel.className = "cards-node__label";
    nLabel.textContent = n.label;

    nHead.appendChild(nLabel);

    const nVal = document.createElement("span");
    nVal.className = "cards-node__value";
    nVal.textContent = n.value;

    const nMeta = document.createElement("span");
    nMeta.className = "cards-node__meta";
    nMeta.textContent = n.meta;

    node.appendChild(nHead);
    node.appendChild(nVal);
    node.appendChild(nMeta);
    subgrid.appendChild(node);
  }

  body.appendChild(kpiRow);
  body.appendChild(meter);
  body.appendChild(subgrid);
  return body;
}

function buildTelemetryTile(onExpand: ExpandHandler): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-telemetry";

  const body = buildTelemetryContent(false);
  const footer = createFooter("POLL 5000MS", "UPTIME 42D 11H");
  const collapsible = createCollapsibleSection(body, footer);

  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Host Node: The Beast",
  );
  const summary = createSummaryTag("34.2% CPU // NOMINAL");

  const expandBtn = createExpandTrigger("Expand Host Node: The Beast", () => {
    onExpand(
      {
        kicker: "ARCHETYPE 02 // TELEMETRY // EXPANDED",
        title: "Host Node: The Beast",
        badge: createStatusPill("NOMINAL", "success", true),
        footerLeft: "POLL 5000MS // UPTIME 42D 11H // CQI 4-COL GRID",
        buildContent: () => buildTelemetryContent(true),
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "ARCHETYPE 02 // TELEMETRY",
    "Host Node: The Beast",
    summary,
    createHeaderTools(
      createStatusPill("NOMINAL", "success", true),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return card;
}

function buildDossierContent(expanded: boolean): HTMLDivElement {
  const body = document.createElement("div");
  body.className = "cards-card__body";

  const grid = document.createElement("dl");
  grid.className = "cards-dossier__grid";

  const entries: { key: string; value: string }[] = [
    { key: "PACKAGE", value: "@cards/css" },
    { key: "RELEASE", value: CARDS_VERSION },
    { key: "WORKSPACE", value: "65 / 35 ZONES" },
    { key: "CONTRAST", value: "WCAG AA/AAA" },
    { key: "DEPS", value: "0 RUNTIME" },
    { key: "MOTION", value: "PURE VECTOR CSS" },
  ];

  if (expanded) {
    entries.push(
      { key: "LAYERS", value: "5 EXPLICIT" },
      { key: "TOUCH MIN", value: "44PX COARSE" },
      { key: "RAIL", value: "STICKY 35%" },
    );
  }

  for (const entry of entries) {
    const cell = document.createElement("div");
    cell.className = "cards-dossier__cell";

    const dt = document.createElement("dt");
    dt.className = "cards-dossier__key";
    dt.textContent = entry.key;

    const dd = document.createElement("dd");
    dd.className = "cards-dossier__value";
    dd.textContent = entry.value;

    cell.appendChild(dt);
    cell.appendChild(dd);
    grid.appendChild(cell);
  }

  const bio = document.createElement("p");
  bio.className = "cards-dossier__bio cards-prose";
  bio.textContent = expanded
    ? "Hairline key-value matrix scaling from 1 to 3 columns via @container cards-surface without viewport media hacks. Inside this expanded overlay, cards-surface automatically upgrades to its 3-column desktop matrix."
    : "Hairline key-value matrix scaling from 1 to 3 columns via @container cards-surface without viewport media hacks.";

  const chips = document.createElement("ul");
  chips.className = "cards-chip-list";
  const tags: readonly { label: string; accent?: boolean }[] = [
    { label: "@layer", accent: true },
    { label: "tabular-nums" },
    { label: "container-queries" },
    { label: "reduced-motion" },
  ];

  for (const tag of tags) {
    const li = document.createElement("li");
    li.className = tag.accent ? "cards-chip cards-chip--accent" : "cards-chip";
    li.textContent = tag.label;
    chips.appendChild(li);
  }

  body.appendChild(grid);
  body.appendChild(bio);
  body.appendChild(chips);
  return body;
}

function buildDossierTile(onExpand: ExpandHandler): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-dossier";

  const body = buildDossierContent(false);
  const footer = createFooter("MATRIX // HAIRLINE 1PX", "VERIFIED");
  const collapsible = createCollapsibleSection(body, footer);

  const collapse = createCollapseTrigger(card, collapsible, "SUBJECT // SYSTEM");
  const summary = createSummaryTag("@cards/css // WCAG AA");

  const expandBtn = createExpandTrigger("Expand SUBJECT // SYSTEM", () => {
    onExpand(
      {
        kicker: "ARCHETYPE 03 // DOSSIER // EXPANDED",
        title: "SUBJECT // SYSTEM",
        badge: createBadge("FILE 04", "accent"),
        footerLeft: "MATRIX // HAIRLINE 1PX // VERIFIED",
        buildContent: () => buildDossierContent(true),
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "ARCHETYPE 03 // DOSSIER",
    "SUBJECT // SYSTEM",
    summary,
    createHeaderTools(
      createBadge("FILE 04", "accent"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return card;
}

function buildStepInteractiveSection(
  idPrefix: string,
  options?: {
    onExpand?: (trigger: HTMLButtonElement) => void;
    collapseBtn?: HTMLButtonElement;
  },
): {
  header: HTMLElement;
  body: HTMLDivElement;
  footerStep: HTMLSpanElement;
} {
  let stepOrder = 1;
  let selectedMode = "DIRECT EXPRESS";

  const stepHeader = document.createElement("header");
  stepHeader.className = "cards-step__header";

  const heading = document.createElement("div");
  heading.className = "cards-step__heading";

  const stepIndex = document.createElement("span");
  stepIndex.className = "cards-step__index";
  stepIndex.textContent = "01";

  const title = document.createElement("h2");
  title.className = "cards-card__title";
  title.textContent = "Commute Segment Builder";

  const typeBadge = createBadge("ARCHETYPE 05 // STEP", "accent");

  heading.appendChild(stepIndex);
  heading.appendChild(title);
  heading.appendChild(typeBadge);

  const summary = createSummaryTag("STEP 01 // B18-EXP");

  const controls = document.createElement("div");
  controls.className = "cards-step__controls";

  const upBtn = document.createElement("button");
  upBtn.type = "button";
  upBtn.className = "cards-button cards-button--sm cards-button--ghost";
  upBtn.textContent = "Up";

  const downBtn = document.createElement("button");
  downBtn.type = "button";
  downBtn.className = "cards-button cards-button--sm cards-button--ghost";
  downBtn.textContent = "Down";

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "cards-button cards-button--sm cards-button--danger";
  resetBtn.textContent = "Reset";

  controls.appendChild(upBtn);
  controls.appendChild(downBtn);
  controls.appendChild(resetBtn);

  const actionButtons: HTMLElement[] = [];
  if (options?.collapseBtn) {
    actionButtons.push(options.collapseBtn);
  }
  if (options?.onExpand) {
    const expandBtn = createExpandTrigger("Expand Commute Segment Builder", () => {
      options.onExpand?.(expandBtn);
    });
    actionButtons.push(expandBtn);
  }
  if (actionButtons.length > 0) {
    controls.appendChild(createHeaderActions(...actionButtons));
  }

  stepHeader.appendChild(heading);
  stepHeader.appendChild(summary);
  stepHeader.appendChild(controls);

  const body = document.createElement("div");
  body.className = "cards-card__body";

  const fields = document.createElement("div");
  fields.className = "cards-step__fields";

  const originField = document.createElement("div");
  originField.className = "cards-field";
  const originLabel = document.createElement("label");
  originLabel.className = "cards-label";
  originLabel.htmlFor = `${idPrefix}-origin-input`;
  originLabel.textContent = "ORIGIN STATION";
  const originInput = document.createElement("input");
  originInput.id = `${idPrefix}-origin-input`;
  originInput.type = "text";
  originInput.className = "cards-input";
  originInput.value = "Portal Norte";
  originInput.placeholder = "Enter station name";
  originField.appendChild(originLabel);
  originField.appendChild(originInput);

  const routeField = document.createElement("div");
  routeField.className = "cards-field";
  const routeLabel = document.createElement("label");
  routeLabel.className = "cards-label";
  routeLabel.htmlFor = `${idPrefix}-route-input`;
  routeLabel.textContent = "ROUTE CODE";
  const routeInput = document.createElement("input");
  routeInput.id = `${idPrefix}-route-input`;
  routeInput.type = "text";
  routeInput.className = "cards-input";
  routeInput.value = "B18-EXP";
  routeInput.placeholder = "e.g. B18-EXP";
  routeField.appendChild(routeLabel);
  routeField.appendChild(routeInput);

  fields.appendChild(originField);
  fields.appendChild(routeField);

  const choiceField = document.createElement("div");
  choiceField.className = "cards-field";

  const choiceLabel = document.createElement("span");
  choiceLabel.className = "cards-label";
  choiceLabel.textContent = "SEGMENT MODE (CLICK TO SELECT)";

  const choiceGrid = document.createElement("div");
  choiceGrid.className = "cards-choice-grid";

  const choices: readonly { title: string; meta: string }[] = [
    { title: "DIRECT EXPRESS", meta: "0 transfers // 22 min" },
    { title: "TRONCAL FEEDER", meta: "1 transfer // 29 min" },
    { title: "WALKING LINK", meta: "450m corridor // 06 min" },
  ];

  const choiceButtons: HTMLButtonElement[] = [];

  const nested = document.createElement("div");
  nested.className = "cards-step__nested";

  const nestedLabel = document.createElement("span");
  nestedLabel.className = "cards-label";
  nestedLabel.textContent = "ACTIVE SEGMENT PREVIEW";

  const nestedSummary = document.createElement("p");
  nestedSummary.className = "docs-nested-summary";

  const footerStep = document.createElement("span");

  const syncSummary = () => {
    const padded = String(stepOrder).padStart(2, "0");
    stepIndex.textContent = padded;
    footerStep.textContent = `STEP ${padded} OF 03`;
    const originVal = originInput.value.trim() || "UNSET";
    const routeVal = routeInput.value.trim() || "UNSET";
    summary.textContent = `STEP ${padded} // ${routeVal}`;
    nestedSummary.textContent = `STEP ${padded} // ${originVal} -> ${routeVal} [${selectedMode}]`;
  };

  for (const option of choices) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-choice";
    const isInitial = option.title === selectedMode;
    btn.setAttribute("aria-pressed", String(isInitial));
    btn.setAttribute("data-selected", String(isInitial));

    const cTitle = document.createElement("span");
    cTitle.className = "cards-choice__title";
    cTitle.textContent = option.title;

    const cMeta = document.createElement("span");
    cMeta.className = "cards-choice__meta";
    cMeta.textContent = option.meta;

    btn.appendChild(cTitle);
    btn.appendChild(cMeta);

    btn.addEventListener("click", () => {
      selectedMode = option.title;
      for (const other of choiceButtons) {
        const active = other === btn;
        other.setAttribute("aria-pressed", String(active));
        other.setAttribute("data-selected", String(active));
      }
      syncSummary();
    });

    choiceButtons.push(btn);
    choiceGrid.appendChild(btn);
  }

  upBtn.addEventListener("click", () => {
    stepOrder = Math.max(1, stepOrder - 1);
    syncSummary();
  });

  downBtn.addEventListener("click", () => {
    stepOrder = Math.min(3, stepOrder + 1);
    syncSummary();
  });

  resetBtn.addEventListener("click", () => {
    stepOrder = 1;
    originInput.value = "Portal Norte";
    routeInput.value = "B18-EXP";
    selectedMode = "DIRECT EXPRESS";
    choiceButtons.forEach((b, idx) => {
      const active = idx === 0;
      b.setAttribute("aria-pressed", String(active));
      b.setAttribute("data-selected", String(active));
    });
    syncSummary();
  });

  originInput.addEventListener("input", syncSummary);
  routeInput.addEventListener("input", syncSummary);

  choiceField.appendChild(choiceLabel);
  choiceField.appendChild(choiceGrid);

  nested.appendChild(nestedLabel);
  nested.appendChild(nestedSummary);

  body.appendChild(fields);
  body.appendChild(choiceField);
  body.appendChild(nested);

  syncSummary();

  return { header: stepHeader, body, footerStep };
}

function buildStepTile(onExpand: ExpandHandler): CollapsibleTileHandle {
  const card = document.createElement("article");
  card.className = "cards-card cards-step cards-stack__fit";

  let userToggled = false;
  const collapsible = createCollapsibleSection();

  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Commute Segment Builder",
    () => {
      userToggled = true;
    },
  );

  const section = buildStepInteractiveSection("docs", {
    collapseBtn: collapse.button,
    onExpand: (trigger) => {
      onExpand(
        {
          kicker: "ARCHETYPE 05 // STEP // EXPANDED",
          title: "Commute Segment Builder",
          badge: createBadge("INTERACTIVE FORM", "accent"),
          footerLeft: "FORM PRIMITIVES // TOUCH-SAFE >= 44PX",
          buildContent: () => {
            const wrap = document.createElement("div");
            wrap.className = "cards-card__body";
            const expandedStep = buildStepInteractiveSection("docs-expanded");
            wrap.appendChild(expandedStep.header);
            wrap.appendChild(expandedStep.body);
            return wrap;
          },
        },
        trigger,
      );
    },
  });

  const footer = createFooter("FORM PRIMITIVES // ACTIVE ACCENT", section.footerStep);
  const inner = collapsible.firstElementChild as HTMLElement;
  inner.appendChild(section.body);
  inner.appendChild(footer);

  card.appendChild(section.header);
  card.appendChild(collapsible);
  return {
    element: card,
    collapse,
    wasUserToggled: () => userToggled,
    resetUserToggle: () => {
      userToggled = false;
    },
  };
}

function buildStatesTile(onExpand: ExpandHandler): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-stack__fit";

  const previewHost = document.createElement("div");
  previewHost.className = "docs-state-preview";

  const footerState = document.createElement("span");
  footerState.textContent = "MODE // READY";

  const summary = createSummaryTag("MODE // READY");

  const renderState = (mode: StatePreviewMode) => {
    const label = `MODE // ${mode.toUpperCase()}`;
    footerState.textContent = label;
    summary.textContent = label;

    if (mode === "ready") {
      const kpi = document.createElement("div");
      kpi.className = "cards-kpi";

      const lbl = document.createElement("span");
      lbl.className = "cards-kpi__label";
      lbl.textContent = "DISPATCH CHANNEL";

      const val = document.createElement("span");
      val.className = "cards-kpi__value cards-kpi__value--accent";
      val.textContent = "ACTIVE // 04";

      const delta = document.createElement("span");
      delta.className = "cards-kpi__delta";
      delta.setAttribute("data-cards-status", "success");
      delta.textContent = "READY FOR INPUT";

      kpi.appendChild(lbl);
      kpi.appendChild(val);
      kpi.appendChild(delta);

      const actions = document.createElement("div");
      actions.className = "cards-card__actions";

      const primary = document.createElement("button");
      primary.type = "button";
      primary.className = "cards-button cards-button--primary";
      primary.textContent = "Acknowledge";

      const ghost = document.createElement("button");
      ghost.type = "button";
      ghost.className = "cards-button cards-button--ghost";
      ghost.textContent = "Inspect";

      actions.appendChild(primary);
      actions.appendChild(ghost);

      previewHost.replaceChildren(kpi, actions);
      return;
    }

    if (mode === "loading") {
      const skeleton = document.createElement("div");
      skeleton.className = "cards-skeleton";
      skeleton.setAttribute("role", "status");
      skeleton.setAttribute("aria-label", "Loading surface content");

      const titleLine = document.createElement("div");
      titleLine.className = "cards-skeleton__line cards-skeleton__line--title";

      const bodyLine = document.createElement("div");
      bodyLine.className = "cards-skeleton__line";

      const shortLine = document.createElement("div");
      shortLine.className = "cards-skeleton__line cards-skeleton__line--short";

      const block = document.createElement("div");
      block.className = "cards-skeleton__block";

      skeleton.appendChild(titleLine);
      skeleton.appendChild(bodyLine);
      skeleton.appendChild(shortLine);
      skeleton.appendChild(block);

      previewHost.replaceChildren(skeleton);
      return;
    }

    if (mode === "empty") {
      const empty = document.createElement("div");
      empty.className = "cards-empty";

      const code = document.createElement("p");
      code.className = "cards-empty__code";
      code.textContent = "EMPTY_STREAM // 00";

      const title = document.createElement("p");
      title.className = "cards-empty__title";
      title.textContent = "No active dispatches";

      const message = document.createElement("p");
      message.className = "cards-empty__message";
      message.textContent =
        "Incoming telemetry records will appear automatically once connected.";

      const actions = document.createElement("div");
      actions.className = "cards-empty__actions";

      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "cards-button cards-button--sm";
      retry.textContent = "Retry Stream";
      retry.addEventListener("click", () => stateToggle.setValue("ready"));

      actions.appendChild(retry);

      empty.appendChild(code);
      empty.appendChild(title);
      empty.appendChild(message);
      empty.appendChild(actions);

      previewHost.replaceChildren(empty);
      return;
    }

    const disabledWrap = document.createElement("div");
    disabledWrap.className = "docs-state-preview is-disabled";
    disabledWrap.setAttribute("aria-disabled", "true");

    const field = document.createElement("div");
    field.className = "cards-field";

    const lbl = document.createElement("span");
    lbl.className = "cards-label";
    lbl.textContent = "LOCKED ENDPOINT";

    const input = document.createElement("input");
    input.type = "text";
    input.className = "cards-input";
    input.value = "read-only://maintenance-window";
    input.disabled = true;
    input.setAttribute("aria-label", "Locked endpoint");

    field.appendChild(lbl);
    field.appendChild(input);

    const disabledBtn = document.createElement("button");
    disabledBtn.type = "button";
    disabledBtn.className = "cards-button cards-button--primary";
    disabledBtn.textContent = "Commit Disabled";
    disabledBtn.disabled = true;

    disabledWrap.appendChild(field);
    disabledWrap.appendChild(disabledBtn);

    previewHost.replaceChildren(disabledWrap);
  };

  const stateToggle = createToggleGroup(
    "state",
    STATE_MODES,
    "ready",
    renderState,
  );

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(stateToggle.element);
  body.appendChild(previewHost);

  renderState("ready");

  const footer = createFooter("REDUCED-MOTION SAFE", footerState);
  const collapsible = createCollapsibleSection(body, footer);

  const collapse = createCollapseTrigger(card, collapsible, "Operational States");

  const expandBtn = createExpandTrigger("Expand Operational States", () => {
    onExpand(
      {
        kicker: "OPERATIONAL STATES // EXPANDED",
        title: "Ready / Skeleton / Empty / Disabled",
        badge: createBadge(footerState.textContent ?? "MODE // READY", "info"),
        footerLeft: "REDUCED-MOTION SAFE // WCAG AA",
        buildContent: () => {
          const clone = previewHost.cloneNode(true) as HTMLElement;
          return clone;
        },
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "OPERATIONAL STATES",
    "Ready / Skeleton / Empty / Disabled",
    summary,
    createHeaderTools(createHeaderActions(collapse.button, expandBtn)),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return card;
}

function describeContainerState(preset: WidthPreset): string {
  switch (preset) {
    case "320px":
      return "320px (< 26rem) // 1-col split, 1-col subgrid";
    case "480px":
      return "480px (>= 26rem) // 2-col split, 2-col subgrid";
    case "768px":
      return "768px (>= 44rem) // asymmetric split, 3-col subgrid";
    case "100%":
      return "100% fluid // full tile container width";
  }
}

function buildContainerSandboxTile(onExpand: ExpandHandler): CollapsibleTileHandle {
  const card = document.createElement("section");
  card.className = "cards-card cards-card--subtle cards-stack__fit";

  let userToggled = false;
  const summary = createSummaryTag("CQI // 768PX");

  const stage = document.createElement("div");
  stage.className = "docs-stage";

  const stageMeta = document.createElement("div");
  stageMeta.className = "docs-stage-meta";

  const stageLabel = document.createElement("span");
  stageLabel.textContent = "LIVE @CONTAINER CARDS-SURFACE FRAME";

  const stageReadout = document.createElement("span");
  stageReadout.className = "docs-stage-badge";
  stageReadout.textContent = describeContainerState("768px");

  stageMeta.appendChild(stageLabel);
  stageMeta.appendChild(stageReadout);

  const frame = document.createElement("div");
  frame.className = "docs-resizer-frame";

  const widthControls = createToggleGroup(
    "container width",
    WIDTH_PRESETS,
    "768px",
    (preset) => {
      frame.style.width = preset === "100%" ? "100%" : `min(100%, ${preset})`;
      stageReadout.textContent = describeContainerState(preset);
      summary.textContent = `CQI // ${preset.toUpperCase()}`;
    },
  );
  widthControls.element.classList.add("docs-sandbox-controls");

  const liveCard = document.createElement("article");
  liveCard.className = "cards-card";

  const split = document.createElement("div");
  split.className = "cards-split";

  const primaryCol = document.createElement("div");
  primaryCol.className = "cards-card__heading";

  const cardKicker = document.createElement("p");
  cardKicker.className = "cards-card__kicker";
  cardKicker.textContent = "ADAPTIVE SURFACE // CQI FIRST";

  const cardTitle = document.createElement("h3");
  cardTitle.className = "cards-card__title";
  cardTitle.textContent = "Identical Markup Across 320px Sidebars and 1440p Tiles";

  const cardText = document.createElement("p");
  cardText.className = "cards-card__subtitle cards-prose";
  cardText.textContent =
    "Resize the frame to observe .cards-split, .cards-subgrid, and .cards-dossier__grid morph via @container cards-surface rules with zero horizontal overflow.";

  const longUrl = document.createElement("p");
  longUrl.className = "cards-list__meta cards-truncate";
  longUrl.textContent =
    "endpoint://cards.ronet.site/v0.2/archetypes/container-query/inline-size/stream-004";

  primaryCol.appendChild(cardKicker);
  primaryCol.appendChild(cardTitle);
  primaryCol.appendChild(cardText);
  primaryCol.appendChild(longUrl);

  const secondaryDossier = document.createElement("dl");
  secondaryDossier.className = "cards-dossier__grid";
  for (const pair of [
    { k: "CONTAINER", v: "cards-surface" },
    { k: "BREAK 26REM", v: "2-col split" },
    { k: "BREAK 44REM", v: "1.5fr / 1fr" },
  ]) {
    const cell = document.createElement("div");
    cell.className = "cards-dossier__cell";
    const dt = document.createElement("dt");
    dt.className = "cards-dossier__key";
    dt.textContent = pair.k;
    const dd = document.createElement("dd");
    dd.className = "cards-dossier__value";
    dd.textContent = pair.v;
    cell.appendChild(dt);
    cell.appendChild(dd);
    secondaryDossier.appendChild(cell);
  }

  split.appendChild(primaryCol);
  split.appendChild(secondaryDossier);

  const subgrid = document.createElement("div");
  subgrid.className = "cards-subgrid";
  for (const tileData of [
    { label: "LATENCY", value: "14ms", accent: true },
    { label: "UPTIME", value: "99.98%", accent: false },
    { label: "QUERIES", value: "CQI-FIRST", accent: false },
  ]) {
    const kpi = document.createElement("div");
    kpi.className = "cards-kpi";
    const lbl = document.createElement("span");
    lbl.className = "cards-kpi__label";
    lbl.textContent = tileData.label;
    const val = document.createElement("span");
    val.className = tileData.accent
      ? "cards-kpi__value cards-kpi__value--accent"
      : "cards-kpi__value";
    val.textContent = tileData.value;
    kpi.appendChild(lbl);
    kpi.appendChild(val);
    subgrid.appendChild(kpi);
  }

  liveCard.appendChild(split);
  liveCard.appendChild(subgrid);

  frame.appendChild(liveCard);
  stage.appendChild(stageMeta);
  stage.appendChild(frame);

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(stage);

  const footer = createFooter(
    "@CONTAINER CARDS-SURFACE // 320PX TO 2560PX+",
    "ZERO HORIZONTAL OVERFLOW",
  );
  const collapsible = createCollapsibleSection(body, footer);

  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Container Query Width Resizer",
    () => {
      userToggled = true;
    },
  );

  const expandBtn = createExpandTrigger("Expand Container Query Width Resizer", () => {
    onExpand(
      {
        kicker: "@CONTAINER CARDS-SURFACE // EXPANDED",
        title: "Container Query Width Resizer",
        badge: createBadge(summary.textContent ?? "CQI // 768PX", "accent"),
        footerLeft: "CONTAINER QUERIES // ZERO HORIZONTAL OVERFLOW",
        buildContent: () => {
          const clone = stage.cloneNode(true) as HTMLElement;
          return clone;
        },
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "@CONTAINER CARDS-SURFACE // LIVE SANDBOX",
    "Container Query Width Resizer",
    summary,
    createHeaderTools(
      widthControls.element,
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return {
    element: card,
    collapse,
    wasUserToggled: () => userToggled,
    resetUserToggle: () => {
      userToggled = false;
    },
  };
}

function buildDiagnosticsContent(): HTMLDivElement {
  const body = document.createElement("div");
  body.className = "cards-card__body";

  const layerGrid = document.createElement("dl");
  layerGrid.className = "cards-dossier__grid";

  const specs: readonly { key: string; value: string }[] = [
    { key: "LAYER 01", value: "cards.tokens" },
    { key: "LAYER 02", value: "cards.base" },
    { key: "LAYER 03", value: "cards.layout" },
    { key: "LAYER 04", value: "cards.components" },
    { key: "LAYER 05", value: "cards.utilities" },
    { key: "GRID RATIO", value: "1.85fr / 1fr (65/35)" },
  ];

  for (const spec of specs) {
    const cell = document.createElement("div");
    cell.className = "cards-dossier__cell";

    const dt = document.createElement("dt");
    dt.className = "cards-dossier__key";
    dt.textContent = spec.key;

    const dd = document.createElement("dd");
    dd.className = "cards-dossier__value";
    dd.textContent = spec.value;

    cell.appendChild(dt);
    cell.appendChild(dd);
    layerGrid.appendChild(cell);
  }

  const telemetryGrid = document.createElement("div");
  telemetryGrid.className = "cards-telemetry__grid";

  const checks: readonly {
    label: string;
    value: string;
    meta: string;
    tone: StatusTone;
  }[] = [
    {
      label: "STICKY RAIL",
      value: "ISOLATED",
      meta: "FLUID + CONTAINED",
      tone: "success",
    },
    {
      label: "COLLAPSE FX",
      value: "1FR -> 0FR",
      meta: "PURE CSS GRID",
      tone: "info",
    },
    {
      label: "GECKO / BLINK",
      value: "VECTOR CRISP",
      meta: "ZERO BITMAP WARP",
      tone: "success",
    },
    {
      label: "HEADER GUARD",
      value: "<= 24REM CQI",
      meta: "ZERO CLIPPING",
      tone: "accent",
    },
  ];

  for (const check of checks) {
    const node = document.createElement("div");
    node.className = "cards-node";
    node.setAttribute("data-cards-status", check.tone);

    const head = document.createElement("div");
    head.className = "cards-node__header";

    const label = document.createElement("span");
    label.className = "cards-node__label";
    label.textContent = check.label;
    head.appendChild(label);

    const value = document.createElement("span");
    value.className = "cards-node__value";
    value.textContent = check.value;

    const meta = document.createElement("span");
    meta.className = "cards-node__meta";
    meta.textContent = check.meta;

    node.appendChild(head);
    node.appendChild(value);
    node.appendChild(meta);
    telemetryGrid.appendChild(node);
  }

  const summaryNote = document.createElement("p");
  summaryNote.className = "cards-dossier__bio cards-prose";
  summaryNote.textContent =
    "Scroll down in Fluid or Contained mode to confirm that the 35% secondary rail remains pinned while primary cards collapse and expand with zero cross-column displacement.";

  const calloutGrid = document.createElement("div");
  calloutGrid.className = "docs-callout-grid";

  const calloutSpecs: readonly {
    modifier: string;
    kicker: string;
    body: string;
  }[] = [
    {
      modifier: "cards-callout cards-callout--info",
      kicker: "INFO // 8 ARCHETYPES",
      body: "Gallery, Map, and Calendar extend the 5 core cards inside @layer cards.components.",
    },
    {
      modifier: "cards-callout cards-callout--success",
      kicker: "PASS // WCAG AA",
      body: "All token surfaces maintain >= 4.5:1 contrast across Dark/Light and 3 accent packs.",
    },
    {
      modifier: "cards-callout cards-callout--danger",
      kicker: "GUARD // ZERO HEX",
      body: "Hardcoded hex literals are forbidden outside @layer cards.tokens and enforced in CI.",
    },
  ];

  for (const item of calloutSpecs) {
    const callout = document.createElement("aside");
    callout.className = item.modifier;

    const cKicker = document.createElement("p");
    cKicker.className = "cards-callout__kicker";
    cKicker.textContent = item.kicker;

    const cBody = document.createElement("p");
    cBody.className = "cards-callout__body cards-prose";
    cBody.textContent = item.body;

    callout.appendChild(cKicker);
    callout.appendChild(cBody);
    calloutGrid.appendChild(callout);
  }

  body.appendChild(layerGrid);
  body.appendChild(telemetryGrid);
  body.appendChild(calloutGrid);
  body.appendChild(summaryNote);
  return body;
}

interface GalleryPlateSpec {
  id: string;
  code: string;
  title: string;
  meta: string;
  caption: string;
  variant: "topology" | "radar" | "layers";
}

const GALLERY_PLATES: readonly GalleryPlateSpec[] = [
  {
    id: "plate-01",
    code: "PLATE 01",
    title: "Topology Grid Matrix",
    meta: "16:10 // CQI 1->2->3 COL",
    caption:
      "Container-responsive plate wireframe adapting cleanly from 320px sidebar rails to 960px+ desktop bento tiles.",
    variant: "topology",
  },
  {
    id: "plate-02",
    code: "PLATE 02",
    title: "Signal Sweep Telemetry",
    meta: "16:10 // TABULAR-NUMS",
    caption:
      "Procedural vector radar ring schematic styled strictly with --cards-* surface, border, and accent tokens.",
    variant: "radar",
  },
  {
    id: "plate-03",
    code: "PLATE 03",
    title: "Cascade Layer Blueprint",
    meta: "16:10 // 5 @LAYER ORDER",
    caption:
      "Hardware-instrument layer stack diagram verifying tokens, base, layout, components, and utilities order.",
    variant: "layers",
  },
];

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string>,
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

function buildProceduralPlateSvg(
  plate: GalleryPlateSpec,
  className: string,
): SVGSVGElement {
  const svg = svgEl("svg", {
    viewBox: "0 0 320 200",
    role: "img",
    "aria-label": `${plate.title} technical wireframe plate`,
  });
  svg.setAttribute("class", className);

  // Subtle background hairline grid
  for (let x = 32; x < 320; x += 32) {
    svg.appendChild(
      svgEl("line", {
        x1: String(x),
        y1: "0",
        x2: String(x),
        y2: "200",
        stroke: "var(--cards-border-subtle)",
        "stroke-width": "1",
      }),
    );
  }
  for (let y = 40; y < 200; y += 40) {
    svg.appendChild(
      svgEl("line", {
        x1: "0",
        y1: String(y),
        x2: "320",
        y2: String(y),
        stroke: "var(--cards-border-subtle)",
        "stroke-width": "1",
      }),
    );
  }

  // Outer technical frame
  svg.appendChild(
    svgEl("rect", {
      x: "14",
      y: "14",
      width: "292",
      height: "172",
      fill: "none",
      stroke: "var(--cards-border-default)",
      "stroke-width": "1",
    }),
  );

  if (plate.variant === "topology") {
    const rects: readonly [number, number, number, number, boolean][] = [
      [28, 34, 152, 62, true],
      [190, 34, 102, 62, false],
      [28, 106, 84, 62, false],
      [122, 106, 84, 62, false],
      [216, 106, 76, 62, true],
    ];
    for (const [x, y, w, h, accent] of rects) {
      svg.appendChild(
        svgEl("rect", {
          x: String(x),
          y: String(y),
          width: String(w),
          height: String(h),
          rx: "2",
          fill: accent ? "var(--cards-accent-bg)" : "var(--cards-bg-surface)",
          stroke: accent
            ? "var(--cards-accent-solid)"
            : "var(--cards-border-strong)",
          "stroke-width": accent ? "1.5" : "1",
        }),
      );
    }
    svg.appendChild(
      svgEl("polyline", {
        points: "44,65 86,52 128,74 166,48",
        fill: "none",
        stroke: "var(--cards-accent-text)",
        "stroke-width": "1.5",
      }),
    );
  } else if (plate.variant === "radar") {
    for (const r of [24, 48, 72]) {
      svg.appendChild(
        svgEl("circle", {
          cx: "160",
          cy: "100",
          r: String(r),
          fill: "none",
          stroke: r === 48 ? "var(--cards-accent-border)" : "var(--cards-border-strong)",
          "stroke-width": "1",
          "stroke-dasharray": r === 72 ? "4 4" : "none",
        }),
      );
    }
    svg.appendChild(
      svgEl("line", {
        x1: "76",
        y1: "100",
        x2: "244",
        y2: "100",
        stroke: "var(--cards-border-default)",
        "stroke-width": "1",
      }),
    );
    svg.appendChild(
      svgEl("line", {
        x1: "160",
        y1: "22",
        x2: "160",
        y2: "178",
        stroke: "var(--cards-border-default)",
        "stroke-width": "1",
      }),
    );
    svg.appendChild(
      svgEl("line", {
        x1: "160",
        y1: "100",
        x2: "212",
        y2: "58",
        stroke: "var(--cards-accent-solid)",
        "stroke-width": "2",
      }),
    );
    svg.appendChild(
      svgEl("circle", {
        cx: "212",
        cy: "58",
        r: "4",
        fill: "var(--cards-accent-solid)",
      }),
    );
    svg.appendChild(
      svgEl("circle", {
        cx: "126",
        cy: "128",
        r: "3.5",
        fill: "var(--cards-status-success)",
      }),
    );
  } else {
    const layers = ["TOKENS", "BASE", "LAYOUT", "COMPONENTS", "UTILITIES"];
    layers.forEach((name, idx) => {
      const y = 30 + idx * 28;
      const isHighlight = idx === 3;
      svg.appendChild(
        svgEl("rect", {
          x: String(34 + idx * 8),
          y: String(y),
          width: String(252 - idx * 16),
          height: "20",
          rx: "2",
          fill: isHighlight ? "var(--cards-accent-bg)" : "var(--cards-bg-surface)",
          stroke: isHighlight
            ? "var(--cards-accent-solid)"
            : "var(--cards-border-strong)",
          "stroke-width": isHighlight ? "1.5" : "1",
        }),
      );
      const label = svgEl("text", {
        x: "160",
        y: String(y + 13),
        "text-anchor": "middle",
        fill: isHighlight ? "var(--cards-accent-text)" : "var(--cards-text-secondary)",
        "font-family": "var(--cards-font-mono)",
        "font-size": "9",
        "letter-spacing": "1.2",
      });
      label.textContent = `0${idx + 1} // ${name}`;
      svg.appendChild(label);
    });
  }

  const plateCode = svgEl("text", {
    x: "24",
    y: "27",
    fill: "var(--cards-text-muted)",
    "font-family": "var(--cards-font-mono)",
    "font-size": "8",
    "letter-spacing": "1.2",
  });
  plateCode.textContent = `${plate.code} // VECTOR SVG`;
  svg.appendChild(plateCode);

  return svg;
}

function buildGalleryTile(onExpand: ExpandHandler): CollapsibleTileHandle {
  const card = document.createElement("article");
  card.className = "cards-card cards-gallery cards-stack__fit";

  let userToggled = false;
  let stripMode = false;

  const summary = createSummaryTag("3 PLATES // 16:10");

  const body = document.createElement("div");
  body.className = "cards-card__body";

  // Micro-primitive: .cards-meta-strip
  const metaStrip = document.createElement("div");
  metaStrip.className = "cards-meta-strip";

  const metaItems: readonly { label: string; value: string; accent?: boolean }[] = [
    { label: "RATING", value: "4.9 / 5.0", accent: true },
    { label: "SET", value: "WIREFRAME PLATES" },
    { label: "WINDOW", value: "00:00 - 24:00 UTC" },
  ];

  for (const item of metaItems) {
    const span = document.createElement("span");
    span.className = "cards-meta-strip__item";

    const lbl = document.createElement("span");
    lbl.className = "cards-meta-strip__label";
    lbl.textContent = item.label;

    const val = document.createElement("span");
    val.className = item.accent
      ? "cards-meta-strip__value cards-meta-strip__value--accent"
      : "cards-meta-strip__value";
    val.textContent = item.value;

    span.appendChild(lbl);
    span.appendChild(val);
    metaStrip.appendChild(span);
  }

  const layoutAction = document.createElement("button");
  layoutAction.type = "button";
  layoutAction.className = "cards-meta-strip__action";
  layoutAction.textContent = "MODE: GRID -> STRIP";
  layoutAction.setAttribute("aria-pressed", "false");
  metaStrip.appendChild(layoutAction);

  const grid = document.createElement("div");
  grid.className = "cards-gallery__grid";

  const openLightbox = (plate: GalleryPlateSpec, trigger: HTMLButtonElement) => {
    onExpand(
      {
        kicker: `ARCHETYPE 06 // LIGHTBOX // ${plate.code}`,
        title: plate.title,
        badge: createBadge(plate.meta, "accent"),
        footerLeft: "LIGHTBOX DIALOG // FOCUS-RETURN + INERT BACKDROP",
        buildContent: () => {
          const figure = document.createElement("figure");
          figure.className = "cards-lightbox__figure";

          const imgSvg = buildProceduralPlateSvg(
            plate,
            "cards-lightbox__img docs-plate-svg",
          );

          const figcaption = document.createElement("figcaption");
          figcaption.className = "cards-lightbox__caption";

          const capTitle = document.createElement("span");
          capTitle.className = "cards-lightbox__title";
          capTitle.textContent = plate.caption;

          const capMeta = document.createElement("span");
          capMeta.className = "cards-lightbox__meta";
          capMeta.textContent = `${plate.code} // ${plate.meta}`;

          figcaption.appendChild(capTitle);
          figcaption.appendChild(capMeta);

          figure.appendChild(imgSvg);
          figure.appendChild(figcaption);
          return figure;
        },
      },
      trigger,
    );
  };

  for (const plate of GALLERY_PLATES) {
    const item = document.createElement("figure");
    item.className = "cards-gallery__item";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "cards-gallery__trigger";
    trigger.setAttribute("aria-label", `Inspect ${plate.title} in lightbox`);

    const mediaSvg = buildProceduralPlateSvg(
      plate,
      "cards-gallery__media docs-plate-svg",
    );

    const caption = document.createElement("figcaption");
    caption.className = "cards-gallery__caption";

    const pTitle = document.createElement("span");
    pTitle.className = "cards-gallery__title";
    pTitle.textContent = plate.title;

    const pMeta = document.createElement("span");
    pMeta.className = "cards-gallery__meta";
    pMeta.textContent = `${plate.code} // ${plate.meta}`;

    caption.appendChild(pTitle);
    caption.appendChild(pMeta);

    trigger.appendChild(mediaSvg);
    trigger.appendChild(caption);
    trigger.addEventListener("click", () => openLightbox(plate, trigger));

    item.appendChild(trigger);
    grid.appendChild(item);
  }

  layoutAction.addEventListener("click", () => {
    stripMode = !stripMode;
    card.classList.toggle("cards-gallery--strip", stripMode);
    layoutAction.setAttribute("aria-pressed", String(stripMode));
    layoutAction.textContent = stripMode
      ? "MODE: STRIP -> GRID"
      : "MODE: GRID -> STRIP";
    summary.textContent = stripMode ? "3 PLATES // STRIP" : "3 PLATES // 16:10";
  });

  body.appendChild(metaStrip);
  body.appendChild(grid);

  const footer = createFooter(
    "CONTAINER QUERY // 1 -> 2 -> 3 COLS",
    "CLICK PLATE FOR LIGHTBOX",
  );
  const collapsible = createCollapsibleSection(body, footer);

  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Technical Plate Archive",
    () => {
      userToggled = true;
    },
  );

  const expandBtn = createExpandTrigger("Expand Technical Plate Archive", () => {
    const firstPlate = GALLERY_PLATES[0];
    if (firstPlate) {
      openLightbox(firstPlate, expandBtn);
    }
  });

  const header = createCardHeader(
    "ARCHETYPE 06 // GALLERY + META STRIP",
    "Technical Plate Archive",
    summary,
    createHeaderTools(
      createBadge("LIGHTBOX", "accent"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return {
    element: card,
    collapse,
    wasUserToggled: () => userToggled,
    resetUserToggle: () => {
      userToggled = false;
    },
  };
}

interface WaypointSpec {
  index: string;
  label: string;
  place: string;
  coords: string;
  lat: string;
  lon: string;
  svgX: number;
  svgY: number;
}

const MAP_WAYPOINTS: readonly WaypointSpec[] = [
  {
    index: "01",
    label: "PORTAL NORTE",
    place: "Portal Norte Hub // Sector B18",
    coords: "04.7547 N, 74.0461 W // ALT 2556M",
    lat: "4.7547",
    lon: "-74.0461",
    svgX: 92,
    svgY: 54,
  },
  {
    index: "02",
    label: "HEROES NODE",
    place: "Estacion Heroes // Corridor Caracas",
    coords: "04.6683 N, 74.0604 W // ALT 2564M",
    lat: "4.6683",
    lon: "-74.0604",
    svgX: 168,
    svgY: 96,
  },
  {
    index: "03",
    label: "CALLE 72 HUB",
    place: "Estacion Calle 72 // Feeder C15",
    coords: "04.6584 N, 74.0619 W // ALT 2571M",
    lat: "4.6584",
    lon: "-74.0619",
    svgX: 244,
    svgY: 132,
  },
];

function buildMapSlotSvg(activeIndex: number): SVGSVGElement {
  const active = MAP_WAYPOINTS[activeIndex] ?? MAP_WAYPOINTS[0];
  if (!active) {
    return svgEl("svg", { viewBox: "0 0 320 180", "aria-hidden": "true" });
  }
  const svg = svgEl("svg", {
    viewBox: "0 0 320 180",
    role: "img",
    "aria-label": `Coordinate sector plot centered on ${active.place}`,
  });
  svg.setAttribute("class", "docs-map-svg");

  for (let x = 32; x < 320; x += 32) {
    svg.appendChild(
      svgEl("line", {
        x1: String(x),
        y1: "0",
        x2: String(x),
        y2: "180",
        stroke: "var(--cards-border-subtle)",
        "stroke-width": "1",
      }),
    );
  }
  for (let y = 30; y < 180; y += 30) {
    svg.appendChild(
      svgEl("line", {
        x1: "0",
        y1: String(y),
        x2: "320",
        y2: String(y),
        stroke: "var(--cards-border-subtle)",
        "stroke-width": "1",
      }),
    );
  }

  // Corridor polyline connecting waypoints
  svg.appendChild(
    svgEl("polyline", {
      points: MAP_WAYPOINTS.map((w) => `${w.svgX},${w.svgY}`).join(" "),
      fill: "none",
      stroke: "var(--cards-accent-border)",
      "stroke-width": "2",
      "stroke-dasharray": "4 3",
    }),
  );

  // Active crosshair lines
  svg.appendChild(
    svgEl("line", {
      x1: String(active.svgX),
      y1: "0",
      x2: String(active.svgX),
      y2: "180",
      stroke: "var(--cards-border-strong)",
      "stroke-width": "1",
    }),
  );
  svg.appendChild(
    svgEl("line", {
      x1: "0",
      y1: String(active.svgY),
      x2: "320",
      y2: String(active.svgY),
      stroke: "var(--cards-border-strong)",
      "stroke-width": "1",
    }),
  );

  // Waypoint markers
  MAP_WAYPOINTS.forEach((wp, idx) => {
    const isSelected = idx === activeIndex;
    if (isSelected) {
      svg.appendChild(
        svgEl("circle", {
          cx: String(wp.svgX),
          cy: String(wp.svgY),
          r: "14",
          fill: "var(--cards-accent-bg)",
          stroke: "var(--cards-accent-solid)",
          "stroke-width": "1.5",
        }),
      );
    }
    svg.appendChild(
      svgEl("circle", {
        cx: String(wp.svgX),
        cy: String(wp.svgY),
        r: isSelected ? "4.5" : "3.5",
        fill: isSelected ? "var(--cards-accent-solid)" : "var(--cards-text-muted)",
      }),
    );
    const tag = svgEl("text", {
      x: String(wp.svgX + 10),
      y: String(wp.svgY - 8),
      fill: isSelected ? "var(--cards-accent-text)" : "var(--cards-text-muted)",
      "font-family": "var(--cards-font-mono)",
      "font-size": "8",
      "letter-spacing": "0.8",
    });
    tag.textContent = `${wp.index} ${wp.label}`;
    svg.appendChild(tag);
  });

  const gridStamp = svgEl("text", {
    x: "12",
    y: "168",
    fill: "var(--cards-text-muted)",
    "font-family": "var(--cards-font-mono)",
    "font-size": "8",
    "letter-spacing": "1",
  });
  gridStamp.textContent = `SECTOR PLOT // ${active.coords}`;
  svg.appendChild(gridStamp);

  return svg;
}

function buildMapContent(
  initialIndex: number,
  onSelect?: (wp: WaypointSpec) => void,
): HTMLDivElement {
  let activeIdx = initialIndex;

  const body = document.createElement("div");
  body.className = "cards-card__body";

  const mapHeader = document.createElement("div");
  mapHeader.className = "cards-map__header";

  const meta = document.createElement("div");
  meta.className = "cards-map__meta";

  const placeEl = document.createElement("p");
  placeEl.className = "cards-map__place";

  const coordsEl = document.createElement("p");
  coordsEl.className = "cards-map__coords";

  meta.appendChild(placeEl);
  meta.appendChild(coordsEl);

  const extLink = document.createElement("a");
  extLink.className = "cards-map__external";
  extLink.target = "_blank";
  extLink.rel = "noopener noreferrer";
  const extLabel = document.createElement("span");
  extLabel.textContent = "Open Map";
  extLink.appendChild(extLabel);
  extLink.appendChild(createIconSvg("external"));

  mapHeader.appendChild(meta);
  mapHeader.appendChild(extLink);

  const frame = document.createElement("div");
  frame.className = "cards-map__frame cards-map__frame--compact";

  const slot = document.createElement("div");
  slot.className = "cards-map__slot";
  frame.appendChild(slot);

  const waypointList = document.createElement("ul");
  waypointList.className = "cards-map__waypoints";

  const waypointButtons: HTMLButtonElement[] = [];

  const syncWaypoint = (idx: number) => {
    const wp = MAP_WAYPOINTS[idx] ?? MAP_WAYPOINTS[0];
    if (!wp) {
      return;
    }
    activeIdx = idx;
    placeEl.textContent = wp.place;
    coordsEl.textContent = wp.coords;
    extLink.href = `https://www.openstreetmap.org/?mlat=${wp.lat}&mlon=${wp.lon}#map=15/${wp.lat}/${wp.lon}`;
    slot.replaceChildren(buildMapSlotSvg(idx));
    waypointButtons.forEach((btn, i) => {
      const selected = i === idx;
      btn.setAttribute("aria-pressed", String(selected));
      btn.setAttribute("data-selected", String(selected));
    });
    onSelect?.(wp);
  };

  MAP_WAYPOINTS.forEach((wp, idx) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-map__waypoint";

    const idxSpan = document.createElement("span");
    idxSpan.className = "cards-map__waypoint-index";
    idxSpan.textContent = wp.index;

    const lblSpan = document.createElement("span");
    lblSpan.textContent = wp.label;

    btn.appendChild(idxSpan);
    btn.appendChild(lblSpan);
    btn.addEventListener("click", () => syncWaypoint(idx));

    waypointButtons.push(btn);
    li.appendChild(btn);
    waypointList.appendChild(li);
  });

  // Micro-primitive: .cards-callout--warning
  const callout = document.createElement("aside");
  callout.className = "cards-callout cards-callout--warning";

  const cKicker = document.createElement("p");
  cKicker.className = "cards-callout__kicker";
  cKicker.textContent = "ADVISORY // ZERO-SDK SLOT";

  const cBody = document.createElement("p");
  cBody.className = "cards-callout__body cards-prose";
  cBody.textContent =
    "Supports lazy iframes with adaptive dark-mode CSS filter or host-mounted vector/Leaflet slots inside .cards-map__slot.";

  callout.appendChild(cKicker);
  callout.appendChild(cBody);

  body.appendChild(mapHeader);
  body.appendChild(frame);
  body.appendChild(waypointList);
  body.appendChild(callout);

  syncWaypoint(activeIdx);
  return body;
}

function buildMapTile(onExpand: ExpandHandler): CollapsibleTileHandle {
  const card = document.createElement("article");
  card.className = "cards-card cards-map";

  let userToggled = false;
  let currentWpIndex = 0;

  const summary = createSummaryTag("01 // PORTAL NORTE");
  const body = buildMapContent(0, (wp) => {
    currentWpIndex = MAP_WAYPOINTS.findIndex((item) => item.index === wp.index);
    summary.textContent = `${wp.index} // ${wp.label}`;
  });

  const footer = createFooter("ZERO MAP SDK // TOKEN SLOT", "3 WAYPOINTS");
  const collapsible = createCollapsibleSection(body, footer);

  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Corridor Telemetry Sector",
    () => {
      userToggled = true;
    },
  );

  const expandBtn = createExpandTrigger("Expand Corridor Telemetry Sector", () => {
    onExpand(
      {
        kicker: "ARCHETYPE 07 // MAP // EXPANDED",
        title: "Corridor Telemetry Sector",
        badge: createBadge("ZERO SDK", "info"),
        footerLeft: "TABULAR COORDINATES // ADAPTIVE SLOT",
        buildContent: () => buildMapContent(Math.max(0, currentWpIndex)),
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "ARCHETYPE 07 // MAP + CALLOUT",
    "Corridor Telemetry Sector",
    summary,
    createHeaderTools(
      createBadge("ZERO SDK", "info"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return {
    element: card,
    collapse,
    wasUserToggled: () => userToggled,
    resetUserToggle: () => {
      userToggled = false;
    },
  };
}

interface CalendarDaySpec {
  num: string;
  iso: string;
  baseState: "default" | "outside" | "active" | "rest" | "today";
  dots?: readonly StatusTone[];
  noteTag: string;
  noteText: string;
}

const CALENDAR_DAYS: readonly CalendarDaySpec[] = [
  { num: "30", iso: "2026-11-30", baseState: "outside", noteTag: "NOV 30 // OUTSIDE", noteText: "Previous billing cycle closed." },
  { num: "01", iso: "2026-12-01", baseState: "default", noteTag: "DEC 01 // OPEN", noteText: "No scheduled maintenance windows." },
  { num: "02", iso: "2026-12-02", baseState: "active", dots: ["success"], noteTag: "DEC 02 // SCHEDULED", noteText: "Token contrast regression audit complete." },
  { num: "03", iso: "2026-12-03", baseState: "default", noteTag: "DEC 03 // OPEN", noteText: "Standard operational window." },
  { num: "04", iso: "2026-12-04", baseState: "active", dots: ["info"], noteTag: "DEC 04 // SCHEDULED", noteText: "Layout engine 65/35 zone review." },
  { num: "05", iso: "2026-12-05", baseState: "rest", noteTag: "DEC 05 // REST BUFFER", noteText: "Low-chrome weekend freeze buffer; no deployments." },
  { num: "06", iso: "2026-12-06", baseState: "rest", noteTag: "DEC 06 // REST BUFFER", noteText: "Low-chrome weekend freeze buffer; no deployments." },
  { num: "07", iso: "2026-12-07", baseState: "active", dots: ["success", "accent"], noteTag: "DEC 07 // RELEASE", noteText: "v0.2.0-alpha.1 Milestone 1 sealed and tagged." },
  { num: "08", iso: "2026-12-08", baseState: "default", noteTag: "DEC 08 // OPEN", noteText: "Field testing across 320px to 2560px viewports." },
  { num: "09", iso: "2026-12-09", baseState: "today", dots: ["accent", "success"], noteTag: "DEC 09 // TODAY", noteText: "v0.2.1-alpha.1 extended archetypes and micro-primitives live." },
  { num: "10", iso: "2026-12-10", baseState: "active", dots: ["warning"], noteTag: "DEC 10 // SCHEDULED", noteText: "Oritinerary showcase adoption and visual parity pass." },
  { num: "11", iso: "2026-12-11", baseState: "default", noteTag: "DEC 11 // OPEN", noteText: "Schema v1 contract preparation window." },
  { num: "12", iso: "2026-12-12", baseState: "rest", noteTag: "DEC 12 // REST BUFFER", noteText: "Scheduled recovery day; automated CI checks only." },
  { num: "13", iso: "2026-12-13", baseState: "rest", noteTag: "DEC 13 // REST BUFFER", noteText: "Scheduled recovery day; automated CI checks only." },
  { num: "14", iso: "2026-12-14", baseState: "active", dots: ["info", "accent"], noteTag: "DEC 14 // SCHEDULED", noteText: "Card Schema v1 (8 archetypes) validator sprint kickoff." },
  { num: "15", iso: "2026-12-15", baseState: "default", noteTag: "DEC 15 // OPEN", noteText: "Named slots contract drafting." },
  { num: "16", iso: "2026-12-16", baseState: "active", dots: ["success"], noteTag: "DEC 16 // SCHEDULED", noteText: "EN/ES i18n resolver verification." },
  { num: "17", iso: "2026-12-17", baseState: "default", noteTag: "DEC 17 // OPEN", noteText: "Standard operational window." },
  { num: "18", iso: "2026-12-18", baseState: "active", dots: ["danger"], noteTag: "DEC 18 // DEADLINE", noteText: "DeckSpec Schema v1 freeze checkpoint." },
  { num: "19", iso: "2026-12-19", baseState: "rest", noteTag: "DEC 19 // REST BUFFER", noteText: "Weekend buffer slot." },
  { num: "20", iso: "2026-12-20", baseState: "rest", noteTag: "DEC 20 // REST BUFFER", noteText: "Weekend buffer slot." },
  { num: "21", iso: "2026-12-21", baseState: "default", noteTag: "DEC 21 // OPEN", noteText: "Vanilla renderer benchmark window." },
  { num: "22", iso: "2026-12-22", baseState: "active", dots: ["info"], noteTag: "DEC 22 // SCHEDULED", noteText: "Zero-dependency DOM renderer milestone check." },
  { num: "23", iso: "2026-12-23", baseState: "default", noteTag: "DEC 23 // OPEN", noteText: "Interactive catalog review." },
  { num: "24", iso: "2026-12-24", baseState: "rest", noteTag: "DEC 24 // REST BUFFER", noteText: "Holiday quiet window; zero breaking merges." },
  { num: "25", iso: "2026-12-25", baseState: "rest", noteTag: "DEC 25 // REST BUFFER", noteText: "Holiday quiet window; zero breaking merges." },
  { num: "26", iso: "2026-12-26", baseState: "rest", noteTag: "DEC 26 // REST BUFFER", noteText: "Weekend buffer slot." },
  { num: "27", iso: "2026-12-27", baseState: "rest", noteTag: "DEC 27 // REST BUFFER", noteText: "Weekend buffer slot." },
  { num: "28", iso: "2026-12-28", baseState: "default", noteTag: "DEC 28 // OPEN", noteText: "Playwright + axe-core QA sweep preparation." },
  { num: "29", iso: "2026-12-29", baseState: "active", dots: ["success"], noteTag: "DEC 29 // SCHEDULED", noteText: "Bilingual manual parity verification." },
  { num: "30", iso: "2026-12-30", baseState: "default", noteTag: "DEC 30 // OPEN", noteText: "Release candidate dry run." },
  { num: "31", iso: "2026-12-31", baseState: "rest", noteTag: "DEC 31 // REST BUFFER", noteText: "End-of-year release freeze." },
  { num: "01", iso: "2027-01-01", baseState: "outside", noteTag: "JAN 01 // OUTSIDE", noteText: "Next cycle starts." },
  { num: "02", iso: "2027-01-02", baseState: "outside", noteTag: "JAN 02 // OUTSIDE", noteText: "Next cycle weekend." },
  { num: "03", iso: "2027-01-03", baseState: "outside", noteTag: "JAN 03 // OUTSIDE", noteText: "Next cycle weekend." },
];

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

function buildCalendarContent(
  initialIso: string,
  onSelect?: (day: CalendarDaySpec) => void,
): HTMLDivElement {
  let selectedIso = initialIso;

  const body = document.createElement("div");
  body.className = "cards-card__body";

  const calHeader = document.createElement("div");
  calHeader.className = "cards-calendar__header";

  const monthEl = document.createElement("p");
  monthEl.className = "cards-calendar__month";
  monthEl.textContent = "DECEMBER 2026";

  const controls = document.createElement("div");
  controls.className = "cards-calendar__controls";

  const rangePill = document.createElement("span");
  rangePill.className = "cards-calendar__range";
  controls.appendChild(rangePill);

  calHeader.appendChild(monthEl);
  calHeader.appendChild(controls);

  const weekdaysRow = document.createElement("div");
  weekdaysRow.className = "cards-calendar__weekdays";
  weekdaysRow.setAttribute("aria-hidden", "true");
  for (const wd of WEEKDAYS) {
    const cell = document.createElement("span");
    cell.className = "cards-calendar__weekday";
    cell.textContent = wd;
    weekdaysRow.appendChild(cell);
  }

  const grid = document.createElement("div");
  grid.className = "cards-calendar__grid";
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "December 2026 schedule dates");

  // Micro-primitive: .cards-note (compact buffer/editorial note)
  const note = document.createElement("div");
  note.className = "cards-note";

  const noteTag = document.createElement("span");
  noteTag.className = "cards-note__tag";

  const noteText = document.createElement("p");
  noteText.className = "cards-note__text";

  const noteMeta = document.createElement("span");
  noteMeta.className = "cards-note__meta";
  noteMeta.textContent = "UTC-5";

  note.appendChild(noteTag);
  note.appendChild(noteText);
  note.appendChild(noteMeta);

  const dayButtons = new Map<string, HTMLButtonElement>();

  const applySelection = (iso: string) => {
    selectedIso = iso;
    const matched =
      CALENDAR_DAYS.find((d) => d.iso === iso) ?? CALENDAR_DAYS[0];
    if (!matched) {
      return;
    }

    for (const day of CALENDAR_DAYS) {
      const btn = dayButtons.get(day.iso);
      if (!btn) {
        continue;
      }
      const isSelected = day.iso === selectedIso;
      if (isSelected) {
        btn.setAttribute("aria-pressed", "true");
        if (day.baseState === "today") {
          btn.setAttribute("data-cards-day", "today");
          btn.setAttribute("aria-current", "date");
        } else {
          btn.setAttribute("data-cards-day", "selected");
          btn.removeAttribute("aria-current");
        }
      } else {
        btn.setAttribute("aria-pressed", "false");
        btn.removeAttribute("aria-current");
        if (day.baseState === "default") {
          btn.removeAttribute("data-cards-day");
        } else {
          btn.setAttribute("data-cards-day", day.baseState);
        }
      }
    }

    rangePill.textContent = `SELECTED // DEC ${matched.num}`;
    noteTag.textContent = matched.noteTag;
    noteText.textContent = matched.noteText;
    onSelect?.(matched);
  };

  for (const day of CALENDAR_DAYS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-calendar__day";
    btn.setAttribute("aria-label", `${day.iso} (${day.baseState})`);

    if (day.baseState === "outside") {
      btn.setAttribute("data-cards-day", "outside");
      btn.disabled = true;
    }

    const numSpan = document.createElement("span");
    numSpan.textContent = day.num;
    btn.appendChild(numSpan);

    if (day.dots && day.dots.length > 0) {
      const dotsWrap = document.createElement("span");
      dotsWrap.className = "cards-calendar__dots";
      dotsWrap.setAttribute("aria-hidden", "true");
      for (const tone of day.dots) {
        const dot = document.createElement("span");
        dot.className = "cards-calendar__dot";
        if (tone !== "accent") {
          dot.setAttribute("data-cards-status", tone);
        }
        dotsWrap.appendChild(dot);
      }
      btn.appendChild(dotsWrap);
    }

    btn.addEventListener("click", () => {
      if (day.baseState !== "outside") {
        applySelection(day.iso);
      }
    });

    dayButtons.set(day.iso, btn);
    grid.appendChild(btn);
  }

  const legend = document.createElement("div");
  legend.className = "cards-calendar__legend";

  const legendEntries: readonly { label: string; cls: string }[] = [
    { label: "ACTIVE", cls: "cards-calendar__swatch cards-calendar__swatch--active" },
    { label: "SELECTED", cls: "cards-calendar__swatch cards-calendar__swatch--selected" },
    { label: "REST", cls: "cards-calendar__swatch cards-calendar__swatch--rest" },
    { label: "TODAY", cls: "cards-calendar__swatch cards-calendar__swatch--today" },
  ];

  for (const item of legendEntries) {
    const entry = document.createElement("span");
    entry.className = "cards-calendar__legend-item";
    const sw = document.createElement("span");
    sw.className = item.cls;
    sw.setAttribute("aria-hidden", "true");
    const txt = document.createElement("span");
    txt.textContent = item.label;
    entry.appendChild(sw);
    entry.appendChild(txt);
    legend.appendChild(entry);
  }

  body.appendChild(calHeader);
  body.appendChild(weekdaysRow);
  body.appendChild(grid);
  body.appendChild(note);
  body.appendChild(legend);

  applySelection(selectedIso);
  return body;
}

function buildCalendarTile(onExpand: ExpandHandler): CollapsibleTileHandle {
  const card = document.createElement("article");
  card.className = "cards-card cards-calendar";

  let userToggled = false;
  let currentIso = "2026-12-09";

  const summary = createSummaryTag("DEC 2026 // DAY 09");
  const body = buildCalendarContent(currentIso, (day) => {
    currentIso = day.iso;
    summary.textContent = `DEC 2026 // DAY ${day.num}`;
  });

  const footer = createFooter("TABULAR-NUMS // 320PX SAFE", "CLICK DATE TO SELECT");
  const collapsible = createCollapsibleSection(body, footer);

  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "Release & Ops Schedule",
    () => {
      userToggled = true;
    },
  );

  const expandBtn = createExpandTrigger("Expand Release & Ops Schedule", () => {
    onExpand(
      {
        kicker: "ARCHETYPE 08 // CALENDAR // EXPANDED",
        title: "Release & Ops Schedule",
        badge: createBadge("7-COL CQI", "accent"),
        footerLeft: "TABULAR-NUMS // TOKEN SWATCH LEGEND",
        buildContent: () => buildCalendarContent(currentIso),
      },
      expandBtn,
    );
  });

  const header = createCardHeader(
    "ARCHETYPE 08 // CALENDAR + NOTE",
    "Release & Ops Schedule",
    summary,
    createHeaderTools(
      createBadge("7-COL CQI", "accent"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return {
    element: card,
    collapse,
    wasUserToggled: () => userToggled,
    resetUserToggle: () => {
      userToggled = false;
    },
  };
}

function buildVanillaRuntimeProofTile(onExpand: ExpandHandler): CollapsibleTileHandle {
  const host = document.createElement("div");
  host.className = "cards-stack__fit";

  let userToggled = false;
  let activeLocale: "en" | "es" = "en";

  const spec: CardSpec = {
    id: "vanilla-runtime-proof",
    type: "dossier",
    tone: "subtle",
    collapsible: true,
    expandable: true,
    collapsedSummary: {
      en: "JSON -> DOM // @cards/vanilla",
      es: "JSON -> DOM // @cards/vanilla",
    },
    slots: {
      "header-actions": "locale-toggle",
    },
    header: {
      kicker: {
        en: "MILESTONE 3 // JSON-DRIVEN RUNTIME PROOF",
        es: "HITO 3 // PRUEBA DE RUNTIME JSON",
      },
      title: {
        en: "@cards/vanilla Live JSON Renderer",
        es: "Renderizador JSON en Vivo @cards/vanilla",
      },
      subtitle: {
        en: "Mounted directly from a validated CardSpec JSON contract with named slots, safe DOM APIs, and live EN/ES switching.",
        es: "Montado directamente desde un contrato CardSpec JSON validado con slots nombrados, APIs DOM seguras y cambio EN/ES.",
      },
      status: {
        label: { en: "LIVE DOM", es: "DOM ACTIVO" },
        variant: "success",
        pulse: true,
      },
      badge: { label: `v${CARDS_VERSION}`, variant: "accent" },
    },
    metaStrip: [
      { label: { en: "RENDERER", es: "MOTOR" }, value: "mountCard()", accent: true },
      { label: { en: "ARCHETYPES", es: "ARQUETIPOS" }, value: "8 / 8" },
      { label: { en: "XSS SINKS", es: "INYECCION" }, value: "0" },
    ],
    fields: [
      { key: { en: "PACKAGE", es: "PAQUETE" }, value: "@cards/vanilla" },
      { key: { en: "RELEASE", es: "VERSION" }, value: CARDS_VERSION },
      { key: { en: "BUDGET", es: "LIMITE" }, value: "< 10 KB GZIP" },
      { key: { en: "DEPS", es: "DEPS" }, value: "@cards/core ONLY" },
      { key: { en: "SLOTS", es: "SLOTS" }, value: "NODE + CLEANUP" },
      { key: { en: "I18N", es: "IDIOMA" }, value: { en: "EN / ES ACTIVE", es: "ES / EN ACTIVO" } },
    ],
    chips: ["mountCard()", "mountDeck()", "assertCardSpec()", "sanitizeUrl()", "zero-innerHTML"],
    note: {
      kicker: { en: "LIVE PROOF", es: "PRUEBA EN VIVO" },
      text: {
        en: "Toggle EN/ES in the named header-actions slot or collapse this card to verify zero-leak update() and 0fr/1fr motion.",
        es: "Cambia EN/ES en el slot header-actions o colapsa esta tarjeta para verificar update() sin fugas y movimiento 0fr/1fr.",
      },
    },
    footer: {
      left: {
        en: "SCHEMA V1 -> ZERO-BLOAT DOM",
        es: "ESQUEMA V1 -> DOM LIGERO",
      },
      right: "US-009 VERIFIED",
    },
  };

  const makeLocaleSlot = () => (container: HTMLElement) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-button cards-button--sm";
    btn.textContent = activeLocale === "en" ? "ES" : "EN";
    btn.setAttribute("aria-label", "Toggle runtime card language");
    const onClick = () => {
      activeLocale = activeLocale === "en" ? "es" : "en";
      cardHandle.update(spec, { locale: activeLocale, slots: { "locale-toggle": makeLocaleSlot() } });
    };
    btn.addEventListener("click", onClick);
    container.appendChild(btn);
    return () => {
      btn.removeEventListener("click", onClick);
    };
  };

  const cardHandle = mountCard(host, spec, {
    locale: activeLocale,
    fallbackLocale: "en",
    slots: { "locale-toggle": makeLocaleSlot() },
    onAction: (event) => {
      if (event.type === "collapse-toggle") {
        userToggled = true;
      } else if (event.type === "expand-request") {
        onExpand(
          {
            kicker: "MILESTONE 3 // @cards/vanilla // EXPANDED",
            title: "@cards/vanilla Live JSON Renderer",
            badge: createBadge(`v${CARDS_VERSION}`, "accent"),
            footerLeft: "MOUNTED VIA mountCard() // STRICT CARD SCHEMA V1",
            buildContent: () => {
              const modalHost = document.createElement("div");
              mountCard(modalHost, { ...spec, collapsible: false, expandable: false }, { locale: activeLocale });
              return modalHost;
            },
          },
          event.trigger as HTMLButtonElement,
        );
      }
    },
  });

  const setCollapsed = (collapsed: boolean) => {
    const cardEl = cardHandle.element;
    const collapsibleEl = cardEl.querySelector(".cards-card__collapsible") as HTMLElement | null;
    const collapseBtn = cardEl.querySelector(".cards-card__collapse") as HTMLButtonElement | null;
    if (collapsed) {
      cardEl.setAttribute("data-cards-collapsed", "true");
    } else {
      cardEl.removeAttribute("data-cards-collapsed");
    }
    if (collapsibleEl) {
      collapsibleEl.inert = collapsed;
    }
    if (collapseBtn) {
      collapseBtn.setAttribute("aria-expanded", String(!collapsed));
    }
  };

  const getCollapseButton = (): HTMLButtonElement =>
    (cardHandle.element.querySelector(".cards-card__collapse") as HTMLButtonElement | null) ??
    document.createElement("button");

  return {
    element: host,
    collapse: {
      button: getCollapseButton(),
      setCollapsed,
      isCollapsed: () => cardHandle.element.getAttribute("data-cards-collapsed") === "true",
    },
    wasUserToggled: () => userToggled,
    resetUserToggle: () => {
      userToggled = false;
    },
  };
}

function buildDiagnosticsTile(onExpand: ExpandHandler): CollapsibleTileHandle {
  const card = document.createElement("article");
  card.className = "cards-card cards-dossier cards-stack__fit";

  let userToggled = false;
  const body = buildDiagnosticsContent();
  const footer = createFooter(
    "MILESTONE 1 SEAL // ZERO VIEW-TRANSITION WARPING",
    "5 LAYERS VERIFIED",
  );
  const collapsible = createCollapsibleSection(body, footer);

  const collapse = createCollapseTrigger(
    card,
    collapsible,
    "System Diagnostics & Layer Contract",
    () => {
      userToggled = true;
    },
  );
  const summary = createSummaryTag("5 LAYERS // 65/35");

  const expandBtn = createExpandTrigger(
    "Expand System Diagnostics & Layer Contract",
    () => {
      onExpand(
        {
          kicker: "SYSTEM DIAGNOSTICS // QUICK REFERENCE // EXPANDED",
          title: "System Diagnostics & Layer Contract",
          badge: createBadge("M1 SEAL", "success"),
          footerLeft: "MILESTONE 1 // PURE CSS VECTOR MOTION // ZERO RUNTIME DEPS",
          buildContent: () => buildDiagnosticsContent(),
        },
        expandBtn,
      );
    },
  );

  const header = createCardHeader(
    "SYSTEM DIAGNOSTICS // LAYER CONTRACT",
    "Archetype & Workspace Quick Reference",
    summary,
    createHeaderTools(
      createBadge("M1 SEAL", "success"),
      createHeaderActions(collapse.button, expandBtn),
    ),
  );

  card.appendChild(header);
  card.appendChild(collapsible);
  return {
    element: card,
    collapse,
    wasUserToggled: () => userToggled,
    resetUserToggle: () => {
      userToggled = false;
    },
  };
}

const root = document.getElementById("app");
const overlayRoot = document.getElementById("overlay-root");
const skipLink = document.getElementById("skip-link");

if (root && overlayRoot) {
  let activeCanvasMode: CanvasMode = "fluid";

  document.documentElement.setAttribute("data-cards-canvas", activeCanvasMode);
  document.documentElement.setAttribute("data-cards-theme", "dark");
  document.documentElement.setAttribute("data-cards-accent", "signal");
  document.documentElement.setAttribute("data-cards-density", "comfortable");

  const overlay = createOverlayController(root, overlayRoot, skipLink);

  const topbar = document.createElement("header");
  topbar.className = "cards-surface cards-surface--subtle docs-topbar";

  const brand = document.createElement("div");
  brand.className = "docs-topbar__brand";

  const wordmark = document.createElement("p");
  wordmark.className = "docs-topbar__wordmark";
  wordmark.textContent = "C.A.R.D.S.";

  brand.appendChild(wordmark);
  brand.appendChild(createBadge(`v${CARDS_VERSION}`, "accent"));

  const controls = document.createElement("div");
  controls.className = "docs-topbar__controls";

  const isDesktopViewportGuard = () =>
    window.matchMedia("(min-width: 1024px) and (min-height: 760px)").matches;
  const isCompactViewportHeight = () =>
    window.matchMedia("(max-height: 959px)").matches;

  let stepHandle: CollapsibleTileHandle | null = null;
  let galleryHandle: CollapsibleTileHandle | null = null;
  let mapHandle: CollapsibleTileHandle | null = null;
  let calendarHandle: CollapsibleTileHandle | null = null;
  let sandboxHandle: CollapsibleTileHandle | null = null;
  let vanillaProofHandle: CollapsibleTileHandle | null = null;
  let diagnosticsHandle: CollapsibleTileHandle | null = null;

  const syncPrimaryTilesForCanvas = (mode: CanvasMode) => {
    const autoCollapseSecondaryPrimary = mode === "viewport" && isDesktopViewportGuard();
    const autoCollapseStep =
      autoCollapseSecondaryPrimary && isCompactViewportHeight();

    const secondaryPrimaryHandles = [
      galleryHandle,
      mapHandle,
      calendarHandle,
      sandboxHandle,
      vanillaProofHandle,
      diagnosticsHandle,
    ];
    for (const handle of secondaryPrimaryHandles) {
      if (!handle) {
        continue;
      }
      if (autoCollapseSecondaryPrimary) {
        handle.collapse.setCollapsed(true);
      } else if (!handle.wasUserToggled()) {
        handle.collapse.setCollapsed(false);
      }
    }

    if (stepHandle) {
      if (autoCollapseStep) {
        stepHandle.collapse.setCollapsed(true);
      } else if (!stepHandle.wasUserToggled()) {
        stepHandle.collapse.setCollapsed(false);
      }
    }
  };

  const canvasToggle = createToggleGroup("canvas", CANVAS_MODES, "fluid", (mode) => {
    activeCanvasMode = mode;
    document.documentElement.setAttribute("data-cards-canvas", mode);
    syncPrimaryTilesForCanvas(mode);
  });

  const themeToggle = createToggleGroup("theme", THEMES, "dark", (theme) => {
    document.documentElement.setAttribute("data-cards-theme", theme);
  });

  const accentToggle = createToggleGroup("accent", ACCENTS, "signal", (accent) => {
    document.documentElement.setAttribute("data-cards-accent", accent);
  });

  const densityToggle = createToggleGroup(
    "density",
    DENSITIES,
    "comfortable",
    (density) => {
      document.documentElement.setAttribute("data-cards-density", density);
    },
  );

  controls.appendChild(canvasToggle.element);
  controls.appendChild(themeToggle.element);
  controls.appendChild(accentToggle.element);
  controls.appendChild(densityToggle.element);

  topbar.appendChild(brand);
  topbar.appendChild(controls);

  const resetDefaults = () => {
    activeCanvasMode = "fluid";
    canvasToggle.setValue("fluid", false);
    themeToggle.setValue("dark", false);
    accentToggle.setValue("signal", false);
    densityToggle.setValue("comfortable", false);
    document.documentElement.setAttribute("data-cards-canvas", "fluid");
    document.documentElement.setAttribute("data-cards-theme", "dark");
    document.documentElement.setAttribute("data-cards-accent", "signal");
    document.documentElement.setAttribute("data-cards-density", "comfortable");
    for (const handle of [
      stepHandle,
      galleryHandle,
      mapHandle,
      calendarHandle,
      sandboxHandle,
      vanillaProofHandle,
      diagnosticsHandle,
    ]) {
      handle?.resetUserToggle();
      handle?.collapse.setCollapsed(false);
    }
  };

  const workspace = document.createElement("main");
  workspace.id = "workspace";
  workspace.tabIndex = -1;
  workspace.className = "cards-workspace";
  workspace.setAttribute("aria-label", "C.A.R.D.S. Live Tile Workspace");

  const primaryZone = document.createElement("div");
  primaryZone.className = "cards-workspace__primary";

  const pairedRow = document.createElement("div");
  pairedRow.className = "cards-bento";
  pairedRow.setAttribute("data-cards-cols", "2");
  pairedRow.appendChild(buildTelemetryTile(overlay.open));
  pairedRow.appendChild(buildDossierTile(overlay.open));

  stepHandle = buildStepTile(overlay.open);
  galleryHandle = buildGalleryTile(overlay.open);
  mapHandle = buildMapTile(overlay.open);
  calendarHandle = buildCalendarTile(overlay.open);
  sandboxHandle = buildContainerSandboxTile(overlay.open);
  vanillaProofHandle = buildVanillaRuntimeProofTile(overlay.open);
  diagnosticsHandle = buildDiagnosticsTile(overlay.open);

  const extendedRow = document.createElement("div");
  extendedRow.className = "cards-bento";
  extendedRow.setAttribute("data-cards-cols", "2");
  extendedRow.appendChild(mapHandle.element);
  extendedRow.appendChild(calendarHandle.element);

  primaryZone.appendChild(buildHeroTile(resetDefaults));
  primaryZone.appendChild(pairedRow);
  primaryZone.appendChild(stepHandle.element);
  primaryZone.appendChild(galleryHandle.element);
  primaryZone.appendChild(extendedRow);
  primaryZone.appendChild(sandboxHandle.element);
  primaryZone.appendChild(vanillaProofHandle.element);
  primaryZone.appendChild(diagnosticsHandle.element);

  const secondaryZone = document.createElement("aside");
  secondaryZone.className = "cards-workspace__secondary";
  secondaryZone.setAttribute("aria-label", "Companion Activity and Operational States");
  secondaryZone.appendChild(buildListTile(overlay.open));
  secondaryZone.appendChild(buildStatesTile(overlay.open));

  workspace.appendChild(primaryZone);
  workspace.appendChild(secondaryZone);

  root.replaceChildren(topbar, workspace);

  const viewportGuardMq = window.matchMedia(
    "(min-width: 1024px) and (min-height: 760px)",
  );
  const compactHeightMq = window.matchMedia("(max-height: 959px)");
  const onMediaChange = () => syncPrimaryTilesForCanvas(activeCanvasMode);
  viewportGuardMq.addEventListener("change", onMediaChange);
  compactHeightMq.addEventListener("change", onMediaChange);
}
