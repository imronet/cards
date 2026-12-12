"use client";

import { sanitizePlainText } from "@cards/core";
import type {
  CardAction,
  LocalizedText,
  SemanticVariant,
  TableCellObject,
  TableCellValue,
  TableColumn,
  TableRow,
} from "@cards/core";
import { Fragment, useId, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { SharedArchetypeCardProps } from "./archetypes.js";
import {
  getInitialTableSelection,
  getTableSelectionState,
  toggleAllTableRowsSelection,
  toggleTableRowExpanded,
  toggleTableRowSelection,
} from "./control-helpers.js";
import {
  CardsIcon,
  cx,
  isSpanishLocale,
  renderCardAction,
  renderCardBadge,
  statusDataAttr,
  textOf,
} from "./internal.js";
import { CardsCard } from "./primitives.js";

export interface CardsTableSortState {
  key: string;
  direction: "ascending" | "descending";
}

export interface CardsTableProps extends SharedArchetypeCardProps {
  columns: readonly TableColumn[];
  rows: readonly TableRow[];
  selectable?: boolean | undefined;
  bulkActions?: readonly CardAction[] | undefined;
  stickyHeader?: boolean | undefined;
  stackedMobile?: boolean | undefined;
  caption?: LocalizedText | undefined;
  selectedRowIds?: readonly string[] | undefined;
  defaultSelectedRowIds?: readonly string[] | undefined;
  onSelectionChange?: ((selectedRowIds: string[]) => void) | undefined;
  expandedRowIds?: readonly string[] | undefined;
  defaultExpandedRowIds?: readonly string[] | undefined;
  onExpandedChange?: ((expandedRowIds: string[]) => void) | undefined;
  onBulkAction?: ((actionId: string, selectedRowIds: string[]) => void) | undefined;
  sort?: CardsTableSortState | undefined;
  onSortChange?: ((columnKey: string) => void) | undefined;
  renderCell?: (
    cell: TableCellValue | undefined,
    row: TableRow,
    column: TableColumn,
  ) => ReactNode;
  renderDetail?: (row: TableRow) => ReactNode;
  loading?: boolean | undefined;
  skeletonRows?: number | undefined;
  emptyMessage?: LocalizedText | undefined;
  maxHeight?: string | number | undefined;
}

function isTableCellObject(cell: TableCellValue | undefined): cell is TableCellObject {
  return typeof cell === "object" && cell !== null && "text" in cell;
}

function cellToneClass(tone?: SemanticVariant): string | undefined {
  switch (tone) {
    case "success":
      return "cards-table__cell--positive";
    case "danger":
      return "cards-table__cell--negative";
    case "warning":
      return "cards-table__cell--warning";
    case "neutral":
      return "cards-table__cell--muted";
    default:
      return undefined;
  }
}

export function CardsTable({
  columns,
  rows: sourceRows,
  selectable = false,
  bulkActions,
  stickyHeader = true,
  stackedMobile = true,
  caption,
  selectedRowIds,
  defaultSelectedRowIds,
  onSelectionChange,
  expandedRowIds,
  defaultExpandedRowIds,
  onExpandedChange,
  onBulkAction,
  sort,
  onSortChange,
  renderCell,
  renderDetail,
  loading = false,
  skeletonRows = 4,
  emptyMessage,
  maxHeight,
  className,
  children,
  ...cardProps
}: CardsTableProps) {
  const { cardId, locale, fallbackLocale, onAction } = cardProps;
  const disabled = cardProps.state === "disabled";
  const isLoading = loading || cardProps.state === "loading";
  const rows = isLoading || cardProps.state === "empty" ? [] : sourceRows;
  const es = isSpanishLocale(locale);
  const uid = useId();

  const isSelectionControlled = selectedRowIds !== undefined;
  const [internalSelected, setInternalSelected] = useState<string[]>(() =>
    defaultSelectedRowIds !== undefined
      ? [...defaultSelectedRowIds]
      : getInitialTableSelection(sourceRows),
  );
  const activeSelectedIds = isSelectionControlled
    ? [...selectedRowIds]
    : internalSelected;

  const isExpandedControlled = expandedRowIds !== undefined;
  const [internalExpanded, setInternalExpanded] = useState<string[]>(() =>
    defaultExpandedRowIds !== undefined ? [...defaultExpandedRowIds] : [],
  );
  const activeExpandedIds = isExpandedControlled
    ? [...expandedRowIds]
    : internalExpanded;

  const selectionState = getTableSelectionState(activeSelectedIds, rows);
  const selectedSet = new Set(activeSelectedIds);
  const expandedSet = new Set(activeExpandedIds);

  const hasExpandableRows =
    renderDetail !== undefined || rows.some((row) => row.detail !== undefined);

  const totalColSpan =
    columns.length + (selectable ? 1 : 0) + (hasExpandableRows ? 1 : 0);

  const commitSelection = (nextIds: string[]) => {
    if (!isSelectionControlled) {
      setInternalSelected(nextIds);
    }
    onSelectionChange?.(nextIds);
    if (cardId !== undefined) {
      onAction?.({
        type: "table-selection-change",
        cardId,
        selectedRowIds: nextIds,
      });
    }
  };

  const handleToggleAll = () => {
    if (disabled) {
      return;
    }
    const next = toggleAllTableRowsSelection(activeSelectedIds, rows);
    commitSelection(next);
  };

  const handleToggleRow = (rowId: string) => {
    if (disabled) {
      return;
    }
    const next = toggleTableRowSelection(activeSelectedIds, rowId, rows);
    commitSelection(next);
  };

  const handleToggleExpand = (rowId: string) => {
    if (disabled) {
      return;
    }
    const next = toggleTableRowExpanded(activeExpandedIds, rowId);
    const expanded = next.includes(rowId);
    if (!isExpandedControlled) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
    if (cardId !== undefined) {
      onAction?.({
        type: "table-row-expand",
        cardId,
        rowId,
        expanded,
      });
    }
  };

  const handleBulkAction = (actionId: string) => {
    if (disabled || selectionState.selectedCount === 0) {
      return;
    }
    const selectedSnapshot = rows
      .filter((row) => row.disabled !== true && selectedSet.has(row.id))
      .map((row) => row.id);
    onBulkAction?.(actionId, selectedSnapshot);
    if (cardId !== undefined) {
      onAction?.({
        type: "table-bulk-action",
        cardId,
        actionId,
        selectedRowIds: selectedSnapshot,
      });
    }
  };

  const scrollStyle =
    maxHeight !== undefined
      ? ({
          "--cards-table-max-height":
            typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
        } as CSSProperties)
      : undefined;

  const resolvedEmptyMessage =
    emptyMessage !== undefined
      ? textOf(emptyMessage, locale, fallbackLocale)
      : cardProps.emptyState !== undefined
        ? textOf(cardProps.emptyState.message, locale, fallbackLocale)
        : es
          ? "No hay registros disponibles."
          : "No records available.";

  const resolvedSkeletonCount = Number.isFinite(skeletonRows)
    ? Math.max(1, Math.trunc(skeletonRows))
    : 4;
  const selectAllLabel = es ? "Seleccionar todas las filas" : "Select all rows";
  const selectLabel = es ? "Seleccionar" : "Select";
  const detailLabel = es ? "Detalle" : "Detail";

  return (
    <CardsCard
      {...cardProps}
      archetype="table"
      className={cx(
        stickyHeader !== false && "cards-table--sticky",
        stackedMobile !== false && "cards-table--stacked",
        className,
      )}
      data-cards-sticky-header={stickyHeader !== false ? "true" : "false"}
      data-cards-stacked={stackedMobile !== false ? "true" : "false"}
    >
      <div className="cards-table__frame">
        <div className="cards-table__scroll" style={scrollStyle}>
          <table
            className="cards-table__table"
            role="table"
            aria-busy={isLoading ? "true" : undefined}
          >
            {caption !== undefined && (
              <caption className="cards-table__caption">
                {textOf(caption, locale, fallbackLocale)}
              </caption>
            )}

            <thead className="cards-table__head" role="rowgroup">
              <tr role="row">
                {selectable && (
                  <th
                    scope="col"
                    role="columnheader"
                    className="cards-table__th cards-table__th--select"
                  >
                    <label className="cards-table__checkbox-wrap">
                      <input
                        ref={(node) => {
                          if (node) node.indeterminate = selectionState.indeterminate;
                        }}
                        type="checkbox"
                        className="cards-checkbox__input"
                        checked={selectionState.allSelected}
                        aria-checked={
                          selectionState.indeterminate
                            ? "mixed"
                            : selectionState.allSelected
                        }
                        aria-label={selectAllLabel}
                        disabled={disabled || selectionState.selectableCount === 0}
                        onChange={(event) => {
                          event.currentTarget.indeterminate = selectionState.indeterminate;
                          handleToggleAll();
                        }}
                      />
                    </label>
                  </th>
                )}

                {hasExpandableRows && (
                  <th
                    scope="col"
                    role="columnheader"
                    className="cards-table__th cards-table__th--expand"
                  >
                    <span className="cards-sr-only">{detailLabel}</span>
                  </th>
                )}

                {columns.map((col) => {
                  const colLabel = textOf(col.label, locale, fallbackLocale);
                  const alignClass =
                    col.align !== undefined
                      ? `cards-table__th--${col.align}`
                      : undefined;
                  const ariaSort = sort?.key === col.key ? sort.direction : undefined;

                  return (
                    <th
                      key={col.key}
                      scope="col"
                      role="columnheader"
                      className={cx("cards-table__th", alignClass)}
                      data-align={col.align}
                      data-column-key={col.key}
                      aria-sort={ariaSort}
                      style={col.width !== undefined ? { width: col.width } : undefined}
                    >
                      {onSortChange !== undefined ? (
                        <button
                          type="button"
                          className="cards-table__sort"
                          disabled={disabled}
                          onClick={() => onSortChange(col.key)}
                        >
                          <span>{colLabel}</span>
                          <span
                            className="cards-table__sort-indicator"
                            aria-hidden="true"
                          />
                        </button>
                      ) : (
                        colLabel
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="cards-table__body" role="rowgroup">
              {isLoading ? (
                Array.from({ length: resolvedSkeletonCount }).map((_, idx) => (
                  <tr
                    key={`skeleton-${idx}`}
                    className="cards-table__skeleton-row"
                    aria-hidden="true"
                  >
                    {selectable && (
                      <td className="cards-table__skeleton-cell">
                        <span className="cards-table__skeleton-bar cards-table__skeleton-bar--short" />
                      </td>
                    )}
                    {hasExpandableRows && (
                      <td className="cards-table__skeleton-cell">
                        <span className="cards-table__skeleton-bar cards-table__skeleton-bar--short" />
                      </td>
                    )}
                    {columns.map((col, colIdx) => (
                      <td key={col.key} className="cards-table__skeleton-cell">
                        <span
                          className={cx(
                            "cards-table__skeleton-bar",
                            (idx + colIdx) % 2 === 1 &&
                              "cards-table__skeleton-bar--short",
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr className="cards-table__empty-row" role="row">
                  <td
                    className="cards-table__empty-cell"
                    role="cell"
                    colSpan={Math.max(1, totalColSpan)}
                  >
                    <div className="cards-empty">
                      {cardProps.emptyState?.code !== undefined && (
                        <p className="cards-empty__code">
                          {sanitizePlainText(cardProps.emptyState.code)}
                        </p>
                      )}
                      <p className="cards-empty__message">{resolvedEmptyMessage}</p>
                      {cardProps.emptyState?.actionLabel !== undefined && (
                        <div className="cards-empty__actions">
                          {renderCardAction(
                            {
                              id: cardProps.emptyState.actionId ?? "empty-action",
                              label: cardProps.emptyState.actionLabel,
                            },
                            {
                              disabled,
                              locale,
                              fallbackLocale,
                              onAction: (actionId) => {
                                if (cardId !== undefined) onAction?.({ type: "card-action", cardId, actionId });
                              },
                            },
                            "empty-action",
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                rows.map((row, index) => {
                  const rowDisabled = disabled || row.disabled === true;
                  const isSelected = selectable && row.disabled !== true && selectedSet.has(row.id);
                  const rowHasDetail =
                    renderDetail !== undefined || row.detail !== undefined;
                  const isExpanded = rowHasDetail && expandedSet.has(row.id);
                  const detailRowId = `${uid}-detail-${index}`;
                  const rowSelectLabel = `${selectLabel} ${row.id}`;
                  const toggleDetailLabel = isExpanded
                    ? es
                      ? `Ocultar detalle de ${row.id}`
                      : `Collapse detail for ${row.id}`
                    : es
                      ? `Mostrar detalle de ${row.id}`
                      : `Expand detail for ${row.id}`;

                  return (
                    <Fragment key={row.id}>
                      <tr
                        className={cx(
                          "cards-table__row",
                          isSelected && "cards-table__row--selected",
                          rowDisabled && "is-disabled",
                        )}
                        data-cards-row-id={row.id}
                        data-selected={isSelected ? "true" : undefined}
                        role="row"
                        aria-disabled={rowDisabled ? "true" : undefined}
                      >
                        {selectable && (
                          <td
                            className="cards-table__cell cards-table__cell--select"
                            role="cell"
                            data-label={selectLabel}
                          >
                            <label className="cards-table__checkbox-wrap">
                              <input
                                type="checkbox"
                                className="cards-checkbox__input"
                                checked={isSelected}
                                disabled={rowDisabled}
                                aria-label={rowSelectLabel}
                                onChange={() => handleToggleRow(row.id)}
                              />
                            </label>
                          </td>
                        )}

                        {hasExpandableRows && (
                          <td
                            className="cards-table__cell cards-table__cell--expand"
                            role="cell"
                            data-label={detailLabel}
                          >
                            {rowHasDetail && (
                              <button
                                type="button"
                                className="cards-table__expand-btn"
                                aria-expanded={isExpanded}
                                aria-controls={detailRowId}
                                aria-label={toggleDetailLabel}
                                disabled={rowDisabled}
                                onClick={() => handleToggleExpand(row.id)}
                              >
                                <CardsIcon kind="chevron" />
                              </button>
                            )}
                          </td>
                        )}

                        {columns.map((col) => {
                          const colLabel = textOf(col.label, locale, fallbackLocale);
                          const rawCell = Object.hasOwn(row.cells, col.key) ? row.cells[col.key] : undefined;
                          const richCell = isTableCellObject(rawCell)
                            ? rawCell
                            : undefined;
                          const alignClass =
                            col.align !== undefined
                              ? `cards-table__cell--${col.align}`
                              : undefined;
                          const toneCls = cellToneClass(richCell?.tone);
                          const statusAttr = statusDataAttr(richCell?.tone);

                          return (
                            <td
                              key={col.key}
                              role="cell"
                              className={cx(
                                "cards-table__cell",
                                alignClass,
                                col.mono === true && "cards-table__cell--num",
                                toneCls,
                              )}
                              data-label={colLabel}
                              data-align={col.align}
                              data-column-key={col.key}
                              data-cards-status={statusAttr}
                            >
                              {renderCell !== undefined ? (
                                renderCell(rawCell, row, col)
                              ) : isTableCellObject(rawCell) ? (
                                <span className="cards-table__cell-inner">
                                  <span>
                                    {textOf(rawCell.text, locale, fallbackLocale)}
                                  </span>
                                  {rawCell.badge !== undefined &&
                                    renderCardBadge(
                                      rawCell.badge,
                                      locale,
                                      fallbackLocale,
                                    )}
                                </span>
                              ) : rawCell !== undefined ? (
                                textOf(rawCell, locale, fallbackLocale)
                              ) : (
                                ""
                              )}
                            </td>
                          );
                        })}
                      </tr>

                      {rowHasDetail && (
                        <tr
                          id={detailRowId}
                          className="cards-table__detail-row"
                          role="row"
                          data-cards-detail-for={row.id}
                          hidden={!isExpanded}
                        >
                          <td
                            className="cards-table__detail-cell"
                            role="cell"
                            colSpan={Math.max(1, totalColSpan)}
                          >
                            {renderDetail !== undefined ? (
                              renderDetail(row)
                            ) : row.detail !== undefined ? (
                              <p className="cards-table__detail-content cards-prose">
                                {textOf(row.detail, locale, fallbackLocale)}
                              </p>
                            ) : null}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {selectable && (
          <div
            className="cards-table__bulk-bar"
            role="region"
            aria-label={es ? "Acciones masivas" : "Bulk actions"}
            aria-live="polite"
            hidden={selectionState.selectedCount === 0}
          >
            <span className="cards-table__bulk-count">
              {es
                ? `${selectionState.selectedCount} SELECCIONADAS`
                : `${selectionState.selectedCount} SELECTED`}
            </span>
            {bulkActions !== undefined && bulkActions.length > 0 && (
              <div className="cards-table__bulk-actions">
                {bulkActions.map((action) =>
                  renderCardAction(
                    action,
                    {
                      disabled: disabled || selectionState.selectedCount === 0,
                      locale,
                      fallbackLocale,
                      onAction: handleBulkAction,
                    },
                    action.id,
                  ),
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {children}
    </CardsCard>
  );
}
