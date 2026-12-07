import "@cards/css";
import "./style.css";
import { CARDS_VERSION } from "@cards/core";
import { mountCardStatus } from "@cards/vanilla";

type CanvasMode = "fluid" | "viewport" | "contained";
type ThemeName = "dark" | "light";
type AccentName = "signal" | "transit" | "monochrome";
type DensityName = "comfortable" | "compact";
type WidthPreset = "320px" | "480px" | "768px" | "100%";
type StatePreviewMode = "ready" | "loading" | "empty" | "disabled";
type StatusTone = "accent" | "success" | "warning" | "danger" | "info";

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
    meta: "@cards/css // tokens->base->layout->components",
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

interface ToggleGroupHandle<T extends string> {
  element: HTMLDivElement;
  setValue: (next: T) => void;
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
    setValue: (next: T) => apply(next, true),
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
  card.className = "cards-card cards-hero";
  card.setAttribute("data-cards-tile", "wide");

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
    "Zero-bloat CSS-first design system with Viewport-First Canvas Modes, dense Live-Tile packing, Container Queries, and five operational card archetypes.";

  const meta = document.createElement("div");
  meta.className = "cards-hero__meta";
  meta.appendChild(createStatusPill("ONLINE", "success", true));
  meta.appendChild(createBadge(`v${CARDS_VERSION}`, "accent"));
  meta.appendChild(createBadge("5 ARCHETYPES"));
  meta.appendChild(createBadge("ZERO HEX IN COMPONENTS"));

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

  const vanillaMount = document.createElement("div");
  mountCardStatus(vanillaMount, { label: "@cards/vanilla" });

  actions.appendChild(resetBtn);
  actions.appendChild(vanillaMount);

  const footer = createFooter("MYTHIC SIGNAL 02 // FLUID + VIEWPORT + CONTAINED", actions);

  card.appendChild(body);
  card.appendChild(footer);
  return card;
}

function buildListTile(): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-list";
  card.setAttribute("data-cards-tile", "1x2");

  const header = createCardHeader(
    "ARCHETYPE 04 // LIST & ACTIVITY",
    "Recent Activity & Transit Stops",
    createBadge(`${ACTIVITY_ITEMS.length} EVENTS`, "info"),
  );

  const body = document.createElement("div");
  body.className = "cards-card__body";

  const list = document.createElement("ul");
  list.className = "cards-list__items docs-list-scroll";

  const selectedReadout = document.createElement("span");
  selectedReadout.textContent = "SELECTED // 01";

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

  body.appendChild(list);

  const footer = createFooter("SCROLL-SAFE // INTERNAL OVERFLOW", selectedReadout);

  card.appendChild(header);
  card.appendChild(body);
  card.appendChild(footer);
  return card;
}

function buildTelemetryTile(): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-telemetry";
  card.setAttribute("data-cards-tile", "1x1");

  const header = createCardHeader(
    "ARCHETYPE 02 // TELEMETRY",
    "Host Node: The Beast",
    createStatusPill("NOMINAL", "success", true),
  );

  const body = document.createElement("div");
  body.className = "cards-card__body";

  const kpiRow = document.createElement("div");
  kpiRow.className = "cards-kpi-row";

  const kpis: readonly {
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

  const footer = createFooter("POLL 5000MS", "UPTIME 42D 11H");

  card.appendChild(header);
  card.appendChild(body);
  card.appendChild(footer);
  return card;
}

function buildDossierTile(): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-dossier";
  card.setAttribute("data-cards-tile", "1x1");

  const header = createCardHeader(
    "ARCHETYPE 03 // DOSSIER",
    "SUBJECT // SYSTEM",
    createBadge("FILE 04", "accent"),
  );

  const body = document.createElement("div");
  body.className = "cards-card__body";

  const grid = document.createElement("dl");
  grid.className = "cards-dossier__grid";

  const entries: readonly { key: string; value: string }[] = [
    { key: "PACKAGE", value: "@cards/css" },
    { key: "RELEASE", value: CARDS_VERSION },
    { key: "LAYOUT", value: "CQI + DENSE" },
    { key: "CONTRAST", value: "WCAG AA/AAA" },
    { key: "DEPS", value: "0 RUNTIME" },
    { key: "RADIUS", value: "2PX - 4PX" },
  ];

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
  bio.textContent =
    "Hairline key-value matrix scaling from 1 to 3 columns via @container cards-surface without viewport media hacks.";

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

  const footer = createFooter("MATRIX // HAIRLINE 1PX", "VERIFIED");

  card.appendChild(header);
  card.appendChild(body);
  card.appendChild(footer);
  return card;
}

function buildStepTile(): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card cards-step";
  card.setAttribute("data-cards-tile", "2x1");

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

  stepHeader.appendChild(heading);
  stepHeader.appendChild(controls);

  const body = document.createElement("div");
  body.className = "cards-card__body";

  const fields = document.createElement("div");
  fields.className = "cards-step__fields";

  const originField = document.createElement("div");
  originField.className = "cards-field";
  const originLabel = document.createElement("label");
  originLabel.className = "cards-label";
  originLabel.htmlFor = "docs-origin-input";
  originLabel.textContent = "ORIGIN STATION";
  const originInput = document.createElement("input");
  originInput.id = "docs-origin-input";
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
  routeLabel.htmlFor = "docs-route-input";
  routeLabel.textContent = "ROUTE CODE";
  const routeInput = document.createElement("input");
  routeInput.id = "docs-route-input";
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

  const footer = createFooter("FORM PRIMITIVES // ACTIVE ACCENT", footerStep);

  card.appendChild(stepHeader);
  card.appendChild(body);
  card.appendChild(footer);
  return card;
}

function buildStatesTile(): HTMLElement {
  const card = document.createElement("article");
  card.className = "cards-card";
  card.setAttribute("data-cards-tile", "1x1");

  const previewHost = document.createElement("div");
  previewHost.className = "docs-state-preview";

  const footerState = document.createElement("span");
  footerState.textContent = "MODE // READY";

  const renderState = (mode: StatePreviewMode) => {
    footerState.textContent = `MODE // ${mode.toUpperCase()}`;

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

  const header = createCardHeader(
    "OPERATIONAL STATES",
    "Ready / Skeleton / Empty / Disabled",
  );

  const body = document.createElement("div");
  body.className = "cards-card__body";
  body.appendChild(stateToggle.element);
  body.appendChild(previewHost);

  renderState("ready");

  const footer = createFooter("REDUCED-MOTION SAFE", footerState);

  card.appendChild(header);
  card.appendChild(body);
  card.appendChild(footer);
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

function buildContainerSandboxTile(): HTMLElement {
  const card = document.createElement("section");
  card.className = "cards-card cards-card--subtle";
  card.setAttribute("data-cards-tile", "full");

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
    },
  );

  const header = createCardHeader(
    "@CONTAINER CARDS-SURFACE // LIVE SANDBOX",
    "Container Query Width Resizer",
    widthControls.element,
  );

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

  card.appendChild(header);
  card.appendChild(body);
  return card;
}

const root = document.getElementById("app");

if (root) {
  document.documentElement.setAttribute("data-cards-canvas", "fluid");
  document.documentElement.setAttribute("data-cards-theme", "dark");
  document.documentElement.setAttribute("data-cards-accent", "signal");
  document.documentElement.setAttribute("data-cards-density", "comfortable");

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

  const canvasToggle = createToggleGroup("canvas", CANVAS_MODES, "fluid", (mode) => {
    document.documentElement.setAttribute("data-cards-canvas", mode);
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
    canvasToggle.setValue("fluid");
    themeToggle.setValue("dark");
    accentToggle.setValue("signal");
    densityToggle.setValue("comfortable");
  };

  const bento = document.createElement("section");
  bento.className = "cards-bento cards-bento--dense";
  bento.setAttribute("data-cards-cols", "3");
  bento.setAttribute("data-cards-packing", "dense");

  bento.appendChild(buildHeroTile(resetDefaults));
  bento.appendChild(buildListTile());
  bento.appendChild(buildTelemetryTile());
  bento.appendChild(buildDossierTile());
  bento.appendChild(buildStepTile());
  bento.appendChild(buildStatesTile());
  bento.appendChild(buildContainerSandboxTile());

  root.replaceChildren(topbar, bento);
}
