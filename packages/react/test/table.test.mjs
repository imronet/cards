import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import {
  CardsTable,
  CardView,
  getInitialTableSelection,
  getTableSelectionState,
  toggleAllTableRowsSelection,
  toggleTableRowExpanded,
  toggleTableRowSelection,
} from "../dist/index.js";

const spec = {
  id: "ledger",
  type: "table",
  header: { title: "Ledger" },
  caption: { en: "December ledger", es: "Libro de diciembre" },
  columns: [{ key: "amount", label: "Total", align: "right", mono: true }],
  rows: [
    {
      id: "first",
      cells: { amount: { text: "$8.00", badge: { label: "Posted", variant: "success" } } },
      selected: true,
      detail: "<img src=x onerror=alert(1)>",
    },
    { id: "second", cells: { amount: "$9.00" } },
    { id: "disabled", disabled: true, selected: true, cells: {} },
  ],
  selectable: true,
  bulkActions: [{ id: "review", label: "Review" }],
};

test("CardsTable and CardView SSR render a localized ledger with mixed selection and safe text", () => {
  for (const component of [h(CardsTable, { ...spec, locale: "es" }), h(CardView, { spec, locale: "es" })]) {
    const html = renderToString(component);
    assert.match(html, /<table class="cards-table__table"/);
    assert.match(html, /Libro de diciembre/);
    assert.match(html, /aria-checked="mixed"/);
    assert.match(html, /1 SELECCIONADAS/);
    assert.match(html, /cards-table__cell--right cards-table__cell--num/);
    assert.match(html, /Posted/);
    assert.match(html, /class="cards-table__detail-row"[^>]* hidden=""/);
    assert.match(html, /&lt;img/);
    assert.doesNotMatch(html, /<img/);
  }
});

test("controlled selection and expansion take precedence and custom cell rendering receives context", () => {
  const html = renderToString(h(CardsTable, {
    ...spec,
    defaultSelectedRowIds: ["first"],
    selectedRowIds: ["second", "disabled", "stale"],
    expandedRowIds: ["first"],
    renderCell: (cell, row, column) => h("strong", null,
      `${row.id}/${column.key}: ${typeof cell === "object" ? cell.text : cell ?? "Missing"}`),
  }));
  assert.match(html, /data-cards-row-id="second" data-selected="true"/);
  assert.doesNotMatch(html, /data-cards-row-id="(?:first|disabled)" data-selected/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /<strong>first\/amount: \$8\.00<\/strong>/);
  assert.match(html, /<strong>disabled\/amount: Missing<\/strong>/);
  assert.doesNotMatch(html, /Posted/);
});

test("table loading and empty states render through CardView", () => {
  const loading = renderToString(h(CardView, { spec: { ...spec, state: "loading" } }));
  assert.match(loading, /aria-busy="true"/);
  assert.match(loading, /cards-table__skeleton-row/);
  assert.doesNotMatch(loading, /data-cards-row-id/);
  const empty = renderToString(h(CardView, { spec: { ...spec, rows: [] } }));
  assert.match(empty, /cards-table__empty-row/);
  assert.match(empty, /No records available/);
});

test("selection and expansion helpers cover none, partial, full, disabled, and stale IDs", () => {
  const { rows } = spec;
  assert.deepEqual(getInitialTableSelection(rows), ["first"]);
  assert.deepEqual(getTableSelectionState([], []), {
    selectedCount: 0, selectableCount: 0, allSelected: false, indeterminate: false,
  });
  assert.deepEqual(getTableSelectionState(["first", "stale", "disabled"], rows), {
    selectedCount: 1, selectableCount: 2, allSelected: false, indeterminate: true,
  });
  assert.deepEqual(toggleAllTableRowsSelection(["first"], rows), ["first", "second"]);
  assert.equal(getTableSelectionState(["first", "second"], rows).allSelected, true);
  assert.deepEqual(toggleAllTableRowsSelection(["first", "second"], rows), []);
  assert.deepEqual(toggleTableRowSelection(["first"], "disabled", rows), ["first"]);
  assert.deepEqual(toggleTableRowSelection(["first"], "first", rows), []);
  assert.deepEqual(toggleTableRowSelection(["second"], "first", rows), ["first", "second"]);
  assert.deepEqual(toggleTableRowExpanded(["first"], "second"), ["first", "second"]);
  assert.deepEqual(toggleTableRowExpanded(["first", "second"], "first"), ["second"]);
});
