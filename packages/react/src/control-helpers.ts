import { normalizeQuery } from "@cards/core";

export interface ComboboxMatchableOption {
  value: string;
  label: string;
  code?: string | undefined;
  meta?: string | undefined;
  keywords?: readonly string[] | undefined;
  disabled?: boolean | undefined;
}

export function matchesComboboxOption(
  option: ComboboxMatchableOption,
  normalizedQuery: string,
): boolean {
  if (!normalizedQuery) {
    return true;
  }
  if (normalizeQuery(option.label).includes(normalizedQuery)) {
    return true;
  }
  if (option.code && normalizeQuery(option.code).includes(normalizedQuery)) {
    return true;
  }
  if (option.meta && normalizeQuery(option.meta).includes(normalizedQuery)) {
    return true;
  }
  if (option.keywords) {
    for (const kw of option.keywords) {
      if (normalizeQuery(kw).includes(normalizedQuery)) {
        return true;
      }
    }
  }
  return false;
}

export function filterComboboxOptions<T extends ComboboxMatchableOption>(
  options: readonly T[],
  query: string,
): T[] {
  const normalized = normalizeQuery(query);
  if (!normalized) {
    return [...options];
  }
  return options.filter((opt) => matchesComboboxOption(opt, normalized));
}

export type NavigationKey =
  | "ArrowDown"
  | "ArrowUp"
  | "ArrowRight"
  | "ArrowLeft"
  | "Home"
  | "End";

export function getNextEnabledIndex(
  items: readonly { disabled?: boolean | undefined }[],
  currentIndex: number,
  key: NavigationKey,
): number {
  const len = items.length;
  if (len === 0) {
    return -1;
  }

  const isEnabled = (idx: number): boolean => Boolean(items[idx] && !items[idx].disabled);

  const firstEnabled = (): number => {
    for (let i = 0; i < len; i += 1) {
      if (isEnabled(i)) {
        return i;
      }
    }
    return -1;
  };

  const lastEnabled = (): number => {
    for (let i = len - 1; i >= 0; i -= 1) {
      if (isEnabled(i)) {
        return i;
      }
    }
    return -1;
  };

  if (key === "Home") {
    return firstEnabled();
  }
  if (key === "End") {
    return lastEnabled();
  }

  const forward = key === "ArrowDown" || key === "ArrowRight";
  if (currentIndex < 0 || currentIndex >= len) {
    return forward ? firstEnabled() : lastEnabled();
  }

  const delta = forward ? 1 : -1;
  for (let step = 1; step <= len; step += 1) {
    const next = (currentIndex + delta * step + len * 2) % len;
    if (isEnabled(next)) {
      return next;
    }
  }
  return -1;
}

function stepPrecision(step: number): number {
  const str = String(step);
  const dot = str.indexOf(".");
  if (dot === -1) {
    return 0;
  }
  return str.length - dot - 1;
}

export function clampSliderValue(
  value: number,
  min: number,
  max: number,
  step = 1,
): number {
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  if (!Number.isFinite(value)) {
    return low;
  }
  const clamped = Math.min(high, Math.max(low, value));
  if (!Number.isFinite(step) || step <= 0) {
    return clamped;
  }
  const snapped = low + Math.round((clamped - low) / step) * step;
  const precision = stepPrecision(step);
  const rounded =
    precision > 0 ? Number(snapped.toFixed(Math.min(precision, 10))) : Math.round(snapped);
  return Math.min(high, Math.max(low, rounded));
}

export function shouldDismissOutsideTarget(
  target: Node | null,
  containers: readonly (Node | null | undefined)[],
): boolean {
  if (!target) {
    return false;
  }
  for (const container of containers) {
    if (!container) {
      continue;
    }
    if (container === target || container.contains?.(target)) {
      return false;
    }
  }
  return true;
}

export interface TransientSlotState<T = unknown> {
  readonly key: string;
  readonly payload: T;
}

export type TransientSlotAction<T = unknown> =
  | { type: "open"; key: string; payload: T }
  | { type: "close"; key?: string | undefined }
  | { type: "clear" };

export function reduceTransientSlot<T>(
  state: TransientSlotState<T> | null,
  action: TransientSlotAction<T>,
): TransientSlotState<T> | null {
  switch (action.type) {
    case "open":
      return { key: action.key, payload: action.payload };
    case "close":
      if (state === null) {
        return null;
      }
      if (action.key !== undefined && state.key !== action.key) {
        return state;
      }
      return null;
    case "clear":
      return null;
  }
}

export interface TooltipInteractionState {
  readonly open: boolean;
  readonly pinned: boolean;
  readonly touch: boolean;
}

export type TooltipInteractionEvent =
  | { type: "pointerdown"; pointerType?: string | undefined }
  | { type: "mouseenter" }
  | { type: "mouseleave" }
  | { type: "focus" }
  | { type: "blur" }
  | { type: "click" }
  | { type: "escape" }
  | { type: "outside-pointerdown" }
  | { type: "show" }
  | { type: "hide" };

export function reduceTooltipInteraction(
  state: TooltipInteractionState,
  event: TooltipInteractionEvent,
): TooltipInteractionState {
  switch (event.type) {
    case "pointerdown":
      return { ...state, touch: event.pointerType === "touch" };
    case "mouseenter":
      return state.touch ? state : { ...state, open: true };
    case "mouseleave":
      return state.pinned ? state : { ...state, open: false };
    case "focus":
      return state.touch ? state : { ...state, open: true };
    case "blur":
      return state.pinned ? state : { ...state, open: false };
    case "click": {
      const nextPinned = !(state.open && state.pinned);
      return { ...state, open: nextPinned, pinned: nextPinned };
    }
    case "escape":
    case "outside-pointerdown":
    case "hide":
      return { ...state, open: false, pinned: false };
    case "show":
      return { ...state, open: true };
  }
}

export type ToastQueueAction<T extends { id: string }> =
  | { type: "push"; item: T }
  | { type: "dismiss"; id: string }
  | { type: "clear" };

export function reduceToastQueue<T extends { id: string }>(
  queue: readonly T[],
  action: ToastQueueAction<T>,
  maxVisible = 5,
): T[] {
  const limit = Math.max(1, Math.trunc(maxVisible));
  switch (action.type) {
    case "push": {
      const filtered = queue.filter((item) => item.id !== action.item.id);
      filtered.push(action.item);
      if (filtered.length > limit) {
        return filtered.slice(filtered.length - limit);
      }
      return filtered;
    }
    case "dismiss":
      return queue.filter((item) => item.id !== action.id);
    case "clear":
      return [];
  }
}

export interface TableRowIdentity {
  readonly id: string;
  readonly disabled?: boolean | undefined;
  readonly selected?: boolean | undefined;
}

export interface TableSelectionSummary {
  readonly selectedCount: number;
  readonly selectableCount: number;
  readonly allSelected: boolean;
  readonly indeterminate: boolean;
}

export function getInitialTableSelection(
  rows: readonly TableRowIdentity[],
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    if (row.selected === true && row.disabled !== true && !seen.has(row.id)) {
      seen.add(row.id);
      out.push(row.id);
    }
  }
  return out;
}

export function getTableSelectionState(
  selectedIds: readonly string[],
  rows: readonly TableRowIdentity[],
): TableSelectionSummary {
  const selectedSet = new Set(selectedIds);
  let selectableCount = 0;
  let selectedCount = 0;

  for (const row of rows) {
    if (row.disabled !== true) {
      selectableCount += 1;
      if (selectedSet.has(row.id)) {
        selectedCount += 1;
      }
    }
  }

  return {
    selectedCount,
    selectableCount,
    allSelected: selectableCount > 0 && selectedCount === selectableCount,
    indeterminate: selectedCount > 0 && selectedCount < selectableCount,
  };
}

export function toggleTableRowSelection(
  selectedIds: readonly string[],
  rowId: string,
  rows: readonly TableRowIdentity[],
): string[] {
  const target = rows.find((row) => row.id === rowId);
  if (!target || target.disabled === true) {
    return [...selectedIds];
  }

  const nextSet = new Set(selectedIds);
  if (nextSet.has(rowId)) {
    nextSet.delete(rowId);
  } else {
    nextSet.add(rowId);
  }

  const ordered: string[] = [];
  for (const row of rows) {
    if (row.disabled !== true && nextSet.has(row.id)) {
      ordered.push(row.id);
    }
  }
  return ordered;
}

export function toggleAllTableRowsSelection(
  selectedIds: readonly string[],
  rows: readonly TableRowIdentity[],
): string[] {
  const summary = getTableSelectionState(selectedIds, rows);
  if (summary.selectableCount === 0 || summary.allSelected) {
    return [];
  }
  return rows.filter((row) => row.disabled !== true).map((row) => row.id);
}

export function toggleTableRowExpanded(
  expandedIds: readonly string[],
  rowId: string,
): string[] {
  const next = new Set(expandedIds);
  if (next.has(rowId)) {
    next.delete(rowId);
  } else {
    next.add(rowId);
  }
  return Array.from(next);
}
