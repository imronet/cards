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

export { getCardsRootAttributes } from "./ssr.js";
export type {
  CardsRootAttributes,
  CardsRootAttributesInput,
  CardsRootDefaults,
} from "./ssr.js";

export type {
  CardActionEvent,
  CardSlotMap,
  CardsLightboxItem,
} from "./types.js";

export {
  CardsBento,
  CardsCallout,
  CardsCard,
  CardsHeader,
  CardsMetaStrip,
  CardsNote,
  CardsStack,
  CardsStackFill,
  CardsStackFit,
  CardsSurface,
  CardsWorkspace,
  CardsWorkspacePrimary,
  CardsWorkspaceSecondary,
} from "./primitives.js";
export type {
  CardsBentoProps,
  CardsCalloutProps,
  CardsCardProps,
  CardsHeaderProps,
  CardsMetaStripProps,
  CardsNoteProps,
  CardsStackItemProps,
  CardsStackProps,
  CardsSurfaceProps,
  CardsWorkspacePrimaryProps,
  CardsWorkspaceProps,
  CardsWorkspaceSecondaryProps,
} from "./primitives.js";

export {
  CardsCalendar,
  CardsDossier,
  CardsGallery,
  CardsHero,
  CardsList,
  CardsMap,
  CardsStep,
  CardsTelemetry,
} from "./archetypes.js";
export type {
  CardsCalendarProps,
  CardsDossierProps,
  CardsGalleryProps,
  CardsHeroProps,
  CardsListProps,
  CardsMapProps,
  CardsStepProps,
  CardsTelemetryProps,
  SharedArchetypeCardProps,
} from "./archetypes.js";

export { CardView, DeckView } from "./views.js";
export type { CardViewProps, DeckViewProps } from "./views.js";

export { CardsLightbox, CardsOverlay } from "./overlay.js";
export type {
  CardsLightboxProps,
  CardsOverlayProps,
  OverlayElementTarget,
} from "./overlay.js";
