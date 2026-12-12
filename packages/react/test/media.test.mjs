import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { CardsMediaGrid, CardView } from "../dist/index.js";

const item = {
  id: "episode", title: { en: "<strong>Episode</strong>", es: "Episodio" },
  subtitle: "Series", meta: "02:10", coverUrl: "/cover.jpg", coverAlt: "Cover art",
  badge: { label: "New", variant: "info" }, playable: true, playbackState: "playing",
  externalUrl: "https://example.test/episode",
};
const spec = {
  id: "catalog", type: "media", header: { title: "Shows" }, aspectRatio: "2:3",
  maxItems: 1, items: [item, { id: "hidden", title: "Hidden episode" }],
};

test("CardsMediaGrid and CardView SSR render capped, localized media tiles", () => {
  for (const component of [h(CardsMediaGrid, { ...spec, locale: "es" }), h(CardView, { spec, locale: "es" })]) {
    const html = renderToString(component);
    assert.match(html, /cards-media--grid-2x2/);
    assert.match(html, /cards-media__cover--poster/);
    assert.match(html, /<img[^>]*src="\/cover.jpg"[^>]*alt="Cover art"/);
    assert.match(html, /data-cards-playback="playing" aria-label="Reproducir Episodio" aria-pressed="true"/);
    assert.match(html, /href="https:\/\/example.test\/episode"[^>]*target="_blank" rel="noopener noreferrer"/);
    assert.match(html, /data-cards-status="info">New/);
    assert.doesNotMatch(html, /Hidden episode/);
  }
});

test("media slots replace default controls and unsafe URLs are omitted during SSR", () => {
  const html = renderToString(h(CardsMediaGrid, {
    items: [{ ...item, coverUrl: "//example.test/unsafe", externalUrl: "javascript:void(0)" }],
    variant: "list-compact",
    renderPlayControl: (entry) => h("button", null, "Preview " + entry.id),
    renderItemActions: (entry) => h("span", null, "Save " + entry.id),
  }));
  assert.match(html, /cards-media--list-compact/);
  assert.match(html, /<button>Preview episode<\/button>/);
  assert.match(html, /<span>Save episode<\/span>/);
  assert.match(html, /&lt;strong&gt;Episode&lt;\/strong&gt;/);
  assert.doesNotMatch(html, /<img|<strong>|href=|cards-media__play/);
  const defaultActions = renderToString(h(CardsMediaGrid, {
    items: [{ ...item, externalUrl: "data:text/plain,example" }],
  }));
  assert.doesNotMatch(defaultActions, /href=|data:text/);
  const source = readFileSync(new URL("../src/media.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /\bdangerouslySetInnerHTML\b/);
});
