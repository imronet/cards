import "@cards/css";
import "./style.css";
import { CARDS_VERSION } from "@cards/core";
import { mountCardStatus } from "@cards/vanilla";

type ThemeName = "dark" | "light";
type AccentName = "signal" | "transit" | "monochrome";

const THEMES: readonly ThemeName[] = ["dark", "light"];
const ACCENTS: readonly AccentName[] = ["signal", "transit", "monochrome"];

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

const root = document.getElementById("app");

if (root) {
  document.documentElement.setAttribute("data-cards-theme", "dark");
  document.documentElement.setAttribute("data-cards-accent", "signal");

  const card = document.createElement("section");
  card.className = "cards-surface docs-card";

  const header = document.createElement("header");
  header.className = "docs-header";

  const eyebrow = document.createElement("p");
  eyebrow.className = "docs-eyebrow";
  eyebrow.textContent = "MYTHIC SIGNAL 02 // CORE DESIGN TOKENS";

  const title = document.createElement("h1");
  title.className = "docs-title";
  title.textContent = "C.A.R.D.S.";

  const subtitle = document.createElement("p");
  subtitle.className = "docs-subtitle";
  subtitle.textContent =
    "Context-Aware Responsive Design System. CSS-first tokens, Dark/Light themes, and WCAG AA semantic accent packs.";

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

  const swatches = document.createElement("div");
  swatches.className = "docs-swatches";
  for (const item of SWATCHES) {
    const swatch = document.createElement("div");
    swatch.className = "docs-swatch";

    const chip = document.createElement("div");
    chip.className = "docs-swatch-chip";
    chip.style.backgroundColor = `var(${item.cssVar})`;

    const label = document.createElement("span");
    label.className = "docs-swatch-label";
    label.textContent = item.label;

    swatch.appendChild(chip);
    swatch.appendChild(label);
    swatches.appendChild(swatch);
  }

  const statusGrid = document.createElement("div");
  statusGrid.className = "docs-status-grid";
  statusGrid.appendChild(createRow("release", CARDS_VERSION, true));
  statusGrid.appendChild(createRow("@cards/css", "tokens + layers + themes active"));
  statusGrid.appendChild(createRow("@cards/core", `CARDS_VERSION=${CARDS_VERSION}`));

  const vanillaMount = document.createElement("div");
  mountCardStatus(vanillaMount, { label: "@cards/vanilla" });

  card.appendChild(header);
  card.appendChild(controls);
  card.appendChild(swatches);
  card.appendChild(statusGrid);
  card.appendChild(vanillaMount);

  root.replaceChildren(card);
}
