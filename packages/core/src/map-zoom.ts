import { resolveLocalizedText } from "./i18n.js";
import { sanitizePlainText } from "./sanitize.js";
import type { LocalizedText } from "./types.js";

export interface CooperativeZoomModifierEvent {
  readonly ctrlKey?: boolean | undefined;
  readonly metaKey?: boolean | undefined;
}

export interface CooperativeZoomMapAdapter {
  scrollWheelZoom?: {
    enable(): void;
    disable(): void;
    enabled?(): boolean;
  } | undefined;
  scrollZoom?: {
    enable(): void;
    disable(): void;
    isEnabled?(): boolean;
  } | undefined;
}

export interface MapZoomHintOptions {
  locale?: string | undefined;
  isMac?: boolean | undefined;
  platform?: string | undefined;
  hintText?: LocalizedText | undefined;
}

export function isApplePlatform(platform?: string): boolean {
  const source =
    platform ??
    (typeof navigator !== "undefined"
      ? ((
          navigator as Navigator & {
            userAgentData?: { platform?: string | undefined } | undefined;
          }
        ).userAgentData?.platform ??
          navigator.platform ??
          navigator.userAgent ??
          "")
      : "");
  return /mac|iphone|ipad|ipod/i.test(source);
}

export function isCooperativeZoomModifier(
  event: CooperativeZoomModifierEvent,
): boolean {
  return Boolean(event.ctrlKey || event.metaKey);
}

export function resolveMapZoomHint(options: MapZoomHintOptions = {}): string {
  const { locale, isMac, platform, hintText } = options;
  if (hintText !== undefined) {
    return sanitizePlainText(resolveLocalizedText(hintText, locale, "en"));
  }
  const es = Boolean(locale && locale.trim().toLowerCase().startsWith("es"));
  const mac = isMac ?? isApplePlatform(platform);
  const key = mac ? "Cmd" : "Ctrl";
  return es
    ? `Usa ${key} + scroll para hacer zoom`
    : `Use ${key} + scroll to zoom the map`;
}
