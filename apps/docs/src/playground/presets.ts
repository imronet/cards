import {
  assertCardSpec,
  assertDeckSpec,
  CARD_SCHEMA_ID,
  DECK_SCHEMA_ID,
} from "@cards/core";
import type {
  CalendarDay,
  CardSpec,
  DeckAccent,
  DeckCanvas,
  DeckSpec,
  DeckTheme,
  FlatDeckSpec,
  LocalizedTextMap,
  TelemetryCardSpec,
  WorkspaceDeckSpec,
} from "@cards/core";

export type PlaygroundPresetKind = "deck" | "card";

export type PlaygroundPresetId =
  | "homelab-cockpit"
  | "developer-dossier"
  | "transit-builder"
  | "city-itinerary"
  | "single-telemetry";

export interface PlaygroundPresetRecommendation {
  theme: DeckTheme;
  accent: DeckAccent;
  canvas?: DeckCanvas;
}

export interface PlaygroundPreset {
  readonly id: PlaygroundPresetId;
  readonly kind: PlaygroundPresetKind;
  readonly label: LocalizedTextMap;
  readonly summary: LocalizedTextMap;
  readonly recommended: PlaygroundPresetRecommendation;
  readonly spec: DeckSpec | CardSpec;
}

const TRANSIT_DECEMBER_DAYS: CalendarDay[] = [
  { date: "2026-11-30", status: "outside", label: { en: "November 30", es: "30 de noviembre" } },
  { date: "2026-12-01", status: "active", marker: true, label: { en: "Peak express cadence", es: "Frecuencia expresa pico" } },
  { date: "2026-12-02", status: "active", label: { en: "Standard weekday grid", es: "Malla laboral estándar" } },
  { date: "2026-12-03", status: "active", label: { en: "Standard weekday grid", es: "Malla laboral estándar" } },
  { date: "2026-12-04", status: "active", marker: true, label: { en: "Extended evening service", es: "Servicio nocturno extendido" } },
  { date: "2026-12-05", status: "rest", label: { en: "Weekend cadence", es: "Frecuencia de fin de semana" } },
  { date: "2026-12-06", status: "rest", label: { en: "Civic corridor open", es: "Corredor cívico abierto" } },
  { date: "2026-12-07", status: "active", label: { en: "Standard weekday grid", es: "Malla laboral estándar" } },
  { date: "2026-12-08", status: "rest", marker: true, label: { en: "Holiday schedule", es: "Horario festivo" } },
  { date: "2026-12-09", status: "today", marker: true, label: { en: "Live dispatch window", es: "Ventana de despacho en vivo" } },
  { date: "2026-12-10", status: "selected", marker: true, label: { en: "Selected corridor run", es: "Recorrido seleccionado" } },
  { date: "2026-12-11", status: "active", label: { en: "Standard weekday grid", es: "Malla laboral estándar" } },
  { date: "2026-12-12", status: "rest", label: { en: "Weekend cadence", es: "Frecuencia de fin de semana" } },
  { date: "2026-12-13", status: "rest", label: { en: "Weekend cadence", es: "Frecuencia de fin de semana" } },
  { date: "2026-12-14", status: "active", label: { en: "Standard weekday grid", es: "Malla laboral estándar" } },
  { date: "2026-12-15", status: "active", marker: true, label: { en: "Depot signal audit", es: "Auditoría de señales" } },
  { date: "2026-12-16", status: "active", label: { en: "Standard weekday grid", es: "Malla laboral estándar" } },
  { date: "2026-12-17", status: "active", label: { en: "Standard weekday grid", es: "Malla laboral estándar" } },
  { date: "2026-12-18", status: "active", marker: true, label: { en: "Extended evening service", es: "Servicio nocturno extendido" } },
  { date: "2026-12-19", status: "rest", label: { en: "Weekend cadence", es: "Frecuencia de fin de semana" } },
  { date: "2026-12-20", status: "rest", label: { en: "Weekend cadence", es: "Frecuencia de fin de semana" } },
  { date: "2026-12-21", status: "default", label: { en: "Reduced commuter load", es: "Carga laboral reducida" } },
  { date: "2026-12-22", status: "default", label: { en: "Reduced commuter load", es: "Carga laboral reducida" } },
  { date: "2026-12-23", status: "default", label: { en: "Reduced commuter load", es: "Carga laboral reducida" } },
  { date: "2026-12-24", status: "rest", label: { en: "Early close 21:00", es: "Cierre temprano 21:00" } },
  { date: "2026-12-25", status: "rest", label: { en: "Holiday schedule", es: "Horario festivo" } },
  { date: "2026-12-26", status: "rest", label: { en: "Weekend cadence", es: "Frecuencia de fin de semana" } },
  { date: "2026-12-27", status: "rest", label: { en: "Weekend cadence", es: "Frecuencia de fin de semana" } },
  { date: "2026-12-28", status: "default", label: { en: "Year-end service", es: "Servicio de fin de año" } },
  { date: "2026-12-29", status: "default", label: { en: "Year-end service", es: "Servicio de fin de año" } },
  { date: "2026-12-30", status: "default", label: { en: "Year-end service", es: "Servicio de fin de año" } },
  { date: "2026-12-31", status: "rest", label: { en: "Early close 22:00", es: "Cierre temprano 22:00" } },
  { date: "2027-01-01", status: "outside", label: { en: "January 1", es: "1 de enero" } },
  { date: "2027-01-02", status: "outside", label: { en: "January 2", es: "2 de enero" } },
  { date: "2027-01-03", status: "outside", label: { en: "January 3", es: "3 de enero" } },
];

const CITY_WEEKEND_DAYS: CalendarDay[] = [
  { date: "2026-11-30", status: "outside", label: { en: "November 30", es: "30 de noviembre" } },
  { date: "2026-12-01", status: "default", label: { en: "Pre-trip prep", es: "Preparación previa" } },
  { date: "2026-12-02", status: "default", label: { en: "Museum reservations", es: "Reservas de museo" } },
  { date: "2026-12-03", status: "default", label: { en: "Transit card top-up", es: "Recarga de tarjeta" } },
  { date: "2026-12-04", status: "default", label: { en: "Evening check-in", es: "Llegada nocturna" } },
  { date: "2026-12-05", status: "rest", label: { en: "Free weekend", es: "Fin de semana libre" } },
  { date: "2026-12-06", status: "rest", label: { en: "Free weekend", es: "Fin de semana libre" } },
  { date: "2026-12-07", status: "default", label: { en: "Open day", es: "Día abierto" } },
  { date: "2026-12-08", status: "default", label: { en: "Open day", es: "Día abierto" } },
  { date: "2026-12-09", status: "today", label: { en: "Final packing", es: "Empaque final" } },
  { date: "2026-12-10", status: "default", label: { en: "Departure prep", es: "Preparativos de salida" } },
  { date: "2026-12-11", status: "selected", marker: true, label: { en: "Day 01 // Harbor Arts Walk", es: "Día 01 // Paseo Artes del Puerto" } },
  { date: "2026-12-12", status: "active", marker: true, label: { en: "Day 02 // Observatory and Terraces", es: "Día 02 // Observatorio y Terrazas" } },
  { date: "2026-12-13", status: "active", marker: true, label: { en: "Day 03 // Botanical Market Finale", es: "Día 03 // Cierre Mercado Botánico" } },
  { date: "2026-12-14", status: "rest", label: { en: "Recovery buffer", es: "Día de recuperación" } },
  { date: "2026-12-15", status: "default", label: { en: "Open day", es: "Día abierto" } },
  { date: "2026-12-16", status: "default", label: { en: "Open day", es: "Día abierto" } },
  { date: "2026-12-17", status: "default", label: { en: "Open day", es: "Día abierto" } },
  { date: "2026-12-18", status: "default", label: { en: "Open day", es: "Día abierto" } },
  { date: "2026-12-19", status: "rest", label: { en: "Open weekend", es: "Fin de semana libre" } },
  { date: "2026-12-20", status: "rest", label: { en: "Open weekend", es: "Fin de semana libre" } },
];

const HOMELAB_COCKPIT_DECK: WorkspaceDeckSpec = assertDeckSpec({
  $schema: DECK_SCHEMA_ID,
  id: "homelab-cockpit",
  layout: "workspace-65-35",
  canvas: "viewport",
  theme: "dark",
  accent: "signal",
  density: "comfortable",
  title: {
    en: "Homelab Command Cockpit",
    es: "Panel de Control Homelab",
  },
  description: {
    en: "Self-hosted rack telemetry, service health nodes, and live operational stream.",
    es: "Telemetría de rack autoalojado, nodos de servicio y flujo operativo en vivo.",
  },
  zones: {
    primary: [
      {
        id: "hl-hero",
        type: "hero",
        zone: "primary",
        priority: "high",
        emblem: { kind: "text", value: "HL" },
        header: {
          kicker: {
            en: "CLUSTER ALPHA // SELF-HOSTED RACK",
            es: "CLÚSTER ALFA // RACK AUTOALOJADO",
          },
          title: {
            en: "Rack-01 Command Cockpit",
            es: "Panel de Comando Rack-01",
          },
          subtitle: {
            en: "Three bare-metal nodes serving edge reverse proxy, local DNS filtering, encrypted ZFS snapshots, and Prometheus scraping.",
            es: "Tres nodos bare-metal que ejecutan proxy inverso, DNS local, instantáneas ZFS cifradas y recolección de métricas.",
          },
          status: {
            label: { en: "NOMINAL", es: "NOMINAL" },
            variant: "success",
            pulse: true,
          },
          badge: {
            label: { en: "65/35 VIEWPORT", es: "VIEWPORT 65/35" },
            variant: "accent",
          },
        },
        badges: [
          { label: { en: "3 NODES ONLINE", es: "3 NODOS EN LÍNEA" }, variant: "success" },
          { label: { en: "ZFS RAIDZ1", es: "ZFS RAIDZ1" }, variant: "info" },
          { label: { en: "WIREGUARD MESH", es: "MALLA WIREGUARD" }, variant: "neutral" },
        ],
        actions: [
          {
            id: "hl-refresh-metrics",
            label: { en: "Trigger Health Sweep", es: "Ejecutar Barrido de Salud" },
            variant: "primary",
          },
          {
            id: "hl-open-schema",
            label: { en: "Deck Schema v1", es: "Esquema Deck v1" },
            variant: "ghost",
            href: "/schemas/v1/deck.schema.json",
          },
        ],
        footer: {
          left: { en: "UPTIME 114D 08H 22M", es: "ACTIVO 114D 08H 22M" },
          right: { en: "KERNEL 6.8 LTS", es: "KERNEL 6.8 LTS" },
        },
      },
      {
        id: "hl-telemetry",
        type: "telemetry",
        zone: "primary",
        priority: "high",
        collapsible: true,
        expandable: true,
        collapsedSummary: {
          en: "CPU 31% · RAM 42 / 64 GiB · NVMe 1.4 / 4.0 TB",
          es: "CPU 31% · RAM 42 / 64 GiB · NVMe 1.4 / 4.0 TB",
        },
        header: {
          kicker: { en: "RESOURCE ENVELOPE // LIVE QUOTAS", es: "ENVOLVENTE DE RECURSOS // CUOTAS" },
          title: { en: "Compute and Storage Telemetry", es: "Telemetría de Cómputo y Almacenamiento" },
          status: { label: { en: "STABLE", es: "ESTABLE" }, variant: "success" },
        },
        kpis: [
          {
            label: { en: "Load Avg (15m)", es: "Carga Prom. (15m)" },
            value: { en: "0.84", es: "0.84" },
            delta: { en: "-0.12", es: "-0.12" },
            variant: "success",
          },
          {
            label: { en: "DNS Latency", es: "Latencia DNS" },
            value: { en: "4.2 ms", es: "4.2 ms" },
            delta: { en: "p95", es: "p95" },
            variant: "info",
          },
          {
            label: { en: "Thermal Peak", es: "Pico Térmico" },
            value: { en: "51 C", es: "51 C" },
            delta: { en: "SAFE", es: "SEGURO" },
            variant: "neutral",
          },
        ],
        meters: [
          {
            label: { en: "CPU Allocation", es: "Asignación de CPU" },
            used: 31,
            total: 100,
            unit: { en: "%", es: "%" },
            variant: "accent",
          },
          {
            label: { en: "ECC Memory Pool", es: "Memoria ECC" },
            used: 42,
            total: 64,
            unit: { en: "GiB", es: "GiB" },
            variant: "info",
          },
          {
            label: { en: "NVMe Snapshot Pool", es: "Pool NVMe Instantáneas" },
            used: 1.4,
            total: 4.0,
            unit: { en: "TB", es: "TB" },
            variant: "success",
          },
        ],
        nodes: [
          {
            label: { en: "edge-proxy-01", es: "edge-proxy-01" },
            value: { en: "200 OK", es: "200 OK" },
            meta: { en: "TLS 1.3 · 1.2k req/m", es: "TLS 1.3 · 1.2k req/m" },
            variant: "success",
          },
          {
            label: { en: "dns-resolver-01", es: "dns-resolver-01" },
            value: { en: "ACTIVE", es: "ACTIVO" },
            meta: { en: "28% blocked · DoT", es: "28% bloqueado · DoT" },
            variant: "success",
          },
          {
            label: { en: "zfs-vault-01", es: "zfs-vault-01" },
            value: { en: "SCRUBBED", es: "VERIFICADO" },
            meta: { en: "0 checksum errors", es: "0 errores de suma" },
            variant: "info",
          },
          {
            label: { en: "backup-sync-02", es: "backup-sync-02" },
            value: { en: "QUEUED", es: "EN COLA" },
            meta: { en: "Next window 03:00", es: "Próxima ventana 03:00" },
            variant: "warning",
          },
        ],
        footer: {
          left: { en: "POLL INTERVAL 5S", es: "MUESTREO CADA 5S" },
          right: { en: "TABULAR-NUMS", es: "TABULAR-NUMS" },
        },
      },
      {
        id: "hl-dossier",
        type: "dossier",
        zone: "primary",
        priority: "low",
        collapsible: true,
        expandable: true,
        collapsedSummary: {
          en: "3 nodes · WireGuard · Automated daily snapshots",
          es: "3 nodos · WireGuard · Instantáneas diarias",
        },
        header: {
          kicker: { en: "HARDWARE MANIFEST // NODE SPEC", es: "MANIFIESTO DE HARDWARE // ESPECIFICACIÓN" },
          title: { en: "Cluster Topology Dossier", es: "Dossier de Topología del Clúster" },
        },
        fields: [
          { key: { en: "Orchestrator", es: "Orquestador" }, value: { en: "systemd + Compose", es: "systemd + Compose" }, mono: true },
          { key: { en: "Storage Fabric", es: "Almacenamiento" }, value: { en: "OpenZFS 2.2 · LZ4", es: "OpenZFS 2.2 · LZ4" }, mono: true },
          { key: { en: "Ingress Mesh", es: "Malla de Ingreso" }, value: { en: "WireGuard + Caddy", es: "WireGuard + Caddy" }, mono: true },
          { key: { en: "UPS Reserve", es: "Reserva UPS" }, value: { en: "44 min @ 118 W", es: "44 min @ 118 W" }, mono: true },
        ],
        chips: [
          { en: "ECC-RAM", es: "RAM-ECC" },
          { en: "2.5GbE", es: "2.5GbE" },
          { en: "ZERO-TRUST", es: "CERO-CONFIANZA" },
          { en: "OFFSITE-ENCRYPTED", es: "RESPALDO-CIFRADO" },
        ],
      },
    ],
    secondary: [
      {
        id: "hl-activity",
        type: "list",
        zone: "secondary",
        priority: "high",
        scrollable: true,
        header: {
          kicker: { en: "DAEMON STREAM // LAST 6 EVENTS", es: "FLUJO DE DEMONIOS // ÚLTIMOS 6 EVENTOS" },
          title: { en: "Cluster Activity Feed", es: "Actividad del Clúster" },
          badge: { label: { en: "6 EVENTS", es: "6 EVENTOS" }, variant: "neutral" },
        },
        items: [
          {
            id: "evt-01",
            index: "01",
            title: { en: "ZFS hourly snapshot sealed", es: "Instantánea ZFS horaria sellada" },
            subtitle: { en: "tank/services@2026-12-09-1600", es: "tank/services@2026-12-09-1600" },
            badge: { label: { en: "OK", es: "OK" }, variant: "success" },
            meta: { en: "16:00", es: "16:00" },
            active: true,
          },
          {
            id: "evt-02",
            index: "02",
            title: { en: "TLS certificate auto-renewed", es: "Certificado TLS renovado" },
            subtitle: { en: "edge-proxy-01 wildcard ACME", es: "edge-proxy-01 ACME comodín" },
            badge: { label: { en: "TLS", es: "TLS" }, variant: "info" },
            meta: { en: "15:18", es: "15:18" },
          },
          {
            id: "evt-03",
            index: "03",
            title: { en: "Container image digest verified", es: "Resumen de imagen verificado" },
            subtitle: { en: "metrics-agent v2.4.1 immutable", es: "metrics-agent v2.4.1 inmutable" },
            badge: { label: { en: "SYNC", es: "SYNC" }, variant: "neutral" },
            meta: { en: "14:42", es: "14:42" },
          },
          {
            id: "evt-04",
            index: "04",
            title: { en: "Offsite backup queued", es: "Respaldo externo en cola" },
            subtitle: { en: "Delta 412 MiB · encrypted chunk", es: "Delta 412 MiB · bloque cifrado" },
            badge: { label: { en: "QUEUE", es: "COLA" }, variant: "warning" },
            meta: { en: "13:55", es: "13:55" },
          },
          {
            id: "evt-05",
            index: "05",
            title: { en: "SMART short test passed", es: "Prueba SMART corta aprobada" },
            subtitle: { en: "nvme0n1 · wear level 3%", es: "nvme0n1 · desgaste 3%" },
            badge: { label: { en: "OK", es: "OK" }, variant: "success" },
            meta: { en: "12:05", es: "12:05" },
          },
          {
            id: "evt-06",
            index: "06",
            title: { en: "WireGuard peer handshake", es: "Enlace WireGuard completado" },
            subtitle: { en: "tunnel-admin · 19 ms RTT", es: "tunnel-admin · 19 ms RTT" },
            badge: { label: { en: "NET", es: "RED" }, variant: "accent" },
            meta: { en: "11:20", es: "11:20" },
          },
        ],
        footer: {
          left: { en: "SCOPED INTERNAL SCROLL", es: "DESPLAZAMIENTO INTERNO" },
          right: { en: "LIVE FEED", es: "EN VIVO" },
        },
      },
      {
        id: "hl-ops-note",
        type: "telemetry",
        zone: "secondary",
        priority: "normal",
        collapsible: true,
        header: {
          kicker: { en: "MAINTENANCE WINDOW", es: "VENTANA DE MANTENIMIENTO" },
          title: { en: "Operational Readiness", es: "Disponibilidad Operativa" },
        },
        kpis: [
          {
            label: { en: "30d SLA", es: "SLA 30d" },
            value: { en: "99.98%", es: "99.98%" },
            variant: "success",
          },
          {
            label: { en: "Power Draw", es: "Consumo" },
            value: { en: "118 W", es: "118 W" },
            variant: "neutral",
          },
        ],
        note: {
          kicker: { en: "NEXT SCHEDULED WINDOW", es: "PRÓXIMA VENTANA PROGRAMADA" },
          text: {
            en: "Automated ZFS scrub and kernel security reboot scheduled Sunday 03:30 UTC with 4-minute failover window.",
            es: "Verificación ZFS automática y reinicio de seguridad programados el domingo 03:30 UTC con ventana de 4 minutos.",
          },
        },
      },
    ],
  },
}) as WorkspaceDeckSpec;

const DEVELOPER_DOSSIER_DECK: FlatDeckSpec = assertDeckSpec({
  $schema: DECK_SCHEMA_ID,
  id: "developer-dossier",
  layout: "bento",
  canvas: "contained",
  theme: "dark",
  accent: "signal",
  packing: "dense",
  columns: 2,
  title: {
    en: "Editorial Developer Dossier",
    es: "Dossier Editorial de Ingeniería",
  },
  description: {
    en: "Dense bento portfolio pairing identity, technical specifications, architecture plates, and shipped builds.",
    es: "Portafolio bento denso que combina identidad, especificaciones técnicas, láminas de arquitectura y lanzamientos.",
  },
  cards: [
    {
      id: "dev-hero",
      type: "hero",
      tile: "full",
      priority: "high",
      emblem: { kind: "text", value: "SC" },
      header: {
        kicker: {
          en: "SYSTEMS CRAFT LAB // ARCHITECTURE DOSSIER",
          es: "SYSTEMS CRAFT LAB // DOSSIER DE ARQUITECTURA",
        },
        title: {
          en: "Design Systems and Deterministic Web Tools",
          es: "Sistemas de Diseño y Herramientas Web Deterministas",
        },
        subtitle: {
          en: "Zero-dependency component primitives, strict JSON contracts, and hardware-inspired editorial interfaces built for longevity.",
          es: "Primitivas sin dependencias, contratos JSON estrictos e interfaces editoriales inspiradas en instrumentos de precisión.",
        },
        status: {
          label: { en: "OPEN SOURCE", es: "CÓDIGO ABIERTO" },
          variant: "accent",
        },
      },
      badges: [
        { label: { en: "TYPESCRIPT", es: "TYPESCRIPT" }, variant: "neutral" },
        { label: { en: "CSS LAYERS", es: "CAPAS CSS" }, variant: "accent" },
        { label: { en: "WCAG AA", es: "WCAG AA" }, variant: "success" },
      ],
      actions: [
        {
          id: "dev-inspect-schema",
          label: { en: "Inspect Card Schema", es: "Ver Esquema Card" },
          variant: "primary",
          href: "/schemas/v1/card.schema.json",
        },
        {
          id: "dev-download-spec",
          label: { en: "Inspect Deck Schema", es: "Ver Esquema Deck" },
          variant: "default",
          href: "/schemas/v1/deck.schema.json",
        },
      ],
    },
    {
      id: "dev-dossier",
      type: "dossier",
      tile: "1x1",
      expandable: true,
      header: {
        kicker: { en: "ENGINEERING PROFILE // STACK", es: "PERFIL TÉCNICO // STACK" },
        title: { en: "Core Technical Specifications", es: "Especificaciones Técnicas Base" },
      },
      fields: [
        { key: { en: "Primary Focus", es: "Enfoque Principal" }, value: { en: "UI Architecture & DX", es: "Arquitectura UI y DX" } },
        { key: { en: "Runtime Budget", es: "Presupuesto Runtime" }, value: { en: "< 10 KB gzipped", es: "< 10 KB gzip" }, mono: true },
        { key: { en: "Layout Engine", es: "Motor de Layout" }, value: { en: "@container + Grid", es: "@container + Grid" }, mono: true },
        { key: { en: "Validation", es: "Validación" }, value: { en: "JSON Schema 2020-12", es: "JSON Schema 2020-12" }, mono: true },
      ],
      bio: {
        en: "Focused on resilient web platforms with strict accessibility, explicit CSS cascade layers, and transparent build pipelines.",
        es: "Enfocado en plataformas web resilientes con accesibilidad estricta, capas CSS explícitas y pipelines transparentes.",
      },
      chips: [
        { en: "ESM", es: "ESM" },
        { en: "CONTAINER-QUERIES", es: "CONTAINER-QUERIES" },
        { en: "ZERO-BLOAT", es: "CERO-SOBRECARGA" },
        { en: "A11Y-FIRST", es: "A11Y-PRIMERO" },
      ],
    },
    {
      id: "dev-builds",
      type: "list",
      tile: "1x1",
      density: "compact",
      header: {
        kicker: { en: "SHIPPED RELEASES // ARCHIVE", es: "LANZAMIENTOS // ARCHIVO" },
        title: { en: "Selected Shipped Builds", es: "Proyectos Publicados" },
        badge: { label: { en: "4 BUILDS", es: "4 PROYECTOS" }, variant: "accent" },
      },
      items: [
        {
          id: "build-cards",
          index: "01",
          title: { en: "C.A.R.D.S. Design System", es: "Sistema de Diseño C.A.R.D.S." },
          subtitle: { en: "8 archetypes · 5 CSS layers · < 10 KB JS", es: "8 arquetipos · 5 capas CSS · < 10 KB JS" },
          badge: { label: { en: "RC1", es: "RC1" }, variant: "accent" },
        },
        {
          id: "build-route-engine",
          index: "02",
          title: { en: "Corridor Route Graph", es: "Grafo de Rutas de Corredor" },
          subtitle: { en: "Deterministic timetable pathfinder", es: "Buscador determinista de horarios" },
          badge: { label: { en: "v2.3", es: "v2.3" }, variant: "success" },
        },
        {
          id: "build-rack-agent",
          index: "03",
          title: { en: "Rack Telemetry Collector", es: "Recolector de Telemetría Rack" },
          subtitle: { en: "Low-overhead ZFS and SMART exporter", es: "Exportador ligero de ZFS y SMART" },
          badge: { label: { en: "v1.8", es: "v1.8" }, variant: "info" },
        },
        {
          id: "build-schema-lint",
          index: "04",
          title: { en: "Contract Hygiene CLI", es: "CLI de Higiene de Contratos" },
          subtitle: { en: "UTF-8, SemVer, and URL sanitizer gate", es: "Puerta UTF-8, SemVer y saneador URL" },
          badge: { label: { en: "v1.2", es: "v1.2" }, variant: "neutral" },
        },
      ],
    },
    {
      id: "dev-gallery",
      type: "gallery",
      tile: "full",
      layout: "grid",
      aspectRatio: "16:10",
      lightbox: true,
      expandable: true,
      header: {
        kicker: { en: "SYSTEM PLATES // VECTOR ARTIFACTS", es: "LÁMINAS DEL SISTEMA // ARTEFACTOS VECTORIALES" },
        title: { en: "Architecture Specification Plates", es: "Láminas de Especificación de Arquitectura" },
        subtitle: {
          en: "Click any bundled SVG plate to open the keyboard-accessible lightbox.",
          es: "Haz clic en cualquier lámina SVG incluida para abrir el visor con soporte de teclado.",
        },
      },
      items: [
        {
          id: "dev-plate-01",
          src: "/plates/plate-01.svg",
          alt: { en: "Bento grid topology schematic plate", es: "Lámina esquemática de topología bento" },
          title: { en: "PL-01 // Bento Topology", es: "PL-01 // Topología Bento" },
          caption: { en: "Dense 2D live-tile packing and container-aware column spans.", es: "Empaquetado bento denso 2D y spans sensibles al contenedor." },
          meta: { en: "SVG · 16:10", es: "SVG · 16:10" },
        },
        {
          id: "dev-plate-02",
          src: "/plates/plate-02.svg",
          alt: { en: "Container query signal radar schematic plate", es: "Lámina esquemática de radar Container Query" },
          title: { en: "PL-02 // CQI Signal Radar", es: "PL-02 // Radar de Señal CQI" },
          caption: { en: "Adaptive layout thresholds driven strictly by @container cards-surface.", es: "Umbrales adaptativos regidos estrictamente por @container cards-surface." },
          meta: { en: "SVG · 16:10", es: "SVG · 16:10" },
        },
        {
          id: "dev-plate-03",
          src: "/plates/plate-03.svg",
          alt: { en: "Five layer CSS cascade stack schematic plate", es: "Lámina esquemática de cascada CSS en cinco capas" },
          title: { en: "PL-03 // 5-Layer Cascade", es: "PL-03 // Cascada de 5 Capas" },
          caption: { en: "Explicit token, base, layout, component, and utility layer boundaries.", es: "Fronteras explícitas entre tokens, base, layout, componentes y utilidades." },
          meta: { en: "SVG · 16:10", es: "SVG · 16:10" },
        },
      ],
      footer: {
        left: { en: "LOCAL BUNDLED PLATES // ZERO BROKEN HOTLINKS", es: "LÁMINAS LOCALES // CERO ENLACES ROTOS" },
        right: { en: "LIGHTBOX ENABLED", es: "LIGHTBOX ACTIVO" },
      },
    },
  ],
}) as FlatDeckSpec;

const TRANSIT_BUILDER_DECK: WorkspaceDeckSpec = assertDeckSpec({
  $schema: DECK_SCHEMA_ID,
  id: "transit-builder",
  layout: "workspace-65-35",
  canvas: "fluid",
  theme: "light",
  accent: "transit",
  density: "comfortable",
  title: {
    en: "Deterministic Public Transit Builder",
    es: "Constructor Determinista de Transporte Público",
  },
  description: {
    en: "Route segment configuration, hub map coordinates, service calendar, and live departures.",
    es: "Configuración de tramos, mapa de nodos troncales, calendario de servicio y salidas en vivo.",
  },
  zones: {
    primary: [
      {
        id: "tr-step",
        type: "step",
        zone: "primary",
        priority: "high",
        expandable: true,
        stepNumber: "01",
        tag: { label: { en: "CORRIDOR BUILDER", es: "CONSTRUCTOR DE CORREDOR" }, variant: "accent" },
        header: {
          kicker: { en: "METROGRID // DETERMINISTIC PLANNER", es: "METROGRID // PLANIFICADOR DETERMINISTA" },
          title: { en: "Configure Trunk Route Segment", es: "Configurar Tramo Troncal" },
          subtitle: {
            en: "Select a corridor service class and enter departure parameters to compute transfer windows.",
            es: "Selecciona la clase de servicio del corredor e ingresa parámetros de salida para calcular transbordos.",
          },
          status: { label: { en: "ON SCHEDULE", es: "A TIEMPO" }, variant: "success" },
        },
        choices: [
          {
            id: "tr-service-class",
            label: { en: "Corridor Service Strategy", es: "Estrategia de Servicio" },
            options: [
              {
                value: "express",
                title: { en: "Express Trunk (E12)", es: "Expreso Troncal (E12)" },
                description: { en: "Skips local stops · 18 min avg", es: "Omite paradas locales · 18 min prom." },
                selected: true,
              },
              {
                value: "local",
                title: { en: "All-Stop Trunk (T04)", es: "Troncal Ruta Fácil (T04)" },
                description: { en: "Every station · 3 min headway", es: "Todas las estaciones · cada 3 min" },
              },
              {
                value: "feeder",
                title: { en: "Feeder + Transfer (F08)", es: "Alimentador + Transbordo (F08)" },
                description: { en: "Neighborhood loop to Portal Norte", es: "Circuito zonal hacia Portal Norte" },
              },
            ],
          },
        ],
        fields: [
          {
            id: "tr-origin",
            label: { en: "Origin Station", es: "Estación de Origen" },
            placeholder: { en: "e.g. Central Portal", es: "ej. Portal Central" },
            value: "Portal Norte Central",
            kind: "text",
          },
          {
            id: "tr-depart-time",
            label: { en: "Departure Time", es: "Hora de Salida" },
            value: "07:45",
            kind: "time",
          },
          {
            id: "tr-buffer-min",
            label: { en: "Transfer Buffer (min)", es: "Margen de Transbordo (min)" },
            value: "4",
            kind: "number",
          },
        ],
        callouts: [
          {
            variant: "warning",
            title: { en: "PLATFORM ADVISORY", es: "AVISO DE PLATAFORMA" },
            text: {
              en: "Bay B2 at Civic Exchange handles express boarding between 07:00 and 09:30 on weekdays.",
              es: "La bahía B2 en Intercambiador Cívico opera abordaje expreso entre 07:00 y 09:30 en días hábiles.",
            },
          },
        ],
        footer: {
          left: { en: "DETERMINISTIC TIMETABLE ENGINE", es: "MOTOR DETERMINISTA DE HORARIOS" },
          right: { en: "ZERO TRACKING", es: "CERO RASTREO" },
        },
      },
      {
        id: "tr-map",
        type: "map",
        zone: "primary",
        priority: "normal",
        collapsible: true,
        expandable: true,
        collapsedSummary: {
          en: "Central Exchange Hub · 4.6512, -74.0631",
          es: "Intercambiador Central · 4.6512, -74.0631",
        },
        header: {
          kicker: { en: "CORRIDOR GEOMETRY // HUB LOCATOR", es: "GEOMETRÍA DEL CORREDOR // NODO" },
          title: { en: "Primary Transit Exchange Map", es: "Mapa del Intercambiador Principal" },
        },
        place: { en: "Central Exchange Hub", es: "Intercambiador Central" },
        sector: { en: "Trunk Line A · Platform B2", es: "Troncal A · Plataforma B2" },
        lat: 4.6512,
        lng: -74.0631,
        externalUrl: "https://www.openstreetmap.org/?mlat=4.6512&mlon=-74.0631#map=15/4.6512/-74.0631",
        embedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-74.0750%2C4.6420%2C-74.0510%2C4.6600&layer=mapnik&marker=4.6512%2C-74.0631",
        adaptiveFilter: true,
        waypoints: [
          {
            id: "wp-north",
            label: { en: "North Portal", es: "Portal Norte" },
            sector: { en: "Origin Terminal", es: "Terminal de Origen" },
            lat: 4.7546,
            lng: -74.0462,
            embedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-74.0580%2C4.7460%2C-74.0340%2C4.7630&layer=mapnik&marker=4.7546%2C-74.0462",
          },
          {
            id: "wp-civic",
            label: { en: "Civic Museum", es: "Estación Museo" },
            sector: { en: "Mid-Corridor Transfer", es: "Transbordo Intermedio" },
            lat: 4.6512,
            lng: -74.0631,
            embedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-74.0750%2C4.6420%2C-74.0510%2C4.6600&layer=mapnik&marker=4.6512%2C-74.0631",
          },
          {
            id: "wp-south",
            label: { en: "South Depot", es: "Terminal Sur" },
            sector: { en: "Final Stop", es: "Parada Final" },
            lat: 4.5981,
            lng: -74.0761,
            embedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-74.0880%2C4.5890%2C-74.0640%2C4.6070&layer=mapnik&marker=4.5981%2C-74.0761",
          },
        ],
      },
    ],
    secondary: [
      {
        id: "tr-calendar",
        type: "calendar",
        zone: "secondary",
        priority: "normal",
        collapsible: true,
        header: {
          kicker: { en: "SERVICE CALENDAR // DEC 2026", es: "CALENDARIO DE SERVICIO // DIC 2026" },
          title: { en: "Corridor Operating Schedule", es: "Calendario de Operación" },
        },
        year: 2026,
        month: 12,
        weekStartsOn: "monday",
        legend: [
          { label: { en: "Weekday", es: "Hábil" }, variant: "active" },
          { label: { en: "Weekend", es: "Fin de semana" }, variant: "rest" },
          { label: { en: "Selected", es: "Seleccionado" }, variant: "selected" },
        ],
        days: TRANSIT_DECEMBER_DAYS,
      },
      {
        id: "tr-departures",
        type: "list",
        zone: "secondary",
        priority: "high",
        scrollable: true,
        header: {
          kicker: { en: "HEADWAY BOARD // BAY B2", es: "TABLERO DE SALIDAS // BAHÍA B2" },
          title: { en: "Next Scheduled Departures", es: "Próximas Salidas Programadas" },
          badge: { label: { en: "LIVE", es: "EN VIVO" }, variant: "accent" },
        },
        items: [
          {
            id: "dep-e12",
            index: "E12",
            title: { en: "Express Southbound", es: "Expreso hacia el Sur" },
            subtitle: { en: "Bay B2 · Articulated", es: "Bahía B2 · Articulado" },
            badge: { label: { en: "2 MIN", es: "2 MIN" }, variant: "accent" },
            meta: { en: "07:47", es: "07:47" },
            active: true,
          },
          {
            id: "dep-t04",
            index: "T04",
            title: { en: "Trunk All-Stop", es: "Troncal Ruta Fácil" },
            subtitle: { en: "Bay B1 · Bi-Articulated", es: "Bahía B1 · Biarticulado" },
            badge: { label: { en: "5 MIN", es: "5 MIN" }, variant: "success" },
            meta: { en: "07:50", es: "07:50" },
          },
          {
            id: "dep-e18",
            index: "E18",
            title: { en: "Express Civic Loop", es: "Expreso Circuito Cívico" },
            subtitle: { en: "Bay B2 · Articulated", es: "Bahía B2 · Articulado" },
            badge: { label: { en: "9 MIN", es: "9 MIN" }, variant: "info" },
            meta: { en: "07:54", es: "07:54" },
          },
          {
            id: "dep-f08",
            index: "F08",
            title: { en: "Feeder Park District", es: "Alimentador Distrito Parque" },
            subtitle: { en: "Bay A4 · Electric Bus", es: "Bahía A4 · Bus Eléctrico" },
            badge: { label: { en: "12 MIN", es: "12 MIN" }, variant: "neutral" },
            meta: { en: "07:57", es: "07:57" },
          },
        ],
      },
    ],
  },
}) as WorkspaceDeckSpec;

const CITY_ITINERARY_DECK: WorkspaceDeckSpec = assertDeckSpec({
  $schema: DECK_SCHEMA_ID,
  id: "city-itinerary",
  layout: "workspace-65-35",
  canvas: "fluid",
  theme: "dark",
  accent: "signal",
  density: "comfortable",
  title: {
    en: "Synthetic 3-Day Cultural City Weekend",
    es: "Fin de Semana Cultural en Ciudad (3 Días)",
  },
  description: {
    en: "Editorial weekend guide pairing hero overview, district map, plates gallery, structured daily steps, and timeline rail.",
    es: "Guía editorial de fin de semana con portada, mapa distrital, galería de láminas, etapas diarias y línea de tiempo.",
  },
  zones: {
    primary: [
      {
        id: "city-hero",
        type: "hero",
        zone: "primary",
        priority: "high",
        emblem: { kind: "text", value: "03" },
        header: {
          kicker: { en: "CULTURAL FIELD GUIDE // 3-DAY EDITION", es: "GUÍA CULTURAL DE CAMPO // EDICIÓN 3 DÍAS" },
          title: { en: "Solara Harbor Weekend Itinerary", es: "Itinerario de Fin de Semana Puerto Solara" },
          subtitle: {
            en: "A calm three-day walking circuit across synthetic coastal galleries, book arcades, hillside observatories, and botanical markets.",
            es: "Un recorrido peatonal de tres días por galerías costeras, pasajes de libros, observatorios en colina y mercados botánicos sintéticos.",
          },
          status: { label: { en: "3 DAYS", es: "3 DÍAS" }, variant: "accent" },
        },
        badges: [
          { label: { en: "WALKABLE CIRCUIT", es: "CIRCUITO PEATONAL" }, variant: "success" },
          { label: { en: "SYNTHETIC GUIDE", es: "GUÍA SINTÉTICA" }, variant: "info" },
        ],
        actions: [
          {
            id: "city-jump-day1",
            label: { en: "Start Day 01", es: "Iniciar Día 01" },
            variant: "primary",
          },
        ],
      },
      {
        id: "city-map",
        type: "map",
        zone: "primary",
        priority: "normal",
        collapsible: true,
        expandable: true,
        collapsedSummary: {
          en: "Harbor Arts District · 38.7117, -9.1367",
          es: "Distrito de Artes del Puerto · 38.7117, -9.1367",
        },
        header: {
          kicker: { en: "DISTRICT ATLAS // WALKING WAYPOINTS", es: "ATLAS DISTRITAL // PUNTOS DE RUTA" },
          title: { en: "Harbor Cultural District Map", es: "Mapa del Distrito Cultural" },
        },
        place: { en: "Harbor Arts Pavilion", es: "Pabellón de Artes del Puerto" },
        sector: { en: "Waterfront Promenade", es: "Paseo Marítimo" },
        lat: 38.7117,
        lng: -9.1367,
        externalUrl: "https://www.openstreetmap.org/?mlat=38.7117&mlon=-9.1367#map=15/38.7117/-9.1367",
        embedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-9.1520%2C38.7040%2C-9.1220%2C38.7200&layer=mapnik&marker=38.7117%2C-9.1367",
        adaptiveFilter: true,
        waypoints: [
          {
            id: "city-wp-pavilion",
            label: { en: "Harbor Pavilion", es: "Pabellón del Puerto" },
            sector: { en: "Day 01 Morning", es: "Día 01 Mañana" },
            lat: 38.7117,
            lng: -9.1367,
            embedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-9.1520%2C38.7040%2C-9.1220%2C38.7200&layer=mapnik&marker=38.7117%2C-9.1367",
          },
          {
            id: "city-wp-observatory",
            label: { en: "Civic Observatory", es: "Observatorio Cívico" },
            sector: { en: "Day 02 Sunset", es: "Día 02 Atardecer" },
            lat: 38.7158,
            lng: -9.1445,
            embedUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-9.1580%2C38.7080%2C-9.1300%2C38.7240&layer=mapnik&marker=38.7158%2C-9.1445",
          },
        ],
      },
      {
        id: "city-gallery",
        type: "gallery",
        zone: "primary",
        priority: "normal",
        collapsible: true,
        layout: "strip",
        aspectRatio: "16:10",
        lightbox: true,
        header: {
          kicker: { en: "VISUAL NOTES // FIELD PLATES", es: "NOTAS VISUALES // LÁMINAS DE CAMPO" },
          title: { en: "District Reference Plates", es: "Láminas de Referencia del Distrito" },
        },
        items: [
          {
            id: "city-plate-1",
            src: "/plates/plate-01.svg",
            alt: { en: "Waterfront pavilion spatial layout plate", es: "Lámina espacial del pabellón costero" },
            title: { en: "Harbor Pavilion Wing", es: "Ala del Pabellón Costero" },
            caption: { en: "Morning light study and gallery flow.", es: "Estudio de luz matinal y recorrido de salas." },
          },
          {
            id: "city-plate-2",
            src: "/plates/plate-02.svg",
            alt: { en: "Hillside observatory orientation radar plate", es: "Lámina de orientación del observatorio" },
            title: { en: "Observatory Terrace", es: "Terraza del Observatorio" },
            caption: { en: "Panoramic compass bearings over the bay.", es: "Referencias panorámicas sobre la bahía." },
          },
          {
            id: "city-plate-3",
            src: "/plates/plate-03.svg",
            alt: { en: "Botanical conservatory terrace levels plate", es: "Lámina de niveles del conservatorio botánico" },
            title: { en: "Conservatory Levels", es: "Niveles del Conservatorio" },
            caption: { en: "Five terraced greenhouse walkways.", es: "Cinco pasarelas escalonadas de invernadero." },
          },
        ],
      },
      {
        id: "city-day-01",
        type: "step",
        zone: "primary",
        priority: "high",
        collapsible: true,
        expandable: true,
        stepNumber: "D1",
        tag: { label: { en: "FRIDAY // DEC 11", es: "VIERNES // 11 DIC" }, variant: "accent" },
        header: {
          kicker: { en: "DAY 01 // WATERFRONT AND ARCADE", es: "DÍA 01 // COSTANERA Y PASAJE" },
          title: { en: "Harbor Arts Walk and Book Arcade", es: "Paseo de Artes del Puerto y Pasaje de Libros" },
        },
        metaStrip: [
          { label: { en: "Window", es: "Horario" }, value: { en: "10:00 - 18:30", es: "10:00 - 18:30" }, accent: true },
          { label: { en: "Distance", es: "Distancia" }, value: { en: "4.6 km", es: "4.6 km" } },
          { label: { en: "Pace", es: "Ritmo" }, value: { en: "Unrushed", es: "Pausado" } },
        ],
        sections: [
          {
            title: { en: "10:00 · Harbor Arts Pavilion", es: "10:00 · Pabellón de Artes del Puerto" },
            body: {
              en: "Start at the east wing print archive before midday crowds arrive, then cross the timber footbridge toward the old quarter.",
              es: "Comienza en el archivo gráfico del ala este antes del mediodía y cruza luego el puente peatonal hacia el casco antiguo.",
            },
          },
          {
            title: { en: "15:00 · Old Quarter Book Arcade", es: "15:00 · Pasaje de Libros del Casco Antiguo" },
            body: {
              en: "Independent printmakers, architectural monographs, and shaded courtyard benches.",
              es: "Impresores independientes, monografías de arquitectura y bancas sombreadas en el patio interior.",
            },
          },
        ],
        callouts: [
          {
            variant: "info",
            title: { en: "TIMING TIP", es: "CONSEJO DE HORARIO" },
            text: {
              en: "Pavilion admission is free on Friday mornings until 12:30 with timed entry at the south desk.",
              es: "El ingreso al pabellón es gratuito los viernes hasta las 12:30 solicitando turno en la taquilla sur.",
            },
          },
        ],
        note: {
          kicker: { en: "MIDDAY REST BLOCK // 13:00 - 14:45", es: "PAUSA DE MEDIODÍA // 13:00 - 14:45" },
          text: {
            en: "Unscheduled coffee and reading buffer at the waterfront colonnade before the afternoon walk.",
            es: "Espacio libre para café y lectura bajo la columnata costera antes de retomar la caminata.",
          },
        },
      },
      {
        id: "city-day-02",
        type: "step",
        zone: "primary",
        priority: "low",
        collapsible: true,
        stepNumber: "D2",
        tag: { label: { en: "SATURDAY // DEC 12", es: "SÁBADO // 12 DIC" }, variant: "info" },
        header: {
          kicker: { en: "DAY 02 // HILLTOP AND CONSERVATORY", es: "DÍA 02 // COLINA Y CONSERVATORIO" },
          title: { en: "Botanical Conservatory and Observatory Sunset", es: "Conservatorio Botánico y Atardecer en el Observatorio" },
        },
        metaStrip: [
          { label: { en: "Window", es: "Horario" }, value: { en: "09:30 - 19:00", es: "09:30 - 19:00" }, accent: true },
          { label: { en: "Transit", es: "Transporte" }, value: { en: "Tram Line 2", es: "Tranvía Línea 2" } },
        ],
        sections: [
          {
            title: { en: "09:30 · Botanical Conservatory", es: "09:30 · Conservatorio Botánico" },
            body: {
              en: "Walk the five tiered glasshouses and morning grower stalls along the lower terrace.",
              es: "Recorre los cinco invernaderos escalonados y los puestos matinales de productores en la terraza baja.",
            },
          },
        ],
        note: {
          kicker: { en: "EVENING BUFFER", es: "PAUSA DE TARDE" },
          text: {
            en: "Arrive at the Civic Observatory terrace 35 minutes before sunset for clear bay visibility.",
            es: "Llega a la terraza del Observatorio Cívico 35 minutos antes del atardecer para buena visibilidad.",
          },
        },
      },
    ],
    secondary: [
      {
        id: "city-calendar",
        type: "calendar",
        zone: "secondary",
        priority: "normal",
        collapsible: true,
        header: {
          kicker: { en: "TRIP DATES // DEC 2026", es: "FECHAS DEL VIAJE // DIC 2026" },
          title: { en: "Weekend Schedule Matrix", es: "Matriz del Fin de Semana" },
        },
        year: 2026,
        month: 12,
        weekStartsOn: "monday",
        legend: [
          { label: { en: "Itinerary", es: "Itinerario" }, variant: "active" },
          { label: { en: "Start Day", es: "Inicio" }, variant: "selected" },
          { label: { en: "Buffer", es: "Pausa" }, variant: "rest" },
        ],
        days: CITY_WEEKEND_DAYS,
      },
      {
        id: "city-timeline",
        type: "list",
        zone: "secondary",
        priority: "high",
        scrollable: true,
        header: {
          kicker: { en: "ROUTE TIMELINE // 5 STOPS", es: "LÍNEA DE TIEMPO // 5 PARADAS" },
          title: { en: "Ordered Weekend Stops", es: "Paradas Ordenadas" },
          badge: { label: { en: "D1 - D3", es: "D1 - D3" }, variant: "accent" },
        },
        items: [
          {
            id: "stop-01",
            index: "D1",
            title: { en: "Harbor Arts Pavilion", es: "Pabellón de Artes del Puerto" },
            subtitle: { en: "10:00 · East wing print archive", es: "10:00 · Archivo gráfico ala este" },
            badge: { label: { en: "ART", es: "ARTE" }, variant: "accent" },
            active: true,
          },
          {
            id: "stop-02",
            index: "D1",
            title: { en: "Old Quarter Book Arcade", es: "Pasaje de Libros Antiguo" },
            subtitle: { en: "15:00 · Printmakers and monographs", es: "15:00 · Impresores y monografías" },
            badge: { label: { en: "BOOKS", es: "LIBROS" }, variant: "neutral" },
          },
          {
            id: "stop-03",
            index: "D2",
            title: { en: "Botanical Conservatory", es: "Conservatorio Botánico" },
            subtitle: { en: "09:30 · Tiered glasshouse loop", es: "09:30 · Circuito de invernaderos" },
            badge: { label: { en: "GARDEN", es: "JARDÍN" }, variant: "success" },
          },
          {
            id: "stop-04",
            index: "D2",
            title: { en: "Civic Observatory Terrace", es: "Terraza Observatorio Cívico" },
            subtitle: { en: "17:45 · Sunset bay panorama", es: "17:45 · Panorámica al atardecer" },
            badge: { label: { en: "VIEW", es: "VISTA" }, variant: "info" },
          },
          {
            id: "stop-05",
            index: "D3",
            title: { en: "Sunday Growers Market", es: "Mercado Dominical" },
            subtitle: { en: "10:30 · Local roasters and departure", es: "10:30 · Tostadores locales y salida" },
            badge: { label: { en: "FINALE", es: "CIERRE" }, variant: "warning" },
          },
        ],
      },
    ],
  },
}) as WorkspaceDeckSpec;

const SINGLE_TELEMETRY_CARD: TelemetryCardSpec = assertCardSpec({
  $schema: CARD_SCHEMA_ID,
  id: "standalone-telemetry-card",
  type: "telemetry",
  collapsible: true,
  expandable: true,
  collapsedSummary: {
    en: "Throughput 4.8k/s · Error rate 0.02% · Queue 18%",
    es: "Rendimiento 4.8k/s · Tasa de error 0.02% · Cola 18%",
  },
  header: {
    kicker: { en: "STANDALONE CARD SPEC // MOUNT CARD", es: "CARD SPEC INDIVIDUAL // MOUNT CARD" },
    title: { en: "Edge Gateway Telemetry", es: "Telemetría de Pasarela Edge" },
    subtitle: {
      en: "Single CardSpec validated via validateCardSpec() and rendered directly with mountCard().",
      es: "CardSpec individual validado con validateCardSpec() y renderizado directamente con mountCard().",
    },
    status: { label: { en: "HEALTHY", es: "SALUDABLE" }, variant: "success", pulse: true },
    badge: { label: { en: "CARD v1", es: "CARD v1" }, variant: "accent" },
  },
  kpis: [
    {
      label: { en: "Requests / sec", es: "Peticiones / seg" },
      value: { en: "4,820", es: "4,820" },
      delta: { en: "+6.4%", es: "+6.4%" },
      variant: "success",
    },
    {
      label: { en: "p99 Latency", es: "Latencia p99" },
      value: { en: "18.4 ms", es: "18.4 ms" },
      delta: { en: "-1.2 ms", es: "-1.2 ms" },
      variant: "info",
    },
    {
      label: { en: "Error Budget", es: "Presupuesto Error" },
      value: { en: "0.02%", es: "0.02%" },
      delta: { en: "NOMINAL", es: "NOMINAL" },
      variant: "neutral",
    },
  ],
  meters: [
    {
      label: { en: "Worker Pool Saturation", es: "Saturación de Workers" },
      used: 38,
      total: 100,
      unit: { en: "%", es: "%" },
      variant: "accent",
    },
    {
      label: { en: "Edge Cache Hit Ratio", es: "Tasa de Aciertos Caché" },
      used: 94,
      total: 100,
      unit: { en: "%", es: "%" },
      variant: "success",
    },
  ],
  nodes: [
    {
      label: { en: "pop-north-01", es: "pop-north-01" },
      value: { en: "ONLINE", es: "EN LÍNEA" },
      meta: { en: "12 ms · HTTP/3", es: "12 ms · HTTP/3" },
      variant: "success",
    },
    {
      label: { en: "pop-west-02", es: "pop-west-02" },
      value: { en: "ONLINE", es: "EN LÍNEA" },
      meta: { en: "19 ms · HTTP/3", es: "19 ms · HTTP/3" },
      variant: "success",
    },
  ],
  callouts: [
    {
      variant: "info",
      title: { en: "SCHEMA AUTO-DETECTION", es: "DETECCIÓN AUTOMÁTICA DE ESQUEMA" },
      text: {
        en: "Because this root JSON object omits a layout key, the Playground routes it through validateCardSpec() and mountCard().",
        es: "Como este objeto JSON raíz omite la clave layout, el Playground lo valida con validateCardSpec() y lo monta con mountCard().",
      },
    },
  ],
  footer: {
    left: { en: "TRY BREAKING A FIELD TO SEE LIVE PATH DIAGNOSTICS", es: "PRUEBA EDITAR UN CAMPO PARA VER DIAGNÓSTICOS EN VIVO" },
    right: { en: "CARD SPEC v1", es: "CARD SPEC v1" },
  },
}) as TelemetryCardSpec;

export const PLAYGROUND_PRESETS: readonly PlaygroundPreset[] = [
  {
    id: "homelab-cockpit",
    kind: "deck",
    label: { en: "Homelab Cockpit", es: "Panel Homelab" },
    summary: {
      en: "65/35 viewport command deck with telemetry quotas, service nodes, and daemon feed.",
      es: "Panel 65/35 con cuotas de telemetría, nodos de servicio y flujo de eventos.",
    },
    recommended: { theme: "dark", accent: "signal", canvas: "viewport" },
    spec: HOMELAB_COCKPIT_DECK,
  },
  {
    id: "developer-dossier",
    kind: "deck",
    label: { en: "Developer Dossier", es: "Dossier de Ingeniería" },
    summary: {
      en: "Dense bento portfolio with technical dossier, bundled SVG plates, and shipped builds.",
      es: "Portafolio bento denso con dossier técnico, láminas SVG locales y lanzamientos.",
    },
    recommended: { theme: "dark", accent: "signal", canvas: "contained" },
    spec: DEVELOPER_DOSSIER_DECK,
  },
  {
    id: "transit-builder",
    kind: "deck",
    label: { en: "Transit Builder", es: "Constructor de Tránsito" },
    summary: {
      en: "Light + Transit corridor planner with interactive step choices, map waypoints, and departures.",
      es: "Planificador Claro + Transit con opciones interactivas, mapa de nodos y salidas.",
    },
    recommended: { theme: "light", accent: "transit", canvas: "fluid" },
    spec: TRANSIT_BUILDER_DECK,
  },
  {
    id: "city-itinerary",
    kind: "deck",
    label: { en: "City Itinerary", es: "Itinerario Urbano" },
    summary: {
      en: "Synthetic 3-day cultural guide combining hero, map, gallery, daily steps, and timeline.",
      es: "Guía cultural sintética de 3 días con portada, mapa, galería, etapas diarias y línea de tiempo.",
    },
    recommended: { theme: "dark", accent: "signal", canvas: "fluid" },
    spec: CITY_ITINERARY_DECK,
  },
  {
    id: "single-telemetry",
    kind: "card",
    label: { en: "Single Card (Telemetry)", es: "Tarjeta Sola (Telemetría)" },
    summary: {
      en: "Standalone CardSpec for testing validateCardSpec() and mountCard() directly.",
      es: "CardSpec individual para probar validateCardSpec() y mountCard() directamente.",
    },
    recommended: { theme: "dark", accent: "signal" },
    spec: SINGLE_TELEMETRY_CARD,
  },
] as const;

export const DEFAULT_PLAYGROUND_PRESET_ID: PlaygroundPresetId = "homelab-cockpit";

export function getPlaygroundPreset(id: PlaygroundPresetId): PlaygroundPreset {
  const found = PLAYGROUND_PRESETS.find((preset) => preset.id === id);
  return found ?? PLAYGROUND_PRESETS[0]!;
}

export function serializePlaygroundSpec(spec: DeckSpec | CardSpec): string {
  return JSON.stringify(spec, null, 2);
}
