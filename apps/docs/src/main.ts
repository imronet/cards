import "@cards/css";
import "./style.css";
import { CARDS_VERSION } from "@cards/core";
import { mountCardStatus } from "@cards/vanilla";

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

const root = document.getElementById("app");

if (root) {
  const card = document.createElement("section");
  card.className = "cards-surface docs-card";

  const eyebrow = document.createElement("p");
  eyebrow.className = "docs-eyebrow";
  eyebrow.textContent = "MYTHIC SIGNAL 02 // WORKSPACE FOUNDATION";

  const title = document.createElement("h1");
  title.className = "docs-title";
  title.textContent = "C.A.R.D.S.";

  const subtitle = document.createElement("p");
  subtitle.className = "docs-subtitle";
  subtitle.textContent =
    "Context-Aware Responsive Design System. CSS-first architecture, strict JSON Schema contracts, and zero-bloat Vanilla DOM primitives.";

  const statusGrid = document.createElement("div");
  statusGrid.className = "docs-status-grid";
  statusGrid.appendChild(createRow("release", CARDS_VERSION, true));
  statusGrid.appendChild(createRow("@cards/css", "tokens + layers active"));
  statusGrid.appendChild(createRow("@cards/core", `CARDS_VERSION=${CARDS_VERSION}`));

  const vanillaMount = document.createElement("div");
  mountCardStatus(vanillaMount, { label: "@cards/vanilla" });

  card.appendChild(eyebrow);
  card.appendChild(title);
  card.appendChild(subtitle);
  card.appendChild(statusGrid);
  card.appendChild(vanillaMount);

  root.replaceChildren(card);
}
