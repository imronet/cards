import "@cards/css";
import "./style.css";
import { CARDS_VERSION } from "@cards/core";
import { mountCardStatus } from "@cards/vanilla";

type ThemeName = "dark" | "light";
type AccentName = "signal" | "transit" | "monochrome";
type DensityName = "comfortable" | "compact";
type WidthPreset = "320px" | "480px" | "768px" | "100%";

const THEMES: readonly ThemeName[] = ["dark", "light"];
const ACCENTS: readonly AccentName[] = ["signal", "transit", "monochrome"];
const DENSITIES: readonly DensityName[] = ["comfortable", "compact"];
const WIDTH_PRESETS: readonly WidthPreset[] = ["320px", "480px", "768px", "100%"];

const SWATCHES: readonly { label: string; cssVar: string }[] = [
  { label: "bg-canvas", cssVar: "--cards-bg-canvas" },
  { label: "bg-surface", cssVar: "--cards-bg-surface" },
  { label: "border-default", cssVar: "--cards-border-default" },
  { label: "text-primary", cssVar: "--cards-text-primary" },
  { label: "accent-solid", cssVar: "--cards-accent-solid" },
  { label: "accent-secondary", cssVar: "--cards-accent-secondary" },
  { label: "status-success", cssVar: "--cards-status-success" },
  { label: "status-warning", cssVar: "--cards-status-warning" },
  { label: "status-danger", cssVar: "--cards-status-danger" },
  { label: "status-info", cssVar: "--cards-status-info" },
];

function createRow(key: string, value: string, accent = false): HTMLDivElement {
  const row = document.createElement("div");
  row.className = "docs-status-row";

  const keyEl = document.createElement("span");
  keyEl.className = "docs-status-key";
  keyEl.textContent = key;

  const valueEl = document.createElement("span");
  valueEl.className = accent
    ? "docs-status-value docs-status-value--accent"
    : "docs-status-value";
  valueEl.setAttribute("data-cards-tabular", "");
  valueEl.textContent = value;

  row.appendChild(keyEl);
  row.appendChild(valueEl);
  return row;
}

function createToggleGroup<T extends string>(
  label: string,
  values: readonly T[],
  initial: T,
  onChange: (value: T) => void,
): HTMLDivElement {
  const group = document.createElement("div");
  group.className = "docs-control-group";

  const labelEl = document.createElement("span");
  labelEl.className = "docs-control-label";
  labelEl.textContent = label;

  const row = document.createElement("div");
  row.className = "docs-button-row";

  const buttons = new Map<T, HTMLButtonElement>();

  const setActive = (next: T) => {
    for (const [val, btn] of buttons) {
      btn.setAttribute("aria-pressed", String(val === next));
    }
    onChange(next);
  };

  for (const val of values) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "docs-toggle";
    btn.textContent = val;
    btn.setAttribute("aria-pressed", String(val === initial));
    btn.addEventListener("click", () => setActive(val));
    buttons.set(val, btn);
    row.appendChild(btn);
  }

  group.appendChild(labelEl);
  group.appendChild(row);
  return group;
}

function createMetricTile(
  label: string,
  value: string,
  accent = false,
): HTMLDivElement {
  const tile = document.createElement("div");
  tile.className = "cards-surface cards-surface--inset";

  const labelEl = document.createElement("span");
  labelEl.className = "docs-metric-label";
  labelEl.textContent = label;

  const valueEl = document.createElement("span");
  valueEl.className = accent
    ? "docs-metric-value docs-metric-value--accent"
    : "docs-metric-value";
  valueEl.setAttribute("data-cards-tabular", "");
  valueEl.textContent = value;

  tile.appendChild(labelEl);
  tile.appendChild(valueEl);
  return tile;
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
      return "100% fluid // full container width";
  }
}

function buildContainerSandbox(): HTMLElement {
  const section = document.createElement("section");
  section.className = "cards-surface cards-surface--subtle";

  const topBar = document.createElement("div");
  topBar.className = "docs-section-header";

  const copy = document.createElement("div");
  copy.className = "docs-section-copy";

  const eyebrow = document.createElement("p");
  eyebrow.className = "docs-eyebrow";
  eyebrow.textContent = "@CONTAINER CARDS-SURFACE // LIVE SANDBOX";

  const heading = document.createElement("h2");
  heading.className = "docs-section-title";
  heading.textContent = "Container Query Width Resizer";

  const desc = document.createElement("p");
  desc.className = "docs-subtitle";
  desc.textContent =
    "Resize the frame below to observe the exact same .cards-surface HTML morph across 1-column, 2-column, and 3-column/asymmetric states via @container rules.";

  copy.appendChild(eyebrow);
  copy.appendChild(heading);
  copy.appendChild(desc);

  const stage = document.createElement("div");
  stage.className = "docs-stage";

  const stageMeta = document.createElement("div");
  stageMeta.className = "docs-stage-meta";

  const stageLabel = document.createElement("span");
  stageLabel.textContent = "LIVE CONTAINER FRAME";

  const stageReadout = document.createElement("span");
  stageReadout.className = "docs-stage-badge";
  stageReadout.setAttribute("data-cards-tabular", "");
  stageReadout.textContent = describeContainerState("768px");

  stageMeta.appendChild(stageLabel);
  stageMeta.appendChild(stageReadout);

  const frame = document.createElement("div");
  frame.className = "docs-resizer-frame";

  const applyWidth = (preset: WidthPreset) => {
    frame.style.width = preset === "100%" ? "100%" : `min(100%, ${preset})`;
    stageReadout.textContent = describeContainerState(preset);
  };

  const widthControls = createToggleGroup(
    "container width",
    WIDTH_PRESETS,
    "768px",
    applyWidth,
  );

  topBar.appendChild(copy);
  topBar.appendChild(widthControls);

  const liveCard = document.createElement("article");
  liveCard.className = "cards-surface";

  const split = document.createElement("div");
  split.className = "cards-split";

  const primaryCol = document.createElement("div");
  primaryCol.className = "docs-header";

  const cardKicker = document.createElement("p");
  cardKicker.className = "docs-card-kicker";
  cardKicker.textContent = "SIGNAL NODE // ADAPTIVE SURFACE";

  const cardTitle = document.createElement("h3");
  cardTitle.className = "docs-card-heading";
  cardTitle.textContent = "Zero-Viewport-Hack Layout Adaptation";

  const cardText = document.createElement("p");
  cardText.className = "docs-card-body";
  cardText.textContent =
    "Every .cards-surface establishes container-type: inline-size so .cards-split and .cards-subgrid adapt identically in a 320px sidebar or a 960px workspace.";

  const longUrl = document.createElement("p");
  longUrl.className = "docs-mono-meta cards-truncate";
  longUrl.textContent =
    "endpoint://cards.ronet.site/v0.2/telemetry/container-query/inline-size/stream-003";

  primaryCol.appendChild(cardKicker);
  primaryCol.appendChild(cardTitle);
  primaryCol.appendChild(cardText);
  primaryCol.appendChild(longUrl);

  const secondaryCol = document.createElement("div");
  secondaryCol.className = "cards-surface cards-surface--inset";
  secondaryCol.appendChild(createRow("container", "cards-surface"));
  secondaryCol.appendChild(createRow("split >= 26rem", "2 equal cols"));
  secondaryCol.appendChild(createRow("split >= 44rem", "1.5fr / 1fr", true));

  split.appendChild(primaryCol);
  split.appendChild(secondaryCol);

  const subgrid = document.createElement("div");
  subgrid.className = "cards-subgrid";
  subgrid.appendChild(createMetricTile("latency", "14ms", true));
  subgrid.appendChild(createMetricTile("uptime", "99.98%"));
  subgrid.appendChild(createMetricTile("queries", "cqi-first"));

  liveCard.appendChild(split);
  liveCard.appendChild(subgrid);

  frame.appendChild(liveCard);
  stage.appendChild(stageMeta);
  stage.appendChild(frame);

  section.appendChild(topBar);
  section.appendChild(stage);
  return section;
}

function buildBentoShowcase(): HTMLElement {
  const section = document.createElement("section");
  section.className = "docs-header";

  const eyebrow = document.createElement("p");
  eyebrow.className = "docs-eyebrow";
  eyebrow.textContent = "BENTO GRID // .CARDS-BENTO + SAFE SPAN CLAMPING";

  const heading = document.createElement("h2");
  heading.className = "docs-section-title";
  heading.textContent = "Responsive Bento Surfaces";

  const bento = document.createElement("div");
  bento.className = "cards-bento";
  bento.setAttribute("data-cards-cols", "3");

  const spanCard = document.createElement("article");
  spanCard.className = "cards-surface cards-span-2";
  const spanKicker = document.createElement("p");
  spanKicker.className = "docs-card-kicker";
  spanKicker.textContent = ".cards-span-2";
  const spanHeading = document.createElement("h3");
  spanHeading.className = "docs-card-heading";
  spanHeading.textContent = "Featured Telemetry Span";
  const spanBody = document.createElement("p");
  spanBody.className = "docs-card-body";
  spanBody.textContent =
    "Spans 2 tracks when container width >= 38rem and clamps safely to 1 column on narrow mobile viewports with zero horizontal overflow.";
  spanCard.appendChild(spanKicker);
  spanCard.appendChild(spanHeading);
  spanCard.appendChild(spanBody);

  const elevatedCard = document.createElement("article");
  elevatedCard.className = "cards-surface cards-surface--elevated";
  const elevatedKicker = document.createElement("p");
  elevatedKicker.className = "docs-card-kicker";
  elevatedKicker.textContent = "--elevated";
  const elevatedHeading = document.createElement("h3");
  elevatedHeading.className = "docs-card-heading";
  elevatedHeading.textContent = "Crisp Elevation";
  const elevatedBody = document.createElement("p");
  elevatedBody.className = "docs-card-body";
  elevatedBody.textContent =
    "Elevated surface using stronger 1px border contrast and zero drop-shadow haze.";
  elevatedCard.appendChild(elevatedKicker);
  elevatedCard.appendChild(elevatedHeading);
  elevatedCard.appendChild(elevatedBody);

  const subtleCard = document.createElement("article");
  subtleCard.className = "cards-surface cards-surface--subtle";
  const subtleKicker = document.createElement("p");
  subtleKicker.className = "docs-card-kicker";
  subtleKicker.textContent = "--subtle";
  const subtleHeading = document.createElement("h3");
  subtleHeading.className = "docs-card-heading";
  subtleHeading.textContent = "Subtle Surface";
  const subtleBody = document.createElement("p");
  subtleBody.className = "docs-card-body";
  subtleBody.textContent =
    "Recessed secondary panel for supporting status metadata and controls.";
  subtleCard.appendChild(subtleKicker);
  subtleCard.appendChild(subtleHeading);
  subtleCard.appendChild(subtleBody);

  const interactiveCard = document.createElement("article");
  interactiveCard.className = "cards-surface cards-surface--interactive";
  interactiveCard.tabIndex = 0;
  const interactiveKicker = document.createElement("p");
  interactiveKicker.className = "docs-card-kicker";
  interactiveKicker.textContent = "--interactive";
  const interactiveHeading = document.createElement("h3");
  interactiveHeading.className = "docs-card-heading";
  interactiveHeading.textContent = "Tactile Hover Shift";
  const interactiveBody = document.createElement("p");
  interactiveBody.className = "docs-card-body";
  interactiveBody.textContent =
    "Hover or focus to inspect crisp border-color transition without gimmicky vertical bounce.";
  interactiveCard.appendChild(interactiveKicker);
  interactiveCard.appendChild(interactiveHeading);
  interactiveCard.appendChild(interactiveBody);

  const insetCard = document.createElement("article");
  insetCard.className = "cards-surface cards-surface--inset";
  const insetKicker = document.createElement("p");
  insetKicker.className = "docs-card-kicker";
  insetKicker.textContent = "--inset";
  const insetHeading = document.createElement("h3");
  insetHeading.className = "docs-card-heading";
  insetHeading.textContent = "Honest Overflow Guard";
  const insetCode = document.createElement("p");
  insetCode.className = "docs-mono-meta cards-wrap";
  insetCode.textContent =
    "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08";
  insetCard.appendChild(insetKicker);
  insetCard.appendChild(insetHeading);
  insetCard.appendChild(insetCode);

  bento.appendChild(spanCard);
  bento.appendChild(elevatedCard);
  bento.appendChild(subtleCard);
  bento.appendChild(interactiveCard);
  bento.appendChild(insetCard);

  section.appendChild(eyebrow);
  section.appendChild(heading);
  section.appendChild(bento);
  return section;
}

const root = document.getElementById("app");

if (root) {
  document.documentElement.setAttribute("data-cards-theme", "dark");
  document.documentElement.setAttribute("data-cards-accent", "signal");
  document.documentElement.setAttribute("data-cards-density", "comfortable");

  const heroCard = document.createElement("section");
  heroCard.className = "cards-surface";

  const header = document.createElement("header");
  header.className = "docs-header";

  const eyebrow = document.createElement("p");
  eyebrow.className = "docs-eyebrow";
  eyebrow.textContent = "MYTHIC SIGNAL 02 // TOKENS + LAYOUT ENGINE";

  const title = document.createElement("h1");
  title.className = "docs-title";
  title.textContent = "C.A.R.D.S.";

  const subtitle = document.createElement("p");
  subtitle.className = "docs-subtitle";
  subtitle.textContent =
    "Context-Aware Responsive Design System. CSS-first tokens, Dark/Light themes, WCAG AA accent packs, and Container Query layout primitives.";

  header.appendChild(eyebrow);
  header.appendChild(title);
  header.appendChild(subtitle);

  const controls = document.createElement("div");
  controls.className = "docs-controls";
  controls.appendChild(
    createToggleGroup("theme", THEMES, "dark", (theme) => {
      document.documentElement.setAttribute("data-cards-theme", theme);
    }),
  );
  controls.appendChild(
    createToggleGroup("accent", ACCENTS, "signal", (accent) => {
      document.documentElement.setAttribute("data-cards-accent", accent);
    }),
  );
  controls.appendChild(
    createToggleGroup("density", DENSITIES, "comfortable", (density) => {
      document.documentElement.setAttribute("data-cards-density", density);
    }),
  );

  const swatches = document.createElement("div");
  swatches.className = "docs-swatches";
  for (const item of SWATCHES) {
    const swatch = document.createElement("div");
    swatch.className = "docs-swatch";

    const chip = document.createElement("div");
    chip.className = "docs-swatch-chip";
    chip.style.backgroundColor = `var(${item.cssVar})`;

    const label = document.createElement("span");
    label.className = "docs-swatch-label cards-truncate";
    label.textContent = item.label;

    swatch.appendChild(chip);
    swatch.appendChild(label);
    swatches.appendChild(swatch);
  }

  const statusGrid = document.createElement("div");
  statusGrid.className = "docs-status-grid";
  statusGrid.appendChild(createRow("release", CARDS_VERSION, true));
  statusGrid.appendChild(
    createRow("@cards/css", "tokens + base + layout (@container active)"),
  );
  statusGrid.appendChild(createRow("@cards/core", `CARDS_VERSION=${CARDS_VERSION}`));

  const vanillaMount = document.createElement("div");
  mountCardStatus(vanillaMount, { label: "@cards/vanilla" });

  heroCard.appendChild(header);
  heroCard.appendChild(controls);
  heroCard.appendChild(swatches);
  heroCard.appendChild(statusGrid);
  heroCard.appendChild(vanillaMount);

  const sandbox = buildContainerSandbox();
  const bentoShowcase = buildBentoShowcase();

  root.replaceChildren(heroCard, sandbox, bentoShowcase);
}
