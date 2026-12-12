import type { MediaCardSpec, StreamCardSpec, TableCardSpec, TelemetryCardSpec } from "@cards/core";

export const LEDGER_CARD: TableCardSpec = {
  id: "catalog-ledger",
  type: "table",
  priority: "low",
  collapsible: true,
  header: { title: { en: "Financial ledger", es: "Registro financiero" } },
  caption: { en: "Synthetic settlement entries", es: "Asientos de liquidación sintéticos" },
  selectable: true,
  columns: [
    { key: "entry", label: { en: "Entry", es: "Asiento" } },
    { key: "amount", label: { en: "Amount", es: "Importe" }, align: "right", mono: true },
  ],
  rows: [
    {
      id: "SIM-A",
      cells: {
        entry: {
          text: { en: "Test credit", es: "Abono de prueba" },
          badge: { label: { en: "Posted", es: "Contabilizado" }, variant: "success" },
        },
        amount: { en: "+ USD 120.00", es: "+ 120,00 USD" },
      },
      detail: { en: "Generated credit for the settlement simulation.", es: "Abono generado para la simulación de liquidación." },
    },
    {
      id: "SIM-B",
      cells: {
        entry: {
          text: { en: "Test fee", es: "Comisión de prueba" },
          badge: { label: { en: "Pending", es: "Pendiente" }, variant: "warning" },
        },
        amount: { en: "− USD 8.50", es: "− 8,50 USD" },
      },
    },
    {
      id: "SIM-C",
      cells: {
        entry: {
          text: { en: "Test reversal", es: "Reversión de prueba" },
          badge: { label: { en: "Reversed", es: "Revertido" }, variant: "danger" },
        },
        amount: { en: "− USD 19.00", es: "− 19,00 USD" },
      },
    },
  ],
  bulkActions: [{ id: "review", label: { en: "Mark reviewed", es: "Marcar como revisados" } }],
};

export const LEDGER_KPIS: TelemetryCardSpec = {
  id: "ledger-totals",
  type: "telemetry",
  header: { title: { en: "Settlement snapshot", es: "Resumen de liquidación" } },
  kpis: [
    { label: { en: "Net balance", es: "Saldo neto" }, value: { en: "USD 92.50", es: "92,50 USD" } },
    { label: { en: "Test entries", es: "Asientos de prueba" }, value: { en: "3", es: "3" } },
  ],
};

export const MEDIA_CARD: MediaCardSpec = {
  id: "catalog-media",
  type: "media",
  priority: "low",
  collapsible: true,
  header: { title: { en: "Signal media", es: "Archivo multimedia Signal" } },
  variant: "grid-2x2",
  aspectRatio: "16:9",
  items: [
    { id: "pulse", title: { en: "Pulse sequence", es: "Secuencia de pulsos" }, coverUrl: "/plates/plate-01.svg", playable: true },
    { id: "relay", title: { en: "Relay loop", es: "Bucle de relé" }, coverUrl: "/plates/plate-02.svg", playable: true },
    { id: "sweep", title: { en: "Spectrum sweep", es: "Barrido de espectro" }, coverUrl: "/plates/plate-03.svg", playable: true },
    { id: "phase", title: { en: "Phase test", es: "Prueba de fase" }, coverUrl: "/plates/plate-04.svg", playable: true },
    { id: "return", title: { en: "Return signal", es: "Señal de retorno" }, coverUrl: "/plates/plate-02.svg", playable: true },
  ],
};

export const STREAM_CARD: StreamCardSpec = {
  id: "catalog-stream",
  type: "stream",
  priority: "low",
  collapsible: true,
  header: { title: { en: "Agent stream", es: "Flujo del agente" } },
  turns: [
    {
      id: "sample-user",
      role: "user",
      content: { en: "Summarize the simulated settlement.", es: "Resume la liquidación simulada." },
    },
    {
      id: "sample-assistant",
      role: "assistant",
      content: { en: "The test run produced three ledger entries.", es: "La prueba generó tres asientos." },
      toolEvents: [{ id: "sample-tool", status: "done", label: { en: "Read sample ledger", es: "Leer el registro de prueba" } }],
      groundedCards: [LEDGER_KPIS],
    },
  ],
  composer: {
    placeholder: { en: "Write a test prompt", es: "Escribe un mensaje de prueba" },
    hint: {
      en: "Enter sends a local echo. Shift+Enter adds a line.",
      es: "Enter muestra un eco local. Mayús+Enter añade una línea.",
    },
  },
};
