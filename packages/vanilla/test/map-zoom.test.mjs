import assert from "node:assert/strict";
import test from "node:test";
import {
  attachMapCooperativeZoom,
  isApplePlatform,
  isCooperativeZoomModifier,
  resolveMapZoomHint,
} from "../dist/extended.js";
import { createMockDocument } from "./dom-shim.mjs";

function createMockWindow() {
  const listeners = new Map();
  return {
    addEventListener(type, listener) {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(listener);
    },
    removeEventListener(type, listener) {
      const set = listeners.get(type);
      if (set) {
        set.delete(listener);
        if (set.size === 0) {
          listeners.delete(type);
        }
      }
    },
    dispatchEvent(event) {
      const ev =
        typeof event === "string"
          ? { type: event, preventDefault() {} }
          : { preventDefault() {}, ...event };
      const set = listeners.get(ev.type);
      if (set) {
        for (const fn of [...set]) {
          fn(ev);
        }
      }
      return true;
    },
    listenerCount() {
      let total = 0;
      for (const set of listeners.values()) {
        total += set.size;
      }
      return total;
    },
  };
}

function createMockLeafletMap() {
  let enabled = true;
  const calls = [];
  return {
    get calls() {
      return calls;
    },
    scrollWheelZoom: {
      enable() {
        enabled = true;
        calls.push("enable");
      },
      disable() {
        enabled = false;
        calls.push("disable");
      },
      enabled() {
        return enabled;
      },
    },
  };
}

test("1. resolveMapZoomHint resolves EN/ES copy for Ctrl (default) and Cmd (macOS) plus custom hintText", () => {
  assert.equal(
    resolveMapZoomHint({ locale: "en", isMac: false }),
    "Use Ctrl + scroll to zoom the map",
  );
  assert.equal(
    resolveMapZoomHint({ locale: "en", isMac: true }),
    "Use Cmd + scroll to zoom the map",
  );
  assert.equal(
    resolveMapZoomHint({ locale: "es", isMac: false }),
    "Usa Ctrl + scroll para hacer zoom",
  );
  assert.equal(
    resolveMapZoomHint({ locale: "es-CO", isMac: true }),
    "Usa Cmd + scroll para hacer zoom",
  );
  assert.equal(
    resolveMapZoomHint({ locale: "fr", platform: "Win32" }),
    "Use Ctrl + scroll to zoom the map",
  );
  assert.equal(
    resolveMapZoomHint({ locale: "en", platform: "MacIntel" }),
    "Use Cmd + scroll to zoom the map",
  );
  assert.equal(
    resolveMapZoomHint({
      locale: "es",
      hintText: { en: "Custom EN hint", es: "Ayuda personalizada ES" },
    }),
    "Ayuda personalizada ES",
  );
});

test("2. isCooperativeZoomModifier and isApplePlatform detect modifiers and platforms deterministically", () => {
  assert.equal(isCooperativeZoomModifier({ ctrlKey: false, metaKey: false }), false);
  assert.equal(isCooperativeZoomModifier({}), false);
  assert.equal(isCooperativeZoomModifier({ ctrlKey: true, metaKey: false }), true);
  assert.equal(isCooperativeZoomModifier({ ctrlKey: false, metaKey: true }), true);
  assert.equal(isCooperativeZoomModifier({ ctrlKey: true, metaKey: true }), true);

  assert.equal(isApplePlatform("MacIntel"), true);
  assert.equal(isApplePlatform("macOS"), true);
  assert.equal(isApplePlatform("Win32"), false);
  assert.equal(isApplePlatform("Linux x86_64"), false);
});

test("3. attachMapCooperativeZoom disables passive zoom, preserves plain scroll, and enables zoom only on Ctrl/Cmd", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });

  const doc = createMockDocument();
  const win = createMockWindow();
  const frame = doc.createElement("div");
  frame.className = "cards-map__frame";
  doc.body.appendChild(frame);

  const map = createMockLeafletMap();
  const zoomTransitions = [];
  let wheelZoomCalls = 0;
  let blockedCalls = 0;

  const handle = attachMapCooperativeZoom(frame, {
    map,
    locale: "en",
    isMac: false,
    hintDurationMs: 1500,
    document: doc,
    window: win,
    onZoomEnabledChange: (enabled) => zoomTransitions.push(enabled),
    onWheelZoom: () => {
      wheelZoomCalls += 1;
    },
    onBlockedWheel: () => {
      blockedCalls += 1;
    },
  });

  // Passive wheel zoom disabled immediately on mount
  assert.equal(map.scrollWheelZoom.enabled(), false);
  assert.equal(handle.isZoomEnabled(), false);
  assert.equal(handle.isHintVisible(), false);
  assert.equal(frame.getAttribute("data-cards-cooperative-zoom"), "true");
  assert.equal(frame.getAttribute("data-cards-zoom-active"), "false");

  const hint = frame.querySelector(".cards-map__zoom-hint");
  assert.ok(hint, "Expected .cards-map__zoom-hint overlay node");
  assert.equal(hint.getAttribute("role"), "status");
  assert.equal(hint.getAttribute("aria-live"), "polite");
  assert.equal(hint.getAttribute("aria-atomic"), "true");
  assert.equal(hint.getAttribute("data-visible"), "false");

  // Plain wheel: preserves page scroll (preventDefault NOT called) and shows transient hint
  let plainPrevented = false;
  frame.dispatchEvent({
    type: "wheel",
    deltaY: 120,
    ctrlKey: false,
    metaKey: false,
    preventDefault() {
      plainPrevented = true;
    },
  });
  assert.equal(plainPrevented, false);
  assert.equal(blockedCalls, 1);
  assert.equal(wheelZoomCalls, 0);
  assert.equal(map.scrollWheelZoom.enabled(), false);
  assert.equal(handle.isHintVisible(), true);
  assert.equal(hint.getAttribute("data-visible"), "true");
  assert.equal(hint.textContent, "Use Ctrl + scroll to zoom the map");

  // Re-scrolling at 1000ms resets the 1500ms transient timer
  t.mock.timers.tick(1000);
  assert.equal(handle.isHintVisible(), true);
  frame.dispatchEvent({ type: "wheel", deltaY: 120, ctrlKey: false, metaKey: false });
  t.mock.timers.tick(1000);
  assert.equal(handle.isHintVisible(), true);
  t.mock.timers.tick(500);
  assert.equal(handle.isHintVisible(), false);
  assert.equal(hint.getAttribute("data-visible"), "false");

  // Ctrl + wheel enables zoom, prevents browser zoom (since onWheelZoom is provided), and hides hint
  handle.showHint();
  assert.equal(handle.isHintVisible(), true);
  let modifiedPrevented = false;
  frame.dispatchEvent({
    type: "wheel",
    deltaY: -120,
    ctrlKey: true,
    metaKey: false,
    preventDefault() {
      modifiedPrevented = true;
    },
  });
  assert.equal(modifiedPrevented, true);
  assert.equal(wheelZoomCalls, 1);
  assert.equal(handle.isZoomEnabled(), true);
  assert.equal(map.scrollWheelZoom.enabled(), true);
  assert.equal(frame.getAttribute("data-cards-zoom-active"), "true");
  assert.equal(handle.isHintVisible(), false);

  // Releasing key disables zoom again
  win.dispatchEvent({ type: "keyup", key: "Control", ctrlKey: false, metaKey: false });
  assert.equal(handle.isZoomEnabled(), false);
  assert.equal(map.scrollWheelZoom.enabled(), false);

  // Meta keydown enables zoom; window blur resets zoom to disabled
  win.dispatchEvent({ type: "keydown", key: "Meta", ctrlKey: false, metaKey: true });
  assert.equal(handle.isZoomEnabled(), true);
  assert.equal(map.scrollWheelZoom.enabled(), true);
  win.dispatchEvent({ type: "blur" });
  assert.equal(handle.isZoomEnabled(), false);
  assert.equal(map.scrollWheelZoom.enabled(), false);

  // Live locale update updates displayed copy
  handle.setLocale("es");
  assert.equal(handle.getHintText(), "Usa Ctrl + scroll para hacer zoom");
  frame.dispatchEvent({ type: "wheel", deltaY: 80 });
  assert.equal(hint.textContent, "Usa Ctrl + scroll para hacer zoom");

  assert.deepEqual(zoomTransitions, [true, false, true, false]);
  handle.destroy();
});

test("4. attachMapCooperativeZoom cleans up transient hint timer, DOM node, and listeners on destroy()", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });

  const doc = createMockDocument();
  const win = createMockWindow();
  const frame = doc.createElement("div");
  frame.className = "cards-map__frame";
  doc.body.appendChild(frame);

  let mapLibreZoomEnabled = true;
  const mapLibreAdapter = {
    scrollZoom: {
      enable() {
        mapLibreZoomEnabled = true;
      },
      disable() {
        mapLibreZoomEnabled = false;
      },
    },
  };

  let clearedCount = 0;
  const origClearTimeout = globalThis.clearTimeout;
  globalThis.clearTimeout = (id) => {
    clearedCount += 1;
    return origClearTimeout(id);
  };

  try {
    const handle = attachMapCooperativeZoom(frame, {
      map: mapLibreAdapter,
      locale: "es",
      isMac: true,
      hintDurationMs: 2000,
      document: doc,
      window: win,
    });

    assert.equal(mapLibreZoomEnabled, false);

    // Trigger plain wheel to arm the transient hint timer
    frame.dispatchEvent({ type: "wheel", deltaY: 100 });
    assert.equal(handle.isHintVisible(), true);
    assert.equal(handle.hintElement.textContent, "Usa Cmd + scroll para hacer zoom");

    const clearedBeforeDestroy = clearedCount;
    handle.destroy();

    // Pending timer must be cleared immediately on destroy()
    assert.ok(
      clearedCount > clearedBeforeDestroy,
      "Expected destroy() to clear the pending transient hint timer",
    );
    assert.equal(handle.isHintVisible(), false);
    assert.equal(handle.isZoomEnabled(), false);
    assert.equal(frame.querySelector(".cards-map__zoom-hint"), null);
    assert.equal(frame.hasAttribute("data-cards-cooperative-zoom"), false);
    assert.equal(frame.hasAttribute("data-cards-zoom-active"), false);
    assert.equal(frame.totalListenerCount(), 0);
    assert.equal(doc.listenerCount(), 0);
    assert.equal(win.listenerCount(), 0);

    // Advancing past the original timeout does not mutate detached nodes or throw
    t.mock.timers.tick(5000);
    assert.equal(handle.isHintVisible(), false);
  } finally {
    globalThis.clearTimeout = origClearTimeout;
  }
});
