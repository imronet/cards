import type { CardArchetype } from "@cards/core";
import { CARD_ARCHETYPES } from "@cards/core";
import { attachTooltip, mountCard } from "@cards/vanilla";
import type {
  CardActionEvent,
  MountedCardHandle,
  OverlayController,
  TooltipHandle,
} from "@cards/vanilla";
import {
  getArchetypeLabel,
  getCatalogCopy,
  type CatalogLocale,
} from "../i18n/catalog-copy.js";
import { createSimulatorCardSpec, type SimulatorArchetype } from "./catalog-deck.js";

export const CQI_WIDTH_PRESETS = ["320px", "480px", "768px", "100%"] as const;
export type CqiWidthPreset = (typeof CQI_WIDTH_PRESETS)[number];

export interface CqiSimulatorOptions {
  locale: CatalogLocale;
  overlay: OverlayController;
  onCardAction?: (event: CardActionEvent) => void;
}

export interface CqiSimulatorHandle {
  readonly element: HTMLElement;
  setLocale(nextLocale: CatalogLocale): void;
  destroy(): void;
}

export function mountCqiSimulator(
  target: HTMLElement,
  opts: CqiSimulatorOptions,
): CqiSimulatorHandle {
  let locale: CatalogLocale = opts.locale;
  let activeWidth: CqiWidthPreset = "768px";
  let activeArchetype: SimulatorArchetype = "telemetry";
  let previewHandle: MountedCardHandle | null = null;
  let tooltipHandle: TooltipHandle | null = null;
  let resizeObserver: ResizeObserver | null = null;

  const section = document.createElement("section");
  section.className = "cards-surface docs-cqi-section";
  section.id = "cqi-simulator";

  const header = document.createElement("header");
  header.className = "cards-card__header";

  const heading = document.createElement("div");
  heading.className = "cards-card__heading";

  const kicker = document.createElement("p");
  kicker.className = "cards-card__kicker";

  const title = document.createElement("h2");
  title.className = "cards-card__title";

  const subtitle = document.createElement("p");
  subtitle.className = "cards-card__subtitle cards-prose";

  heading.appendChild(kicker);
  heading.appendChild(title);
  heading.appendChild(subtitle);

  const headerTools = document.createElement("div");
  headerTools.className = "cards-card__header-tools";

  const widthBadge = document.createElement("span");
  widthBadge.className = "cards-card__badge";
  widthBadge.setAttribute("data-cards-status", "accent");

  const helpBtn = document.createElement("button");
  helpBtn.type = "button";
  helpBtn.className = "cards-tooltip-trigger";
  helpBtn.textContent = "(?)";

  headerTools.appendChild(widthBadge);
  headerTools.appendChild(helpBtn);

  header.appendChild(heading);
  header.appendChild(headerTools);

  const toolbar = document.createElement("div");
  toolbar.className = "docs-cqi-toolbar";

  const widthGroup = document.createElement("div");
  widthGroup.className = "docs-control-group";

  const widthLabel = document.createElement("span");
  widthLabel.className = "docs-control-label";

  const widthRow = document.createElement("div");
  widthRow.className = "docs-button-row";

  const widthButtons = new Map<CqiWidthPreset, HTMLButtonElement>();
  for (const preset of CQI_WIDTH_PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-button cards-button--sm";
    btn.textContent = preset;
    btn.setAttribute("aria-pressed", String(preset === activeWidth));
    btn.addEventListener("click", () => {
      activeWidth = preset;
      syncWidthButtons();
      applyFrameWidth();
    });
    widthButtons.set(preset, btn);
    widthRow.appendChild(btn);
  }

  widthGroup.appendChild(widthLabel);
  widthGroup.appendChild(widthRow);

  const archetypeGroup = document.createElement("div");
  archetypeGroup.className = "docs-control-group";

  const archetypeLabel = document.createElement("span");
  archetypeLabel.className = "docs-control-label";

  const archetypeRow = document.createElement("div");
  archetypeRow.className = "docs-button-row";

  const archetypeButtons = new Map<CardArchetype, HTMLButtonElement>();
  for (const arch of CARD_ARCHETYPES) {
    if (arch === "table" || arch === "media" || arch === "stream") continue;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-button cards-button--sm";
    btn.setAttribute("aria-pressed", String(arch === activeArchetype));
    btn.addEventListener("click", () => {
      activeArchetype = arch;
      syncArchetypeButtons();
      mountPreviewCard();
    });
    archetypeButtons.set(arch, btn);
    archetypeRow.appendChild(btn);
  }

  archetypeGroup.appendChild(archetypeLabel);
  archetypeGroup.appendChild(archetypeRow);

  toolbar.appendChild(widthGroup);
  toolbar.appendChild(archetypeGroup);

  const stage = document.createElement("div");
  stage.className = "docs-stage";

  const stageMeta = document.createElement("div");
  stageMeta.className = "docs-stage-meta";

  const readoutEl = document.createElement("span");
  const bandBadge = document.createElement("span");
  bandBadge.className = "docs-stage-badge";

  stageMeta.appendChild(readoutEl);
  stageMeta.appendChild(bandBadge);

  const frame = document.createElement("div");
  frame.className = "docs-resizer-frame";

  stage.appendChild(stageMeta);
  stage.appendChild(frame);

  const footer = document.createElement("footer");
  footer.className = "cards-card__footer";

  const footerLeft = document.createElement("span");
  const footerRight = document.createElement("span");
  footer.appendChild(footerLeft);
  footer.appendChild(footerRight);

  section.appendChild(header);
  section.appendChild(toolbar);
  section.appendChild(stage);
  section.appendChild(footer);

  const syncWidthButtons = (): void => {
    for (const [preset, btn] of widthButtons) {
      btn.setAttribute("aria-pressed", String(preset === activeWidth));
    }
    widthBadge.textContent = activeWidth;
  };

  const syncArchetypeButtons = (): void => {
    const copy = getCatalogCopy(locale);
    for (const [arch, btn] of archetypeButtons) {
      btn.textContent = getArchetypeLabel(copy, arch);
      btn.setAttribute("aria-pressed", String(arch === activeArchetype));
    }
  };

  const updateReadout = (): void => {
    const copy = getCatalogCopy(locale);
    const measured = Math.round(frame.getBoundingClientRect().width);
    const widthText = measured > 0 ? `${measured}px` : activeWidth;
    readoutEl.textContent = `${copy.cqiReadoutPrefix} // ${widthText} (${activeWidth})`;
    if (measured > 0 && measured < 416) {
      bandBadge.textContent = copy.cqiBandNarrow;
    } else if (measured > 0 && measured < 704) {
      bandBadge.textContent = copy.cqiBandMedium;
    } else {
      bandBadge.textContent = copy.cqiBandWide;
    }
  };

  const applyFrameWidth = (): void => {
    frame.style.width = activeWidth === "100%" ? "100%" : `min(100%, ${activeWidth})`;
    updateReadout();
  };

  const mountPreviewCard = (): void => {
    const spec = createSimulatorCardSpec(activeArchetype);
    const onAction = (event: CardActionEvent) => {
      if (previewHandle && opts.overlay.handleAction(event, previewHandle.element)) {
        return;
      }
      opts.onCardAction?.(event);
    };

    if (previewHandle) {
      previewHandle.update(spec, {
        locale,
        fallbackLocale: "en",
        onAction,
      });
    } else {
      previewHandle = mountCard(frame, spec, {
        locale,
        fallbackLocale: "en",
        onAction,
      });
    }
    updateReadout();
  };

  const syncCopy = (): void => {
    const copy = getCatalogCopy(locale);
    kicker.textContent = copy.cqiKicker;
    title.textContent = copy.cqiTitle;
    subtitle.textContent = copy.cqiSubtitle;
    widthLabel.textContent = copy.cqiWidthLabel;
    archetypeLabel.textContent = copy.cqiArchetypeLabel;
    footerLeft.textContent = copy.cqiFooterLeft;
    footerRight.textContent = copy.cqiFooterRight;
    helpBtn.setAttribute("aria-label", copy.cqiTooltipAria);

    tooltipHandle?.destroy();
    tooltipHandle = attachTooltip(helpBtn, copy.cqiTooltipText);

    syncWidthButtons();
    syncArchetypeButtons();
    updateReadout();
  };

  target.appendChild(section);
  syncCopy();
  applyFrameWidth();
  mountPreviewCard();

  if (typeof ResizeObserver === "function") {
    resizeObserver = new ResizeObserver(() => updateReadout());
    resizeObserver.observe(frame);
  }

  return {
    get element() {
      return section;
    },
    setLocale(nextLocale: CatalogLocale) {
      locale = nextLocale;
      syncCopy();
      mountPreviewCard();
    },
    destroy() {
      resizeObserver?.disconnect();
      resizeObserver = null;
      tooltipHandle?.destroy();
      tooltipHandle = null;
      previewHandle?.destroy();
      previewHandle = null;
      section.remove();
    },
  };
}
