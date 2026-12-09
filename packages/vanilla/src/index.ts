export { CARDS_VERSION } from "@cards/core";
export { mountCard } from "./render-card.js";
export { mountDeck } from "./render-deck.js";
export type {
  CardActionEvent,
  MountCardOptions,
  MountDeckOptions,
  MountedCardHandle,
  MountedDeckHandle,
  SlotCleanup,
  SlotMount,
  SlotMountFn,
} from "./types.js";
