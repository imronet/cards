import type { CardState } from "@cards/core";
import {
  attachAutoCollapse,
  attachListFilter,
  attachScrollSpy,
  attachTooltip,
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
} from "@cards/vanilla";
import {
  formatTemplate,
  getCatalogCopy,
  type CatalogLocale,
} from "../i18n/catalog-copy.js";
import { LEDGER_CARD } from "../extended-specs.js";
import {
  CATALOG_ACTION_IDS,
  CATALOG_CARD_IDS,
  CATALOG_DECK_SPEC,
  createStatePreviewSpec,
} from "./catalog-deck.js";
import {
  mountControlsShowcase,
  type ControlsShowcaseHandle,
} from "./controls-showcase.js";
import {
  mountCqiSimulator,
  type CqiSimulatorHandle,
} from "./cqi-simulator.js";
import { mountCatalogCard, mountLedgerImport } from "./extended-showcase.js";

const STATE_MODES: readonly CardState[] = ["ready", "loading", "empty", "disabled"];

export interface CatalogViewOptions {
  locale: CatalogLocale;
  overlayBackgroundRoot: HTMLElement;
  onResetCanvasDefaults: () => void;
  onStatusMessage: (message: string) => void;
}

export interface CatalogViewHandle {
  setLocale(nextLocale: CatalogLocale): void;
  syncPrefs(nextPrefs: CardsPreferences): void;
  destroy(): void;
}

export function mountCatalogView(
  target: HTMLElement,
  opts: CatalogViewOptions,
): CatalogViewHandle {
  let activeLocale: CatalogLocale = opts.locale;
  let activePreviewState: CardState = "ready";
  let deckHandle: MountedDeckHandle | null = null;
  let scrollSpyHandle: ScrollSpyHandle | null = null;
  let listFilterHandle: ListFilterHandle | null = null;
  let autoCollapseHandle: AutoCollapseHandle | null = null;
  let controlsShowcaseHandle: ControlsShowcaseHandle | null = null;
  let cqiSimulatorHandle: CqiSimulatorHandle | null = null;
  let activeFilterInput: HTMLInputElement | null = null;
  let rafId: number | null = null;
  let destroyed = false;

  const overlay: OverlayController = createOverlayController({
    backgroundRoot: opts.overlayBackgroundRoot,
  });

  const deckHost = document.createElement("div");
  deckHost.className = "docs-view-shell";

  const controlsHost = document.createElement("div");
  controlsHost.className = "docs-controls-host";

  const cqiHost = document.createElement("div");
  cqiHost.className = "docs-cqi-host";

  target.appendChild(deckHost);
  target.appendChild(controlsHost);
  target.appendChild(cqiHost);

  const scheduleAutoEvaluate = (): void => {
    if (destroyed) {
      return;
    }
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (!destroyed) {
        autoCollapseHandle?.evaluate();
      }
    });
  };

  const resetCatalogCards = (): void => {
    opts.onResetCanvasDefaults();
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

    opts.onStatusMessage(getCatalogCopy(activeLocale).liveActionReset);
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
      [`${LEDGER_CARD.id}:header-actions`]: (host) => mountLedgerImport(host, locale),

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
              opts.onStatusMessage(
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
            opts.onStatusMessage(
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
          resetCatalogCards();
        }
        break;
      case "choice-change":
        opts.onStatusMessage(
          formatTemplate(copy.liveActionChoice, {
            value: event.value.toUpperCase(),
          }),
        );
        break;
      case "waypoint-select":
        opts.onStatusMessage(
          formatTemplate(copy.liveActionWaypoint, {
            value: `${event.lat.toFixed(4)}, ${event.lng.toFixed(4)}`,
          }),
        );
        break;
      case "calendar-select":
        opts.onStatusMessage(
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
            const reduced = window.matchMedia(
              "(prefers-reduced-motion: reduce)",
            ).matches;
            targetCard.scrollIntoView({
              behavior: reduced ? "auto" : "smooth",
              block: "start",
            });
          }
          scrollSpyHandle?.setActive(event.itemId);
        }
        opts.onStatusMessage(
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
          opts.onStatusMessage(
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

  const renderForLocale = (locale: CatalogLocale): void => {
    activeLocale = locale;
    const deckOptions = {
      mountCard: mountCatalogCard,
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

    if (controlsShowcaseHandle) {
      controlsShowcaseHandle.setLocale(locale);
    } else {
      controlsShowcaseHandle = mountControlsShowcase(controlsHost, {
        locale,
        onStatusMessage: opts.onStatusMessage,
      });
    }

    if (cqiSimulatorHandle) {
      cqiSimulatorHandle.setLocale(locale);
    } else {
      cqiSimulatorHandle = mountCqiSimulator(cqiHost, {
        locale,
        overlay,
        onCardAction: handleDeckAction,
      });
    }

    opts.onStatusMessage(getCatalogCopy(locale).footerLiveStatus);
  };

  renderForLocale(activeLocale);

  return {
    setLocale(nextLocale: CatalogLocale) {
      if (destroyed) {
        return;
      }
      renderForLocale(nextLocale);
    },
    syncPrefs(_nextPrefs: CardsPreferences) {
      scheduleAutoEvaluate();
    },
    destroy() {
      destroyed = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      scrollSpyHandle?.destroy();
      scrollSpyHandle = null;
      listFilterHandle?.destroy();
      listFilterHandle = null;
      autoCollapseHandle?.destroy();
      autoCollapseHandle = null;
      controlsShowcaseHandle?.destroy();
      controlsShowcaseHandle = null;
      cqiSimulatorHandle?.destroy();
      cqiSimulatorHandle = null;
      deckHandle?.destroy();
      deckHandle = null;
      activeFilterInput = null;
      overlay.destroy();
      deckHost.remove();
      controlsHost.remove();
      cqiHost.remove();
    },
  };
}
