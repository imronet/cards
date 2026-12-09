import "@cards/css";
import "./style.css";
import { CARDS_VERSION } from "@cards/core";
import type { CardState } from "@cards/core";
import {
  attachAutoCollapse,
  attachListFilter,
  attachScrollSpy,
  attachTooltip,
  createCardsPreferences,
  createOverlayController,
  mountCard,
  mountDeck,
} from "@cards/vanilla";
import type {
  AutoCollapseHandle,
  CardActionEvent,
  CardsPreferences,
  ListFilterHandle,
  MountedCardHandle,
  MountedDeckHandle,
  OverlayController,
  ScrollSpyHandle,
  SlotMount,
  TooltipHandle,
} from "@cards/vanilla";
import {
  CATALOG_ACTION_IDS,
  CATALOG_CARD_IDS,
  CATALOG_DECK_SPEC,
  createStatePreviewSpec,
} from "./catalog/catalog-deck.js";
import { mountCqiSimulator, type CqiSimulatorHandle } from "./catalog/cqi-simulator.js";
import {
  CATALOG_LOCALES,
  DEFAULT_LOCALE,
  formatTemplate,
  getCatalogCopy,
  isCatalogLocale,
  type CatalogCopy,
  type CatalogLocale,
} from "./i18n/catalog-copy.js";

type DocsViewId = "catalog";
type CanvasMode = CardsPreferences["canvas"];
type ThemeName = CardsPreferences["theme"];
type AccentName = CardsPreferences["accent"];
type DensityName = CardsPreferences["density"];

const LOCALE_STORAGE_KEY = "cards.docs.locale";
const CANVAS_MODES: readonly CanvasMode[] = ["fluid", "viewport", "contained"];
const THEMES: readonly ThemeName[] = ["dark", "light"];
const ACCENTS: readonly AccentName[] = ["signal", "transit", "monochrome"];
const DENSITIES: readonly DensityName[] = ["comfortable", "compact"];
const STATE_MODES: readonly CardState[] = ["ready", "loading", "empty", "disabled"];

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

/**
 * Hash-ready view resolver stub prepared for US-012 (Playground) and US-013 (Manual).
 * Routes currently resolve strictly to the live Interactive UI Catalog view.
 */
function resolveDocsView(_hash: string): DocsViewId {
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
  const overlay: OverlayController = createOverlayController({ backgroundRoot: root });

  let activeLocale: CatalogLocale = loadStoredLocale();
  let activePreviewState: CardState = "ready";
  let brandTooltip: TooltipHandle | null = null;
  let deckHandle: MountedDeckHandle | null = null;
  let scrollSpyHandle: ScrollSpyHandle | null = null;
  let listFilterHandle: ListFilterHandle | null = null;
  let autoCollapseHandle: AutoCollapseHandle | null = null;
  let cqiSimulatorHandle: CqiSimulatorHandle | null = null;
  let activeFilterInput: HTMLInputElement | null = null;

  const scheduleAutoEvaluate = (): void => {
    requestAnimationFrame(() => autoCollapseHandle?.evaluate());
  };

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

  brand.appendChild(wordmark);
  brand.appendChild(versionBadge);
  brand.appendChild(brandInfoBtn);

  const controls = document.createElement("nav");
  controls.className = "docs-topbar__controls";

  const canvasToggle = createToggleGroup<CanvasMode>(
    CANVAS_MODES,
    initialPrefs.canvas,
    (canvas) => {
      prefs.set({ canvas });
      scheduleAutoEvaluate();
    },
  );

  const themeToggle = createToggleGroup<ThemeName>(
    THEMES,
    initialPrefs.theme,
    (theme) => {
      prefs.set({ theme });
    },
  );

  const accentToggle = createToggleGroup<AccentName>(
    ACCENTS,
    initialPrefs.accent,
    (accent) => {
      prefs.set({ accent });
    },
  );

  const densityToggle = createToggleGroup<DensityName>(
    DENSITIES,
    initialPrefs.density,
    (density) => {
      prefs.set({ density });
      scheduleAutoEvaluate();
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
      applyLocale(nextLocale);
    },
  );

  controls.appendChild(canvasToggle.element);
  controls.appendChild(themeToggle.element);
  controls.appendChild(accentToggle.element);
  controls.appendChild(densityToggle.element);
  controls.appendChild(localeToggle.element);

  topbar.appendChild(brand);
  topbar.appendChild(controls);

  // --- Main View Container (ready for US-012 Playground & US-013 Manual) ---
  const viewShell = document.createElement("main");
  viewShell.id = "workspace";
  viewShell.tabIndex = -1;
  viewShell.className = "docs-view-shell";

  const deckHost = document.createElement("div");
  deckHost.className = "docs-view-shell";
  viewShell.appendChild(deckHost);

  const cqiHost = document.createElement("div");
  cqiHost.className = "docs-cqi-host";
  viewShell.appendChild(cqiHost);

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

  const setLiveStatus = (message: string): void => {
    footerStatus.textContent = message;
  };

  const resetCanvasDefaults = (): void => {
    const next = prefs.reset();
    canvasToggle.setValue(next.canvas, false);
    themeToggle.setValue(next.theme, false);
    accentToggle.setValue(next.accent, false);
    densityToggle.setValue(next.density, false);
    autoCollapseHandle?.resetUserPins();

    const primaryZone = deckHandle?.element.querySelector(
      ".cards-workspace__primary",
    ) as HTMLElement | null;
    if (primaryZone) {
      for (const card of Array.from(primaryZone.querySelectorAll(".cards-card"))) {
        card.removeAttribute("data-cards-collapsed");
        card.removeAttribute("data-cards-auto-collapsed");
        const collapsible = card.querySelector(
          ".cards-card__collapsible",
        ) as HTMLElement | null;
        if (collapsible) {
          collapsible.inert = false;
        }
        card
          .querySelector(".cards-card__collapse")
          ?.setAttribute("aria-expanded", "true");
      }
    }

    setLiveStatus(getCatalogCopy(activeLocale).liveActionReset);
    scheduleAutoEvaluate();
  };

  const createDeckSlots = (locale: CatalogLocale): Record<string, SlotMount> => {
    const copy = getCatalogCopy(locale);

    const stateLabelOf = (state: CardState): string => {
      switch (state) {
        case "ready":
          return copy.stateReady;
        case "loading":
          return copy.stateLoading;
        case "empty":
          return copy.stateEmpty;
        case "disabled":
          return copy.stateDisabled;
      }
    };

    return {
      [`${CATALOG_CARD_IDS.telemetry}:telemetry-help`]: (slotHost: HTMLElement) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cards-tooltip-trigger";
        btn.textContent = "(?)";
        btn.setAttribute("aria-label", copy.telemetryTooltipAria);
        const tip = attachTooltip(btn, copy.telemetryTooltipText);
        slotHost.appendChild(btn);
        return () => {
          tip.destroy();
          btn.remove();
        };
      },

      [`${CATALOG_CARD_IDS.states}:states-sandbox`]: (slotHost: HTMLElement) => {
        const wrapper = document.createElement("div");
        wrapper.className = "docs-states-sandbox";

        const bar = document.createElement("div");
        bar.className = "docs-states-sandbox__bar";

        const label = document.createElement("span");
        label.className = "docs-control-label";
        label.textContent = copy.statesControlsLabel;

        const row = document.createElement("div");
        row.className = "docs-button-row";

        const previewHost = document.createElement("div");
        previewHost.className = "docs-states-sandbox__preview";

        let previewCard: MountedCardHandle | null = null;
        const buttons = new Map<CardState, HTMLButtonElement>();
        const cleanups: Array<() => void> = [];

        const renderPreview = (nextState: CardState): void => {
          activePreviewState = nextState;
          for (const [st, btn] of buttons) {
            btn.setAttribute("aria-pressed", String(st === nextState));
          }
          const nextSpec = createStatePreviewSpec(nextState);
          const onPreviewAction = (event: CardActionEvent) => {
            if (
              event.type === "card-action" &&
              event.actionId === CATALOG_ACTION_IDS.retryEmptyState
            ) {
              renderPreview("ready");
              setLiveStatus(
                formatTemplate(copy.liveActionState, {
                  value: stateLabelOf("ready").toUpperCase(),
                }),
              );
            }
          };

          if (previewCard) {
            previewCard.update(nextSpec, {
              locale,
              fallbackLocale: "en",
              onAction: onPreviewAction,
            });
          } else {
            previewCard = mountCard(previewHost, nextSpec, {
              locale,
              fallbackLocale: "en",
              onAction: onPreviewAction,
            });
          }
        };

        for (const mode of STATE_MODES) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "cards-button cards-button--sm";
          btn.textContent = stateLabelOf(mode);
          btn.setAttribute("aria-pressed", String(mode === activePreviewState));
          const onClick = () => {
            renderPreview(mode);
            setLiveStatus(
              formatTemplate(copy.liveActionState, {
                value: stateLabelOf(mode).toUpperCase(),
              }),
            );
          };
          btn.addEventListener("click", onClick);
          cleanups.push(() => btn.removeEventListener("click", onClick));
          buttons.set(mode, btn);
          row.appendChild(btn);
        }

        bar.appendChild(label);
        bar.appendChild(row);
        wrapper.appendChild(bar);
        wrapper.appendChild(previewHost);
        slotHost.appendChild(wrapper);

        renderPreview(activePreviewState);

        return () => {
          for (const cleanup of cleanups) {
            cleanup();
          }
          previewCard?.destroy();
          previewCard = null;
          wrapper.remove();
        };
      },

      [`${CATALOG_CARD_IDS.list}:catalog-list-filter`]: (slotHost: HTMLElement) => {
        const filterWrap = document.createElement("div");
        filterWrap.className = "cards-list__filter";

        const input = document.createElement("input");
        input.type = "search";
        input.className = "cards-input";
        input.placeholder = copy.filterPlaceholder;
        input.setAttribute("aria-label", copy.filterAria);

        filterWrap.appendChild(input);
        slotHost.appendChild(filterWrap);
        activeFilterInput = input;

        return () => {
          if (activeFilterInput === input) {
            activeFilterInput = null;
          }
          filterWrap.remove();
        };
      },
    };
  };

  const handleDeckAction = (event: CardActionEvent): void => {
    if (deckHandle && overlay.handleAction(event, deckHandle.element)) {
      return;
    }

    const copy = getCatalogCopy(activeLocale);

    switch (event.type) {
      case "card-action":
        if (event.actionId === CATALOG_ACTION_IDS.resetDefaults) {
          resetCanvasDefaults();
        }
        break;
      case "choice-change":
        setLiveStatus(
          formatTemplate(copy.liveActionChoice, {
            value: event.value.toUpperCase(),
          }),
        );
        break;
      case "waypoint-select":
        setLiveStatus(
          formatTemplate(copy.liveActionWaypoint, {
            value: `${event.lat.toFixed(4)}, ${event.lng.toFixed(4)}`,
          }),
        );
        break;
      case "calendar-select":
        setLiveStatus(
          formatTemplate(copy.liveActionCalendar, { value: event.date }),
        );
        break;
      case "list-select": {
        if (event.cardId === CATALOG_CARD_IDS.list && deckHandle) {
          const targetCard = deckHandle.element.querySelector(
            `[data-cards-card-id="${event.itemId}"]`,
          ) as HTMLElement | null;
          if (targetCard) {
            if (targetCard.getAttribute("data-cards-collapsed") === "true") {
              targetCard.removeAttribute("data-cards-collapsed");
              targetCard.removeAttribute("data-cards-auto-collapsed");
              const section = targetCard.querySelector(
                ".cards-card__collapsible",
              ) as HTMLElement | null;
              if (section) {
                section.inert = false;
              }
              targetCard
                .querySelector(".cards-card__collapse")
                ?.setAttribute("aria-expanded", "true");
            }
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            targetCard.scrollIntoView({
              behavior: reduced ? "auto" : "smooth",
              block: "start",
            });
          }
          scrollSpyHandle?.setActive(event.itemId);
        }
        setLiveStatus(
          formatTemplate(copy.liveActionList, {
            value: event.itemId.toUpperCase(),
          }),
        );
        break;
      }
      default:
        break;
    }
  };

  const wireDeckControllers = (locale: CatalogLocale): void => {
    scrollSpyHandle?.destroy();
    scrollSpyHandle = null;
    listFilterHandle?.destroy();
    listFilterHandle = null;
    autoCollapseHandle?.destroy();
    autoCollapseHandle = null;

    if (!deckHandle) {
      return;
    }

    const copy = getCatalogCopy(locale);
    const deckRoot = deckHandle.element;
    const primaryZone = deckRoot.querySelector(
      ".cards-workspace__primary",
    ) as HTMLElement | null;
    const listCard = deckRoot.querySelector(
      `[data-cards-card-id="${CATALOG_CARD_IDS.list}"]`,
    ) as HTMLElement | null;

    if (listCard && activeFilterInput) {
      const badgeEl = listCard.querySelector(
        ".cards-card__badge",
      ) as HTMLElement | null;
      const summaryEl = listCard.querySelector(
        ".cards-card__summary",
      ) as HTMLElement | null;

      listFilterHandle = attachListFilter(listCard, activeFilterInput, {
        emptyText: copy.filterEmpty,
        onFilter: (visible, total) => {
          const text =
            visible === total
              ? formatTemplate(copy.filterCountAll, { total })
              : formatTemplate(copy.filterCountFiltered, { visible, total });
          if (badgeEl) {
            badgeEl.textContent = text;
          }
          if (summaryEl) {
            summaryEl.textContent = text;
          }
        },
      });
    }

    if (listCard && primaryZone) {
      scrollSpyHandle = attachScrollSpy({
        navRoot: listCard,
        contentRoot: primaryZone,
        itemSelector: ".cards-list__row[data-cards-item-id]",
        targetAttr: "data-cards-item-id",
        onActiveChange: (targetId) => {
          setLiveStatus(
            formatTemplate(copy.liveActionList, {
              value: targetId.toUpperCase(),
            }),
          );
        },
      });
    }

    if (primaryZone) {
      autoCollapseHandle = attachAutoCollapse(primaryZone, {
        activeOnlyInViewport: true,
        gap: 16,
      });
      scheduleAutoEvaluate();
    }
  };

  const renderChromeCopy = (copy: CatalogCopy): void => {
    document.documentElement.lang = activeLocale;
    document.title = copy.pageTitle;

    const skipLink = document.getElementById("skip-link");
    if (skipLink) {
      skipLink.textContent = copy.skipToWorkspace;
    }

    wordmark.textContent = copy.brandWordmark;
    brandInfoBtn.setAttribute("aria-label", copy.brandInfoAria);
    brandTooltip?.destroy();
    brandTooltip = attachTooltip(brandInfoBtn, copy.brandInfoTooltip);

    controls.setAttribute("aria-label", copy.topbarAria);
    viewShell.setAttribute("aria-label", copy.workspaceAria);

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
    footerStatus.textContent = copy.footerLiveStatus;
    schemasLabel.textContent = copy.footerSchemasLabel;
    cardSchemaLink.textContent = copy.footerCardSchema;
    deckSchemaLink.textContent = copy.footerDeckSchema;
    oritineraryLink.textContent = copy.footerOritinerary;
  };

  const applyLocale = (locale: CatalogLocale): void => {
    const copy = getCatalogCopy(locale);
    renderChromeCopy(copy);

    const deckOptions = {
      locale,
      fallbackLocale: "en",
      slots: createDeckSlots(locale),
      onAction: handleDeckAction,
    };

    if (deckHandle) {
      deckHandle.update(CATALOG_DECK_SPEC, deckOptions);
    } else {
      deckHandle = mountDeck(deckHost, CATALOG_DECK_SPEC, deckOptions);
    }
    wireDeckControllers(locale);

    if (cqiSimulatorHandle) {
      cqiSimulatorHandle.setLocale(locale);
    } else {
      cqiSimulatorHandle = mountCqiSimulator(cqiHost, {
        locale,
        overlay,
        onCardAction: handleDeckAction,
      });
    }
  };

  // Boot default route view
  const activeView = resolveDocsView(window.location.hash);
  if (activeView === "catalog") {
    applyLocale(activeLocale);
  }
}

const appRoot = document.getElementById("app");
if (appRoot) {
  bootDocsApp(appRoot);
}
