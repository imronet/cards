import { CARDS_VERSION } from "@cards/core";

export {
  CARDS_VERSION,
  isApplePlatform,
  isCooperativeZoomModifier,
  normalizeQuery,
  resolveMapZoomHint,
} from "@cards/core";
export type {
  CooperativeZoomMapAdapter,
  CooperativeZoomModifierEvent,
  MapZoomHintOptions,
} from "@cards/core";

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

export { CardsTable } from "./table.js";
export { CardsMediaGrid } from "./media.js";
export type { CardsMediaGridProps } from "./media.js";
export type { CardsTableProps, CardsTableSortState } from "./table.js";
export { CardsComposer, CardsStream } from "./stream.js";
export type { CardsComposerProps, CardsStreamProps } from "./stream.js";
export { shouldSubmitComposerKey } from "@cards/core";

export { CardView, DeckView } from "./views.js";
export type { CardViewProps, DeckViewProps } from "./views.js";

export { CardsLightbox, CardsModal, CardsOverlay, getModalTabTarget } from "./overlay.js";
export type {
  CardsLightboxProps,
  CardsModalProps,
  CardsOverlayProps,
  OverlayElementTarget,
} from "./overlay.js";

export { CardsDropzone } from "./dropzone.js";
export type { CardsDropzoneFile, CardsDropzoneProps, CardsDropzoneState } from "./dropzone.js";
export { validateDroppedFiles } from "@cards/core";
export type { DropFileLimits, DropFileRejection, DropFileRejectionCode } from "@cards/core";

export {
  clampSliderValue,
  filterComboboxOptions,
  getInitialTableSelection,
  getNextEnabledIndex,
  getTableSelectionState,
  matchesComboboxOption,
  reduceToastQueue,
  reduceTooltipInteraction,
  reduceTransientSlot,
  shouldDismissOutsideTarget,
  toggleAllTableRowsSelection,
  toggleTableRowExpanded,
  toggleTableRowSelection,
} from "./control-helpers.js";
export type {
  ComboboxMatchableOption,
  NavigationKey,
  TableRowIdentity,
  TableSelectionSummary,
  ToastQueueAction,
  TooltipInteractionEvent,
  TooltipInteractionState,
  TransientSlotAction,
  TransientSlotState,
} from "./control-helpers.js";

export {
  useAutoCollapse,
  useCardsOverlay,
  useCardsToast,
  useCardsTooltip,
  useMapCooperativeZoom,
  useScrollSpy,
  useTransientSlot,
} from "./hooks.js";
export type {
  CardsMapZoomContainerProps,
  CardsMapZoomHintProps,
  CardsOverlayState,
  CardsToastInput,
  CardsToastItem,
  CardsToastVariant,
  CardsTooltipSurfaceProps,
  CardsTooltipTriggerProps,
  OpenOverlayPayloadOptions,
  OpenTransientSlotOptions,
  UseAutoCollapseOptions,
  UseAutoCollapseReturn,
  UseCardsOverlayOptions,
  UseCardsOverlayReturn,
  UseCardsToastOptions,
  UseCardsToastReturn,
  UseCardsTooltipOptions,
  UseCardsTooltipReturn,
  UseMapCooperativeZoomOptions,
  UseMapCooperativeZoomReturn,
  UseScrollSpyOptions,
  UseScrollSpyReturn,
  UseTransientSlotOptions,
  UseTransientSlotReturn,
} from "./hooks.js";

export {
  CardsCheckbox,
  CardsCombobox,
  CardsSelect,
  CardsSlider,
  CardsSwitch,
  CardsTabs,
  CardsToast,
  CardsToastRegion,
  CardsToolbar,
} from "./controls.js";
export type {
  CardsCheckboxProps,
  CardsComboboxOption,
  CardsComboboxProps,
  CardsSelectOption,
  CardsSelectProps,
  CardsSliderPreset,
  CardsSliderProps,
  CardsSwitchProps,
  CardsTabItem,
  CardsTabsProps,
  CardsToastProps,
  CardsToastRegionProps,
  CardsToolbarItem,
  CardsToolbarProps,
} from "./controls.js";
