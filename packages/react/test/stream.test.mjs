import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { CardsComposer, CardsStream, CardView, shouldSubmitComposerKey } from "../dist/index.js";

const telemetry = {
  id: "metrics", type: "telemetry",
  header: { title: { en: "Metrics", es: "Indicadores" } },
  kpis: [{ label: "Requests", value: "42" }],
};
const turn = {
  id: "answer", role: "assistant", timestamp: "2026-12-11T12:30:00Z", status: "streaming",
  content: "<img src=x>\nNext line",
  toolEvents: [{ id: "fetch", label: "Fetch", status: "running" }],
  groundedCards: [telemetry],
};
const spec = {
  id: "chat", type: "stream", header: { title: "Conversation" }, turns: [turn],
  composer: { hint: "Shift+Enter for a newline", placeholder: "Ask a question", stopLabel: "Cancel", streaming: true },
};

test("CardView renders a localized conversation, grounded cards and an anchored composer during SSR", () => {
  const html = renderToString(h(CardView, { spec, locale: "es-CO", fallbackLocale: "en", onAction() {} }));
  assert.match(html, /class="cards-stream__feed" role="log" aria-live="polite" aria-label="Conversación"/);
  assert.match(html, /data-cards-role="assistant" data-cards-turn-status="streaming"/);
  assert.match(html, /class="cards-stream__timestamp">2026-12-11T12:30:00Z/);
  assert.match(html, /data-cards-tool-status="running">En ejecución/);
  assert.match(html, /class="cards-stream__grounded".*data-cards-type="telemetry"/s);
  assert.match(html, /Indicadores/);
  assert.match(html, /&lt;img src=x&gt;\nNext line/);
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /<\/div><form class="cards-composer">/);
  assert.match(html, /<textarea[^>]+placeholder="Ask a question"/);
  assert.match(html, /class="cards-composer__meta">Shift\+Enter/);
  assert.match(html, /<button type="button" class="cards-button">Cancel<\/button>/);
  assert.doesNotMatch(html, /type="submit"/);
  assert.doesNotMatch(readFileSync(new URL("../src/stream.tsx", import.meta.url), "utf8"), /\bdangerouslySetInnerHTML\b/);
});

test("CardsStream handles an empty slot, a composer child, a grounded override and a nested stream guard", () => {
  const composer = h(CardsComposer, {
    defaultValue: "My draft", onSubmit() {},
    leadingSlot: h("button", { type: "button" }, "Attach"),
    trailingSlot: h("span", null, "Draft"),
  });
  const empty = renderToString(h(CardsStream, { turns: [], emptySlot: h("p", null, "Welcome") }, composer));
  assert.match(empty, /<p>Welcome<\/p>/);
  assert.match(empty, /class="cards-composer__leading"><button type="button">Attach/);
  assert.match(empty, /<textarea[^>]*>My draft<\/textarea>/);
  assert.match(empty, /<span>Draft<\/span><button type="submit"[^>]*>Send/);

  const overridden = renderToString(h(CardsStream, {
    turns: [{ ...turn, groundedCards: [spec, telemetry] }],
    renderGroundedCard: (card, current) => h("p", null, `${current.id}:${card.id}`),
  }));
  assert.match(overridden, /<p>answer:metrics<\/p>/);
  assert.doesNotMatch(overridden, /answer:chat|data-cards-type="telemetry"/);

  const disabled = renderToString(h(CardsComposer, { value: "Fixed draft", disabled: true, onSubmit() {} }));
  assert.match(disabled, /<textarea[^>]*disabled[^>]*>Fixed draft<\/textarea>/);
  assert.match(disabled, /<button type="submit"[^>]*disabled/);
});

test("composer key helper ignores Shift+Enter, blank input, IME composition and key code 229", () => {
  const enter = { key: "Enter", shiftKey: false, isComposing: false, keyCode: 13 };
  assert.equal(shouldSubmitComposerKey(enter, " Send me "), true);
  for (const event of [
    { ...enter, shiftKey: true },
    { ...enter, isComposing: true },
    { ...enter, keyCode: 229 },
    { ...enter, key: "Escape" },
  ]) {
    assert.equal(shouldSubmitComposerKey(event, "message"), false);
  }
  assert.equal(shouldSubmitComposerKey(enter, " \n "), false);
});
