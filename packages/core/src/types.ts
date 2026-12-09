export const CARD_SCHEMA_DRAFT = "https://json-schema.org/draft/2020-12/schema" as const;
export const CARD_SCHEMA_ID = "https://cards.ronet.site/schemas/v1/card.schema.json" as const;

export const CARD_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;

export const CARD_ARCHETYPES = [
  "hero",
  "telemetry",
  "dossier",
  "list",
  "step",
  "gallery",
  "map",
  "calendar",
] as const;

export const CARD_ZONES = ["primary", "secondary"] as const;
export const CARD_TILES = ["1x1", "2x1", "1x2", "2x2", "wide", "full"] as const;
export const CARD_DENSITIES = ["comfortable", "compact"] as const;
export const CARD_TONES = ["neutral", "accent", "subtle", "elevated", "inset"] as const;
export const CARD_PRIORITIES = ["high", "normal", "low"] as const;
export const CARD_STATES = ["ready", "loading", "empty", "disabled"] as const;

export const SEMANTIC_VARIANTS = [
  "neutral",
  "accent",
  "info",
  "success",
  "warning",
  "danger",
] as const;

export const CARD_CALLOUT_VARIANTS = ["info", "warning", "success", "danger"] as const;
export const CARD_ACTION_VARIANTS = ["default", "primary", "ghost", "danger"] as const;
export const STEP_FIELD_KINDS = ["text", "time", "number"] as const;
export const GALLERY_LAYOUTS = ["grid", "strip"] as const;
export const GALLERY_ASPECT_RATIOS = ["16:10", "1:1", "4:5"] as const;
export const CALENDAR_WEEK_STARTS = ["monday", "sunday"] as const;
export const CALENDAR_LEGEND_VARIANTS = ["active", "rest", "selected", "marker"] as const;
export const CALENDAR_DAY_STATUSES = [
  "default",
  "active",
  "rest",
  "selected",
  "today",
  "outside",
] as const;

export type CardArchetype = (typeof CARD_ARCHETYPES)[number];
export type CardZone = (typeof CARD_ZONES)[number];
export type CardTile = (typeof CARD_TILES)[number];
export type CardDensity = (typeof CARD_DENSITIES)[number];
export type CardTone = (typeof CARD_TONES)[number];
export type CardPriority = (typeof CARD_PRIORITIES)[number];
export type CardState = (typeof CARD_STATES)[number];
export type SemanticVariant = (typeof SEMANTIC_VARIANTS)[number];
export type CardCalloutVariant = (typeof CARD_CALLOUT_VARIANTS)[number];
export type CardActionVariant = (typeof CARD_ACTION_VARIANTS)[number];
export type StepFieldKind = (typeof STEP_FIELD_KINDS)[number];
export type GalleryLayout = (typeof GALLERY_LAYOUTS)[number];
export type GalleryAspectRatio = (typeof GALLERY_ASPECT_RATIOS)[number];
export type CalendarWeekStart = (typeof CALENDAR_WEEK_STARTS)[number];
export type CalendarLegendVariant = (typeof CALENDAR_LEGEND_VARIANTS)[number];
export type CalendarDayStatus = (typeof CALENDAR_DAY_STATUSES)[number];

export interface CardBadge {
  label: string;
  variant?: SemanticVariant;
}

export interface CardStatus {
  label: string;
  variant?: SemanticVariant;
  pulse?: boolean;
}

export interface CardAction {
  id: string;
  label: string;
  variant?: CardActionVariant;
  href?: string;
  disabled?: boolean;
}

export interface CardHeader {
  kicker?: string;
  title: string;
  subtitle?: string;
  badge?: CardBadge;
  status?: CardStatus;
}

export interface CardMetaItem {
  label?: string;
  value: string;
  accent?: boolean;
  href?: string;
  actionId?: string;
}

export interface CardCallout {
  variant: CardCalloutVariant;
  title?: string;
  text: string;
}

export interface CardNote {
  kicker?: string;
  text: string;
}

export interface CardEmptyState {
  code?: string;
  message: string;
  actionLabel?: string;
  actionId?: string;
}

export interface CardFooter {
  left?: string;
  right?: string;
  actions?: CardAction[];
}

export interface CardBaseSpec {
  $schema?: string;
  id: string;
  type: CardArchetype;
  zone?: CardZone;
  tile?: CardTile;
  density?: CardDensity;
  tone?: CardTone;
  priority?: CardPriority;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  collapsedSummary?: string;
  expandable?: boolean;
  state?: CardState;
  header: CardHeader;
  metaStrip?: CardMetaItem[];
  callouts?: CardCallout[];
  note?: CardNote;
  emptyState?: CardEmptyState;
  footer?: CardFooter;
}

export interface HeroTextEmblem {
  kind: "text";
  value: string;
}

export interface HeroImageEmblem {
  kind: "image";
  src: string;
  alt: string;
}

export type HeroEmblem = HeroTextEmblem | HeroImageEmblem;

export interface HeroCardSpec extends CardBaseSpec {
  type: "hero";
  emblem?: HeroEmblem;
  badges?: CardBadge[];
  actions?: CardAction[];
}

export interface TelemetryKpi {
  label: string;
  value: string;
  delta?: string;
  variant?: SemanticVariant;
}

export interface TelemetryMeter {
  label: string;
  used: number;
  total: number;
  unit?: string;
  variant?: SemanticVariant;
}

export interface TelemetryNode {
  label: string;
  value: string;
  meta?: string;
  variant?: SemanticVariant;
}

export interface TelemetryCardSpec extends CardBaseSpec {
  type: "telemetry";
  kpis?: TelemetryKpi[];
  meters?: TelemetryMeter[];
  nodes?: TelemetryNode[];
}

export interface DossierField {
  key: string;
  value: string;
  mono?: boolean;
}

export interface DossierCardSpec extends CardBaseSpec {
  type: "dossier";
  fields: DossierField[];
  bio?: string;
  chips?: string[];
}

export interface ListItem {
  id: string;
  index?: string;
  title: string;
  subtitle?: string;
  badge?: CardBadge;
  meta?: string;
  actionId?: string;
  active?: boolean;
}

export interface ListCardSpec extends CardBaseSpec {
  type: "list";
  items: ListItem[];
  scrollable?: boolean;
  maxVisible?: number;
}

export interface StepSection {
  title: string;
  body?: string;
  metaStrip?: CardMetaItem[];
  callouts?: CardCallout[];
}

export interface StepChoiceOption {
  value: string;
  title: string;
  description?: string;
  selected?: boolean;
}

export interface StepChoiceGroup {
  id: string;
  label: string;
  options: StepChoiceOption[];
}

export interface StepField {
  id: string;
  label: string;
  placeholder?: string;
  value?: string;
  kind?: StepFieldKind;
}

export interface StepCardSpec extends CardBaseSpec {
  type: "step";
  stepNumber: string;
  tag?: CardBadge;
  sections?: StepSection[];
  choices?: StepChoiceGroup[];
  fields?: StepField[];
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  meta?: string;
}

export interface GalleryCardSpec extends CardBaseSpec {
  type: "gallery";
  layout?: GalleryLayout;
  aspectRatio?: GalleryAspectRatio;
  lightbox?: boolean;
  items: GalleryItem[];
}

export interface MapWaypoint {
  id: string;
  label: string;
  sector?: string;
  lat: number;
  lng: number;
  externalUrl?: string;
  embedUrl?: string;
}

export interface MapCardSpec extends CardBaseSpec {
  type: "map";
  place: string;
  sector?: string;
  lat: number;
  lng: number;
  externalUrl?: string;
  embedUrl?: string;
  adaptiveFilter?: boolean;
  waypoints?: MapWaypoint[];
}

export interface CalendarLegendItem {
  label: string;
  variant: CalendarLegendVariant;
}

export interface CalendarDay {
  date: string;
  status: CalendarDayStatus;
  marker?: boolean;
  label?: string;
  actionId?: string;
}

export interface CalendarCardSpec extends CardBaseSpec {
  type: "calendar";
  year: number;
  month: number;
  weekStartsOn?: CalendarWeekStart;
  legend?: CalendarLegendItem[];
  days: CalendarDay[];
}

export type CardSpec =
  | HeroCardSpec
  | TelemetryCardSpec
  | DossierCardSpec
  | ListCardSpec
  | StepCardSpec
  | GalleryCardSpec
  | MapCardSpec
  | CalendarCardSpec;

export type CardValidationErrorCode =
  | "INVALID_TYPE"
  | "REQUIRED_FIELD"
  | "UNKNOWN_PROPERTY"
  | "INVALID_ENUM"
  | "INVALID_PATTERN"
  | "EMPTY_STRING"
  | "EMPTY_ARRAY"
  | "OUT_OF_RANGE"
  | "INVALID_NUMBER"
  | "INVALID_INTEGER"
  | "INVALID_DATE";

export interface CardValidationError {
  path: string;
  field: string;
  code: CardValidationErrorCode;
  message: string;
}

export type CardValidationResult =
  | { valid: true; value: CardSpec; errors: [] }
  | { valid: false; errors: CardValidationError[] };
