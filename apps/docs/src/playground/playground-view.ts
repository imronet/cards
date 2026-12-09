import { resolveLocalizedText } from "@cards/core";
import type { CardSpec, DeckSpec } from "@cards/core";
import {
  createOverlayController,
  mountCard,
  mountDeck,
} from "@cards/vanilla";
import type {
  CardActionEvent,
  CardsPreferences,
  MountedCardHandle,
  MountedDeckHandle,
  OverlayController,
} from "@cards/vanilla";
import {
  formatTemplate,
  getCatalogCopy,
  type CatalogLocale,
} from "../i18n/catalog-copy.js";
import { getPlaygroundCopy } from "../i18n/playground-copy.js";
import {
  DEFAULT_PLAYGROUND_PRESET_ID,
  getPlaygroundPreset,
  PLAYGROUND_PRESETS,
  serializePlaygroundSpec,
  type PlaygroundPreset,
  type PlaygroundPresetId,
} from "./presets.js";
import { generateVanillaSnippet } from "./snippet.js";
import {
  getSpecStats,
  parseAndValidatePlaygroundInput,
  type PlaygroundSchemaKind,
  type PlaygroundValidationResult,
} from "./validator-bridge.js";

const VALIDATE_DEBOUNCE_MS = 150;
const FEEDBACK_RESET_MS = 2200;

export interface PlaygroundViewOptions {
  locale: CatalogLocale;
  prefs: CardsPreferences;
  overlayBackgroundRoot: HTMLElement;
  initialJson?: string | undefined;
  onApplyRecommendedPrefs?: (partial: Partial<CardsPreferences>) => void;
  onStatusMessage?: (message: string) => void;
}

export interface PlaygroundViewHandle {
  readonly element: HTMLElement;
  setLocale(nextLocale: CatalogLocale): void;
  syncPrefs(nextPrefs: CardsPreferences): void;
  destroy(): void;
}

function stripRuntimeDeckOverrides(spec: DeckSpec): DeckSpec {
  const { canvas: _c, theme: _t, accent: _a, density: _d, ...rest } = spec;
  return rest as DeckSpec;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  try {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    temp.style.pointerEvents = "none";
    document.body.appendChild(temp);
    temp.select();
    const copied = document.execCommand("copy");
    temp.remove();
    return copied;
  } catch {
    return false;
  }
}

function describeActionDetail(event: CardActionEvent): string {
  switch (event.type) {
    case "card-action":
      return event.actionId;
    case "choice-change":
      return event.value;
    case "field-input":
      return event.fieldId;
    case "list-select":
      return event.itemId;
    case "waypoint-select":
      return `${event.lat.toFixed(4)}, ${event.lng.toFixed(4)}`;
    case "calendar-select":
      return event.date;
    case "collapse-toggle":
      return event.collapsed ? "collapsed" : "expanded";
    case "expand-request":
    case "gallery-open":
      return event.cardId;
  }
}

export function mountPlaygroundView(
  target: HTMLElement,
  opts: PlaygroundViewOptions,
): PlaygroundViewHandle {
  let locale: CatalogLocale = opts.locale;
  let currentPrefs: CardsPreferences = { ...opts.prefs };
  let activePresetId: PlaygroundPresetId = DEFAULT_PLAYGROUND_PRESET_ID;
  let lastValidSpec: CardSpec | DeckSpec | null = null;
  let lastValidKind: PlaygroundSchemaKind | null = null;
  let lastResult: PlaygroundValidationResult | null = null;
  let mountedDeck: MountedDeckHandle | null = null;
  let mountedCard: MountedCardHandle | null = null;
  let debounceTimer: number | null = null;
  let feedbackTimer: number | null = null;
  let destroyed = false;

  const cleanups: Array<() => void> = [];
  const overlay: OverlayController = createOverlayController({
    backgroundRoot: opts.overlayBackgroundRoot,
  });

  const addListener = <K extends keyof HTMLElementEventMap>(
    el: HTMLElement,
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
  ): void => {
    el.addEventListener(type, listener);
    cleanups.push(() => el.removeEventListener(type, listener));
  };

  // --- Root Shell ---
  const root = document.createElement("section");
  root.className = "docs-playground";

  // --- Intro + Preset Header Card ---
  const intro = document.createElement("header");
  intro.className = "cards-surface cards-surface--subtle docs-playground__intro";

  const introHead = document.createElement("div");
  introHead.className = "docs-playground__intro-head";

  const kickerEl = document.createElement("p");
  kickerEl.className = "cards-card__kicker";

  const titleEl = document.createElement("h1");
  titleEl.className = "cards-card__title";

  const subtitleEl = document.createElement("p");
  subtitleEl.className = "cards-card__subtitle cards-prose";

  introHead.appendChild(kickerEl);
  introHead.appendChild(titleEl);
  introHead.appendChild(subtitleEl);

  const presetBar = document.createElement("div");
  presetBar.className = "docs-playground__presets";

  const presetBarGroup = document.createElement("div");
  presetBarGroup.className = "docs-control-group";

  const presetLabel = document.createElement("span");
  presetLabel.className = "docs-control-label";

  const presetRow = document.createElement("div");
  presetRow.className = "docs-button-row";
  presetRow.setAttribute("role", "group");

  const presetButtons = new Map<PlaygroundPresetId, HTMLButtonElement>();
  for (const preset of PLAYGROUND_PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cards-button cards-button--sm";
    btn.setAttribute("data-preset-id", preset.id);
    btn.setAttribute("aria-pressed", String(preset.id === activePresetId));
    addListener(btn, "click", () => {
      loadPreset(preset.id);
    });
    presetButtons.set(preset.id, btn);
    presetRow.appendChild(btn);
  }

  presetBarGroup.appendChild(presetLabel);
  presetBarGroup.appendChild(presetRow);

  const applyThemeBtn = document.createElement("button");
  applyThemeBtn.type = "button";
  applyThemeBtn.className = "cards-button cards-button--sm cards-button--ghost docs-playground__apply-style";
  addListener(applyThemeBtn, "click", () => {
    const preset = getPlaygroundPreset(activePresetId);
    opts.onApplyRecommendedPrefs?.({
      theme: preset.recommended.theme,
      accent: preset.recommended.accent,
    });
    showFeedback(getPlaygroundCopy(locale).applyPresetThemeApplied);
  });

  const presetSummaryEl = document.createElement("p");
  presetSummaryEl.className = "docs-playground__preset-summary";

  presetBar.appendChild(presetBarGroup);
  presetBar.appendChild(applyThemeBtn);

  intro.appendChild(introHead);
  intro.appendChild(presetBar);
  intro.appendChild(presetSummaryEl);

  // --- Split-Screen Workspace Grid ---
  const splitGrid = document.createElement("div");
  splitGrid.className = "docs-playground__split";

  // --- LEFT PANE: Terminal JSON Editor + Validation Console ---
  const editorPane = document.createElement("section");
  editorPane.className = "cards-surface docs-playground__editor-pane";

  const editorToolbar = document.createElement("div");
  editorToolbar.className = "docs-playground__toolbar";

  const toolbarLeft = document.createElement("div");
  toolbarLeft.className = "docs-playground__toolbar-group";

  const schemaBadge = document.createElement("span");
  schemaBadge.className = "cards-card__badge";
  schemaBadge.setAttribute("data-cards-status", "accent");

  const schemaLink = document.createElement("a");
  schemaLink.className = "docs-footer__link docs-playground__schema-link";
  schemaLink.target = "_blank";
  schemaLink.rel = "noopener noreferrer";
  schemaLink.href = "/schemas/v1/deck.schema.json";

  const feedbackEl = document.createElement("span");
  feedbackEl.className = "docs-playground__feedback";
  feedbackEl.setAttribute("role", "status");
  feedbackEl.setAttribute("aria-live", "polite");

  toolbarLeft.appendChild(schemaBadge);
  toolbarLeft.appendChild(schemaLink);
  toolbarLeft.appendChild(feedbackEl);

  const toolbarRight = document.createElement("div");
  toolbarRight.className = "docs-button-row";

  const formatBtn = document.createElement("button");
  formatBtn.type = "button";
  formatBtn.className = "cards-button cards-button--sm";

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "cards-button cards-button--sm";

  const copyJsonBtn = document.createElement("button");
  copyJsonBtn.type = "button";
  copyJsonBtn.className = "cards-button cards-button--sm";

  const copySnippetBtn = document.createElement("button");
  copySnippetBtn.type = "button";
  copySnippetBtn.className = "cards-button cards-button--sm cards-button--primary";

  toolbarRight.appendChild(formatBtn);
  toolbarRight.appendChild(resetBtn);
  toolbarRight.appendChild(copyJsonBtn);
  toolbarRight.appendChild(copySnippetBtn);

  editorToolbar.appendChild(toolbarLeft);
  editorToolbar.appendChild(toolbarRight);

  // Code Editor Frame (Line-number gutter + JetBrains Mono textarea)
  const editorFrame = document.createElement("div");
  editorFrame.className = "docs-json-editor";

  const gutter = document.createElement("div");
  gutter.className = "docs-json-editor__gutter";
  gutter.setAttribute("aria-hidden", "true");

  const textarea = document.createElement("textarea");
  textarea.className = "docs-json-editor__input";
  textarea.spellcheck = false;
  textarea.autocomplete = "off";
  textarea.setAttribute("autocorrect", "off");
  textarea.setAttribute("autocapitalize", "off");
  textarea.setAttribute("wrap", "off");

  editorFrame.appendChild(gutter);
  editorFrame.appendChild(textarea);

  // Validation Console Panel
  const consolePanel = document.createElement("div");
  consolePanel.className = "docs-validation-console";
  consolePanel.setAttribute("data-valid", "true");
  consolePanel.setAttribute("aria-live", "polite");

  const consoleHeader = document.createElement("div");
  consoleHeader.className = "docs-validation-console__header";

  const consoleLabel = document.createElement("span");
  consoleLabel.className = "docs-validation-console__label";

  const consoleStatus = document.createElement("span");
  consoleStatus.className = "docs-validation-console__status";

  consoleHeader.appendChild(consoleLabel);
  consoleHeader.appendChild(consoleStatus);

  const consoleBody = document.createElement("div");
  consoleBody.className = "docs-validation-console__body";

  consolePanel.appendChild(consoleHeader);
  consolePanel.appendChild(consoleBody);

  editorPane.appendChild(editorToolbar);
  editorPane.appendChild(editorFrame);
  editorPane.appendChild(consolePanel);

  // --- RIGHT PANE: Live @cards/vanilla Preview ---
  const previewPane = document.createElement("section");
  previewPane.className = "cards-surface cards-surface--subtle docs-playground__preview-pane";

  const previewHeader = document.createElement("header");
  previewHeader.className = "docs-playground__preview-header";

  const previewHeading = document.createElement("div");
  previewHeading.className = "cards-card__heading";

  const previewKicker = document.createElement("p");
  previewKicker.className = "cards-card__kicker";

  const previewTitle = document.createElement("h2");
  previewTitle.className = "cards-card__title";

  previewHeading.appendChild(previewKicker);
  previewHeading.appendChild(previewTitle);

  const previewTools = document.createElement("div");
  previewTools.className = "docs-playground__preview-tools";

  const previewSyncBadge = document.createElement("span");
  previewSyncBadge.className = "cards-card__badge";
  previewSyncBadge.setAttribute("data-cards-status", "success");

  previewTools.appendChild(previewSyncBadge);
  previewHeader.appendChild(previewHeading);
  previewHeader.appendChild(previewTools);

  const preservedBanner = document.createElement("div");
  preservedBanner.className = "docs-playground__preserved";
  preservedBanner.setAttribute("role", "status");
  preservedBanner.hidden = true;

  const previewStage = document.createElement("div");
  previewStage.className = "docs-playground__preview-stage";

  previewPane.appendChild(previewHeader);
  previewPane.appendChild(preservedBanner);
  previewPane.appendChild(previewStage);

  splitGrid.appendChild(editorPane);
  splitGrid.appendChild(previewPane);

  root.appendChild(intro);
  root.appendChild(splitGrid);

  // --- Helpers ---

  const showFeedback = (message: string): void => {
    if (feedbackTimer !== null) {
      window.clearTimeout(feedbackTimer);
      feedbackTimer = null;
    }
    feedbackEl.textContent = message;
    feedbackEl.setAttribute("data-visible", "true");
    feedbackTimer = window.setTimeout(() => {
      if (!destroyed) {
        feedbackEl.textContent = "";
        feedbackEl.removeAttribute("data-visible");
      }
      feedbackTimer = null;
    }, FEEDBACK_RESET_MS);
  };

  let lastLineCount = 0;
  const syncLineNumbers = (): void => {
    const count = Math.max(1, textarea.value.split("\n").length);
    if (count === lastLineCount) {
      return;
    }
    lastLineCount = count;
    const lines: string[] = [];
    for (let i = 1; i <= count; i += 1) {
      lines.push(String(i));
    }
    gutter.textContent = lines.join("\n");
  };

  const syncGutterScroll = (): void => {
    gutter.scrollTop = textarea.scrollTop;
  };

  const destroyPreview = (): void => {
    mountedDeck?.destroy();
    mountedDeck = null;
    mountedCard?.destroy();
    mountedCard = null;
    previewStage.replaceChildren();
  };

  const handlePreviewAction = (event: CardActionEvent): void => {
    const mountedEl = mountedDeck?.element ?? mountedCard?.element ?? null;
    if (mountedEl && overlay.handleAction(event, mountedEl)) {
      return;
    }
    const copy = getPlaygroundCopy(locale);
    opts.onStatusMessage?.(
      formatTemplate(copy.previewActionStatus, {
        type: event.type.toUpperCase(),
        detail: describeActionDetail(event),
      }),
    );
  };

  const renderPreview = (spec: CardSpec | DeckSpec, kind: PlaygroundSchemaKind): void => {
    if (kind === "deck") {
      const runtimeSpec = stripRuntimeDeckOverrides(spec as DeckSpec);
      if (mountedCard) {
        mountedCard.destroy();
        mountedCard = null;
        previewStage.replaceChildren();
      }
      if (mountedDeck) {
        mountedDeck.update(runtimeSpec, {
          locale,
          fallbackLocale: "en",
          validate: false,
          onAction: handlePreviewAction,
        });
      } else {
        mountedDeck = mountDeck(previewStage, runtimeSpec, {
          locale,
          fallbackLocale: "en",
          validate: false,
          onAction: handlePreviewAction,
        });
      }
    } else {
      const cardSpec = spec as CardSpec;
      if (mountedDeck) {
        mountedDeck.destroy();
        mountedDeck = null;
        previewStage.replaceChildren();
      }
      if (mountedCard) {
        mountedCard.update(cardSpec, {
          locale,
          fallbackLocale: "en",
          validate: false,
          onAction: handlePreviewAction,
        });
      } else {
        mountedCard = mountCard(previewStage, cardSpec, {
          locale,
          fallbackLocale: "en",
          validate: false,
          onAction: handlePreviewAction,
        });
      }
    }
  };

  const renderSchemaBadge = (result: PlaygroundValidationResult): void => {
    const copy = getPlaygroundCopy(locale);
    if (result.kind === "deck") {
      schemaBadge.textContent = copy.schemaDeckBadge;
      schemaBadge.setAttribute("data-cards-status", result.ok ? "accent" : "danger");
      schemaLink.href = "/schemas/v1/deck.schema.json";
      schemaLink.textContent = `${copy.schemaLinkLabel}: deck.schema.json`;
    } else if (result.kind === "card") {
      schemaBadge.textContent = copy.schemaCardBadge;
      schemaBadge.setAttribute("data-cards-status", result.ok ? "info" : "danger");
      schemaLink.href = "/schemas/v1/card.schema.json";
      schemaLink.textContent = `${copy.schemaLinkLabel}: card.schema.json`;
    } else {
      schemaBadge.textContent = copy.schemaUnknownBadge;
      schemaBadge.setAttribute("data-cards-status", "danger");
      schemaLink.href = "/schemas/v1/deck.schema.json";
      schemaLink.textContent = `${copy.schemaLinkLabel}: deck.schema.json`;
    }
  };

  const renderConsole = (result: PlaygroundValidationResult): void => {
    const copy = getPlaygroundCopy(locale);
    consoleLabel.textContent = copy.consoleHeading;

    if (result.ok) {
      consolePanel.setAttribute("data-valid", "true");
      const stats = getSpecStats(result.spec, result.kind);
      consoleStatus.textContent =
        result.kind === "deck"
          ? formatTemplate(copy.statusValidDeck, {
              cards: stats.cardCount,
              zones: stats.zoneCount,
            })
          : copy.statusValidCard;

      const nominalMsg = document.createElement("p");
      nominalMsg.className = "docs-validation-console__nominal";
      nominalMsg.textContent = copy.consoleNominalDetail;
      consoleBody.replaceChildren(nominalMsg);

      preservedBanner.hidden = true;
      previewSyncBadge.setAttribute("data-cards-status", "success");
      previewSyncBadge.textContent = copy.previewLiveBadge;
      copySnippetBtn.disabled = false;

      opts.onStatusMessage?.(
        formatTemplate(copy.footerLiveReady, {
          kind: result.kind.toUpperCase(),
          id: result.spec.id,
        }),
      );
      return;
    }

    consolePanel.setAttribute("data-valid", "false");
    const countText =
      result.errors.length === 1
        ? copy.errorCountOne
        : formatTemplate(copy.errorCountMany, { count: result.errors.length });

    consoleStatus.textContent =
      result.stage === "syntax"
        ? formatTemplate(copy.statusInvalidSyntax, { count: countText })
        : formatTemplate(copy.statusInvalidSchema, {
            kind: result.kind.toUpperCase(),
            count: countText,
          });

    const list = document.createElement("ul");
    list.className = "docs-validation-list";

    for (const err of result.errors) {
      const item = document.createElement("li");
      item.className = "docs-validation-list__item";

      const metaRow = document.createElement("div");
      metaRow.className = "docs-validation-list__meta";

      const pathEl = document.createElement("code");
      pathEl.className = "docs-validation-list__path";
      pathEl.textContent = err.path;

      const codeEl = document.createElement("span");
      codeEl.className = "cards-card__badge";
      codeEl.setAttribute("data-cards-status", "danger");
      codeEl.textContent = err.code;

      metaRow.appendChild(pathEl);
      metaRow.appendChild(codeEl);

      const msgEl = document.createElement("p");
      msgEl.className = "docs-validation-list__message";
      msgEl.textContent = err.message;

      item.appendChild(metaRow);
      item.appendChild(msgEl);
      list.appendChild(item);
    }

    consoleBody.replaceChildren(list);

    if (lastValidSpec !== null) {
      preservedBanner.hidden = false;
      preservedBanner.textContent = copy.previewPreservedBanner;
      previewSyncBadge.setAttribute("data-cards-status", "warning");
      previewSyncBadge.textContent = countText;
    } else {
      preservedBanner.hidden = true;
      const empty = document.createElement("div");
      empty.className = "cards-empty";
      empty.textContent = copy.previewEmptyState;
      previewStage.replaceChildren(empty);
      copySnippetBtn.disabled = true;
    }

    opts.onStatusMessage?.(
      formatTemplate(copy.footerLiveInvalid, { count: result.errors.length }),
    );
  };

  const evaluateInput = (raw: string): void => {
    const result = parseAndValidatePlaygroundInput(raw);
    lastResult = result;
    renderSchemaBadge(result);

    if (result.ok) {
      lastValidSpec = result.spec;
      lastValidKind = result.kind;
      renderPreview(result.spec, result.kind);
    }

    renderConsole(result);
  };

  const scheduleEvaluate = (): void => {
    if (debounceTimer !== null) {
      window.clearTimeout(debounceTimer);
    }
    debounceTimer = window.setTimeout(() => {
      debounceTimer = null;
      if (!destroyed) {
        evaluateInput(textarea.value);
      }
    }, VALIDATE_DEBOUNCE_MS);
  };

  const syncApplyStyleButton = (): void => {
    const preset: PlaygroundPreset = getPlaygroundPreset(activePresetId);
    const catalogCopy = getCatalogCopy(locale);
    const pgCopy = getPlaygroundCopy(locale);

    const themeName =
      preset.recommended.theme === "dark"
        ? catalogCopy.themeDark
        : catalogCopy.themeLight;
    const accentName =
      preset.recommended.accent === "signal"
        ? catalogCopy.accentSignal
        : preset.recommended.accent === "transit"
          ? catalogCopy.accentTransit
          : catalogCopy.accentMonochrome;

    applyThemeBtn.textContent = formatTemplate(pgCopy.applyPresetTheme, {
      theme: themeName,
      accent: accentName,
    });

    const matchesCurrent =
      currentPrefs.theme === preset.recommended.theme &&
      currentPrefs.accent === preset.recommended.accent;
    applyThemeBtn.hidden = matchesCurrent;
  };

  const syncCopy = (): void => {
    const copy = getPlaygroundCopy(locale);
    kickerEl.textContent = copy.kicker;
    titleEl.textContent = copy.title;
    subtitleEl.textContent = copy.subtitle;
    presetLabel.textContent = copy.presetsLabel;
    presetRow.setAttribute("aria-label", copy.presetsAria);

    for (const preset of PLAYGROUND_PRESETS) {
      const btn = presetButtons.get(preset.id);
      if (btn) {
        btn.textContent = resolveLocalizedText(preset.label, locale, "en");
        btn.setAttribute("aria-pressed", String(preset.id === activePresetId));
      }
    }

    const activePreset = getPlaygroundPreset(activePresetId);
    presetSummaryEl.textContent = resolveLocalizedText(
      activePreset.summary,
      locale,
      "en",
    );
    syncApplyStyleButton();

    editorPane.setAttribute("aria-label", copy.editorPaneTitle);
    textarea.setAttribute("aria-label", copy.editorAria);
    formatBtn.textContent = copy.btnFormat;
    resetBtn.textContent = copy.btnReset;
    copyJsonBtn.textContent = copy.btnCopyJson;
    copySnippetBtn.textContent = copy.btnCopySnippet;

    previewKicker.textContent = copy.previewPaneKicker;
    previewTitle.textContent = copy.previewPaneTitle;
    preservedBanner.textContent = copy.previewPreservedBanner;

    if (lastResult) {
      renderSchemaBadge(lastResult);
      renderConsole(lastResult);
    }
  };

  const loadPreset = (presetId: PlaygroundPresetId): void => {
    activePresetId = presetId;
    if (debounceTimer !== null) {
      window.clearTimeout(debounceTimer);
      debounceTimer = null;
    }

    const preset = getPlaygroundPreset(presetId);
    textarea.value = serializePlaygroundSpec(preset.spec);
    textarea.scrollTop = 0;
    gutter.scrollTop = 0;
    syncLineNumbers();
    syncCopy();
    evaluateInput(textarea.value);
  };

  // --- Wire Editor & Toolbar Events ---

  addListener(textarea, "input", () => {
    syncLineNumbers();
    scheduleEvaluate();
  });

  addListener(textarea, "scroll", () => {
    syncGutterScroll();
  });

  addListener(textarea, "keydown", (event: KeyboardEvent) => {
    if (event.key !== "Tab" || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    event.preventDefault();
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = textarea.value.slice(0, start);
    const after = textarea.value.slice(end);
    textarea.value = `${before}  ${after}`;
    textarea.selectionStart = start + 2;
    textarea.selectionEnd = start + 2;
    syncLineNumbers();
    scheduleEvaluate();
  });

  addListener(formatBtn, "click", () => {
    const copy = getPlaygroundCopy(locale);
    try {
      const parsed: unknown = JSON.parse(textarea.value);
      textarea.value = JSON.stringify(parsed, null, 2);
      syncLineNumbers();
      evaluateInput(textarea.value);
      showFeedback(copy.feedbackFormatted);
    } catch {
      evaluateInput(textarea.value);
      showFeedback(copy.feedbackFormatInvalid);
    }
  });

  addListener(resetBtn, "click", () => {
    const copy = getPlaygroundCopy(locale);
    loadPreset(activePresetId);
    showFeedback(copy.feedbackReset);
  });

  addListener(copyJsonBtn, "click", () => {
    const copy = getPlaygroundCopy(locale);
    void copyTextToClipboard(textarea.value).then((ok) => {
      if (!destroyed) {
        showFeedback(ok ? copy.feedbackCopiedJson : copy.feedbackCopyFailed);
      }
    });
  });

  addListener(copySnippetBtn, "click", () => {
    const copy = getPlaygroundCopy(locale);
    if (!lastValidSpec || !lastValidKind) {
      showFeedback(copy.feedbackFormatInvalid);
      return;
    }
    const snippet = generateVanillaSnippet(lastValidSpec, lastValidKind, {
      locale,
    });
    void copyTextToClipboard(snippet).then((ok) => {
      if (!destroyed) {
        showFeedback(ok ? copy.feedbackCopiedSnippet : copy.feedbackCopyFailed);
      }
    });
  });

  // --- Initial Mount ---
  target.appendChild(root);
  if (typeof opts.initialJson === "string" && opts.initialJson.trim().length > 0) {
    textarea.value = opts.initialJson;
    textarea.scrollTop = 0;
    gutter.scrollTop = 0;
    syncLineNumbers();
    syncCopy();
    evaluateInput(opts.initialJson);
  } else {
    loadPreset(activePresetId);
  }

  return {
    get element() {
      return root;
    },
    setLocale(nextLocale: CatalogLocale) {
      if (destroyed) {
        return;
      }
      locale = nextLocale;
      syncCopy();
      if (lastValidSpec && lastValidKind) {
        renderPreview(lastValidSpec, lastValidKind);
      }
    },
    syncPrefs(nextPrefs: CardsPreferences) {
      if (destroyed) {
        return;
      }
      currentPrefs = { ...nextPrefs };
      syncApplyStyleButton();
    },
    destroy() {
      destroyed = true;
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      if (feedbackTimer !== null) {
        window.clearTimeout(feedbackTimer);
        feedbackTimer = null;
      }
      for (const cleanup of cleanups) {
        cleanup();
      }
      cleanups.length = 0;
      destroyPreview();
      overlay.destroy();
      root.remove();
    },
  };
}
