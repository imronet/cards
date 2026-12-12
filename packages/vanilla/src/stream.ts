import { assertCardSpec, getStreamLabels, shouldSubmitComposerKey } from "@cards/core";
import type { LocalizedText, StreamCardSpec } from "@cards/core";
import { append, createCleanupScope, el, removeNode, resolveDocument, sanitizePlainText, textOf } from "./dom.js";
import type { CleanupScope } from "./dom.js";
import { mountMediaCard, renderMediaCard } from "./media.js";
import { renderCardElement } from "./render-card.js";
import { mountTableCard, renderTableCard } from "./table.js";
import type { MountCardOptions } from "./types.js";

export interface AttachComposerOptions {
  onSubmit?: (value: string) => void;
  onAbort?: () => void;
}

export interface ComposerHandle {
  setStreaming(streaming: boolean): void;
  destroy(): void;
}

export function attachComposer(root: HTMLElement, options: AttachComposerOptions = {}): ComposerHandle {
  const input = root.querySelector<HTMLTextAreaElement>("textarea.cards-composer__input");
  if (!input) {
    throw new Error("A composer requires a textarea.cards-composer__input.");
  }
  const send = root.querySelector<HTMLButtonElement>("[data-cards-composer-send]");
  const stop = root.querySelector<HTMLButtonElement>("[data-cards-composer-stop]");
  const sendDisabled = send?.disabled;
  const stopDisabled = stop?.disabled;
  const sendHidden = send?.hidden;
  const stopHidden = stop?.hidden;
  const previousStreaming = root.getAttribute("data-cards-streaming");
  const previousHeight = input.style.height;
  const scope = createCleanupScope();
  let streaming = previousStreaming === "true";

  const syncSend = () => {
    if (send) send.disabled = sendDisabled === true || input.disabled || !options.onSubmit || input.value.trim() === "";
  };
  const grow = () => {
    input.style.height = "0px";
    input.style.height = `${input.scrollHeight}px`;
  };
  const setStreaming = (next: boolean) => {
    streaming = next;
    root.setAttribute("data-cards-streaming", String(next));
    if (send) send.hidden = next;
    if (stop) {
      stop.hidden = !next;
      stop.disabled = stopDisabled === true || input.disabled || !options.onAbort;
    }
    syncSend();
  };
  const submit = () => {
    const message = input.value.trim();
    if (streaming || input.disabled || sendDisabled || !options.onSubmit || !message) return;
    options.onSubmit(message);
    input.value = "";
    grow();
    syncSend();
  };
  scope.on(input, "input", () => {
    grow();
    syncSend();
  });
  scope.on(input, "keydown", (ev) => {
    if (streaming || input.disabled || sendDisabled || !options.onSubmit ||
        !shouldSubmitComposerKey(ev as KeyboardEvent, input.value)) return;
    ev.preventDefault();
    submit();
  });
  scope.on(root, "submit", (ev) => {
    ev.preventDefault();
    submit();
  });
  if (send) scope.on(send, "click", (ev) => {
    ev.preventDefault();
    submit();
  });
  if (stop) scope.on(stop, "click", () => {
    if (streaming && !input.disabled && !stop.disabled) options.onAbort?.();
  });
  if (typeof ResizeObserver === "function") {
    let width = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width !== width) {
        width = entry.contentRect.width;
        grow();
      }
    });
    observer.observe(input);
    scope.add(() => observer.disconnect());
  }
  scope.add(() => {
    if (previousStreaming === null) root.removeAttribute("data-cards-streaming");
    else root.setAttribute("data-cards-streaming", previousStreaming);
    input.style.height = previousHeight;
    if (send) {
      send.hidden = sendHidden === true;
      send.disabled = sendDisabled === true;
    }
    if (stop) {
      stop.hidden = stopHidden === true;
      stop.disabled = stopDisabled === true;
    }
  });

  setStreaming(streaming);
  grow();
  return { setStreaming, destroy: () => scope.dispose() };
}

export type RenderStreamCardOptions = Omit<MountCardOptions, "slots" | "onAction">;
export interface MountStreamCardOptions extends MountCardOptions, AttachComposerOptions {}

export interface MountedStreamCardHandle {
  readonly element: HTMLElement;
  readonly composer: ComposerHandle | null;
  destroy(): void;
}

let hintSequence = 0;

function buildStreamCard(
  doc: Document,
  spec: StreamCardSpec,
  options: MountStreamCardOptions,
  scope: CleanupScope,
  mounted: boolean,
): { element: HTMLElement; form: HTMLFormElement | null } {
  if (options.validate !== false) assertCardSpec(spec);
  const labels = getStreamLabels(options.locale ?? options.fallbackLocale);
  const t = (value: LocalizedText) => textOf(value, options.locale, options.fallbackLocale);
  const groundedOptions = { ...options, document: doc, validate: false };

  let form: HTMLFormElement | null = null;
  const element = renderCardElement(doc, spec, options, scope, () => {
    const viewport = el(doc, "div", "cards-stream__viewport");
    const feed = el(doc, "div", "cards-stream__feed", {
      role: "log", "aria-live": "polite", "aria-label": labels.log, tabindex: "0",
    });
    if (!spec.turns.length && spec.emptyState) {
      append(feed, el(doc, "p", "cards-stream__body", t(spec.emptyState.message)));
    }
    for (const turn of spec.turns) {
      const article = el(doc, "article", "cards-stream__turn", {
        "data-cards-role": turn.role,
        "data-cards-turn-id": turn.id,
        "data-cards-turn-status": turn.status,
      });
      const header = append(el(doc, "header", "cards-stream__turn-header"),
        el(doc, "span", "cards-stream__role", labels[turn.role]),
        turn.author !== undefined && el(doc, "span", undefined, t(turn.author)),
        turn.timestamp !== undefined && el(doc, "time", "cards-stream__timestamp", sanitizePlainText(turn.timestamp)),
        turn.status !== undefined && turn.status !== "complete" &&
          el(doc, "span", "cards-stream__turn-status", labels[turn.status]),
      );
      append(article, header, el(doc, "p", "cards-stream__body", t(turn.content)));
      if (turn.toolEvents?.length) {
        const tools = el(doc, "ul", "cards-stream__tools", { role: "list", "aria-label": labels.tools });
        for (const tool of turn.toolEvents) {
          append(tools, append(el(doc, "li", "cards-stream__tool"),
            el(doc, "span", undefined, t(tool.label)),
            el(doc, "span", "cards-stream__tool-status", labels[tool.status], { "data-cards-tool-status": tool.status }),
            tool.detail !== undefined && el(doc, "span", undefined, t(tool.detail)),
          ));
        }
        append(article, tools);
      }
      const cards = turn.groundedCards?.filter((card) => card.type !== "stream");
      if (cards?.length) {
        const grounded = el(doc, "div", "cards-stream__grounded");
        for (const card of cards) {
          const host = el(doc, "div");
          if (mounted && (card.type === "media" || card.type === "table")) {
            const mount = card.type === "media"
              ? mountMediaCard(host, card, groundedOptions)
              : mountTableCard(host, card, groundedOptions);
            scope.add(() => mount.destroy());
          } else if (card.type === "media") {
            append(host, renderMediaCard(card, groundedOptions));
          } else if (card.type === "table") {
            append(host, renderTableCard(card, groundedOptions));
          } else {
            append(host, renderCardElement(doc, card, groundedOptions, scope));
          }
          append(grounded, host);
        }
        append(article, grounded);
      }
      append(feed, article);
    }
    append(viewport, feed);

    const composer = spec.composer;
    if (composer && composer.enabled !== false) {
      const disabled = spec.state === "disabled" || composer.disabled === true;
      const streaming = composer.streaming === true;
      const hintId = composer.hint === undefined ? undefined : `cards-composer-hint-${++hintSequence}`;
      form = el(doc, "form", "cards-composer", { "data-cards-streaming": String(streaming) });
      const input = el(doc, "textarea", "cards-composer__input", {
        rows: "1", "aria-label": labels.input, "aria-describedby": hintId,
        placeholder: composer.placeholder === undefined ? undefined : t(composer.placeholder),
      });
      input.disabled = disabled;
      const send = el(doc, "button", "cards-button cards-button--primary",
        composer.submitLabel === undefined ? labels.send : t(composer.submitLabel),
        { type: "button", "data-cards-composer-send": "" });
      const stop = el(doc, "button", "cards-button",
        composer.stopLabel === undefined ? labels.stop : t(composer.stopLabel),
        { type: "button", "data-cards-composer-stop": "" });
      send.hidden = streaming;
      stop.hidden = !streaming;
      send.disabled = disabled;
      stop.disabled = disabled;
      append(viewport, append(form,
        append(el(doc, "div", "cards-composer__frame"), input,
          append(el(doc, "div", "cards-composer__actions"), send, stop)),
        composer.hint !== undefined && el(doc, "p", "cards-composer__meta", t(composer.hint), { id: hintId }),
      ));
    }
    return viewport;
  });
  return { element, form };
}

export function renderStreamCard(spec: StreamCardSpec, options: RenderStreamCardOptions = {}): HTMLElement {
  const scope = createCleanupScope();
  try {
    return buildStreamCard(resolveDocument(null, options.document), spec, options, scope, false).element;
  } finally {
    scope.dispose();
  }
}

export function mountStreamCard(
  target: HTMLElement,
  spec: StreamCardSpec,
  options: MountStreamCardOptions = {},
): MountedStreamCardHandle {
  const scope = createCleanupScope();
  try {
    const { element, form } = buildStreamCard(resolveDocument(target, options.document), spec, options, scope, true);
    append(target, element);
    scope.add(() => removeNode(element));
    const composer = form ? attachComposer(form, options) : null;
    if (composer) scope.add(() => composer.destroy());
    return { element, composer, destroy: () => scope.dispose() };
  } catch (error) {
    scope.dispose();
    throw error;
  }
}
