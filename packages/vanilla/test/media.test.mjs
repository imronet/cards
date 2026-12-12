import assert from "node:assert/strict";
import test from "node:test";
import { mountMediaCard, renderMediaCard } from "../dist/extended.js";
import { createMockDocument } from "./dom-shim.mjs";

const literal = "<img src=x>";
const spec = {
  id: "catalog",
  type: "media",
  header: { title: "Media" },
  variant: "list-compact",
  aspectRatio: "16:9",
  items: [
    {
      id: "episode", title: literal, subtitle: "Series", meta: "02:10",
      badge: { label: "New", variant: "info" }, playable: true, playbackState: "playing",
      actionId: "save", actionLabel: "Save",
    },
    { id: "pending", title: "Pending", playable: true, playbackState: "loading" },
    { id: "idle", title: "Idle", playable: true },
  ],
};

test("renderMediaCard keeps text literal and sanitizes covers and links even with validation disabled", () => {
  const document = createMockDocument();
  const element = renderMediaCard({
    ...spec,
    maxItems: 1,
    items: [{ ...spec.items[0], coverUrl: "//example.test/cover", externalUrl: "data:text/plain,example" }, ...spec.items.slice(1)],
  }, { document, locale: "es", validate: false });
  assert.equal(element.parentNode, null);
  assert.equal(element.classList.contains("cards-media--list-compact"), true);
  assert.equal(element.querySelectorAll(".cards-media__item").length, 1);
  assert.equal(element.querySelector(".cards-media__title").textContent, literal);
  assert.ok(element.querySelector(".cards-media__cover--wide"));
  assert.equal(element.querySelector("img"), null);
  assert.equal(element.querySelector("a"), null);
  assert.equal(element.querySelector(".cards-media__play").getAttribute("aria-label"), "Reproducir " + literal);
  assert.equal(element.totalListenerCount(), 0);

  const safe = renderMediaCard({
    ...spec, items: [{ id: "link", title: "Link", coverUrl: "/cover.jpg", externalUrl: "https://example.test/episode" }],
  }, { document });
  assert.equal(safe.querySelector("img").getAttribute("src"), "/cover.jpg");
  const link = safe.querySelector("a");
  assert.equal(link.getAttribute("target"), "_blank");
  assert.equal(link.getAttribute("rel"), "noopener noreferrer");
});

test("mountMediaCard reports playback and action intent, then removes nodes and listeners", () => {
  const document = createMockDocument();
  const host = document.createElement("div");
  const sibling = document.createElement("p");
  host.appendChild(sibling);
  const events = [];
  const handle = mountMediaCard(host, spec, {
    onPlayToggle: (item) => events.push(["play", item]),
    onItemAction: (item) => events.push(["action", item]),
  });
  const [playing, loading, idle] = handle.element.querySelectorAll(".cards-media__play");
  const action = handle.element.querySelector(".cards-media__action");
  assert.equal(playing.getAttribute("data-cards-playback"), "playing");
  assert.equal(playing.getAttribute("aria-pressed"), "true");
  assert.equal(playing.getAttribute("aria-label"), "Play " + literal);
  assert.equal(loading.getAttribute("aria-busy"), "true");
  assert.equal(loading.disabled, true);
  assert.equal(idle.getAttribute("data-cards-playback"), "idle");
  assert.equal(idle.getAttribute("aria-pressed"), "false");
  playing.click();
  loading.click();
  action.click();
  idle.click();
  assert.deepEqual(events, [["play", spec.items[0]], ["action", spec.items[0]], ["play", spec.items[2]]]);
  handle.destroy();
  handle.destroy();
  assert.equal(handle.element.totalListenerCount(), 0);
  assert.deepEqual(host.children, [sibling]);
  playing.click();
  action.click();
  assert.equal(events.length, 3);
});
