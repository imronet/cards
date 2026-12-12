import { validateDroppedFiles } from "@cards/core";
import type { DropFileLimits, DropFileRejection } from "@cards/core";
import { createCleanupScope, toggleAttr } from "./dom.js";

export interface AttachDropzoneOptions extends DropFileLimits {
  onFilesAccepted: (files: File[]) => void;
  onFilesRejected?: ((files: DropFileRejection<File>[]) => void) | undefined;
}

export interface DropzoneHandle {
  destroy(): void;
}

/** Enhance a dropzone with a native file input. The input supplies multiple, disabled and default accept. */
export function attachDropzone(root: HTMLElement, options: AttachDropzoneOptions): DropzoneHandle {
  const input = root.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) {
    throw new Error("A file input is required to attach a Cards dropzone");
  }

  const scope = createCleanupScope();
  const stateAttr = "data-cards-drop-state";
  let dragDepth = 0;
  let previousState: string | null | undefined;

  if (options.accept !== undefined) {
    const originalAccept = input.getAttribute("accept");
    input.setAttribute("accept", options.accept);
    scope.add(() => toggleAttr(input, "accept", originalAccept));
  }

  const submit = (selection: Iterable<File>) => {
    const { accepted, rejected } = validateDroppedFiles(selection, {
      accept: input.getAttribute("accept") ?? undefined,
      maxSizeBytes: options.maxSizeBytes,
      maxFiles: Math.min(options.maxFiles ?? Infinity, input.multiple ? Infinity : 1),
    });
    if (accepted.length > 0) {
      options.onFilesAccepted(accepted);
    }
    if (rejected.length > 0) {
      options.onFilesRejected?.(rejected);
    }
  };

  const resetDrag = () => {
    dragDepth = 0;
    if (previousState !== undefined && root.getAttribute(stateAttr) === "drag-over") {
      toggleAttr(root, stateAttr, previousState);
    }
    previousState = undefined;
  };

  scope.on(root, "dragenter", (event) => {
    if (!event.dataTransfer?.types.includes("Files")) {
      return;
    }
    event.preventDefault();
    if (!input.disabled && ++dragDepth === 1 && root.getAttribute(stateAttr) !== "parsing") {
      previousState = root.getAttribute(stateAttr);
      root.setAttribute(stateAttr, "drag-over");
    }
  });
  scope.on(root, "dragover", (event) => {
    if (event.dataTransfer?.types.includes("Files")) {
      event.preventDefault();
      event.dataTransfer.dropEffect = input.disabled ? "none" : "copy";
    }
  });
  scope.on(root, "dragleave", () => {
    if (dragDepth > 0 && --dragDepth === 0) {
      resetDrag();
    }
  });
  scope.on(root, "drop", (event) => {
    resetDrag();
    if (event.dataTransfer?.types.includes("Files")) {
      event.preventDefault();
      if (!input.disabled) {
        submit(Array.from(event.dataTransfer.files));
      }
    }
  });
  scope.on(input, "change", () => {
    const selection = Array.from(input.files ?? []);
    input.value = "";
    if (!input.disabled) {
      submit(selection);
    }
  });
  scope.on(input, "keydown", (event) => {
    if (!input.disabled && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      if (!event.repeat) {
        input.click();
      }
    }
  });
  scope.add(resetDrag);
  return { destroy: () => scope.dispose() };
}
