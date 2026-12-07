import test from "node:test";
import assert from "node:assert/strict";
import { CARDS_VERSION, VANILLA_VERSION, mountCardStatus } from "../dist/index.js";

function createMockElement(tagName) {
  return {
    tagName,
    className: "",
    textContent: null,
    attributes: new Map(),
    children: [],
    setAttribute(name, value) {
      this.attributes.set(name, value);
    },
    appendChild(node) {
      this.children.push(node);
      return node;
    },
  };
}

function createMockContainer() {
  const container = {
    children: [],
    ownerDocument: {
      createElement(tagName) {
        return createMockElement(tagName);
      },
    },
    replaceChildren(...nodes) {
      this.children = nodes;
    },
  };
  return container;
}

test("@cards/vanilla re-exports CARDS_VERSION and mounts status safely", () => {
  assert.equal(VANILLA_VERSION, CARDS_VERSION);

  const container = createMockContainer();
  const handle = mountCardStatus(container, { label: "status-check" });

  assert.equal(handle.version, CARDS_VERSION);
  assert.equal(container.children.length, 1);

  const wrapper = container.children[0];
  assert.equal(wrapper.className, "cards-status-readout");
  assert.equal(wrapper.attributes.get("data-cards-version"), CARDS_VERSION);
  assert.equal(wrapper.children.length, 2);
  assert.equal(wrapper.children[0].textContent, "status-check");
  assert.equal(wrapper.children[1].textContent, CARDS_VERSION);

  handle.unmount();
  assert.equal(container.children.length, 0);
});
