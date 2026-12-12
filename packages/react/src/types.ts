import type { LocalizedText } from "@cards/core";
import type { ReactNode } from "react";

export type CardSlotMap = Record<string, ReactNode>;

export type CardActionEvent =
  | { type: "card-action"; cardId: string; actionId: string }
  | { type: "collapse-toggle"; cardId: string; collapsed: boolean }
  | { type: "expand-request"; cardId: string; trigger: HTMLElement }
  | { type: "list-select"; cardId: string; itemId: string; actionId?: string }
  | { type: "choice-change"; cardId: string; groupId: string; value: string }
  | { type: "field-input"; cardId: string; fieldId: string; value: string }
  | {
      type: "gallery-open";
      cardId: string;
      itemId: string;
      index: number;
      trigger: HTMLElement;
    }
  | {
      type: "waypoint-select";
      cardId: string;
      waypointId: string;
      lat: number;
      lng: number;
    }
  | { type: "calendar-select"; cardId: string; date: string; actionId?: string }
  | { type: "media-play-toggle"; cardId: string; itemId: string }
  | { type: "media-item-action"; cardId: string; itemId: string; actionId?: string | undefined }
  | { type: "stream-submit"; cardId: string; value: string }
  | { type: "stream-abort"; cardId: string }
  | { type: "table-selection-change"; cardId: string; selectedRowIds: string[] }
  | {
      type: "table-bulk-action";
      cardId: string;
      actionId: string;
      selectedRowIds: string[];
    }
  | {
      type: "table-row-expand";
      cardId: string;
      rowId: string;
      expanded: boolean;
    };

export interface CardsLightboxItem {
  src: string;
  alt: LocalizedText;
  title?: LocalizedText | undefined;
  caption?: LocalizedText | undefined;
  meta?: LocalizedText | undefined;
}
