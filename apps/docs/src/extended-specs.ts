import type { MediaCardSpec, StreamCardSpec, TableCardSpec, TelemetryCardSpec } from "@cards/core";

export const LEDGER_CARD: TableCardSpec = {
  id: "catalog-ledger",
  type: "table",
  zone: "primary",
  priority: "low",
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: "3 ENTRIES // +92.50 USD NET",
    es: "3 ASIENTOS // +92,50 USD NETO",
  },
  header: {
    kicker: {
      en: "ARCHETYPE 09 // TABLE",
      es: "ARQUETIPO 09 // TABLA",
    },
    title: {
      en: "Financial Ledger",
      es: "Registro Financiero",
    },
    subtitle: {
      en: "Tabular-nums settlement table with multi-select, bulk actions, and expandable audit detail.",
      es: "Tabla de liquidación tabular-nums con selección múltiple, acciones en lote y detalle desplegable.",
    },
    status: {
      label: { en: "BALANCED", es: "CUADRADO" },
      variant: "success",
    },
    badge: {
      label: { en: "3 ROWS", es: "3 FILAS" },
      variant: "info",
    },
  },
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
  footer: {
    left: { en: "STICKY HEADER // STACKED < 640PX", es: "ENCABEZADO FIJO // APILADO < 640PX" },
    right: { en: "BULK + AUDIT DETAIL", es: "LOTE + DETALLE" },
  },
};

export const LEDGER_KPIS: TelemetryCardSpec = {
  id: "ledger-totals",
  type: "telemetry",
  tone: "inset",
  header: {
    kicker: { en: "GROUNDED SUMMARY // TELEMETRY", es: "RESUMEN EMBEBIDO // TELEMETRÍA" },
    title: { en: "Settlement Snapshot", es: "Resumen de Liquidación" },
    status: { label: { en: "VERIFIED", es: "VERIFICADO" }, variant: "success" },
  },
  kpis: [
    { label: { en: "Net balance", es: "Saldo neto" }, value: { en: "USD 92.50", es: "92,50 USD" }, variant: "accent" },
    { label: { en: "Test entries", es: "Asientos de prueba" }, value: { en: "3", es: "3" }, variant: "info" },
  ],
};

export const MEDIA_CARD: MediaCardSpec = {
  id: "catalog-media",
  type: "media",
  zone: "primary",
  priority: "low",
  density: "compact",
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: "4 TILES // 2X2 GRID + COMPACT LIST",
    es: "4 MÓDULOS // CUADRÍCULA 2X2 + LISTA",
  },
  header: {
    kicker: {
      en: "ARCHETYPE 10 // MEDIA",
      es: "ARQUETIPO 10 // MEDIA",
    },
    title: {
      en: "Signal Media Archive",
      es: "Archivo Multimedia Signal",
    },
    subtitle: {
      en: "Theme-aware synthetic tiles with balanced 2x2 grid, compact list toggle, and playback triggers.",
      es: "Módulos sintéticos adaptables al tema con cuadrícula 2x2, lista compacta y control de reproducción.",
    },
    status: {
      label: { en: "READY", es: "LISTO" },
      variant: "accent",
    },
    badge: {
      label: { en: "2X2 // LIST", es: "2X2 // LISTA" },
      variant: "info",
    },
  },
  variant: "grid-2x2",
  aspectRatio: "16:9",
  items: [
    {
      id: "pulse",
      title: { en: "Pulse sequence", es: "Secuencia de pulsos" },
      subtitle: { en: "Bento layout sync track", es: "Pista de sincronía bento" },
      meta: { en: "02:14 // SVG 16:9", es: "02:14 // SVG 16:9" },
      coverUrl: "/plates/plate-01.svg",
      coverAlt: { en: "Bento topology media plate", es: "Lámina multimedia de topología bento" },
      playable: true,
    },
    {
      id: "relay",
      title: { en: "Relay loop", es: "Bucle de relé" },
      subtitle: { en: "CQI radar telemetry sweep", es: "Barrido de radar CQI" },
      meta: { en: "03:08 // SVG 16:9", es: "03:08 // SVG 16:9" },
      coverUrl: "/plates/plate-02.svg",
      coverAlt: { en: "CQI signal radar media plate", es: "Lámina multimedia de radar CQI" },
      playable: true,
    },
    {
      id: "sweep",
      title: { en: "Spectrum sweep", es: "Barrido de espectro" },
      subtitle: { en: "Five-layer cascade harmonic", es: "Armónico de cascada en 5 capas" },
      meta: { en: "01:46 // SVG 16:9", es: "01:46 // SVG 16:9" },
      coverUrl: "/plates/plate-03.svg",
      coverAlt: { en: "Five-layer cascade media plate", es: "Lámina multimedia de cascada" },
      playable: true,
    },
    {
      id: "phase",
      title: { en: "Phase test", es: "Prueba de fase" },
      subtitle: { en: "Dual-channel waveform check", es: "Verificación de onda dual" },
      meta: { en: "04:02 // SVG 16:9", es: "04:02 // SVG 16:9" },
      coverUrl: "/plates/plate-04.svg",
      coverAlt: { en: "Signal waveform media plate", es: "Lámina multimedia de forma de onda" },
      playable: true,
    },
    {
      id: "return",
      title: { en: "Return signal", es: "Señal de retorno" },
      subtitle: { en: "Compact list archive entry", es: "Entrada adicional en lista compacta" },
      meta: { en: "02:35 // SVG 16:9", es: "02:35 // SVG 16:9" },
      coverUrl: "/plates/plate-02.svg",
      coverAlt: { en: "Return signal radar plate", es: "Lámina de señal de retorno" },
      playable: true,
    },
  ],
  footer: {
    left: { en: "2X2 GRID + COMPACT LIST // CQI", es: "CUADRÍCULA 2X2 + LISTA // CQI" },
    right: { en: "44PX PLAY CONTROLS", es: "CONTROLES DE 44PX" },
  },
};

export const STREAM_CARD: StreamCardSpec = {
  id: "catalog-stream",
  type: "stream",
  priority: "high",
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: "2 TURNS // ANCHORED COMPOSER",
    es: "2 TURNOS // EDITOR ANCLADO",
  },
  header: {
    kicker: {
      en: "ARCHETYPE 11 // STREAM",
      es: "ARQUETIPO 11 // STREAM",
    },
    title: {
      en: "Agent Stream",
      es: "Flujo del Agente",
    },
    subtitle: {
      en: "Chronological agent turns with tool events, embedded summary card, and an anchored local composer.",
      es: "Turnos cronológicos del agente con eventos de herramienta, tarjeta embebida y editor local anclado.",
    },
    status: {
      label: { en: "LIVE ECHO", es: "ECO EN VIVO" },
      variant: "info",
      pulse: true,
    },
    badge: {
      label: { en: "NESTING SAFE", es: "ANIDADO SEGURO" },
      variant: "neutral",
    },
  },
  turns: [
    {
      id: "sample-user",
      role: "user",
      timestamp: "14:20",
      content: { en: "Summarize the simulated settlement.", es: "Resume la liquidación simulada." },
    },
    {
      id: "sample-assistant",
      role: "assistant",
      timestamp: "14:21",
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
  footer: {
    left: { en: "ANCHORED COMPOSER // SHIFT+ENTER NEWLINE", es: "EDITOR ANCLADO // MAYÚS+ENTER SALTO" },
    right: { en: "NESTED_STREAM_FORBIDDEN", es: "NESTED_STREAM_FORBIDDEN" },
  },
};
