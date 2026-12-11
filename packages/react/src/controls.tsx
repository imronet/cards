"use client";

import { sanitizePlainText, sanitizeUrl } from "@cards/core";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import {
  clampSliderValue,
  filterComboboxOptions,
  getNextEnabledIndex,
  shouldDismissOutsideTarget,
} from "./control-helpers.js";
import type { CardsToastItem } from "./hooks.js";
import { CardsIcon, cx, externalLinkProps } from "./internal.js";

/* ============================================================================
   1. <CardsCombobox>
   ============================================================================ */

export interface CardsComboboxOption {
  value: string;
  label: string;
  code?: string | undefined;
  meta?: string | undefined;
  keywords?: readonly string[] | undefined;
  disabled?: boolean | undefined;
}

export interface CardsComboboxProps {
  options: readonly CardsComboboxOption[];
  value?: string | undefined;
  defaultValue?: string | undefined;
  onChange?: ((value: string, option: CardsComboboxOption | null) => void) | undefined;
  onQueryChange?: ((query: string) => void) | undefined;
  label?: string | undefined;
  ariaLabel?: string | undefined;
  placeholder?: string | undefined;
  emptyLabel?: string | undefined;
  clearLabel?: string | undefined;
  toggleLabel?: string | undefined;
  disabled?: boolean | undefined;
  clearable?: boolean | undefined;
  name?: string | undefined;
  id?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export function CardsCombobox({
  options,
  value,
  defaultValue = "",
  onChange,
  onQueryChange,
  label,
  ariaLabel,
  placeholder,
  emptyLabel = "No matching options",
  clearLabel = "Clear selection",
  toggleLabel = "Toggle options",
  disabled = false,
  clearable = true,
  name,
  id,
  className,
  style,
}: CardsComboboxProps) {
  const generatedId = useId();
  const inputId = id ?? `cards-combobox-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const isControlled = value !== undefined;

  const [uncontrolledValue, setUncontrolledValue] = useState<string>(defaultValue);
  const selectedValue = isControlled ? value : uncontrolledValue;

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === selectedValue) ?? null,
    [options, selectedValue],
  );

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string>(() => selectedOption?.label ?? "");
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery(selectedOption?.label ?? "");
    }
  }, [open, selectedOption]);

  const filtered = useMemo(() => {
    const activeQuery = open ? query : "";
    return filterComboboxOptions(options, activeQuery);
  }, [options, open, query]);

  useEffect(() => {
    if (!open) {
      setActiveIndex(-1);
      return;
    }
    const selectedIdx = filtered.findIndex(
      (opt) => opt.value === selectedValue && !opt.disabled,
    );
    if (selectedIdx >= 0) {
      setActiveIndex(selectedIdx);
    } else {
      setActiveIndex(getNextEnabledIndex(filtered, -1, "ArrowDown"));
    }
  }, [open, filtered, selectedValue]);

  useEffect(() => {
    if (!open || typeof document === "undefined") {
      return;
    }
    const handlePointerDown = (event: Event) => {
      const target = (event.target as Node | null) ?? null;
      if (shouldDismissOutsideTarget(target, [rootRef.current])) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  const commitSelection = (option: CardsComboboxOption | null) => {
    const nextVal = option?.value ?? "";
    if (!isControlled) {
      setUncontrolledValue(nextVal);
    }
    setQuery(option?.label ?? "");
    setOpen(false);
    setActiveIndex(-1);
    onChange?.(nextVal, option);
  };

  const handleInputChange = (nextQuery: string) => {
    setQuery(nextQuery);
    if (!open) {
      setOpen(true);
    }
    onQueryChange?.(nextQuery);
  };

  const handleClear = () => {
    if (disabled) {
      return;
    }
    if (!isControlled) {
      setUncontrolledValue("");
    }
    setQuery("");
    setOpen(false);
    setActiveIndex(-1);
    onQueryChange?.("");
    onChange?.("", null);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) {
      return;
    }
    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        if (!open) {
          setOpen(true);
        } else {
          setActiveIndex((prev) => getNextEnabledIndex(filtered, prev, "ArrowDown"));
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActiveIndex(getNextEnabledIndex(filtered, -1, "ArrowUp"));
        } else {
          setActiveIndex((prev) => getNextEnabledIndex(filtered, prev, "ArrowUp"));
        }
        break;
      }
      case "Home": {
        if (open) {
          event.preventDefault();
          setActiveIndex(getNextEnabledIndex(filtered, activeIndex, "Home"));
        }
        break;
      }
      case "End": {
        if (open) {
          event.preventDefault();
          setActiveIndex(getNextEnabledIndex(filtered, activeIndex, "End"));
        }
        break;
      }
      case "Enter": {
        if (open && activeIndex >= 0) {
          const opt = filtered[activeIndex];
          if (opt && !opt.disabled) {
            event.preventDefault();
            commitSelection(opt);
          }
        }
        break;
      }
      case "Escape": {
        if (open) {
          event.preventDefault();
          setOpen(false);
          setQuery(selectedOption?.label ?? "");
        } else if (clearable && (selectedValue || query)) {
          event.preventDefault();
          handleClear();
        }
        break;
      }
      default:
        break;
    }
  };

  const activeOption =
    open && activeIndex >= 0 && activeIndex < filtered.length
      ? filtered[activeIndex]
      : undefined;
  const activeOptionId = activeOption
    ? `${inputId}-opt-${activeIndex}`
    : undefined;

  const displayValue = open ? query : (selectedOption?.label ?? query);
  const showClear = clearable && !disabled && (selectedValue.length > 0 || query.length > 0);
  const safeLabel = label !== undefined ? sanitizePlainText(label) : undefined;
  const safeAriaLabel =
    safeLabel === undefined
      ? sanitizePlainText(ariaLabel ?? placeholder ?? "Combobox")
      : undefined;

  const comboboxNode = (
    <div
      ref={rootRef}
      className={cx("cards-combobox", className)}
      style={style}
      aria-disabled={disabled ? "true" : undefined}
    >
      {name !== undefined && <input type="hidden" name={name} value={selectedValue} />}
      <div className="cards-combobox__control">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          className="cards-combobox__input"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          aria-label={safeAriaLabel}
          placeholder={placeholder !== undefined ? sanitizePlainText(placeholder) : undefined}
          disabled={disabled}
          value={displayValue}
          onFocus={() => {
            if (!disabled) {
              setOpen(true);
            }
          }}
          onChange={(event) => handleInputChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        {showClear && (
          <button
            type="button"
            className="cards-combobox__trigger"
            aria-label={sanitizePlainText(clearLabel)}
            onClick={handleClear}
          >
            <CardsIcon kind="close" />
          </button>
        )}
        <button
          type="button"
          className="cards-combobox__trigger"
          tabIndex={-1}
          aria-label={sanitizePlainText(toggleLabel)}
          aria-expanded={open}
          disabled={disabled}
          onClick={() => {
            if (!disabled) {
              setOpen((prev) => !prev);
              inputRef.current?.focus();
            }
          }}
        >
          <CardsIcon kind="chevron" />
        </button>
      </div>

      <ul
        id={listboxId}
        role="listbox"
        className="cards-combobox__listbox"
        hidden={!open}
      >
        {filtered.length === 0 ? (
          <li role="presentation" className="cards-combobox__empty">
            {sanitizePlainText(emptyLabel)}
          </li>
        ) : (
          filtered.map((opt, idx) => {
            const isSelected = opt.value === selectedValue;
            const isActive = idx === activeIndex;
            return (
              <li
                key={opt.value}
                id={`${inputId}-opt-${idx}`}
                role="option"
                className="cards-combobox__option"
                aria-selected={isSelected}
                aria-disabled={opt.disabled ? "true" : undefined}
                data-active={isActive ? "true" : undefined}
                onMouseEnter={() => {
                  if (!opt.disabled) {
                    setActiveIndex(idx);
                  }
                }}
                onMouseDown={(event) => {
                  event.preventDefault();
                }}
                onClick={() => {
                  if (!opt.disabled) {
                    commitSelection(opt);
                  }
                }}
              >
                <span>{sanitizePlainText(opt.label)}</span>
                {(opt.code !== undefined || opt.meta !== undefined) && (
                  <span>
                    {opt.code !== undefined && (
                      <span className="cards-combobox__code">
                        {sanitizePlainText(opt.code)}
                      </span>
                    )}
                    {opt.code !== undefined && opt.meta !== undefined ? " " : null}
                    {opt.meta !== undefined && (
                      <span className="cards-combobox__meta">
                        {sanitizePlainText(opt.meta)}
                      </span>
                    )}
                  </span>
                )}
              </li>
            );
          })
        )}
      </ul>
    </div>
  );

  if (safeLabel !== undefined) {
    return (
      <div className="cards-field">
        <label className="cards-field__label" htmlFor={inputId}>
          {safeLabel}
        </label>
        {comboboxNode}
      </div>
    );
  }

  return comboboxNode;
}

/* ============================================================================
   2. <CardsSlider>
   ============================================================================ */

export interface CardsSliderPreset {
  value: number;
  label?: string | undefined;
}

export interface CardsSliderProps {
  min: number;
  max: number;
  step?: number | undefined;
  value?: number | undefined;
  defaultValue?: number | undefined;
  onChange?: ((value: number) => void) | undefined;
  label: string;
  formatValue?: ((value: number) => string) | undefined;
  presets?: readonly (number | CardsSliderPreset)[] | undefined;
  showBounds?: boolean | undefined;
  disabled?: boolean | undefined;
  name?: string | undefined;
  id?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export function CardsSlider({
  min,
  max,
  step = 1,
  value,
  defaultValue,
  onChange,
  label,
  formatValue,
  presets,
  showBounds = true,
  disabled = false,
  name,
  id,
  className,
  style,
}: CardsSliderProps) {
  const generatedId = useId();
  const inputId = id ?? `cards-slider-${generatedId}`;
  const isControlled = value !== undefined;

  const [uncontrolledValue, setUncontrolledValue] = useState<number>(() =>
    clampSliderValue(defaultValue ?? min, min, max, step),
  );

  const currentValue = clampSliderValue(
    isControlled ? value : uncontrolledValue,
    min,
    max,
    step,
  );

  const format = (num: number): string =>
    sanitizePlainText(formatValue ? formatValue(num) : String(num));

  const commit = (raw: number) => {
    const next = clampSliderValue(raw, min, max, step);
    if (!isControlled) {
      setUncontrolledValue(next);
    }
    onChange?.(next);
  };

  const formattedValue = format(currentValue);
  const normalizedPresets: CardsSliderPreset[] = (presets ?? []).map((entry) =>
    typeof entry === "number" ? { value: entry } : entry,
  );

  return (
    <div className={cx("cards-slider", className)} style={style}>
      <div className="cards-slider__header">
        <label className="cards-slider__label" htmlFor={inputId}>
          {sanitizePlainText(label)}
        </label>
        <output className="cards-slider__value" htmlFor={inputId}>
          {formattedValue}
        </output>
      </div>
      <input
        id={inputId}
        name={name}
        type="range"
        className="cards-slider__input"
        min={min}
        max={max}
        step={step}
        value={currentValue}
        aria-valuetext={formattedValue}
        disabled={disabled}
        onChange={(event) => commit(Number(event.target.value))}
      />
      {normalizedPresets.length > 0 ? (
        <div className="cards-slider__ticks" role="group" aria-label={`${sanitizePlainText(label)} presets`}>
          {normalizedPresets.map((preset) => {
            const presetVal = clampSliderValue(preset.value, min, max, step);
            const active = presetVal === currentValue;
            return (
              <button
                key={presetVal}
                type="button"
                className={cx(
                  "cards-button cards-button--sm",
                  active && "cards-button--primary",
                )}
                aria-pressed={active}
                disabled={disabled}
                onClick={() => commit(presetVal)}
              >
                {preset.label !== undefined
                  ? sanitizePlainText(preset.label)
                  : format(presetVal)}
              </button>
            );
          })}
        </div>
      ) : showBounds ? (
        <div className="cards-slider__bounds" aria-hidden="true">
          <span>{format(min)}</span>
          <span>{format(max)}</span>
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
   3. <CardsTabs>
   ============================================================================ */

export interface CardsTabItem {
  id: string;
  label: string;
  badge?: string | number | undefined;
  disabled?: boolean | undefined;
  panel: ReactNode;
}

export interface CardsTabsProps {
  items: readonly CardsTabItem[];
  activeId?: string | undefined;
  defaultActiveId?: string | undefined;
  onChange?: ((tabId: string) => void) | undefined;
  ariaLabel?: string | undefined;
  id?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

function resolveInitialTabId(
  items: readonly CardsTabItem[],
  preferred?: string,
): string {
  if (preferred) {
    const match = items.find((item) => item.id === preferred && !item.disabled);
    if (match) {
      return match.id;
    }
  }
  const firstEnabled = items.find((item) => !item.disabled);
  return firstEnabled?.id ?? items[0]?.id ?? "";
}

export function CardsTabs({
  items,
  activeId,
  defaultActiveId,
  onChange,
  ariaLabel,
  id,
  className,
  style,
}: CardsTabsProps) {
  const generatedId = useId();
  const baseId = id ?? `cards-tabs-${generatedId}`;
  const isControlled = activeId !== undefined;

  const [uncontrolledActiveId, setUncontrolledActiveId] = useState<string>(() =>
    resolveInitialTabId(items, defaultActiveId),
  );

  const currentActiveId = isControlled
    ? activeId
    : items.some((item) => item.id === uncontrolledActiveId)
      ? uncontrolledActiveId
      : resolveInitialTabId(items, defaultActiveId);

  const tabRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());

  const activateTab = (tabId: string, focusTab = false) => {
    const target = items.find((item) => item.id === tabId);
    if (!target || target.disabled) {
      return;
    }
    if (!isControlled) {
      setUncontrolledActiveId(tabId);
    }
    onChange?.(tabId);
    if (focusTab) {
      tabRefs.current.get(tabId)?.focus();
    }
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowLeft" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }
    event.preventDefault();
    const nextIndex = getNextEnabledIndex(items, index, event.key);
    const nextItem = nextIndex >= 0 ? items[nextIndex] : undefined;
    if (nextItem) {
      activateTab(nextItem.id, true);
    }
  };

  return (
    <div id={id} className={cx("cards-tabs", className)} style={style}>
      <div
        className="cards-tabs__list"
        role="tablist"
        aria-label={ariaLabel !== undefined ? sanitizePlainText(ariaLabel) : undefined}
      >
        {items.map((item, idx) => {
          const isSelected = item.id === currentActiveId;
          const tabButtonId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current.set(item.id, node);
              }}
              id={tabButtonId}
              type="button"
              role="tab"
              className="cards-tabs__tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              aria-disabled={item.disabled ? "true" : undefined}
              disabled={item.disabled}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => activateTab(item.id)}
              onKeyDown={(event) => handleKeyDown(event, idx)}
            >
              <span>{sanitizePlainText(item.label)}</span>
              {item.badge !== undefined && (
                <span className="cards-card__badge">
                  {sanitizePlainText(String(item.badge))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {items.map((item) => {
        const isSelected = item.id === currentActiveId;
        const tabButtonId = `${baseId}-tab-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        return (
          <div
            key={item.id}
            id={panelId}
            role="tabpanel"
            className="cards-tabs__panel"
            aria-labelledby={tabButtonId}
            hidden={!isSelected}
            tabIndex={0}
          >
            {item.panel}
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
   4. <CardsSwitch>
   ============================================================================ */

export interface CardsSwitchProps {
  checked?: boolean | undefined;
  defaultChecked?: boolean | undefined;
  onChange?: ((checked: boolean) => void) | undefined;
  label: string;
  description?: string | undefined;
  disabled?: boolean | undefined;
  id?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export function CardsSwitch({
  checked,
  defaultChecked = false,
  onChange,
  label,
  description,
  disabled = false,
  id,
  className,
  style,
}: CardsSwitchProps) {
  const generatedId = useId();
  const switchId = id ?? `cards-switch-${generatedId}`;
  const descId = `${switchId}-desc`;
  const isControlled = checked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);
  const isChecked = isControlled ? checked : uncontrolledChecked;

  const toggle = () => {
    if (disabled) {
      return;
    }
    const next = !isChecked;
    if (!isControlled) {
      setUncontrolledChecked(next);
    }
    onChange?.(next);
  };

  return (
    <button
      id={switchId}
      type="button"
      role="switch"
      className={cx("cards-switch", className)}
      style={style}
      aria-checked={isChecked}
      aria-describedby={description !== undefined ? descId : undefined}
      aria-disabled={disabled ? "true" : undefined}
      disabled={disabled}
      onClick={toggle}
    >
      <span className="cards-switch__track" aria-hidden="true">
        <span className="cards-switch__thumb" />
      </span>
      <span className="cards-switch__label">
        <span>{sanitizePlainText(label)}</span>
        {description !== undefined && (
          <span
            id={descId}
            className="cards-card__subtitle"
            style={{ display: "block" }}
          >
            {sanitizePlainText(description)}
          </span>
        )}
      </span>
    </button>
  );
}

/* ============================================================================
   5. <CardsCheckbox>
   ============================================================================ */

export interface CardsCheckboxProps {
  checked?: boolean | undefined;
  defaultChecked?: boolean | undefined;
  indeterminate?: boolean | undefined;
  onChange?: ((checked: boolean) => void) | undefined;
  label: string;
  disabled?: boolean | undefined;
  name?: string | undefined;
  value?: string | undefined;
  id?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export function CardsCheckbox({
  checked,
  defaultChecked,
  indeterminate = false,
  onChange,
  label,
  disabled = false,
  name,
  value,
  id,
  className,
  style,
}: CardsCheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? `cards-checkbox-${generatedId}`;
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label
      className={cx("cards-checkbox", className)}
      style={style}
      aria-disabled={disabled ? "true" : undefined}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="checkbox"
        className="cards-checkbox__input"
        checked={checked}
        defaultChecked={checked === undefined ? defaultChecked : undefined}
        aria-checked={indeterminate ? "mixed" : undefined}
        disabled={disabled}
        name={name}
        value={value}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span>{sanitizePlainText(label)}</span>
    </label>
  );
}

/* ============================================================================
   6. <CardsSelect>
   ============================================================================ */

export interface CardsSelectOption {
  value: string;
  label: string;
  disabled?: boolean | undefined;
}

export interface CardsSelectProps {
  options: readonly CardsSelectOption[];
  value?: string | undefined;
  defaultValue?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  label?: string | undefined;
  ariaLabel?: string | undefined;
  disabled?: boolean | undefined;
  invalid?: boolean | undefined;
  name?: string | undefined;
  id?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export function CardsSelect({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  label,
  ariaLabel,
  disabled = false,
  invalid = false,
  name,
  id,
  className,
  style,
}: CardsSelectProps) {
  const generatedId = useId();
  const selectId = id ?? `cards-select-${generatedId}`;
  const safeLabel = label !== undefined ? sanitizePlainText(label) : undefined;
  const safeAriaLabel =
    safeLabel === undefined
      ? sanitizePlainText(ariaLabel ?? placeholder ?? "Select")
      : undefined;

  const selectControl = (
    <div
      className={cx("cards-select", invalid && "is-invalid", className)}
      style={style}
      aria-disabled={disabled ? "true" : undefined}
    >
      <select
        id={selectId}
        name={name}
        className="cards-select__native"
        value={value}
        defaultValue={
          value === undefined
            ? (defaultValue ?? (placeholder !== undefined ? "" : undefined))
            : undefined
        }
        aria-label={safeAriaLabel}
        aria-invalid={invalid ? "true" : undefined}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.value)}
      >
        {placeholder !== undefined && (
          <option value="" disabled>
            {sanitizePlainText(placeholder)}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {sanitizePlainText(opt.label)}
          </option>
        ))}
      </select>
    </div>
  );

  if (safeLabel !== undefined) {
    return (
      <div className="cards-field">
        <label className="cards-field__label" htmlFor={selectId}>
          {safeLabel}
        </label>
        {selectControl}
      </div>
    );
  }

  return selectControl;
}

/* ============================================================================
   7. <CardsToast> & <CardsToastRegion>
   ============================================================================ */

export interface CardsToastProps {
  toast: CardsToastItem;
  onDismiss?: ((id: string) => void) | undefined;
  onPause?: ((id: string) => void) | undefined;
  onResume?: ((id: string) => void) | undefined;
  dismissLabel?: string | undefined;
  className?: string | undefined;
}

export function CardsToast({
  toast,
  onDismiss,
  onPause,
  onResume,
  dismissLabel = "Dismiss notification",
  className,
}: CardsToastProps) {
  const isDanger = toast.variant === "danger";
  return (
    <div
      className={cx("cards-toast", `cards-toast--${toast.variant}`, className)}
      role={isDanger ? "alert" : "status"}
      aria-live={isDanger ? "assertive" : "polite"}
      aria-atomic="true"
      onMouseEnter={() => onPause?.(toast.id)}
      onMouseLeave={() => onResume?.(toast.id)}
      onFocus={() => onPause?.(toast.id)}
      onBlur={() => onResume?.(toast.id)}
    >
      <div className="cards-toast__body">
        {toast.title !== undefined && (
          <p className="cards-callout__kicker">{sanitizePlainText(toast.title)}</p>
        )}
        <span>{sanitizePlainText(toast.message)}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="cards-toast__dismiss"
          aria-label={sanitizePlainText(dismissLabel)}
          onClick={() => onDismiss(toast.id)}
        >
          <CardsIcon kind="close" />
        </button>
      )}
    </div>
  );
}

export interface CardsToastRegionProps {
  toasts: readonly CardsToastItem[];
  onDismiss?: ((id: string) => void) | undefined;
  onPause?: ((id: string) => void) | undefined;
  onResume?: ((id: string) => void) | undefined;
  ariaLabel?: string | undefined;
  dismissLabel?: string | undefined;
  id?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export function CardsToastRegion({
  toasts,
  onDismiss,
  onPause,
  onResume,
  ariaLabel = "Notifications",
  dismissLabel = "Dismiss notification",
  id,
  className,
  style,
}: CardsToastRegionProps) {
  return (
    <div
      id={id}
      className={cx("cards-toast-region", className)}
      style={style}
      role="region"
      aria-label={sanitizePlainText(ariaLabel)}
    >
      {toasts.map((toast) => (
        <CardsToast
          key={toast.id}
          toast={toast}
          onDismiss={onDismiss}
          onPause={onPause}
          onResume={onResume}
          dismissLabel={dismissLabel}
        />
      ))}
    </div>
  );
}

/* ============================================================================
   8. <CardsToolbar>
   ============================================================================ */

export interface CardsToolbarItem {
  id: string;
  label: string;
  icon?: ReactNode | undefined;
  active?: boolean | undefined;
  badge?: string | number | undefined;
  onClick?: (() => void) | undefined;
  href?: string | undefined;
  disabled?: boolean | undefined;
}

export interface CardsToolbarProps {
  items: readonly CardsToolbarItem[];
  ariaLabel?: string | undefined;
  mobileOnly?: boolean | undefined;
  id?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export function CardsToolbar({
  items,
  ariaLabel = "Primary navigation",
  mobileOnly = false,
  id,
  className,
  style,
}: CardsToolbarProps) {
  return (
    <nav
      id={id}
      className={cx(
        "cards-toolbar",
        mobileOnly && "cards-toolbar--mobile-only",
        className,
      )}
      style={style}
      aria-label={sanitizePlainText(ariaLabel)}
    >
      {items.map((item) => {
        const safeHref =
          item.href !== undefined ? sanitizeUrl(item.href, "link") : null;
        const safeLabel = sanitizePlainText(item.label);
        const content = (
          <>
            {item.icon !== undefined && <span aria-hidden="true">{item.icon}</span>}
            <span>{safeLabel}</span>
            {item.badge !== undefined && (
              <span className="cards-card__badge">
                {sanitizePlainText(String(item.badge))}
              </span>
            )}
          </>
        );

        if (safeHref !== null && !item.disabled) {
          return (
            <a
              key={item.id}
              className="cards-toolbar__item"
              href={safeHref}
              {...externalLinkProps(safeHref)}
              aria-current={item.active ? "page" : undefined}
              data-active={item.active ? "true" : undefined}
              onClick={item.onClick}
            >
              {content}
            </a>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            className="cards-toolbar__item"
            disabled={item.disabled}
            aria-disabled={item.disabled ? "true" : undefined}
            aria-current={item.active ? "page" : undefined}
            data-active={item.active ? "true" : undefined}
            onClick={() => {
              if (!item.disabled) {
                item.onClick?.();
              }
            }}
          >
            {content}
          </button>
        );
      })}
    </nav>
  );
}
