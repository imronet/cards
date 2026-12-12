import type { DropFileRejectionCode, MediaVariant } from "@cards/core";
import { attachDropzone } from "@cards/vanilla/extended";
import type { CatalogLocale } from "../i18n/catalog-copy.js";
import { MEDIA_CARD } from "../extended-specs.js";
import { mountDemoCard, type DemoCardMounter } from "../mount-demo-card.js";

const IMPORT_COPY = {
  en: {
    trigger: "Validate files",
    title: "Validate sample files",
    close: "Close",
    done: "Done",
    picker: "Choose or drop files",
    formats: "CSV, JSON or PDF. Up to 2 MiB per file.",
    accepted: "Accepted",
    remove: "Remove",
    INVALID_TYPE: "Unsupported format",
    FILE_TOO_LARGE: "File too large",
    TOO_MANY_FILES: "Too many files",
  },
  es: {
    trigger: "Validar archivos",
    title: "Validar archivos de prueba",
    close: "Cerrar",
    done: "Listo",
    picker: "Selecciona o arrastra archivos",
    formats: "CSV, JSON o PDF. Hasta 2 MiB por archivo.",
    accepted: "Aceptado",
    remove: "Quitar",
    INVALID_TYPE: "Formato no admitido",
    FILE_TOO_LARGE: "Archivo demasiado grande",
    TOO_MANY_FILES: "Demasiados archivos",
  },
};

function createButton(label: string, className = "cards-button cards-button--sm"): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  return button;
}

export function mountLedgerImport(host: HTMLElement, locale: CatalogLocale): () => void {
  const copy = IMPORT_COPY[locale];
  const trigger = createButton(copy.trigger);
  trigger.setAttribute("aria-haspopup", "dialog");
  const dialog = document.createElement("dialog");
  dialog.className = "cards-overlay-backdrop cards-modal-backdrop docs-import-dialog";
  dialog.setAttribute("aria-labelledby", "docs-import-title");

  const panel = document.createElement("form");
  panel.className = "cards-modal";
  panel.method = "dialog";
  const title = document.createElement("h2");
  title.className = "cards-card__title";
  title.id = "docs-import-title";
  title.textContent = copy.title;
  const close = createButton(copy.close, "cards-button cards-button--sm cards-modal__close");
  close.autofocus = true;
  const header = document.createElement("header");
  header.className = "cards-modal__header";
  header.append(title, close);

  const body = document.createElement("div");
  body.className = "cards-modal__body";
  const dropzone = document.createElement("div");
  dropzone.className = "cards-dropzone";
  dropzone.dataset.cardsDropState = "idle";
  const label = document.createElement("label");
  label.className = "cards-dropzone__target";
  const input = document.createElement("input");
  input.className = "cards-dropzone__input cards-sr-only";
  input.type = "file";
  input.multiple = true;
  input.accept = ".csv,.json,.pdf";
  input.setAttribute("aria-describedby", "docs-import-formats");
  const picker = document.createElement("span");
  picker.className = "cards-dropzone__label";
  picker.textContent = copy.picker;
  const formats = document.createElement("p");
  formats.className = "cards-dropzone__meta";
  formats.id = "docs-import-formats";
  formats.textContent = copy.formats;
  label.append(input, picker);

  const files = document.createElement("ul");
  files.className = "cards-dropzone__files";
  files.setAttribute("role", "list");
  files.setAttribute("aria-live", "polite");
  dropzone.append(label, formats, files);
  body.append(dropzone);

  const footer = document.createElement("footer");
  footer.className = "cards-modal__footer";
  const actions = document.createElement("div");
  actions.className = "cards-modal__actions";
  const done = createButton(copy.done, "cards-button cards-button--primary");
  done.type = "submit";
  actions.append(done);
  footer.append(actions);
  panel.append(header, body, footer);
  dialog.append(panel);
  host.append(trigger);
  document.body.append(dialog);

  const syncDropState = () => {
    dropzone.dataset.cardsDropState = files.querySelector('[data-cards-status="danger"]') ? "error" : "idle";
  };

  const addChip = (file: File, rejection?: DropFileRejectionCode) => {
    const chip = document.createElement("li");
    chip.className = "cards-dropzone__file";
    const name = document.createElement("span");
    name.textContent = file.name;
    const status = document.createElement("span");
    status.className = "cards-card__badge";
    status.dataset.cardsStatus = rejection ? "danger" : "success";
    status.textContent = rejection ? copy[rejection] : copy.accepted;
    const remove = createButton(copy.remove, "cards-button cards-button--sm cards-dropzone__remove");
    remove.setAttribute("aria-label", `${copy.remove} ${file.name}`);
    remove.addEventListener("click", () => {
      const adjacent = chip.nextElementSibling ?? chip.previousElementSibling;
      chip.remove();
      syncDropState();
      (adjacent?.querySelector("button") ?? input).focus();
    });
    chip.append(name, status, remove);
    files.append(chip);
    syncDropState();
  };

  const dropzoneHandle = attachDropzone(dropzone, {
    maxSizeBytes: 2 * 1024 * 1024,
    onFilesAccepted: (selection) => selection.forEach((file) => addChip(file)),
    onFilesRejected: (selection) => selection.forEach(({ file, code }) => addChip(file, code)),
  });
  trigger.addEventListener("click", () => dialog.showModal());
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (trigger.isConnected) trigger.focus();
  });

  return () => {
    dropzoneHandle.destroy();
    dialog.close();
    dialog.remove();
    trigger.remove();
  };
}

export const mountCatalogCard: DemoCardMounter = (target, spec, options) => {
  if (spec.id !== MEDIA_CARD.id || spec.type !== "media") {
    return mountDemoCard(target, spec, options);
  }

  const toolbar = document.createElement("span");
  toolbar.className = "docs-button-row";
  toolbar.setAttribute("role", "group");
  const es = options.locale === "es";
  toolbar.setAttribute("aria-label", es ? "Diseño multimedia" : "Media layout");
  const grid = createButton(es ? "Cuadrícula" : "Grid");
  const list = createButton(es ? "Lista compacta" : "Compact list");
  toolbar.append(grid, list);

  const handle = mountDemoCard(target, spec, {
    ...options,
    slots: { ...options.slots, [`${spec.id}:header-actions`]: toolbar },
  });

  const setVariant = (variant: MediaVariant) => {
    const isGrid = variant === "grid-2x2";
    handle.element.classList.toggle("cards-media--grid-2x2", isGrid);
    handle.element.classList.toggle("cards-media--list-compact", !isGrid);
    grid.setAttribute("aria-pressed", String(isGrid));
    list.setAttribute("aria-pressed", String(!isGrid));
    handle.element.querySelectorAll<HTMLElement>(".cards-media__item").forEach((item, index) => {
      item.hidden = isGrid && index >= 4;
    });
  };
  grid.addEventListener("click", () => setVariant("grid-2x2"));
  list.addEventListener("click", () => setVariant("list-compact"));
  setVariant("grid-2x2");

  return handle;
};
