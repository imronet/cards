import { CARDS_VERSION } from "@cards/core";

export { CARDS_VERSION } from "@cards/core";

export const CARDS_REACT_VERSION = CARDS_VERSION;

export interface CardsReactPackageInfo {
  readonly name: "@cards/react";
  readonly version: typeof CARDS_VERSION;
  readonly peerReactRange: ">=19.0.0";
}

export const CARDS_REACT_INFO: CardsReactPackageInfo = {
  name: "@cards/react",
  version: CARDS_VERSION,
  peerReactRange: ">=19.0.0",
} as const;
