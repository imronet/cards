import { CARDS_VERSION } from "@cards/core";

export { CARDS_VERSION };

export const VANILLA_VERSION = CARDS_VERSION;

export interface MountTarget {
  readonly ownerDocument: {
    createElement(tagName: string): {
      className: string;
      textContent: string | null;
      setAttribute(name: string, value: string): void;
      appendChild(node: unknown): unknown;
    };
  };
  replaceChildren(...nodes: unknown[]): void;
}

export interface MountStatusOptions {
  readonly label?: string;
}

export interface MountedStatusHandle {
  readonly version: string;
  readonly unmount: () => void;
}

export function mountCardStatus(
  target: MountTarget,
  options: MountStatusOptions = {},
): MountedStatusHandle {
  const doc = target.ownerDocument;
  const wrapper = doc.createElement("div");
  wrapper.className = "cards-status-readout";
  wrapper.setAttribute("data-cards-version", CARDS_VERSION);

  const labelEl = doc.createElement("span");
  labelEl.className = "cards-status-label";
  labelEl.textContent = options.label ?? "@cards/vanilla mounted";

  const versionEl = doc.createElement("code");
  versionEl.className = "cards-status-version";
  versionEl.textContent = CARDS_VERSION;

  wrapper.appendChild(labelEl);
  wrapper.appendChild(versionEl);
  target.replaceChildren(wrapper);

  return {
    version: CARDS_VERSION,
    unmount() {
      target.replaceChildren();
    },
  };
}
