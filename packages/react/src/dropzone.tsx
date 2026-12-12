"use client";

import { validateDroppedFiles } from "@cards/core";
import type { DropFileLimits, DropFileRejection } from "@cards/core";
import { useId, useRef, useState } from "react";
import { CardsIcon } from "./internal.js";

export type CardsDropzoneState = "idle" | "drag-over" | "parsing" | "error";

export interface CardsDropzoneFile {
  id: string;
  name: string;
  size: number;
  status?: string | undefined;
}

export interface CardsDropzoneProps extends DropFileLimits {
  multiple?: boolean | undefined;
  state?: CardsDropzoneState | undefined;
  label: string;
  hint?: string | undefined;
  errorMessage?: string | undefined;
  files?: readonly CardsDropzoneFile[] | undefined;
  onFilesAccepted: (files: File[]) => void;
  onFilesRejected?: ((files: DropFileRejection<File>[]) => void) | undefined;
  onFileRemove?: ((id: string) => void) | undefined;
  disabled?: boolean | undefined;
}

const sizeFormatter = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
const sizeUnits = ["B", "KiB", "MiB", "GiB", "TiB"];

function formatFileSize(bytes: number): string {
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < sizeUnits.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${sizeFormatter.format(size)} ${sizeUnits[unit]}`;
}

export function CardsDropzone({
  accept,
  multiple = false,
  maxSizeBytes,
  maxFiles,
  state,
  label,
  hint,
  errorMessage,
  files = [],
  onFilesAccepted,
  onFilesRejected,
  onFileRemove,
  disabled = false,
}: CardsDropzoneProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const dropState = dragging && !disabled && state !== "parsing"
    ? "drag-over"
    : state ?? (errorMessage ? "error" : "idle");
  const meta = [hint, accept, maxSizeBytes === undefined ? undefined : `Max ${formatFileSize(maxSizeBytes)}`]
    .filter(Boolean).join(" / ");
  const description = [meta && hintId, errorMessage && errorId].filter(Boolean).join(" ");

  const submit = (selection: Iterable<File>) => {
    const { accepted, rejected } = validateDroppedFiles(selection, {
      accept,
      maxSizeBytes,
      maxFiles: Math.min(maxFiles ?? Infinity, multiple ? Infinity : 1),
    });
    if (accepted.length > 0) {
      onFilesAccepted(accepted);
    }
    if (rejected.length > 0) {
      onFilesRejected?.(rejected);
    }
  };

  return (
    <div
      className="cards-dropzone"
      data-cards-drop-state={dropState}
      aria-busy={dropState === "parsing" || undefined}
      onDragEnter={(event) => {
        if (!event.dataTransfer.types.includes("Files")) {
          return;
        }
        event.preventDefault();
        if (!disabled && ++dragDepth.current === 1) {
          setDragging(true);
        }
      }}
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
        }
      }}
      onDragLeave={() => {
        if (dragDepth.current > 0 && --dragDepth.current === 0) {
          setDragging(false);
        }
      }}
      onDrop={(event) => {
        dragDepth.current = 0;
        setDragging(false);
        if (event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
          if (!disabled) {
            submit(event.dataTransfer.files);
          }
        }
      }}
    >
      <label className="cards-dropzone__target">
        <input
          className="cards-dropzone__input cards-sr-only"
          type="file"
          aria-labelledby={labelId}
          aria-describedby={description || undefined}
          aria-invalid={dropState === "error" || undefined}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              if (!event.repeat) {
                event.currentTarget.click();
              }
            }
          }}
          onChange={(event) => {
            const input = event.currentTarget;
            const selection = Array.from(input.files ?? []);
            input.value = "";
            if (!disabled) {
              submit(selection);
            }
          }}
        />
        <span className="cards-dropzone__icon"><CardsIcon kind="upload" /></span>
        <span className="cards-dropzone__label" id={labelId}>{label}</span>
        {meta && <span className="cards-dropzone__meta" id={hintId}>{meta}</span>}
      </label>
      <p className="cards-dropzone__error" id={errorId} role="alert">{errorMessage}</p>
      {files.length > 0 && (
        <ul className="cards-dropzone__files" aria-label="Selected files" role="list">
          {files.map(({ id: fileId, name, size, status = "Selected" }) => (
            <li className="cards-dropzone__file" key={fileId}>
              <span className="cards-dropzone__filename">{name}</span>
              <span className="cards-dropzone__size">{formatFileSize(size)}</span>
              <span className="cards-dropzone__status">{status}</span>
              {onFileRemove && (
                <button
                  type="button"
                  className="cards-card__expand cards-dropzone__remove"
                  aria-label={`Remove ${name}`}
                  disabled={disabled}
                  onClick={() => onFileRemove(fileId)}
                >
                  <CardsIcon kind="close" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
