import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { CardsDropzone, CardsModal } from "../dist/index.js";
import type { CardsDropzoneFile } from "../dist/index.js";

function ImportFixture() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [dismissible, setDismissible] = useState(true);
  const [files, setFiles] = useState<CardsDropzoneFile[]>([]);
  const [error, setError] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const background = useRef<HTMLElement>(null);

  return (
    <>
      <main ref={background}>
        <button type="button" ref={trigger} onClick={() => setOpen(true)}>Open importer</button>
        <label>
          <input type="checkbox" checked={dismissible} onChange={(event) => setDismissible(event.target.checked)} />
          Allow Escape and backdrop
        </label>
      </main>
      {mounted && (
        <CardsModal
          open={open}
          title="Import statements"
          kicker="Statements"
          onClose={() => setOpen(false)}
          closeOnEscape={dismissible}
          closeOnBackdrop={dismissible}
          backgroundRoot={background}
          triggerRef={trigger}
          leadingFooter={<span>Local import</span>}
          footer={<button type="button" onClick={() => setMounted(false)}>Unmount importer</button>}
        >
          <CardsDropzone
            label="Choose statements"
            accept=".csv"
            maxSizeBytes={5}
            files={files}
            errorMessage={error}
            onFilesAccepted={(selection) => {
              setError("");
              setFiles(selection.map((file) => ({ id: file.name, name: file.name, size: file.size })));
            }}
            onFilesRejected={(rejected) => setError(rejected.map(({ code }) => code).join(", "))}
            onFileRemove={(id) => setFiles((previous) => previous.filter((file) => file.id !== id))}
          />
          <button type="button" hidden>Hidden</button>
          <button type="button" disabled>Disabled</button>
          <div style={{ blockSize: "110vh" }} aria-hidden="true" />
        </CardsModal>
      )}
    </>
  );
}

const host = document.getElementById("app");
if (host) {
  createRoot(host).render(<ImportFixture />);
}
