import {
  isApplePlatform,
  isCooperativeZoomModifier,
  resolveMapZoomHint,
} from "@cards/core";
import type {
  CooperativeZoomMapAdapter,
  LocalizedText,
} from "@cards/core";
import {
  append,
  createCleanupScope,
  el,
  removeNode,
  resolveDocument,
  toggleAttr,
} from "./dom.js";

const DEFAULT_HINT_DURATION_MS = 1800;

export interface AttachMapCooperativeZoomOptions {
  map?: CooperativeZoomMapAdapter | undefined;
  locale?: string | undefined;
  isMac?: boolean | undefined;
  platform?: string | undefined;
  hintText?: LocalizedText | undefined;
  hintDurationMs?: number | undefined;
  document?: Document | undefined;
  window?: EventTarget | undefined;
  preventBrowserZoom?: boolean | undefined;
  onZoomEnabledChange?: ((enabled: boolean) => void) | undefined;
  onWheelZoom?: ((event: WheelEvent) => void) | undefined;
  onBlockedWheel?: ((event: WheelEvent) => void) | undefined;
}

export interface MapCooperativeZoomHandle {
  readonly hintElement: HTMLElement;
  isZoomEnabled(): boolean;
  isHintVisible(): boolean;
  getHintText(): string;
  setLocale(locale: string): void;
  showHint(): void;
  hideHint(): void;
  destroy(): void;
}

function setAdapterZoom(
  map: CooperativeZoomMapAdapter | undefined,
  enabled: boolean,
): void {
  if (!map) {
    return;
  }
  if (enabled) {
    map.scrollWheelZoom?.enable();
    map.scrollZoom?.enable();
  } else {
    map.scrollWheelZoom?.disable();
    map.scrollZoom?.disable();
  }
}

export function attachMapCooperativeZoom(
  root: HTMLElement,
  options: AttachMapCooperativeZoomOptions = {},
): MapCooperativeZoomHandle {
  const doc = resolveDocument(root, options.document);
  const win: EventTarget | null =
    options.window ??
    (doc as Document & { defaultView?: EventTarget | null }).defaultView ??
    (typeof window !== "undefined" ? window : null);

  const scope = createCleanupScope();
  const hintDurationMs = options.hintDurationMs ?? DEFAULT_HINT_DURATION_MS;
  const preventBrowserZoom =
    options.preventBrowserZoom ?? options.onWheelZoom !== undefined;
  const mac = options.isMac ?? isApplePlatform(options.platform);

  let activeLocale = options.locale;
  let resolvedHint = resolveMapZoomHint({
    locale: activeLocale,
    isMac: mac,
    hintText: options.hintText,
  });
  let zoomEnabled = false;
  let hintVisible = false;
  let destroyed = false;
  let hintTimer: ReturnType<typeof setTimeout> | null = null;

  const hintLabel = el(doc, "span", "cards-map__zoom-hint-label");
  const hintEl = el(doc, "div", "cards-map__zoom-hint", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    "data-visible": "false",
  });
  append(hintEl, hintLabel);
  append(root, hintEl);

  const originalCooperativeAttr = root.getAttribute("data-cards-cooperative-zoom");
  const originalZoomActiveAttr = root.getAttribute("data-cards-zoom-active");
  root.setAttribute("data-cards-cooperative-zoom", "true");
  root.setAttribute("data-cards-zoom-active", "false");

  const clearHintTimer = (): void => {
    if (hintTimer !== null) {
      clearTimeout(hintTimer);
      hintTimer = null;
    }
  };

  const setZoomEnabled = (next: boolean, notify = true): void => {
    setAdapterZoom(options.map, next);
    root.setAttribute("data-cards-zoom-active", String(next));
    if (zoomEnabled !== next) {
      zoomEnabled = next;
      if (notify && !destroyed) {
        options.onZoomEnabledChange?.(next);
      }
    }
  };

  const hideHint = (): void => {
    clearHintTimer();
    if (!hintVisible && hintEl.getAttribute("data-visible") === "false") {
      return;
    }
    hintVisible = false;
    hintEl.setAttribute("data-visible", "false");
  };

  const showHint = (): void => {
    if (destroyed) {
      return;
    }
    clearHintTimer();
    hintLabel.textContent = resolvedHint;
    hintVisible = true;
    hintEl.setAttribute("data-visible", "true");

    if (Number.isFinite(hintDurationMs) && hintDurationMs > 0) {
      hintTimer = setTimeout(() => {
        hintTimer = null;
        if (!destroyed) {
          hideHint();
        }
      }, hintDurationMs);
    }
  };

  // Disable passive wheel zoom immediately on mount
  setAdapterZoom(options.map, false);

  const onWheel = (rawEvent: Event): void => {
    if (destroyed) {
      return;
    }
    const event = rawEvent as WheelEvent;
    if (event.deltaY === 0 && event.deltaX === 0) {
      return;
    }

    if (isCooperativeZoomModifier(event)) {
      setZoomEnabled(true);
      hideHint();
      if (preventBrowserZoom) {
        event.preventDefault();
      }
      options.onWheelZoom?.(event);
      return;
    }

    // Plain wheel: preserve normal page scroll (never call preventDefault)
    setZoomEnabled(false);
    showHint();
    options.onBlockedWheel?.(event);
  };

  const wheelOptions: AddEventListenerOptions = {
    capture: true,
    passive: !preventBrowserZoom,
  };
  root.addEventListener("wheel", onWheel, wheelOptions);
  scope.add(() => root.removeEventListener("wheel", onWheel, wheelOptions));

  const keyTarget: EventTarget = win ?? doc;
  const onKeyDown = (rawEvent: Event): void => {
    if (destroyed) {
      return;
    }
    const event = rawEvent as KeyboardEvent;
    if (
      isCooperativeZoomModifier(event) ||
      event.key === "Control" ||
      event.key === "Meta"
    ) {
      setZoomEnabled(true);
      hideHint();
    }
  };

  const onKeyUp = (rawEvent: Event): void => {
    if (destroyed) {
      return;
    }
    const event = rawEvent as KeyboardEvent;
    if (!isCooperativeZoomModifier(event)) {
      setZoomEnabled(false);
    }
  };

  const onResetModifier = (): void => {
    if (!destroyed) {
      setZoomEnabled(false);
    }
  };

  scope.on(keyTarget, "keydown", onKeyDown);
  scope.on(keyTarget, "keyup", onKeyUp);
  if (win) {
    scope.on(win, "blur", onResetModifier);
  }
  scope.on(doc, "visibilitychange", onResetModifier);

  return {
    hintElement: hintEl,
    isZoomEnabled: () => zoomEnabled,
    isHintVisible: () => hintVisible,
    getHintText: () => resolvedHint,
    setLocale(locale: string) {
      activeLocale = locale;
      resolvedHint = resolveMapZoomHint({
        locale: activeLocale,
        isMac: mac,
        hintText: options.hintText,
      });
      if (hintVisible) {
        hintLabel.textContent = resolvedHint;
      }
    },
    showHint,
    hideHint,
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      clearHintTimer();
      scope.dispose();
      zoomEnabled = false;
      hintVisible = false;
      setAdapterZoom(options.map, false);
      removeNode(hintEl);
      toggleAttr(root, "data-cards-cooperative-zoom", originalCooperativeAttr);
      toggleAttr(root, "data-cards-zoom-active", originalZoomActiveAttr);
    },
  };
}
