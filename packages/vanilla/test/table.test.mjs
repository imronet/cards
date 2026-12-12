import assert from "node:assert/strict";
import test from "node:test";
import { mountTableCard, renderTableCard } from "../dist/extended.js";
import { createMockDocument } from "./dom-shim.mjs";

const literal = "<img src=x onerror=alert(1)>";
const spec = {
  id: "ledger",
  type: "table",
  header: { title: "Ledger" },
  caption: { en: "December", es: "Diciembre" },
  columns: [{ key: "amount", label: "Total", mono: true, align: "right" }],
  selectable: true,
  bulkActions: [{ id: "review", label: "Review" }, { id: "locked", label: "Locked", disabled: true }],
  rows: [
    { id: "first", selected: true, cells: { amount: { text: literal, tone: "success" } }, detail: literal },
    { id: "second", cells: { amount: "$12.00" } },
    { id: "locked", selected: true, disabled: true, cells: {} },
  ],
};

test("renderTableCard builds detached localized markup and keeps untrusted cells literal", () => {
  const document = createMockDocument();
  const element = renderTableCard(spec, { document, locale: "es" });
  assert.equal(element.parentNode, null);
  assert.equal(element.querySelector("caption").textContent, "Diciembre");
  assert.equal(element.querySelector(".cards-table__cell--num").textContent, literal);
  assert.equal(element.querySelector(".cards-table__detail-content").textContent, literal);
  assert.equal(element.querySelector("img"), null);
  assert.equal(element.querySelector("svg").getAttribute("stroke-width"), "1.5");
  assert.equal(element.querySelector(".cards-table__detail-row").hasAttribute("hidden"), true);
  assert.equal(element.totalListenerCount(), 0);
});

test("mountTableCard synchronizes selection, bulk actions and detail toggles, then removes every listener", () => {
  const doc = createMockDocument();
  const host = doc.createElement("div");
  const events = [];
  const handle = mountTableCard(host, spec, {
    onSelectionChange: (ids) => events.push(["selection", ids]),
    onExpandedChange: (id, expanded) => events.push(["expand", id, expanded]),
    onBulkAction: (id, ids) => events.push(["bulk", id, ids]),
  });
  const { element } = handle;
  const [all, first, second, locked] = element.querySelectorAll("input");
  const bar = element.querySelector(".cards-table__bulk-bar");
  const detail = element.querySelector(".cards-table__detail-row");
  const expand = element.querySelector(".cards-table__expand-btn");
  const [review, lockedAction] = bar.querySelectorAll("button");
  assert.equal(all.indeterminate, true);
  assert.equal(all.getAttribute("aria-checked"), "mixed");
  assert.equal(first.checked, true);
  assert.equal(locked.disabled, true);
  assert.equal(locked.checked, false);
  assert.deepEqual(handle.getSelectedRowIds(), ["first"]);
  all.checked = true;
  all.dispatchEvent("change");
  assert.equal(all.indeterminate, false);
  assert.equal(second.checked, true);
  assert.equal(bar.textContent.includes("2 SELECTED"), true);
  review.click();
  lockedAction.click();
  expand.click();
  assert.equal(expand.getAttribute("aria-expanded"), "true");
  assert.equal(detail.hasAttribute("hidden"), false);
  expand.click();
  assert.equal(detail.hasAttribute("hidden"), true);
  all.checked = false;
  all.dispatchEvent("change");
  assert.equal(bar.hasAttribute("hidden"), true);
  review.click();
  assert.deepEqual(events, [
    ["selection", ["first", "second"]],
    ["bulk", "review", ["first", "second"]],
    ["expand", "first", true],
    ["expand", "first", false],
    ["selection", []],
  ]);
  assert.ok(element.totalListenerCount() > 0);
  handle.destroy();
  handle.destroy();
  assert.equal(element.totalListenerCount(), 0);
  assert.equal(host.children.length, 0);
  first.checked = true;
  first.dispatchEvent("change");
  expand.click();
  assert.deepEqual(handle.getSelectedRowIds(), []);
  assert.equal(events.length, 5);
});

test("renderTableCard covers loading and empty states", () => {
  const document = createMockDocument();
  const loading = renderTableCard({ ...spec, state: "loading" }, { document });
  assert.equal(loading.querySelector("table").getAttribute("aria-busy"), "true");
  assert.equal(loading.querySelectorAll(".cards-table__skeleton-row").length, 4);
  assert.equal(loading.querySelector(".cards-table__row"), null);
  const empty = renderTableCard({ ...spec, rows: [] }, { document });
  assert.match(empty.querySelector(".cards-table__empty-row").textContent, /No records available/);
  assert.equal(empty.querySelector("input").disabled, true);
});
