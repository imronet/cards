import assert from "node:assert/strict";
import test from "node:test";
import { attachDropzone } from "../dist/extended.js";
import { createMockDocument } from "./dom-shim.mjs";

test("attachDropzone validates drops and picker changes, handles nested drags and cleans up", () => {
  const doc = createMockDocument();
  const root = doc.createElement("div");
  const input = doc.createElement("input");
  input.setAttribute("type", "file");
  input.setAttribute("accept", ".txt");
  input.multiple = true;
  root.appendChild(input);
  root.setAttribute("data-cards-drop-state", "error");
  const state = () => root.getAttribute("data-cards-drop-state");
  const accepted = [];
  const rejected = [];
  const handle = attachDropzone(root, {
    accept: ".csv",
    maxSizeBytes: 2,
    maxFiles: 1,
    onFilesAccepted: (files) => accepted.push(...files),
    onFilesRejected: (files) => rejected.push(...files),
  });
  assert.equal(input.getAttribute("accept"), ".csv");

  const valid = new File(["ab"], "statement.CSV");
  const overflow = new File(["a"], "next.csv");
  const invalid = new File(["a"], "invalid.txt");
  const oversized = new File(["abc"], "large.csv");
  const transfer = { types: ["Files"], files: [valid, invalid, oversized, overflow] };
  const drag = (type, target = root, dataTransfer = transfer) =>
    root.dispatchEvent({ type, target, dataTransfer });

  drag("dragenter", root, { types: ["text/plain"] });
  assert.equal(state(), "error");
  drag("dragenter");
  drag("dragenter", input);
  drag("dragover", input);
  assert.equal(transfer.dropEffect, "copy");
  drag("dragleave");
  assert.equal(state(), "drag-over");
  drag("dragleave", input);
  assert.equal(state(), "error");
  drag("dragenter");
  drag("drop", input);
  assert.equal(state(), "error");
  assert.deepEqual(accepted, [valid]);
  assert.deepEqual(rejected, [
    { file: invalid, code: "INVALID_TYPE" },
    { file: oversized, code: "FILE_TOO_LARGE" },
    { file: overflow, code: "TOO_MANY_FILES" },
  ]);

  let pickerActivations = 0;
  input.click = () => { pickerActivations += 1; };
  input.dispatchEvent({ type: "keydown", key: "Enter" });
  input.dispatchEvent({ type: "keydown", key: " " });
  input.dispatchEvent({ type: "keydown", key: " ", repeat: true });
  assert.equal(pickerActivations, 2);
  input.files = [overflow];
  input.value = "next.csv";
  input.dispatchEvent("change");
  assert.equal(input.value, "");
  assert.deepEqual(accepted, [valid, overflow]);

  input.disabled = true;
  drag("dragenter");
  drag("drop");
  assert.equal(state(), "error");
  assert.equal(accepted.length, 2);
  input.disabled = false;
  drag("dragenter");
  assert.equal(state(), "drag-over");
  handle.destroy();
  handle.destroy();
  assert.equal(state(), "error");
  assert.equal(input.getAttribute("accept"), ".txt");
  assert.equal(root.totalListenerCount(), 0);
  drag("drop");
  input.dispatchEvent("change");
  assert.equal(accepted.length, 2);
});
