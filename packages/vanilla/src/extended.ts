import { CARDS_VERSION } from "@cards/core";

export const CARDS_EXTENDED_VERSION = CARDS_VERSION;

export interface CardsExtendedNamespace {
  readonly version: typeof CARDS_VERSION;
  readonly subpath: "@cards/vanilla/extended";
  readonly ready: true;
}

export const CARDS_EXTENDED: CardsExtendedNamespace = {
  version: CARDS_VERSION,
  subpath: "@cards/vanilla/extended",
  ready: true,
} as const;
