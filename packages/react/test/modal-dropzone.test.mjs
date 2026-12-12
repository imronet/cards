import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { CardsDropzone, CardsModal, getModalTabTarget, validateDroppedFiles } from "../dist/index.js";

test("the modal skips SSR and the dropzone renders accessible, escaped native controls", () => {
  assert.equal(renderToString(h(CardsModal, {
    open: true,
    onClose() {},
    title: "Import files",
  })), "");

  const html = renderToString(h(CardsDropzone, {
    accept: ".csv",
    multiple: true,
    maxSizeBytes: 1024,
    label: "Choose files",
    errorMessage: "Try again",
    files: [{ id: "a", name: "<report>.csv", size: 1024 }],
    onFilesAccepted() {},
    onFileRemove() {},
  }));
  assert.match(html, /data-cards-drop-state="error"/);
  assert.match(html, /<input [^>]*type="file"[^>]*aria-labelledby="([^"]+)"/);
  assert.match(html, /<input [^>]*multiple=""/);
  assert.match(html, /\.csv \/ Max 1 KiB/);
  assert.match(html, /role="alert">Try again/);
  assert.match(html, /&lt;report&gt;\.csv/);
  assert.match(html, /aria-label="Remove &lt;report&gt;\.csv"/);
});

test("validation matches exact MIME, wildcard and filename extensions, then checks size and count", () => {
  const exact = { name: "statement", type: "application/pdf", size: 10 };
  const wildcard = { name: "scan", type: "image/png", size: 9 };
  const extension = { name: "STATEMENT.CSV", type: "", size: 10 };
  const oversized = { ...exact, size: 11 };
  const invalid = { name: "statement.csv.exe", type: "text/plain", size: 11 };
  const overflow = { ...wildcard, name: "next scan" };
  assert.deepEqual(
    validateDroppedFiles([invalid, exact, oversized, wildcard, extension, overflow], {
      accept: " application/pdf, IMAGE/*, .csv ",
      maxSizeBytes: 10,
      maxFiles: 3,
    }),
    {
      accepted: [exact, wildcard, extension],
      rejected: [
        { file: invalid, code: "INVALID_TYPE" },
        { file: oversized, code: "FILE_TOO_LARGE" },
        { file: overflow, code: "TOO_MANY_FILES" },
      ],
    },
  );
  assert.deepEqual(validateDroppedFiles([invalid], { accept: " , " }), {
    accepted: [invalid], rejected: [],
  });
  assert.deepEqual(validateDroppedFiles([exact], { maxFiles: 0 }), {
    accepted: [], rejected: [{ file: exact, code: "TOO_MANY_FILES" }],
  });
  assert.deepEqual(validateDroppedFiles([]), { accepted: [], rejected: [] });
});

test("modal focus cycles in both directions and recovers from absent focus", () => {
  const stops = ["close", "field", "submit"];
  assert.equal(getModalTabTarget(stops, "close", false), "field");
  assert.equal(getModalTabTarget(stops, "submit", false), "close");
  assert.equal(getModalTabTarget(stops, "close", true), "submit");
  assert.equal(getModalTabTarget(stops, "outside", false), "close");
  assert.equal(getModalTabTarget(stops, null, true), "submit");
  assert.equal(getModalTabTarget(["close"], "close", true), "close");
  assert.equal(getModalTabTarget([], null, false), undefined);
});
