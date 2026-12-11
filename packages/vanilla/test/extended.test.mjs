import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import {
  attachCombobox,
  attachTabs,
  createToastManager,
  normalizeQuery,
} from "../dist/extended.js";
import { createMockDocument } from "./dom-shim.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");

test("1. @cards/vanilla/extended attachTabs wires ARIA, roving keyboard nav, disabled skip, and destroy() cleanup", () => {
  const doc = createMockDocument();
  const root = doc.createElement("div");
  root.className = "cards-tabs";
  const list = doc.createElement("div");
  list.className = "cards-tabs__list";

  const t1 = doc.createElement("button");
  t1.className = "cards-tabs__tab";
  t1.setAttribute("data-cards-tab", "overview");
  t1.textContent = "Overview";

  const t2 = doc.createElement("button");
  t2.className = "cards-tabs__tab";
  t2.setAttribute("data-cards-tab", "locked");
  t2.disabled = true;
  t2.textContent = "Locked";

  const t3 = doc.createElement("button");
  t3.className = "cards-tabs__tab";
  t3.setAttribute("data-cards-tab", "ledger");
  t3.textContent = "Ledger";

  list.appendChild(t1);
  list.appendChild(t2);
  list.appendChild(t3);

  const p1 = doc.createElement("div");
  p1.className = "cards-tabs__panel";
  p1.setAttribute("data-cards-panel", "overview");
  const p2 = doc.createElement("div");
  p2.className = "cards-tabs__panel";
  p2.setAttribute("data-cards-panel", "locked");
  const p3 = doc.createElement("div");
  p3.className = "cards-tabs__panel";
  p3.setAttribute("data-cards-panel", "ledger");

  root.appendChild(list);
  root.appendChild(p1);
  root.appendChild(p2);
  root.appendChild(p3);

  const changes = [];
  const handle = attachTabs(root, {
    onChange: (id) => changes.push(id),
  });

  assert.equal(list.getAttribute("role"), "tablist");
  assert.equal(handle.getActiveId(), "overview");
  assert.equal(t1.getAttribute("aria-selected"), "true");
  assert.equal(t1.tabIndex, 0);
  assert.equal(t3.tabIndex, -1);
  assert.equal(p1.hasAttribute("hidden"), false);
  assert.equal(p3.hasAttribute("hidden"), true);
  assert.equal(t1.getAttribute("aria-controls"), p1.id);
  assert.equal(p1.getAttribute("aria-labelledby"), t1.id);

  // ArrowRight from overview skips disabled locked tab and focuses ledger
  t1.dispatchEvent({ type: "keydown", key: "ArrowRight" });
  assert.equal(handle.getActiveId(), "ledger");
  assert.equal(t3.getAttribute("aria-selected"), "true");
  assert.equal(p3.hasAttribute("hidden"), false);
  assert.equal(p1.hasAttribute("hidden"), true);
  assert.equal(doc.activeElement, t3);

  // Home returns to overview
  t3.dispatchEvent({ type: "keydown", key: "Home" });
  assert.equal(handle.getActiveId(), "overview");
  assert.equal(doc.activeElement, t1);

  // End jumps to ledger
  t1.dispatchEvent({ type: "keydown", key: "End" });
  assert.equal(handle.getActiveId(), "ledger");
  assert.deepEqual(changes, ["ledger", "overview", "ledger"]);

  handle.destroy();
  assert.equal(root.totalListenerCount(), 0);
});

test("2. @cards/vanilla/extended attachCombobox supports accent-insensitive search, keyboard nav, Escape/outside close, and destroy()", () => {
  const doc = createMockDocument();
  const root = doc.createElement("div");
  root.className = "cards-combobox";
  const control = doc.createElement("div");
  control.className = "cards-combobox__control";
  const input = doc.createElement("input");
  input.className = "cards-combobox__input";
  control.appendChild(input);
  const listbox = doc.createElement("ul");
  listbox.className = "cards-combobox__listbox";
  root.appendChild(control);
  root.appendChild(listbox);
  doc.body.appendChild(root);

  const outside = doc.createElement("button");
  doc.body.appendChild(outside);

  const selectedLog = [];
  const combo = attachCombobox(root, {
    document: doc,
    emptyText: "No routes match",
    options: [
      { value: "norte", label: "Estaci\u00f3n Norte", code: "B18-EXP", meta: "Troncal" },
      { value: "cerrada", label: "Estaci\u00f3n Cerrada", code: "X00", disabled: true },
      { value: "sur", label: "Portal del Sur", code: "G45", keywords: ["Soacha"] },
    ],
    onSelect: (val, opt) => selectedLog.push({ val, label: opt?.label ?? null }),
  });

  assert.equal(normalizeQuery("Estaci\u00f3n Norte"), "estacion norte");
  assert.equal(input.getAttribute("role"), "combobox");
  assert.equal(input.getAttribute("aria-expanded"), "false");

  // Accent-insensitive filtering: "estacion" matches Estación Norte + Estación Cerrada
  assert.equal(combo.filter("estacion"), 2);
  // Rider code lookup: "b18" matches B18-EXP
  assert.equal(combo.filter("b18"), 1);
  combo.open();
  assert.equal(input.getAttribute("aria-expanded"), "true");
  assert.equal(listbox.hasAttribute("hidden"), false);
  const activeId = input.getAttribute("aria-activedescendant");
  assert.ok(activeId && activeId.length > 0);

  // Enter selects active option and closes listbox
  input.dispatchEvent({ type: "keydown", key: "Enter" });
  assert.equal(combo.getValue(), "norte");
  assert.equal(input.value, "Estaci\u00f3n Norte");
  assert.equal(input.getAttribute("aria-expanded"), "false");
  assert.deepEqual(selectedLog, [{ val: "norte", label: "Estaci\u00f3n Norte" }]);

  // Open + ArrowDown skips disabled option + Escape closes without changing selection
  combo.open();
  input.dispatchEvent({ type: "keydown", key: "ArrowDown" });
  const optNodes = listbox.querySelectorAll(".cards-combobox__option");
  assert.equal(optNodes[2].getAttribute("data-active"), "true");
  input.dispatchEvent({ type: "keydown", key: "Escape" });
  assert.equal(input.getAttribute("aria-expanded"), "false");
  assert.equal(combo.getValue(), "norte");

  // Outside pointerdown closes
  combo.open();
  assert.equal(input.getAttribute("aria-expanded"), "true");
  doc.dispatchEvent({ type: "pointerdown", target: outside });
  assert.equal(input.getAttribute("aria-expanded"), "false");

  // Empty match state
  assert.equal(combo.filter("zzzz-unknown"), 0);
  assert.equal(listbox.querySelector(".cards-combobox__empty")?.textContent, "No routes match");

  // Clear + destroy removes all listeners on root and document
  combo.clear();
  assert.equal(combo.getValue(), "");
  combo.destroy();
  assert.equal(root.totalListenerCount(), 0);
  assert.equal(doc.listenerCount(), 0);
});

test("3. @cards/vanilla/extended createToastManager enforces polite/assertive ARIA, bounded queue, manual dismiss, and destroy()", () => {
  const doc = createMockDocument();
  const manager = createToastManager({
    document: doc,
    maxVisible: 2,
    defaultDurationMs: 0,
  });

  const id1 = manager.push({ message: "Saved draft", variant: "success" });
  const id2 = manager.push({ title: "Alert", message: "Sync failed", variant: "danger" });
  assert.equal(manager.count(), 2);

  const toasts = manager.region.querySelectorAll(".cards-toast");
  assert.equal(toasts.length, 2);
  assert.equal(toasts[0].getAttribute("role"), "status");
  assert.equal(toasts[0].getAttribute("aria-live"), "polite");
  assert.equal(toasts[1].getAttribute("role"), "alert");
  assert.equal(toasts[1].getAttribute("aria-live"), "assertive");

  // Bounded queue evicts oldest (id1) when pushing 3rd toast
  const id3 = manager.push({ message: "Third notice", variant: "info" });
  assert.equal(manager.count(), 2);
  const afterBound = manager.region.querySelectorAll(".cards-toast");
  assert.deepEqual(
    afterBound.map((n) => n.getAttribute("data-cards-toast-id")),
    [id2, id3],
  );
  assert.ok(id1.length > 0);

  // Manual dismiss button removes toast
  const dismissBtn = afterBound[0].querySelector(".cards-toast__dismiss");
  dismissBtn.click();
  assert.equal(manager.count(), 1);

  // destroy() clears region and removes it from document body
  manager.destroy();
  assert.equal(manager.count(), 0);
  assert.equal(manager.region.parentNode, null);
  assert.equal(manager.region.totalListenerCount(), 0);
});

test("4. Core dist/cards-vanilla.min.js stays strictly < 10,240 bytes gzipped and excludes extended controllers", async () => {
  const bundlePath = resolve(pkgRoot, "dist", "cards-vanilla.min.js");
  const buf = readFileSync(bundlePath);
  const gzipBytes = gzipSync(buf).byteLength;

  assert.ok(
    gzipBytes < 10_240,
    `Expected dist/cards-vanilla.min.js < 10,240 bytes gzipped, got ${gzipBytes}B`,
  );

  const minMod = await import("../dist/cards-vanilla.min.js");
  assert.equal("attachTabs" in minMod, false);
  assert.equal("attachCombobox" in minMod, false);
  assert.equal("createToastManager" in minMod, false);
});
