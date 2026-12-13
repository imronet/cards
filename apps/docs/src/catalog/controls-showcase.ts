import {
  attachCombobox,
  attachTabs,
  createToastManager,
} from "@cards/vanilla/extended";
import type {
  ComboboxHandle,
  TabsHandle,
  ToastManagerHandle,
  VanillaComboboxOption,
  VanillaToastVariant,
} from "@cards/vanilla/extended";
import {
  formatTemplate,
  getCatalogCopy,
  type CatalogLocale,
} from "../i18n/catalog-copy.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const STATIONS = [
  {
    value: "north-portal",
    label: { en: "North Portal", es: "Portal Norte" },
    code: "B01",
    meta: { en: "Trunk A", es: "Troncal A" },
  },
  {
    value: "relay-station",
    label: { en: "Relay Station", es: "Estación Relevo" },
    code: "E42",
    meta: { en: "Central branch", es: "Ramal central" },
  },
  {
    value: "meridian",
    label: { en: "Meridian Terminal", es: "Terminal Meridión" },
    code: "K10",
    meta: { en: "Aerial branch", es: "Ramal aéreo" },
  },
  {
    value: "south-junction",
    label: { en: "South Junction", es: "Cruce Sur" },
    code: "A60",
    meta: { en: "Trunk B", es: "Troncal B" },
  },
  {
    value: "phase-depot",
    label: { en: "Phase Depot", es: "Terminal Fase" },
    code: "J02",
    meta: { en: "Feeder branch", es: "Ramal alimentador" },
  },
];

function getStationOptions(locale: CatalogLocale): VanillaComboboxOption[] {
  return STATIONS.map(({ value, code, label, meta }) => ({
    value, code, label: label[locale], meta: meta[locale],
    keywords: [label.en, label.es],
  }));
}

const TOAST_VARIANTS: readonly VanillaToastVariant[] = [
  "success",
  "info",
  "warning",
  "danger",
];

type ToolbarItemId = "home" | "routes" | "alerts" | "profile";
const TOOLBAR_IDS: readonly ToolbarItemId[] = [
  "home",
  "routes",
  "alerts",
  "profile",
];

export interface ControlsShowcaseOptions {
  locale: CatalogLocale;
  onStatusMessage?: (message: string) => void;
  onExpand?: (cardEl: HTMLElement, trigger: HTMLElement) => void;
}

export interface ControlsShowcaseHandle {
  readonly element: HTMLElement;
  setLocale(nextLocale: CatalogLocale): void;
  destroy(): void;
}

function createIconSvg(pathD: string, size?: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  if (size) {
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
  }
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", pathD);
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.5");
  path.setAttribute("stroke-linecap", "square");

  svg.appendChild(path);
  return svg;
}

export function mountControlsShowcase(
  target: HTMLElement,
  opts: ControlsShowcaseOptions,
): ControlsShowcaseHandle {
  let locale: CatalogLocale = opts.locale;
  let activeTabId = "trunk";
  let selectedStationValue = "north-portal";
  let sliderMinutes = 20;
  let switchEnabled = false;
  let toastCount = 0;
  let activeToolbarId: ToolbarItemId = "home";

  let tabsHandle: TabsHandle | null = null;
  let comboboxHandle: ComboboxHandle | null = null;
  let toastManager: ToastManagerHandle | null = null;
  const cleanups: Array<() => void> = [];

  const on = <K extends keyof HTMLElementEventMap>(
    node: HTMLElement,
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
  ): void => {
    node.addEventListener(type, listener);
    cleanups.push(() => node.removeEventListener(type, listener));
  };

  // --- Section Root (Unified Mythic Signal 02 Card Shell) ---
  const section = document.createElement("section");
  section.className = "cards-surface cards-card docs-controls-section";
  section.id = "controls-showcase";
  section.setAttribute("data-cards-card-id", "catalog-controls");
  section.setAttribute("data-cards-priority", "low");

  // --- Header ---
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

  const collapsedSummary = document.createElement("span");
  collapsedSummary.className = "cards-card__summary";

  const headerTools = document.createElement("div");
  headerTools.className = "cards-card__header-tools";

  const statusPill = document.createElement("span");
  statusPill.className = "cards-card__status";
  statusPill.setAttribute("data-cards-status", "success");
  const statusDot = document.createElement("span");
  statusDot.className = "cards-status-dot";
  statusDot.setAttribute("aria-hidden", "true");
  const statusLabel = document.createElement("span");
  statusPill.appendChild(statusDot);
  statusPill.appendChild(statusLabel);

  const badge = document.createElement("span");
  badge.className = "cards-card__badge";
  badge.setAttribute("data-cards-status", "accent");

  const headerActions = document.createElement("div");
  headerActions.className = "cards-card__actions";

  const collapseBtn = document.createElement("button");
  collapseBtn.type = "button";
  collapseBtn.className = "cards-card__collapse";
  collapseBtn.setAttribute("aria-expanded", "true");
  collapseBtn.appendChild(createIconSvg("M4 6l4 4 4-4"));

  const expandBtn = document.createElement("button");
  expandBtn.type = "button";
  expandBtn.className = "cards-card__expand";
  expandBtn.appendChild(createIconSvg("M3 8h10M8 3v10"));

  headerActions.appendChild(collapseBtn);
  if (opts.onExpand) {
    headerActions.appendChild(expandBtn);
  }

  headerTools.appendChild(statusPill);
  headerTools.appendChild(badge);
  headerTools.appendChild(headerActions);
  header.appendChild(heading);
  header.appendChild(collapsedSummary);
  header.appendChild(headerTools);

  const collapsible = document.createElement("div");
  collapsible.className = "cards-card__collapsible";
  const collapsibleInner = document.createElement("div");
  collapsibleInner.className = "cards-card__collapsible-inner";
  const cardBody = document.createElement("div");
  cardBody.className = "cards-card__body";

  // --- Grid of 4 Interactive Panels ---
  const grid = document.createElement("div");
  grid.className = "docs-controls-grid";

  // =========================================================================
  // Panel 1: .cards-tabs (powered by attachTabs)
  // =========================================================================
  const tabsPanel = document.createElement("div");
  tabsPanel.className = "docs-controls-panel";
  tabsPanel.setAttribute("data-controls-demo", "tabs");

  const tabsHeading = document.createElement("h3");
  tabsHeading.className = "docs-controls-panel__heading";

  const tabsRoot = document.createElement("div");
  tabsRoot.className = "cards-tabs";

  const tabsList = document.createElement("div");
  tabsList.className = "cards-tabs__list";
  tabsList.setAttribute("role", "tablist");

  const tabTrunkBtn = document.createElement("button");
  tabTrunkBtn.type = "button";
  tabTrunkBtn.className = "cards-tabs__tab";
  tabTrunkBtn.setAttribute("data-cards-tab", "trunk");

  const tabFaresBtn = document.createElement("button");
  tabFaresBtn.type = "button";
  tabFaresBtn.className = "cards-tabs__tab";
  tabFaresBtn.setAttribute("data-cards-tab", "fares");

  const tabAlertsBtn = document.createElement("button");
  tabAlertsBtn.type = "button";
  tabAlertsBtn.className = "cards-tabs__tab";
  tabAlertsBtn.setAttribute("data-cards-tab", "alerts");

  tabsList.appendChild(tabTrunkBtn);
  tabsList.appendChild(tabFaresBtn);
  tabsList.appendChild(tabAlertsBtn);

  const makeTabPanel = (panelId: string) => {
    const panel = document.createElement("div");
    panel.className = "cards-tabs__panel docs-controls-tab-body";
    panel.setAttribute("data-cards-panel", panelId);

    const prose = document.createElement("p");
    prose.className = "cards-prose docs-controls-tab-prose";

    const meta = document.createElement("p");
    meta.className = "docs-controls-readout";

    panel.appendChild(prose);
    panel.appendChild(meta);
    return { panel, prose, meta };
  };

  const trunkPanel = makeTabPanel("trunk");
  const faresPanel = makeTabPanel("fares");
  const alertsPanel = makeTabPanel("alerts");

  tabsRoot.appendChild(tabsList);
  tabsRoot.appendChild(trunkPanel.panel);
  tabsRoot.appendChild(faresPanel.panel);
  tabsRoot.appendChild(alertsPanel.panel);

  tabsPanel.appendChild(tabsHeading);
  tabsPanel.appendChild(tabsRoot);

  // =========================================================================
  // Panel 2: .cards-combobox (powered by attachCombobox)
  // =========================================================================
  const comboboxPanel = document.createElement("div");
  comboboxPanel.className = "docs-controls-panel";
  comboboxPanel.setAttribute("data-controls-demo", "combobox");

  const comboboxField = document.createElement("div");
  comboboxField.className = "cards-field";

  const comboboxLabel = document.createElement("label");
  comboboxLabel.className = "cards-field__label";
  comboboxLabel.htmlFor = "docs-controls-combobox-input";

  const comboboxRoot = document.createElement("div");
  comboboxRoot.className = "cards-combobox";

  const comboboxControl = document.createElement("div");
  comboboxControl.className = "cards-combobox__control";

  const comboboxInput = document.createElement("input");
  comboboxInput.type = "text";
  comboboxInput.id = "docs-controls-combobox-input";
  comboboxInput.className = "cards-combobox__input";

  const comboboxTrigger = document.createElement("button");
  comboboxTrigger.type = "button";
  comboboxTrigger.className = "cards-combobox__trigger";
  comboboxTrigger.appendChild(createIconSvg("M4 6l4 4 4-4", "14"));

  comboboxControl.appendChild(comboboxInput);
  comboboxControl.appendChild(comboboxTrigger);

  const comboboxListbox = document.createElement("ul");
  comboboxListbox.className = "cards-combobox__listbox";
  comboboxListbox.id = "docs-controls-combobox-listbox";
  comboboxListbox.hidden = true;

  comboboxRoot.appendChild(comboboxControl);
  comboboxRoot.appendChild(comboboxListbox);

  const comboboxReadout = document.createElement("p");
  comboboxReadout.className = "docs-controls-readout";
  comboboxReadout.setAttribute("data-controls-readout", "combobox");

  comboboxField.appendChild(comboboxLabel);
  comboboxField.appendChild(comboboxRoot);
  comboboxPanel.appendChild(comboboxField);
  comboboxPanel.appendChild(comboboxReadout);

  // =========================================================================
  // Panel 3: .cards-slider + .cards-select + .cards-switch + .cards-checkbox
  // =========================================================================
  const inputsPanel = document.createElement("div");
  inputsPanel.className = "docs-controls-panel";
  inputsPanel.setAttribute("data-controls-demo", "inputs");

  // Slider
  const sliderRoot = document.createElement("div");
  sliderRoot.className = "cards-slider";

  const sliderHeader = document.createElement("div");
  sliderHeader.className = "cards-slider__header";

  const sliderLabel = document.createElement("label");
  sliderLabel.className = "cards-slider__label";
  sliderLabel.htmlFor = "docs-controls-slider";

  const sliderValue = document.createElement("output");
  sliderValue.className = "cards-slider__value";
  sliderValue.htmlFor = "docs-controls-slider";
  sliderValue.setAttribute("data-controls-readout", "slider");

  sliderHeader.appendChild(sliderLabel);
  sliderHeader.appendChild(sliderValue);

  const sliderInput = document.createElement("input");
  sliderInput.type = "range";
  sliderInput.id = "docs-controls-slider";
  sliderInput.className = "cards-slider__input";
  sliderInput.min = "5";
  sliderInput.max = "60";
  sliderInput.step = "5";
  sliderInput.value = String(sliderMinutes);

  const sliderBounds = document.createElement("div");
  sliderBounds.className = "cards-slider__bounds";

  const sliderMinSpan = document.createElement("span");
  const sliderMidSpan = document.createElement("span");
  const sliderMaxSpan = document.createElement("span");
  sliderBounds.appendChild(sliderMinSpan);
  sliderBounds.appendChild(sliderMidSpan);
  sliderBounds.appendChild(sliderMaxSpan);

  sliderRoot.appendChild(sliderHeader);
  sliderRoot.appendChild(sliderInput);
  sliderRoot.appendChild(sliderBounds);

  // Select
  const selectField = document.createElement("div");
  selectField.className = "cards-field";

  const selectLabel = document.createElement("label");
  selectLabel.className = "cards-field__label";
  selectLabel.htmlFor = "docs-controls-select";

  const selectWrap = document.createElement("div");
  selectWrap.className = "cards-select";

  const selectEl = document.createElement("select");
  selectEl.id = "docs-controls-select";
  selectEl.className = "cards-select__native";

  const optExpress = document.createElement("option");
  optExpress.value = "express";
  const optFeeder = document.createElement("option");
  optFeeder.value = "feeder";
  const optNight = document.createElement("option");
  optNight.value = "night";

  selectEl.appendChild(optExpress);
  selectEl.appendChild(optFeeder);
  selectEl.appendChild(optNight);
  selectWrap.appendChild(selectEl);
  selectField.appendChild(selectLabel);
  selectField.appendChild(selectWrap);

  // Switch & Checkbox
  const togglesWrap = document.createElement("div");
  togglesWrap.className = "docs-controls-toggles";

  const switchBtn = document.createElement("button");
  switchBtn.type = "button";
  switchBtn.className = "cards-switch";
  switchBtn.setAttribute("role", "switch");
  switchBtn.setAttribute("aria-checked", "false");
  switchBtn.setAttribute("data-controls-switch", "");

  const switchTrack = document.createElement("span");
  switchTrack.className = "cards-switch__track";
  switchTrack.setAttribute("aria-hidden", "true");

  const switchThumb = document.createElement("span");
  switchThumb.className = "cards-switch__thumb";
  switchTrack.appendChild(switchThumb);

  const switchLabelSpan = document.createElement("span");
  switchLabelSpan.className = "cards-switch__label";

  switchBtn.appendChild(switchTrack);
  switchBtn.appendChild(switchLabelSpan);

  const checkboxLabel = document.createElement("label");
  checkboxLabel.className = "cards-checkbox";

  const checkboxInput = document.createElement("input");
  checkboxInput.type = "checkbox";
  checkboxInput.className = "cards-checkbox__input";
  checkboxInput.checked = true;
  checkboxInput.setAttribute("data-controls-checkbox", "");

  const checkboxText = document.createElement("span");
  checkboxLabel.appendChild(checkboxInput);
  checkboxLabel.appendChild(checkboxText);

  togglesWrap.appendChild(switchBtn);
  togglesWrap.appendChild(checkboxLabel);

  inputsPanel.appendChild(sliderRoot);
  inputsPanel.appendChild(selectField);
  inputsPanel.appendChild(togglesWrap);

  // =========================================================================
  // Panel 4: .cards-toast trigger + contained .cards-toolbar preview
  // =========================================================================
  const feedbackPanel = document.createElement("div");
  feedbackPanel.className = "docs-controls-panel";
  feedbackPanel.setAttribute("data-controls-demo", "feedback-toolbar");

  const toastBlock = document.createElement("div");
  toastBlock.className = "docs-controls-toast-block";

  const toastHeading = document.createElement("h3");
  toastHeading.className = "docs-controls-panel__heading";

  const toastActionRow = document.createElement("div");
  toastActionRow.className = "docs-controls-toast-row";

  const toastTriggerBtn = document.createElement("button");
  toastTriggerBtn.type = "button";
  toastTriggerBtn.className = "cards-button cards-button--sm cards-button--accent";
  toastTriggerBtn.setAttribute("data-controls-toast-trigger", "");

  const toastReadout = document.createElement("span");
  toastReadout.className = "docs-controls-readout";
  toastReadout.setAttribute("data-controls-readout", "toast");

  toastActionRow.appendChild(toastTriggerBtn);
  toastActionRow.appendChild(toastReadout);
  toastBlock.appendChild(toastHeading);
  toastBlock.appendChild(toastActionRow);

  // Contained Mobile PWA Toolbar preview
  const toolbarBlock = document.createElement("div");
  toolbarBlock.className = "docs-controls-toolbar-block";

  const toolbarHeading = document.createElement("h3");
  toolbarHeading.className = "docs-controls-panel__heading";

  const toolbarFrame = document.createElement("div");
  toolbarFrame.className = "docs-toolbar-preview";

  const toolbarStage = document.createElement("div");
  toolbarStage.className = "docs-toolbar-preview__stage";
  toolbarStage.setAttribute("data-controls-readout", "toolbar");

  const toolbarNav = document.createElement("nav");
  toolbarNav.className = "cards-toolbar";
  toolbarNav.setAttribute("data-controls-toolbar", "");

  const toolbarButtons = new Map<ToolbarItemId, HTMLButtonElement>();
  for (const id of TOOLBAR_IDS) {
    const itemBtn = document.createElement("button");
    itemBtn.type = "button";
    itemBtn.className = "cards-toolbar__item";
    itemBtn.setAttribute("data-toolbar-id", id);
    if (id === activeToolbarId) {
      itemBtn.setAttribute("aria-current", "page");
      itemBtn.setAttribute("data-active", "true");
    }
    on(itemBtn, "click", () => {
      activeToolbarId = id;
      syncToolbarState();
      opts.onStatusMessage?.(
        formatTemplate(getCatalogCopy(locale).liveActionControls, {
          value: `TOOLBAR:${id.toUpperCase()}`,
        }),
      );
    });
    toolbarButtons.set(id, itemBtn);
    toolbarNav.appendChild(itemBtn);
  }

  toolbarFrame.appendChild(toolbarStage);
  toolbarFrame.appendChild(toolbarNav);
  toolbarBlock.appendChild(toolbarHeading);
  toolbarBlock.appendChild(toolbarFrame);

  feedbackPanel.appendChild(toastBlock);
  feedbackPanel.appendChild(toolbarBlock);

  grid.appendChild(tabsPanel);
  grid.appendChild(comboboxPanel);
  grid.appendChild(inputsPanel);
  grid.appendChild(feedbackPanel);

  // --- Footer ---
  const footer = document.createElement("footer");
  footer.className = "cards-card__footer";

  const footerLeft = document.createElement("span");
  const footerRight = document.createElement("span");
  footer.appendChild(footerLeft);
  footer.appendChild(footerRight);

  cardBody.appendChild(grid);
  collapsibleInner.appendChild(cardBody);
  collapsibleInner.appendChild(footer);
  collapsible.appendChild(collapsibleInner);

  section.appendChild(header);
  section.appendChild(collapsible);

  const syncCollapseLabel = (): void => {
    const collapsed = section.getAttribute("data-cards-collapsed") === "true";
    const cardTitle = getCatalogCopy(locale).controlsTitle;
    const label = `${collapsed ? "Expand" : "Collapse"} ${cardTitle}`;
    collapseBtn.setAttribute("aria-expanded", String(!collapsed));
    collapseBtn.setAttribute("aria-label", label);
    collapseBtn.setAttribute("title", label);
  };

  on(collapseBtn, "click", () => {
    const nextCollapsed = section.getAttribute("data-cards-collapsed") !== "true";
    if (nextCollapsed) {
      section.setAttribute("data-cards-collapsed", "true");
    } else {
      section.removeAttribute("data-cards-collapsed");
    }
    section.removeAttribute("data-cards-auto-collapsed");
    collapsible.inert = nextCollapsed;
    syncCollapseLabel();
  });

  if (opts.onExpand) {
    on(expandBtn, "click", () => {
      opts.onExpand?.(section, expandBtn);
    });
  }

  // --- Helpers ---
  const updateComboboxReadout = (): void => {
    const copy = getCatalogCopy(locale);
    const match = getStationOptions(locale).find((opt) => opt.value === selectedStationValue);
    if (match) {
      comboboxReadout.textContent = formatTemplate(copy.controlsComboboxSelected, {
        label: match.label,
        code: match.code ?? "",
      });
    } else {
      comboboxReadout.textContent = copy.controlsComboboxNone;
    }
  };

  const updateSliderReadout = (): void => {
    const copy = getCatalogCopy(locale);
    const text = `${sliderMinutes} ${copy.controlsSliderUnit}`;
    sliderValue.textContent = text;
    sliderInput.setAttribute("aria-valuetext", text);
  };

  const updateSwitchLabel = (): void => {
    const copy = getCatalogCopy(locale);
    switchBtn.setAttribute("aria-checked", String(switchEnabled));
    const stateTag = switchEnabled ? copy.controlsSwitchOn : copy.controlsSwitchOff;
    switchLabelSpan.textContent = `${copy.controlsSwitchLabel} (${stateTag})`;
  };

  const getToolbarLabel = (id: ToolbarItemId): string => {
    const copy = getCatalogCopy(locale);
    switch (id) {
      case "home":
        return copy.controlsToolbarHome;
      case "routes":
        return copy.controlsToolbarRoutes;
      case "alerts":
        return copy.controlsToolbarAlerts;
      case "profile":
        return copy.controlsToolbarProfile;
    }
  };

  const syncToolbarState = (): void => {
    const copy = getCatalogCopy(locale);
    for (const [id, btn] of toolbarButtons) {
      btn.textContent = getToolbarLabel(id);
      if (id === activeToolbarId) {
        btn.setAttribute("aria-current", "page");
        btn.setAttribute("data-active", "true");
      } else {
        btn.removeAttribute("aria-current");
        btn.removeAttribute("data-active");
      }
    }
    toolbarStage.textContent = formatTemplate(copy.controlsToolbarActivePrefix, {
      value: getToolbarLabel(activeToolbarId).toUpperCase(),
    });
  };

  const rebuildExtendedControllers = (): void => {
    const copy = getCatalogCopy(locale);

    tabsHandle?.destroy();
    tabsHandle = attachTabs(tabsRoot, {
      initialId: activeTabId,
      onChange: (nextId) => {
        activeTabId = nextId;
        opts.onStatusMessage?.(
          formatTemplate(getCatalogCopy(locale).liveActionControls, {
            value: `TAB:${nextId.toUpperCase()}`,
          }),
        );
      },
    });

    comboboxHandle?.destroy();
    comboboxHandle = attachCombobox(comboboxRoot, {
      options: getStationOptions(locale),
      initialValue: selectedStationValue,
      emptyText: copy.controlsComboboxEmpty,
      onSelect: (value, option) => {
        selectedStationValue = value;
        updateComboboxReadout();
        opts.onStatusMessage?.(
          formatTemplate(getCatalogCopy(locale).liveActionControls, {
            value: `STATION:${(option?.code ?? value).toUpperCase()}`,
          }),
        );
      },
    });

    toastManager?.destroy();
    toastManager = createToastManager({
      defaultDurationMs: 8000,
      ariaLabel: copy.controlsToastRegionAria,
      dismissLabel: copy.controlsToastDismissAria,
    });
  };

  // --- Wire Native Form Control Listeners ---
  on(sliderInput, "input", () => {
    sliderMinutes = Number(sliderInput.value);
    updateSliderReadout();
    opts.onStatusMessage?.(
      formatTemplate(getCatalogCopy(locale).liveActionControls, {
        value: `SLIDER:${sliderMinutes}MIN`,
      }),
    );
  });

  on(selectEl, "change", () => {
    opts.onStatusMessage?.(
      formatTemplate(getCatalogCopy(locale).liveActionControls, {
        value: `MODE:${selectEl.value.toUpperCase()}`,
      }),
    );
  });

  on(switchBtn, "click", () => {
    switchEnabled = !switchEnabled;
    updateSwitchLabel();
    opts.onStatusMessage?.(
      formatTemplate(getCatalogCopy(locale).liveActionControls, {
        value: `GPS:${switchEnabled ? "ON" : "OFF"}`,
      }),
    );
  });

  on(checkboxInput, "change", () => {
    opts.onStatusMessage?.(
      formatTemplate(getCatalogCopy(locale).liveActionControls, {
        value: `STEP-FREE:${checkboxInput.checked ? "YES" : "NO"}`,
      }),
    );
  });

  on(toastTriggerBtn, "click", () => {
    const copy = getCatalogCopy(locale);
    const variant = TOAST_VARIANTS[toastCount % TOAST_VARIANTS.length] ?? "info";
    toastCount += 1;
    const selectedOptionText =
      selectEl.options[selectEl.selectedIndex]?.textContent ?? selectEl.value;
    toastManager?.push({
      title: copy.controlsToastTitle,
      message: formatTemplate(copy.controlsToastMessage, {
        mode: selectedOptionText,
        minutes: sliderMinutes,
      }),
      variant,
    });
    toastReadout.textContent = formatTemplate(copy.controlsToastStatusPushed, {
      count: toastCount,
    });
    opts.onStatusMessage?.(
      formatTemplate(copy.liveActionControls, {
        value: `TOAST:${variant.toUpperCase()}`,
      }),
    );
  });

  // --- Synchronize Bilingual Copy ---
  const syncCopy = (): void => {
    const copy = getCatalogCopy(locale);

    kicker.textContent = copy.controlsKicker;
    title.textContent = copy.controlsTitle;
    subtitle.textContent = copy.controlsSubtitle;
    statusLabel.textContent = copy.controlsStatus;
    badge.textContent = copy.controlsBadge;
    collapsedSummary.textContent = copy.controlsSummary;
    syncCollapseLabel();
    const expandLabel = `Expand ${copy.controlsTitle}`;
    expandBtn.setAttribute("aria-label", expandLabel);
    expandBtn.setAttribute("title", expandLabel);

    tabsHeading.textContent = copy.controlsTabsHeading;
    tabsList.setAttribute("aria-label", copy.controlsTabsAria);
    tabTrunkBtn.textContent = copy.controlsTabTrunk;
    tabFaresBtn.textContent = copy.controlsTabFares;
    tabAlertsBtn.textContent = copy.controlsTabAlerts;

    trunkPanel.prose.textContent = copy.controlsTabTrunkBody;
    trunkPanel.meta.textContent = copy.controlsTabTrunkMeta;
    faresPanel.prose.textContent = copy.controlsTabFaresBody;
    faresPanel.meta.textContent = copy.controlsTabFaresMeta;
    alertsPanel.prose.textContent = copy.controlsTabAlertsBody;
    alertsPanel.meta.textContent = copy.controlsTabAlertsMeta;

    comboboxLabel.textContent = copy.controlsComboboxLabel;
    comboboxInput.placeholder = copy.controlsComboboxPlaceholder;
    comboboxTrigger.setAttribute("aria-label", copy.controlsComboboxToggleAria);
    comboboxListbox.setAttribute("aria-label", copy.controlsComboboxListboxAria);
    updateComboboxReadout();

    sliderLabel.textContent = copy.controlsSliderLabel;
    sliderMinSpan.textContent = `5 ${copy.controlsSliderUnit}`;
    sliderMidSpan.textContent = `30 ${copy.controlsSliderUnit}`;
    sliderMaxSpan.textContent = `60 ${copy.controlsSliderUnit}`;
    updateSliderReadout();

    selectLabel.textContent = copy.controlsSelectLabel;
    optExpress.textContent = copy.controlsSelectExpress;
    optFeeder.textContent = copy.controlsSelectFeeder;
    optNight.textContent = copy.controlsSelectNight;

    updateSwitchLabel();
    checkboxText.textContent = copy.controlsCheckboxLabel;

    toastHeading.textContent = copy.controlsToastHeading;
    toastTriggerBtn.textContent = copy.controlsToastTrigger;
    toastReadout.textContent =
      toastCount > 0
        ? formatTemplate(copy.controlsToastStatusPushed, { count: toastCount })
        : copy.controlsToastStatusIdle;

    toolbarHeading.textContent = copy.controlsToolbarHeading;
    toolbarNav.setAttribute("aria-label", copy.controlsToolbarAria);
    syncToolbarState();

    footerLeft.textContent = copy.controlsFooterLeft;
    footerRight.textContent = copy.controlsFooterRight;
  };

  target.appendChild(section);
  syncCopy();
  rebuildExtendedControllers();

  return {
    get element() {
      return section;
    },
    setLocale(nextLocale: CatalogLocale) {
      if (nextLocale === locale) {
        return;
      }
      locale = nextLocale;
      syncCopy();
      rebuildExtendedControllers();
    },
    destroy() {
      tabsHandle?.destroy();
      tabsHandle = null;
      comboboxHandle?.destroy();
      comboboxHandle = null;
      toastManager?.destroy();
      toastManager = null;
      for (const cleanup of cleanups) {
        cleanup();
      }
      cleanups.length = 0;
      section.remove();
    },
  };
}
