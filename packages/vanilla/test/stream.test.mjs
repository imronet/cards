import assert from "node:assert/strict";
import test from "node:test";
import { attachComposer, mountStreamCard, renderStreamCard } from "../dist/extended.js";
import { createMockDocument } from "./dom-shim.mjs";

const literal = "<img src=x onerror=alert(1)>";
const spec = {
  id: "chat", type: "stream", header: { title: "Conversation" },
  turns: [{
    id: "answer", role: "assistant", content: literal, status: "streaming",
    toolEvents: [{ id: "lookup", label: literal, status: "running" }],
    groundedCards: [
      { id: "stats", type: "telemetry", header: { title: "Stats" }, kpis: [{ label: "Total", value: "42" }] },
      { id: "recording", type: "media", header: { title: "Recording" }, items: [{ id: "audio", title: literal }] },
      { id: "results", type: "table", header: { title: "Results" }, columns: [{ key: "rank", label: "Rank" }], rows: [] },
    ],
  }],
  composer: { placeholder: "Message", hint: literal },
};

test("detached and mounted streams keep JSON text literal and render all grounded card variants", () => {
  const document = createMockDocument();
  const guarded = structuredClone(spec);
  guarded.turns[0].groundedCards.push(guarded);
  const host = document.createElement("div");
  const detached = renderStreamCard(guarded, { document, validate: false, locale: "es" });
  const handle = mountStreamCard(host, guarded, { validate: false, locale: "es" });
  for (const element of [detached, handle.element]) {
    assert.equal(element.querySelector(".cards-stream__feed").getAttribute("role"), "log");
    assert.equal(element.querySelector(".cards-stream__body").textContent, literal);
    assert.equal(element.querySelector(".cards-stream__tool-status").textContent, "En ejecución");
    assert.equal(element.querySelector(".cards-media__title").textContent, literal);
    assert.equal(element.querySelector(".cards-kpi").textContent.includes("42"), true);
    assert.ok(element.querySelector(".cards-table__table"));
    assert.equal(element.querySelector(".cards-composer__meta").textContent, literal);
    assert.equal(element.querySelector("img"), null);
    assert.equal(element.querySelectorAll(".cards-stream__feed").length, 1);
  }
  assert.equal(detached.totalListenerCount(), 0);
  assert.ok(handle.composer);
  handle.destroy();
  handle.destroy();
  assert.equal(host.children.length, 0);
  assert.equal(handle.element.totalListenerCount(), 0);
});

test("composer handles input, submit, streaming, disabled state and teardown", () => {
  const root = renderStreamCard(spec, { document: createMockDocument() });
  const form = root.querySelector(".cards-composer");
  const input = form.querySelector("textarea");
  const send = form.querySelector("[data-cards-composer-send]");
  const stop = form.querySelector("[data-cards-composer-stop]");
  const events = [];
  input.scrollHeight = 70;
  input.style.height = "55px";
  const handle = attachComposer(form, {
    onSubmit: (message) => events.push(message),
    onAbort: () => events.push("abort"),
  });
  const keydown = (overrides = {}) => {
    let prevented = false;
    input.dispatchEvent({
      type: "keydown", key: "Enter", keyCode: 13, ...overrides,
      preventDefault() { prevented = true; },
    });
    return prevented;
  };
  assert.equal(input.style.height, "70px");
  assert.equal(send.disabled, true);
  assert.equal(stop.hidden, true);
  assert.equal(keydown(), false);
  input.value = "  Draft \n";
  input.scrollHeight = 85;
  input.dispatchEvent("input");
  assert.equal(input.style.height, "85px");
  assert.equal(send.disabled, false);
  assert.equal(keydown({ shiftKey: true }), false);
  assert.equal(keydown({ isComposing: true }), false);
  assert.equal(keydown({ keyCode: 229 }), false);
  assert.equal(keydown(), true);
  assert.deepEqual(events, ["Draft"]);
  assert.equal(input.value, "");

  input.value = "Next draft";
  input.dispatchEvent("input");
  handle.setStreaming(true);
  assert.equal(stop.hidden, false);
  assert.equal(send.hidden, true);
  assert.equal(keydown(), false);
  stop.click();
  assert.deepEqual(events, ["Draft", "abort"]);
  handle.setStreaming(false);
  send.click();
  assert.deepEqual(events, ["Draft", "abort", "Next draft"]);

  input.value = "Disabled draft";
  input.disabled = true;
  assert.equal(keydown(), false);
  input.disabled = false;
  handle.destroy();
  handle.destroy();
  assert.equal(form.totalListenerCount(), 0);
  assert.equal(input.style.height, "55px");
  assert.equal(keydown(), false);
  send.click();
  stop.click();
  assert.deepEqual(events, ["Draft", "abort", "Next draft"]);
});
