import "@cards/css";
import "./style.css";
import { CARDS_VERSION } from "@cards/core";
import { attachTooltip, createCardsPreferences } from "@cards/vanilla";
import type { CardsPreferences, TooltipHandle } from "@cards/vanilla";
import { mountCatalogView } from "./catalog/catalog-view.js";
import {
  CATALOG_LOCALES,
  DEFAULT_LOCALE,
  getCatalogCopy,
  isCatalogLocale,
  type CatalogCopy,
  type CatalogLocale,
} from "./i18n/catalog-copy.js";
import { mountManualView } from "./manual/manual-view.js";
import { mountPlaygroundView } from "./playground/playground-view.js";
import { attachThemePlates } from "./theme-plates.js";

export type DocsViewId = "catalog" | "playground" | "manual";
type CanvasMode = CardsPreferences["canvas"];
type ThemeName = CardsPreferences["theme"];
type AccentName = CardsPreferences["accent"];
type DensityName = CardsPreferences["density"];

interface DocsViewHandle {
  setLocale(nextLocale: CatalogLocale): void;
  syncPrefs(nextPrefs: CardsPreferences): void;
  destroy(): void;
}

const LOCALE_STORAGE_KEY = "cards.docs.locale";
const CANVAS_MODES: readonly CanvasMode[] = ["fluid", "viewport", "contained"];
const THEMES: readonly ThemeName[] = ["dark", "light"];
const ACCENTS: readonly AccentName[] = ["signal", "transit", "monochrome"];
const DENSITIES: readonly DensityName[] = ["comfortable", "compact"];

function loadStoredLocale(): CatalogLocale {
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isCatalogLocale(raw)) {
      return raw;
    }
  } catch {
    // Ignore storage restriction in private browsing
  }
  return DEFAULT_LOCALE;
}

function saveStoredLocale(locale: CatalogLocale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage restriction in private browsing
  }
}

export function resolveDocsView(hash: string): DocsViewId {
  const normalized = hash.replace(/^#\/?/, "").trim().toLowerCase();
  if (normalized === "playground" || normalized.startsWith("playground/")) {
    return "playground";
  }
  if (normalized === "manual" || normalized.startsWith("manual/")) {
    return "manual";
  }
  return "catalog";
}

interface ToggleGroupHandle<T extends string> {
  element: HTMLDivElement;
  setValue(next: T, emit?: boolean): void;
  setLabels(groupLabel: string, valueLabels: Record<T, string>): void;
}

function createToggleGroup<T extends string>(
  values: readonly T[],
  initial: T,
  onChange: (value: T) => void,
): ToggleGroupHandle<T> {
  const group = document.createElement("div");
  group.className = "docs-control-group";

  const labelEl = document.createElement("span");
  labelEl.className = "docs-control-label";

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
    setLabels: (groupLabel: string, valueLabels: Record<T, string>) => {
      labelEl.textContent = groupLabel;
      for (const [val, btn] of buttons) {
        btn.textContent = valueLabels[val];
      }
    },
  };
}

function createBadge(text: string, status?: string): HTMLSpanElement {
  const badge = document.createElement("span");
  badge.className = "cards-card__badge";
  if (status) {
    badge.setAttribute("data-cards-status", status);
  }
  badge.textContent = text;
  return badge;
}

function bootDocsApp(root: HTMLElement): void {
  const prefs = createCardsPreferences(document.documentElement, {
    storageKey: "cards.docs.prefs",
  });
  const initialPrefs = prefs.get();

  let activeLocale: CatalogLocale = loadStoredLocale();
  let activeViewId: DocsViewId | null = null;
  let activeViewHandle: DocsViewHandle | null = null;
  let brandTooltip: TooltipHandle | null = null;
  let pendingPlaygroundJson: string | undefined;

  // --- Top Chrome Bar ---
  const topbar = document.createElement("header");
  topbar.className = "cards-surface cards-surface--subtle docs-topbar";

  const brand = document.createElement("div");
  brand.className = "docs-topbar__brand";

  const wordmark = document.createElement("p");
  wordmark.className = "docs-topbar__wordmark";

  const versionBadge = createBadge(`v${CARDS_VERSION}`, "accent");

  const brandInfoBtn = document.createElement("button");
  brandInfoBtn.type = "button";
  brandInfoBtn.className = "cards-tooltip-trigger";
  brandInfoBtn.textContent = "(?)";

  const viewNav = document.createElement("nav");
  viewNav.className = "docs-topbar__nav";

  const catalogNavLink = document.createElement("a");
  catalogNavLink.className = "cards-button cards-button--sm docs-nav-btn";
  catalogNavLink.href = "#catalog";

  const playgroundNavLink = document.createElement("a");
  playgroundNavLink.className = "cards-button cards-button--sm docs-nav-btn";
  playgroundNavLink.href = "#playground";

  const manualNavLink = document.createElement("a");
  manualNavLink.className = "cards-button cards-button--sm docs-nav-btn";
  manualNavLink.href = "#manual";

  viewNav.appendChild(catalogNavLink);
  viewNav.appendChild(playgroundNavLink);
  viewNav.appendChild(manualNavLink);

  brand.appendChild(wordmark);
  brand.appendChild(versionBadge);
  brand.appendChild(brandInfoBtn);
  brand.appendChild(viewNav);

  const controls = document.createElement("div");
  controls.className = "docs-topbar__controls";
  controls.setAttribute("role", "region");

  const notifyPrefsChanged = (): void => {
    activeViewHandle?.syncPrefs(prefs.get());
  };

  const canvasToggle = createToggleGroup<CanvasMode>(
    CANVAS_MODES,
    initialPrefs.canvas,
    (canvas) => {
      prefs.set({ canvas });
      notifyPrefsChanged();
    },
  );

  const themeToggle = createToggleGroup<ThemeName>(
    THEMES,
    initialPrefs.theme,
    (theme) => {
      prefs.set({ theme });
      notifyPrefsChanged();
    },
  );

  const accentToggle = createToggleGroup<AccentName>(
    ACCENTS,
    initialPrefs.accent,
    (accent) => {
      prefs.set({ accent });
      notifyPrefsChanged();
    },
  );

  const densityToggle = createToggleGroup<DensityName>(
    DENSITIES,
    initialPrefs.density,
    (density) => {
      prefs.set({ density });
      notifyPrefsChanged();
    },
  );

  const localeToggle = createToggleGroup<CatalogLocale>(
    CATALOG_LOCALES,
    activeLocale,
    (nextLocale) => {
      if (nextLocale === activeLocale) {
        return;
      }
      activeLocale = nextLocale;
      saveStoredLocale(nextLocale);
      renderChromeCopy(getCatalogCopy(nextLocale));
      activeViewHandle?.setLocale(nextLocale);
    },
  );

  controls.appendChild(canvasToggle.element);
  controls.appendChild(themeToggle.element);
  controls.appendChild(accentToggle.element);
  controls.appendChild(densityToggle.element);
  controls.appendChild(localeToggle.element);

  topbar.appendChild(brand);
  topbar.appendChild(controls);

  // --- Main View Container ---
  const viewShell = document.createElement("main");
  viewShell.id = "workspace";
  viewShell.tabIndex = -1;
  viewShell.className = "docs-view-shell";

  // --- Footer Bar ---
  const footer = document.createElement("footer");
  footer.className = "cards-surface cards-surface--subtle docs-footer";

  const footerLeft = document.createElement("div");
  footerLeft.className = "docs-footer__group";

  const footerContract = document.createElement("span");
  const footerStatus = document.createElement("span");
  footerStatus.className = "docs-footer__status";
  footerLeft.appendChild(footerContract);
  footerLeft.appendChild(footerStatus);

  const footerRight = document.createElement("div");
  footerRight.className = "docs-footer__group";

  const schemasLabel = document.createElement("span");
  const cardSchemaLink = document.createElement("a");
  cardSchemaLink.className = "docs-footer__link";
  cardSchemaLink.href = "/schemas/v1/card.schema.json";

  const deckSchemaLink = document.createElement("a");
  deckSchemaLink.className = "docs-footer__link";
  deckSchemaLink.href = "/schemas/v1/deck.schema.json";

  const oritineraryLink = document.createElement("a");
  oritineraryLink.className = "docs-footer__link";
  oritineraryLink.href = "/oritinerary/";

  footerRight.appendChild(schemasLabel);
  footerRight.appendChild(cardSchemaLink);
  footerRight.appendChild(deckSchemaLink);
  footerRight.appendChild(oritineraryLink);

  footer.appendChild(footerLeft);
  footer.appendChild(footerRight);

  root.replaceChildren(topbar, viewShell, footer);

  // Keep skip-link focused cleanly on #workspace without hijacking #playground hash
  const skipLink = document.getElementById("skip-link");
  if (skipLink) {
    skipLink.addEventListener("click", (event) => {
      event.preventDefault();
      viewShell.focus();
    });
  }

  const setLiveStatus = (message: string): void => {
    footerStatus.textContent = message;
  };

  const applyPrefsFromView = (partial: Partial<CardsPreferences>): void => {
    const next = prefs.set(partial);
    canvasToggle.setValue(next.canvas, false);
    themeToggle.setValue(next.theme, false);
    accentToggle.setValue(next.accent, false);
    densityToggle.setValue(next.density, false);
    notifyPrefsChanged();
  };

  const resetCanvasDefaults = (): void => {
    const next = prefs.reset();
    canvasToggle.setValue(next.canvas, false);
    themeToggle.setValue(next.theme, false);
    accentToggle.setValue(next.accent, false);
    densityToggle.setValue(next.density, false);
    notifyPrefsChanged();
  };

  const syncNavAria = (view: DocsViewId): void => {
    const entries: Array<[DocsViewId, HTMLAnchorElement]> = [
      ["catalog", catalogNavLink],
      ["playground", playgroundNavLink],
      ["manual", manualNavLink],
    ];
    for (const [id, link] of entries) {
      if (id === view) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    }
    viewShell.setAttribute("data-docs-view", view);
    document.documentElement.setAttribute("data-docs-view", view);
  };

  const renderChromeCopy = (copy: CatalogCopy): void => {
    document.documentElement.lang = activeLocale;
    document.title =
      activeViewId === "playground"
        ? copy.playgroundPageTitle
        : activeViewId === "manual"
          ? copy.manualPageTitle
          : copy.pageTitle;

    if (skipLink) {
      skipLink.textContent = copy.skipToWorkspace;
    }

    wordmark.textContent = copy.brandWordmark;
    brandInfoBtn.setAttribute("aria-label", copy.brandInfoAria);
    brandTooltip?.destroy();
    brandTooltip = attachTooltip(brandInfoBtn, copy.brandInfoTooltip);

    viewNav.setAttribute("aria-label", copy.navAria);
    catalogNavLink.textContent = copy.navCatalog;
    playgroundNavLink.textContent = copy.navPlayground;
    manualNavLink.textContent = copy.navManual;

    controls.setAttribute("aria-label", copy.topbarAria);
    viewShell.setAttribute(
      "aria-label",
      activeViewId === "playground"
        ? copy.playgroundWorkspaceAria
        : activeViewId === "manual"
          ? copy.manualWorkspaceAria
          : copy.workspaceAria,
    );

    canvasToggle.setLabels(copy.canvasLabel, {
      fluid: copy.canvasFluid,
      viewport: copy.canvasViewport,
      contained: copy.canvasContained,
    });
    themeToggle.setLabels(copy.themeLabel, {
      dark: copy.themeDark,
      light: copy.themeLight,
    });
    accentToggle.setLabels(copy.accentLabel, {
      signal: copy.accentSignal,
      transit: copy.accentTransit,
      monochrome: copy.accentMonochrome,
    });
    densityToggle.setLabels(copy.densityLabel, {
      comfortable: copy.densityComfortable,
      compact: copy.densityCompact,
    });
    localeToggle.setLabels(copy.localeLabel, {
      en: copy.localeEn,
      es: copy.localeEs,
    });

    footerContract.textContent = copy.footerContract;
    schemasLabel.textContent = copy.footerSchemasLabel;
    cardSchemaLink.textContent = copy.footerCardSchema;
    deckSchemaLink.textContent = copy.footerDeckSchema;
    oritineraryLink.textContent = copy.footerOritinerary;
  };

  const mountView = (nextView: DocsViewId): void => {
    if (activeViewId === nextView && activeViewHandle) {
      return;
    }

    // Always tear down previous view completely before mounting the next view
    if (activeViewHandle) {
      activeViewHandle.destroy();
      activeViewHandle = null;
    }
    viewShell.replaceChildren();

    activeViewId = nextView;
    syncNavAria(nextView);
    renderChromeCopy(getCatalogCopy(activeLocale));

    if (nextView === "playground") {
      const initialJson = pendingPlaygroundJson;
      pendingPlaygroundJson = undefined;
      activeViewHandle = mountPlaygroundView(viewShell, {
        locale: activeLocale,
        prefs: prefs.get(),
        overlayBackgroundRoot: root,
        initialJson,
        onApplyRecommendedPrefs: applyPrefsFromView,
        onStatusMessage: setLiveStatus,
      });
    } else if (nextView === "manual") {
      activeViewHandle = mountManualView(viewShell, {
        locale: activeLocale,
        onOpenInPlayground: (json) => {
          pendingPlaygroundJson = json;
          if (window.location.hash !== "#playground") {
            window.location.hash = "#playground";
          } else {
            mountView("playground");
          }
        },
        onStatusMessage: setLiveStatus,
      });
    } else {
      activeViewHandle = mountCatalogView(viewShell, {
        locale: activeLocale,
        overlayBackgroundRoot: root,
        onResetCanvasDefaults: resetCanvasDefaults,
        onStatusMessage: setLiveStatus,
      });
    }
  };

  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#workspace") {
      return;
    }
    mountView(resolveDocsView(window.location.hash));
  });

  // Boot theme-aware SVG plate hydration and active route view
  attachThemePlates();
  mountView(resolveDocsView(window.location.hash));
}

const appRoot = document.getElementById("app");
if (appRoot) {
  bootDocsApp(appRoot);
}
