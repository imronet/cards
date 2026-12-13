import type { CatalogLocale } from "../i18n/catalog-copy.js";

export interface ManualUiCopy {
  kicker: string;
  title: string;
  subtitle: string;
  indexTitle: string;
  indexSubtitle: string;
  filterPlaceholder: string;
  filterAria: string;
  filterEmpty: string;
  filterCountAll: string;
  filterCountFiltered: string;
  quickLinksTitle: string;
  quickLinksSubtitle: string;
  quickLinkCardSchema: string;
  quickLinkDeckSchema: string;
  quickLinkPlayground: string;
  copyCode: string;
  copiedCode: string;
  copyFailed: string;
  openInPlayground: string;
  statusReady: string;
  statusChapter: string;
  statusOpenedPlayground: string;
  editorialBadge: string;
}

export const MANUAL_UI_COPY: Record<CatalogLocale, ManualUiCopy> = {
  en: {
    kicker: "OPEN-SOURCE MANUAL // MYTHIC SIGNAL 02",
    title: "C.A.R.D.S. Technical Reference",
    subtitle:
      "Seven concise chapters covering CSS-first layers, spatial laws, all 11 archetypes, JSON Schema v1 contracts, Vanilla + Extended primitives, and React 19 / Next.js 16 integration.",
    indexTitle: "Manual Index",
    indexSubtitle: "7 chapters with Scroll-Spy",
    filterPlaceholder: "Filter chapters or topics...",
    filterAria: "Filter manual chapters and topics",
    filterEmpty: "No matching chapters or topics.",
    filterCountAll: "{total} CHAPTERS",
    filterCountFiltered: "{visible} / {total} CHAPTERS",
    quickLinksTitle: "Live Contracts & Tools",
    quickLinksSubtitle: "Direct links to published JSON Schemas and the live editor.",
    quickLinkCardSchema: "card.schema.json (v1)",
    quickLinkDeckSchema: "deck.schema.json (v1)",
    quickLinkPlayground: "Open Live JSON Playground",
    copyCode: "Copy",
    copiedCode: "Copied",
    copyFailed: "Copy failed",
    openInPlayground: "Open in Playground",
    statusReady: "MANUAL // 7 CHAPTERS READY (CONTAINED EDITORIAL MODE)",
    statusChapter: "MANUAL // CHAPTER {value}",
    statusOpenedPlayground: "PLAYGROUND // PRELOADED FROM MANUAL",
    editorialBadge: "CONTAINED READING",
  },
  es: {
    kicker: "MANUAL OPEN-SOURCE // MYTHIC SIGNAL 02",
    title: "Referencia Técnica de C.A.R.D.S.",
    subtitle:
      "Siete capítulos concisos sobre capas CSS-first, leyes espaciales, los 11 arquetipos, contratos JSON Schema v1, primitivas Vanilla + Extended e integración con React 19 / Next.js 16.",
    indexTitle: "Índice del Manual",
    indexSubtitle: "7 capítulos con Scroll-Spy",
    filterPlaceholder: "Filtrar capítulos o temas...",
    filterAria: "Filtrar capítulos y temas del manual",
    filterEmpty: "Sin capítulos ni temas coincidentes.",
    filterCountAll: "{total} CAPÍTULOS",
    filterCountFiltered: "{visible} / {total} CAPÍTULOS",
    quickLinksTitle: "Contratos y Herramientas en Vivo",
    quickLinksSubtitle: "Enlaces directos a los esquemas JSON publicados y al editor en vivo.",
    quickLinkCardSchema: "card.schema.json (v1)",
    quickLinkDeckSchema: "deck.schema.json (v1)",
    quickLinkPlayground: "Abrir Playground JSON en Vivo",
    copyCode: "Copiar",
    copiedCode: "Copiado",
    copyFailed: "Error al copiar",
    openInPlayground: "Abrir en Playground",
    statusReady: "MANUAL // 7 CAPÍTULOS LISTOS (MODO EDITORIAL CONTENIDO)",
    statusChapter: "MANUAL // CAPÍTULO {value}",
    statusOpenedPlayground: "PLAYGROUND // PRECARGADO DESDE EL MANUAL",
    editorialBadge: "LECTURA CONTENIDA",
  },
};

export interface LocalizedPair {
  en: string;
  es: string;
}

export type ManualBlock =
  | {
      type: "paragraph";
      text: LocalizedPair;
    }
  | {
      type: "list";
      items: LocalizedPair[];
    }
  | {
      type: "table";
      headers: LocalizedPair[];
      rows: LocalizedPair[][];
    }
  | {
      type: "callout";
      variant: "info" | "warning" | "success";
      title: LocalizedPair;
      body: LocalizedPair;
    }
  | {
      type: "code";
      id: string;
      language: "html" | "css" | "ts" | "tsx" | "json" | "bash";
      label: LocalizedPair;
      code: string;
      playgroundSpec?: "card" | "deck";
    };

export interface ManualChapter {
  id: string;
  number: string;
  kicker: LocalizedPair;
  title: LocalizedPair;
  summary: LocalizedPair;
  keywords: string;
  blocks: ManualBlock[];
}

export const MANUAL_CHAPTERS: readonly ManualChapter[] = [
  {
    id: "ch-quickstart",
    number: "01",
    kicker: {
      en: "CHAPTER 01 // INSTALLATION & THREE ADOPTION PATHS",
      es: "CAPÍTULO 01 // INSTALACIÓN Y TRES RUTAS DE ADOPCIÓN",
    },
    title: {
      en: "Quickstart",
      es: "Inicio Rápido",
    },
    summary: {
      en: "Install cleanly from GitHub Release tarballs (zero workspace:* leaks) and adopt pure CSS, @cards/vanilla, or @cards/react.",
      es: "Instala limpiamente desde tarballs de GitHub Releases (cero fugas workspace:*) y adopta CSS puro, @cards/vanilla o @cards/react.",
    },
    keywords: "quickstart install tarball github release css vanilla react mountCard mountDeck inicio rapido instalacion",
    blocks: [
      {
        type: "paragraph",
        text: {
          en: "C.A.R.D.S. is modular by design. Every GitHub Release ships self-contained .tar.gz bundles with workspace:* dependencies rewritten in memory to the synced release version (1.2.0) and promoted dist exports, so external Next.js or Vite apps install them cleanly without monorepo workspace errors.",
          es: "C.A.R.D.S. es modular por diseño. Cada GitHub Release distribuye paquetes .tar.gz autocontenidos con dependencias workspace:* reescritas en memoria a la versión sincronizada (1.2.0) y exports dist promovidos, permitiendo instalarlos en proyectos Next.js o Vite externos sin errores de workspace.",
        },
      },
      {
        type: "code",
        id: "quickstart-tarball-install",
        language: "bash",
        label: {
          en: "Install v1.2.0 from GitHub Release Tarballs (Zero workspace:* Issues)",
          es: "Instalar v1.2.0 desde Tarballs de GitHub Releases (Sin Problemas de workspace:*)",
        },
        code: `# React 19 / Next.js 16 applications
pnpm add \\
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-css-v1.2.0.tar.gz \\
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-core-v1.2.0.tar.gz \\
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-react-v1.2.0.tar.gz

# Vanilla DOM applications (@cards/vanilla + @cards/vanilla/extended)
pnpm add \\
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-css-v1.2.0.tar.gz \\
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-core-v1.2.0.tar.gz \\
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-vanilla-v1.2.0.tar.gz`,
      },
      {
        type: "code",
        id: "quickstart-path-a-css",
        language: "html",
        label: {
          en: "Path A — CSS-Only (Zero JavaScript)",
          es: "Ruta A — Solo CSS (Cero JavaScript)",
        },
        code: `<html lang="en" data-cards-theme="dark" data-cards-accent="signal" data-cards-canvas="contained">
  <head>
    <link rel="stylesheet" href="node_modules/@cards/css/dist/cards.css" />
  </head>
  <body class="cards-page">
    <article class="cards-card cards-surface">
      <header class="cards-card__header">
        <span class="cards-card__kicker">STATUS // NODE-01</span>
        <h2 class="cards-card__title">Cluster Telemetry</h2>
      </header>
      <div class="cards-card__body">
        <p class="cards-prose">Zero-JS card surface with Mythic Signal 02 tokens.</p>
      </div>
    </article>
  </body>
</html>`,
      },
      {
        type: "code",
        id: "quickstart-path-b-vanilla",
        language: "ts",
        label: {
          en: "Path B — JSON Spec + @cards/vanilla (mountCard / mountDeck)",
          es: "Ruta B — Especificación JSON + @cards/vanilla (mountCard / mountDeck)",
        },
        code: `import "@cards/css";
import { mountCard } from "@cards/vanilla";
import type { CardSpec } from "@cards/core";

const spec: CardSpec = {
  id: "quick-hero",
  type: "hero",
  emblem: { kind: "text", value: "CS" },
  header: {
    title: { en: "C.A.R.D.S. Runtime", es: "Runtime C.A.R.D.S." },
    subtitle: {
      en: "Responsive by container inline size (cqi), mounted safely with createElement and textContent.",
      es: "Responsivo por ancho del contenedor (cqi), montado de forma segura con createElement y textContent.",
    },
  },
};

const handle = mountCard(document.getElementById("app")!, spec, { locale: "en" });
// Call handle.destroy() on teardown to remove all listeners and slots.`,
      },
      {
        type: "code",
        id: "quickstart-json-card",
        language: "json",
        label: {
          en: "Live JSON CardSpec — Open directly in Playground",
          es: "CardSpec JSON en Vivo — Abrir directamente en Playground",
        },
        playgroundSpec: "card",
        code: JSON.stringify(
          {
            $schema: "https://cards.ronet.site/schemas/v1/card.schema.json",
            id: "manual-quickstart-hero",
            type: "hero",
            emblem: { kind: "text", value: "MS" },
            header: {
              kicker: { en: "QUICKSTART // 01", es: "INICIO RÁPIDO // 01" },
              title: { en: "Mythic Signal 02", es: "Mythic Signal 02" },
              subtitle: {
                en: "Edit this JSON in the Playground to test live schema validation, bilingual switching, and Container Query adaptation.",
                es: "Edita este JSON en el Playground para probar validación de esquema en vivo, cambio bilingüe y adaptación por Container Queries.",
              },
              badge: { label: { en: "v1.2.0", es: "v1.2.0" }, variant: "accent" },
            },
            badges: [
              { label: { en: "CSS-FIRST", es: "CSS-FIRST" }, variant: "success" },
              { label: { en: "9.93 KB GZ", es: "9.93 KB GZ" }, variant: "info" },
            ],
          },
          null,
          2,
        ),
      },
    ],
  },
  {
    id: "ch-spatial",
    number: "02",
    kicker: {
      en: "CHAPTER 02 // ARCHITECTURE & CONTAINER QUERIES",
      es: "CAPÍTULO 02 // ARQUITECTURA Y CONTAINER QUERIES",
    },
    title: {
      en: "Spatial System & The 5 Laws",
      es: "Sistema Espacial y las 5 Leyes",
    },
    summary: {
      en: "Canvas modes (Fluid, Viewport, Contained), the 65/35 asymmetric workspace, 3-state card lifecycle, and pure CSS vector motion.",
      es: "Modos de lienzo (Fluido, Viewport, Contenido), el espacio asimétrico 65/35, ciclo de vida de 3 estados y movimiento vectorial CSS puro.",
    },
    keywords: "spatial laws fluid viewport contained workspace 65 35 stack cqi container query motion leyes espaciales",
    blocks: [
      {
        type: "table",
        headers: [
          { en: "Law", es: "Ley" },
          { en: "Mechanism", es: "Mecanismo" },
          { en: "Contract", es: "Contrato" },
        ],
        rows: [
          [
            { en: "1. Three Canvas Modes", es: "1. Tres Modos de Lienzo" },
            { en: "data-cards-canvas=\"fluid|viewport|contained\"", es: "data-cards-canvas=\"fluid|viewport|contained\"" },
            {
              en: "Fluid expands to 100%; Viewport locks desktop to 100dvh; Contained caps reading width cleanly.",
              es: "Fluid se expande al 100%; Viewport bloquea escritorio a 100dvh; Contained limita el ancho de lectura.",
            },
          ],
          [
            { en: "2. 65/35 Asymmetric Workspace", es: "2. Espacio Asimétrico 65/35" },
            { en: ".cards-workspace + .cards-stack", es: ".cards-workspace + .cards-stack" },
            {
              en: "Primary editorial/operational stream (65%) paired with a sticky secondary rail (35%).",
              es: "Flujo principal editorial u operativo (65%) junto a un riel secundario fijo (35%).",
            },
          ],
          [
            { en: "3. 3-State Card Lifecycle", es: "3. Ciclo de Vida de 3 Estados" },
            { en: "Collapsed -> Normal -> Expanded Overlay", es: "Colapsada -> Normal -> Overlay Expandido" },
            {
              en: "0fr/1fr grid collapse preserves DOM state; expand opens an accessible modal clone.",
              es: "El colapso 0fr/1fr preserva el DOM; expandir abre un clon modal accesible.",
            },
          ],
          [
            { en: "4. Container Queries First", es: "4. Container Queries Primero" },
            { en: "@container cards-surface (min-width: ...)", es: "@container cards-surface (min-width: ...)" },
            {
              en: "Archetypes adapt to their own inline size (cqi), never relying on global viewport breakpoints.",
              es: "Los arquetipos se adaptan a su propio ancho interno (cqi), sin depender de breakpoints globales.",
            },
          ],
          [
            { en: "5. Pure CSS Vector Motion", es: "5. Movimiento Vectorial CSS Puro" },
            { en: "CSS transitions + prefers-reduced-motion", es: "Transiciones CSS + prefers-reduced-motion" },
            {
              en: "Zero JS animation loops; every transition degrades cleanly under reduced motion.",
              es: "Cero bucles de animación JS; toda transición se degrada limpiamente con movimiento reducido.",
            },
          ],
        ],
      },
      {
        type: "paragraph",
        text: {
          en: "Law 2 in an assistant workspace pairs a scrollable Stream with an anchored Composer. A turn can embed grounded cards for supporting data. The validator rejects any grounded Stream with NESTED_STREAM_FORBIDDEN, keeping the conversation and composer at one level.",
          es: "La Ley 2 en un espacio de asistentes combina un flujo desplazable con un compositor anclado. Cada turno puede integrar tarjetas con datos de respaldo. El validador rechaza un flujo integrado con NESTED_STREAM_FORBIDDEN para mantener la conversación y el compositor en un solo nivel.",
        },
      },
      {
        type: "code",
        id: "spatial-deck-json",
        language: "json",
        label: {
          en: "Minimal 65/35 Workspace DeckSpec — Open in Playground",
          es: "DeckSpec Mínimo Workspace 65/35 — Abrir en Playground",
        },
        playgroundSpec: "deck",
        code: JSON.stringify(
          {
            $schema: "https://cards.ronet.site/schemas/v1/deck.schema.json",
            id: "manual-spatial-deck",
            layout: "workspace-65-35",
            canvas: "contained",
            title: { en: "65/35 Editorial Workspace", es: "Espacio Editorial 65/35" },
            zones: {
              primary: [
                {
                  id: "spatial-primary-step",
                  type: "step",
                  zone: "primary",
                  priority: "high",
                  header: {
                    kicker: { en: "STEP 01 // PRIMARY 65%", es: "PASO 01 // PRIMARIO 65%" },
                    title: { en: "Primary 65% Stream", es: "Flujo Principal 65%" },
                    subtitle: {
                      en: "Primary cards hold core operational or editorial workflows and stay readable at every container width.",
                      es: "Las tarjetas primarias alojan flujos operativos o editoriales clave y se mantienen legibles en cualquier ancho.",
                    },
                  },
                  stepNumber: "01",
                },
              ],
              secondary: [
                {
                  id: "spatial-rail-list",
                  type: "list",
                  zone: "secondary",
                  header: {
                    title: { en: "Sticky 35% Rail", es: "Riel Fijo 35%" },
                  },
                  items: [
                    {
                      id: "spatial-primary-step",
                      title: { en: "Step 01 — Primary Stream", es: "Paso 01 — Flujo Principal" },
                    },
                  ],
                },
              ],
            },
          },
          null,
          2,
        ),
      },
    ],
  },
  {
    id: "ch-tokens",
    number: "03",
    kicker: {
      en: "CHAPTER 03 // CASCADE & MYTHIC SIGNAL 02",
      es: "CAPÍTULO 03 // CASCADA Y MYTHIC SIGNAL 02",
    },
    title: {
      en: "Design Tokens & Cascade Layers",
      es: "Tokens de Diseño y Capas de Cascada",
    },
    summary: {
      en: "Deterministic 5-layer CSS cascade, zero-!important overrides, Dark/Light themes, and WCAG AA accent packs.",
      es: "Cascada CSS determinista de 5 capas, sobrescritura sin !important, temas Oscuro/Claro y paquetes de acento WCAG AA.",
    },
    keywords: "tokens cascade layer dark light signal transit monochrome wcag contrast override temas acentos",
    blocks: [
      {
        type: "paragraph",
        text: {
          en: "Every rule in @cards/css lives inside five explicit cascade layers declared in strict order: cards.tokens, cards.base, cards.layout, cards.components, and cards.utilities. Any unlayered stylesheet in your host application naturally overrides library defaults without ever using !important.",
          es: "Cada regla en @cards/css vive dentro de cinco capas de cascada explícitas declaradas en orden estricto: cards.tokens, cards.base, cards.layout, cards.components y cards.utilities. Cualquier hoja de estilos sin capa en tu aplicación sobrescribe los valores por defecto sin usar jamás !important.",
        },
      },
      {
        type: "code",
        id: "tokens-override-css",
        language: "css",
        label: {
          en: "Overriding Tokens Cleanly (Zero !important)",
          es: "Sobrescritura Limpia de Tokens (Cero !important)",
        },
        code: `/* Declared by @cards/css:
   @layer cards.tokens, cards.base, cards.layout, cards.components, cards.utilities; */

:root[data-cards-theme="dark"] {
  --cards-radius-md: 0.75rem;
  --cards-font-sans: "Inter", system-ui, sans-serif;
  --cards-font-mono: "JetBrains Mono", monospace;
}`,
      },
      {
        type: "table",
        headers: [
          { en: "Transit Accent Token (v1.1.0)", es: "Token de Acento Transit (v1.1.0)" },
          { en: "Dark / Light Values", es: "Valores Oscuro / Claro" },
          { en: "Semantic Role", es: "Rol Semántico" },
        ],
        rows: [
          [
            { en: "--cards-accent-solid / --cards-accent-text", es: "--cards-accent-solid / --cards-accent-text" },
            { en: "Dark #F43F5E / #FB7185 | Light #BE123C", es: "Oscuro #F43F5E / #FB7185 | Claro #BE123C" },
            {
              en: "TransMilenio Crimson reserved for trunk routes, primary brand emphasis, and active tabs/indicators.",
              es: "Carmesí TransMilenio reservado para troncales, énfasis principal de marca e indicadores activos.",
            },
          ],
          [
            { en: "--cards-accent-secondary", es: "--cards-accent-secondary" },
            { en: "Dark #22C58B | Light #047857", es: "Oscuro #22C58B | Claro #047857" },
            {
              en: "TuLlave Emerald for live GPS calibration, verified beacons, and active fare transfers.",
              es: "Esmeralda TuLlave para calibración GPS en vivo, balizas verificadas y transbordos activos.",
            },
          ],
          [
            { en: "--cards-status-warning / --cards-status-danger", es: "--cards-status-warning / --cards-status-danger" },
            { en: "Amber #F5B841/#8A4B08 | Danger #FF6B6B/#B42318", es: "Ámbar #F5B841/#8A4B08 | Peligro #FF6B6B/#B42318" },
            {
              en: "Clean separation between scheduled/theoretical advisories (Amber) and destructive/critical faults (Danger).",
              es: "Separación clara entre avisos teóricos o programados (Ámbar) y fallos destructivos o críticos (Peligro).",
            },
          ],
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: {
          en: "WCAG AA Contrast Gate",
          es: "Compuerta de Contraste WCAG AA",
        },
        body: {
          en: "All six theme/accent combinations (Dark/Light x Signal/Transit/Monochrome) are verified by automated contrast tests to maintain >= 4.5:1 for body text and >= 3:1 for UI controls and focus rings.",
          es: "Las seis combinaciones de tema/acento (Oscuro/Claro x Signal/Transit/Monocromo) están verificadas por pruebas automáticas de contraste para mantener >= 4.5:1 en texto y >= 3:1 en controles y anillos de foco.",
        },
      },
    ],
  },
  {
    id: "ch-archetypes",
    number: "04",
    kicker: {
      en: "CHAPTER 04 // COMPONENT GRAMMAR",
      es: "CAPÍTULO 04 // GRAMÁTICA DE COMPONENTES",
    },
    title: {
      en: "Archetypes (11) & Micro-Primitives (3)",
      es: "Arquetipos (11) y Micro-Primitivas (3)",
    },
    summary: {
      en: "Reference for all 11 archetypes and the 3 shared micro-primitives available in any card.",
      es: "Referencia de los 11 arquetipos y las 3 microprimitivas disponibles en cualquier tarjeta.",
    },
    keywords: "archetypes hero telemetry dossier list step gallery map calendar table media stream callout meta-strip note arquetipos",
    blocks: [
      {
        type: "table",
        headers: [
          { en: "Archetype", es: "Arquetipo" },
          { en: "Primary Use Case", es: "Caso de Uso Principal" },
          { en: "Container Adaptation (cqi)", es: "Adaptación por Contenedor (cqi)" },
        ],
        rows: [
          [
            { en: "hero", es: "hero" },
            { en: "Identity banner, monogram/image emblem, lead copy", es: "Banner de identidad, emblema monograma/imagen, bajada" },
            { en: "Stacked < 26rem, split asymmetric >= 26rem", es: "Apilado < 26rem, dividido asimétrico >= 26rem" },
          ],
          [
            { en: "telemetry", es: "telemetry" },
            { en: "KPIs, tabular-nums meters, service health grids", es: "KPIs, medidores tabular-nums, grillas de estado" },
            { en: "Auto-fit KPI columns + meter bars", es: "Columnas KPI autoajustables + barras de cuota" },
          ],
          [
            { en: "dossier", es: "dossier" },
            { en: "Key-value specs, tags, structured editorial prose", es: "Especificaciones clave-valor, etiquetas, prosa editorial" },
            { en: "Single column < 26rem, 2-column grid >= 26rem", es: "1 columna < 26rem, grilla de 2 columnas >= 26rem" },
          ],
          [
            { en: "list", es: "list" },
            { en: "Filterable index, scroll-spy rail, dense rows", es: "Índice filtrable, riel scroll-spy, filas densas" },
            { en: "44px touch-safe rows with trailing badges", es: "Filas táctiles de 44px con insignias finales" },
          ],
          [
            { en: "step", es: "step" },
            { en: "Guided workflows, route choices, sequential tasks", es: "Flujos guiados, selección de opciones, tareas secuenciales" },
            { en: "Horizontal choice strip on wide containers", es: "Franja horizontal de opciones en contenedores anchos" },
          ],
          [
            { en: "gallery", es: "gallery" },
            { en: "Media plates with built-in accessible lightbox", es: "Láminas multimedia con lightbox accesible integrado" },
            { en: "1 col < 22rem, 2 cols >= 22rem, 3 cols >= 40rem", es: "1 col < 22rem, 2 cols >= 22rem, 3 cols >= 40rem" },
          ],
          [
            { en: "map", es: "map" },
            { en: "Coordinates, waypoints, iframe or custom SDK slot", es: "Coordenadas, waypoints, iframe o slot de SDK propio" },
            { en: "Adaptive frame + interactive waypoint chips", es: "Marco adaptativo + chips interactivos de waypoints" },
          ],
          [
            { en: "calendar", es: "calendar" },
            { en: "7-column date matrix with semantic day states", es: "Matriz de 7 columnas con estados semánticos por día" },
            { en: "Zero-overflow min-width: 0 grid + legend", es: "Grilla sin desborde min-width: 0 + leyenda" },
          ],
          [
            { en: "table", es: "table" },
            { en: "Ledgers with tabular amounts, status, and bulk actions", es: "Registros con importes tabulares, estados y acciones masivas" },
            { en: "Sticky header, expandable details, stacked rows below 640px", es: "Encabezado fijo, detalles desplegables y filas apiladas por debajo de 640px" },
          ],
          [
            { en: "media", es: "media" },
            { en: "Cover art and host-controlled playback", es: "Portadas y reproducción controlada por la aplicación" },
            { en: "Responsive grid-2x2 or list-compact", es: "Cuadrícula adaptable grid-2x2 o lista list-compact" },
          ],
          [
            { en: "stream", es: "stream" },
            { en: "Conversation turns, tool status, and grounded cards", es: "Turnos de conversación, estado de herramientas y tarjetas de respaldo" },
            { en: "Scrollable log above a composer anchored within the card", es: "Registro desplazable sobre un compositor anclado dentro de la tarjeta" },
          ],
        ],
      },
      {
        type: "list",
        items: [
          {
            en: "Micro-Primitive 1 — Callout (.cards-callout): info, warning, success, and danger left-rail callouts.",
            es: "Micro-Primitiva 1 — Callout (.cards-callout): avisos con riel izquierdo en variantes info, warning, success y danger.",
          },
          {
            en: "Micro-Primitive 2 — Meta Strip (.cards-meta-strip): compact tabular-nums metadata pills and trailing links.",
            es: "Micro-Primitiva 2 — Meta Strip (.cards-meta-strip): píldoras compactas de metadatos tabular-nums y enlaces finales.",
          },
          {
            en: "Micro-Primitive 3 — Note (.cards-note): lightweight inset buffer for footnotes, rest days, or disclaimers.",
            es: "Micro-Primitiva 3 — Note (.cards-note): contenedor ligero para notas al pie, días de descanso o aclaraciones.",
          },
        ],
      },
      {
        type: "code",
        id: "archetypes-telemetry-json",
        language: "json",
        label: {
          en: "Telemetry Card with Meta Strip & Callout — Open in Playground",
          es: "Tarjeta Telemetry con Meta Strip y Callout — Abrir en Playground",
        },
        playgroundSpec: "card",
        code: JSON.stringify(
          {
            $schema: "https://cards.ronet.site/schemas/v1/card.schema.json",
            id: "manual-telemetry-sample",
            type: "telemetry",
            header: {
              kicker: { en: "CLUSTER // EU-WEST", es: "CLÚSTER // EU-WEST" },
              title: { en: "Edge Gateway Health", es: "Salud del Gateway Edge" },
              badge: { label: "NOMINAL", variant: "success" },
            },
            metaStrip: [
              { label: { en: "UPTIME", es: "DISPONIBILIDAD" }, value: "99.98%" },
              { label: { en: "P95", es: "P95" }, value: "14ms" },
            ],
            callouts: [
              {
                variant: "info",
                title: { en: "Container Aware", es: "Consciente del Contenedor" },
                text: {
                  en: "Resize the preview pane in the Playground to watch KPIs reflow without media queries.",
                  es: "Redimensiona el panel de vista previa en el Playground para ver cómo se reacomodan los KPIs sin media queries.",
                },
              },
            ],
            kpis: [
              { label: { en: "Throughput", es: "Rendimiento" }, value: "18.4k req/s", variant: "success" },
              { label: { en: "Error Rate", es: "Tasa de Error" }, value: "0.02%", variant: "accent" },
            ],
            meters: [
              { label: { en: "Memory Quota", es: "Cuota de Memoria" }, used: 64, total: 100, unit: "%", variant: "accent" },
            ],
          },
          null,
          2,
        ),
      },
    ],
  },
  {
    id: "ch-schema",
    number: "05",
    kicker: {
      en: "CHAPTER 05 // CONTRACTS, I18N & SECURITY",
      es: "CAPÍTULO 05 // CONTRATOS, I18N Y SEGURIDAD",
    },
    title: {
      en: "JSON Schema v1, Named Slots, i18n & Security",
      es: "JSON Schema v1, Slots Nombrados, i18n y Seguridad",
    },
    summary: {
      en: "Draft 2020-12 schemas, declarative slot identifiers, bilingual LocalizedText resolution, and XSS-safe URL allowlists.",
      es: "Esquemas Draft 2020-12, identificadores declarativos de slots, resolución bilingüe LocalizedText y listas blancas de URLs anti-XSS.",
    },
    keywords: "schema v1 slots localizedtext i18n security sanitizeUrl xss allowlist contratos seguridad",
    blocks: [
      {
        type: "list",
        items: [
          {
            en: "Live Schemas: /schemas/v1/card.schema.json and /schemas/v1/deck.schema.json (strict additionalProperties: false typo protection).",
            es: "Esquemas en Vivo: /schemas/v1/card.schema.json y /schemas/v1/deck.schema.json (protección estricta contra errores tipográficos con additionalProperties: false).",
          },
          {
            en: "Named Slots: declare header-actions, body-inject, footer, or map-canvas (map archetype only) in JSON and mount custom DOM nodes or callbacks via mountCard(..., { slots }).",
            es: "Slots Nombrados: declara header-actions, body-inject, footer o map-canvas (solo arquetipo map) en JSON y monta nodos DOM o callbacks propios vía mountCard(..., { slots }).",
          },
          {
            en: "Bilingual i18n: any human-facing field accepts either a plain string or a LocalizedTextMap ({ en, es }); resolveLocalizedText() resolves deterministically with fallback.",
            es: "i18n Bilingüe: cualquier campo visible acepta un string plano o un LocalizedTextMap ({ en, es }); resolveLocalizedText() resuelve de forma determinista con respaldo.",
          },
          {
            en: "Zero-XSS Security: @cards/vanilla builds DOM nodes strictly via createElement and textContent (zero raw HTML injection sinks); sanitizeUrl() enforces strict link, media, and embed allowlists and rejects javascript:, vbscript:, and unsafe data: payloads.",
            es: "Seguridad Cero-XSS: @cards/vanilla construye nodos DOM estrictamente con createElement y textContent (cero inyección de HTML crudo); sanitizeUrl() aplica listas blancas estrictas para link, media y embed rechazando javascript:, vbscript: y data: inseguros.",
          },
        ],
      },
      {
        type: "code",
        id: "schema-dossier-slots-json",
        language: "json",
        label: {
          en: "Bilingual Dossier Card with Named Slot — Open in Playground",
          es: "Tarjeta Dossier Bilingüe con Slot Nombrado — Abrir en Playground",
        },
        playgroundSpec: "card",
        code: JSON.stringify(
          {
            $schema: "https://cards.ronet.site/schemas/v1/card.schema.json",
            id: "manual-security-dossier",
            type: "dossier",
            header: {
              kicker: { en: "SECURITY // CONTRACT", es: "SEGURIDAD // CONTRATO" },
              title: { en: "Sanitized DOM Pipeline", es: "Pipeline DOM Sanitizado" },
            },
            slots: {
              "header-actions": "security-help-trigger",
            },
            fields: [
              { key: { en: "DOM Sinks", es: "Sinks DOM" }, value: "createElement + textContent" },
              { key: { en: "URL Policy", es: "Política URL" }, value: "https / relative allowlist" },
            ],
          },
          null,
          2,
        ),
      },
    ],
  },
  {
    id: "ch-primitives",
    number: "06",
    kicker: {
      en: "CHAPTER 06 // RUNTIME CONTROLLERS (9.93 KB GZIPPED)",
      es: "CAPÍTULO 06 // CONTROLADORES DE RUNTIME (9.93 KB GZIP)",
    },
    title: {
      en: "Context-Aware Primitives & @cards/vanilla/extended",
      es: "Primitivas Conscientes del Contexto y @cards/vanilla/extended",
    },
    summary: {
      en: "Six core controllers inside a verified < 10 KB gzipped budget, plus tree-shakable tabs, combobox, and toast controllers under @cards/vanilla/extended.",
      es: "Seis controladores base dentro de un presupuesto verificado < 10 KB gzip, más controladores tree-shakable de pestañas, combobox y toasts en @cards/vanilla/extended.",
    },
    keywords: "primitives overlay scroll-spy auto-collapse tooltip list-filter preferences extended attachTabs attachCombobox createToastManager modal bottom sheet dropzone composer primitivas",
    blocks: [
      {
        type: "table",
        headers: [
          { en: "Primitive", es: "Primitiva" },
          { en: "Responsibility", es: "Responsabilidad" },
          { en: "Key Safeguard", es: "Salvaguarda Clave" },
        ],
        rows: [
          [
            { en: "createOverlayController()", es: "createOverlayController()" },
            { en: "Card expand dialog + gallery lightbox", es: "Diálogo de expansión + lightbox de galería" },
            { en: "Background inert isolation + focus restore", es: "Aislamiento inert de fondo + restauración de foco" },
          ],
          [
            { en: "attachScrollSpy()", es: "attachScrollSpy()" },
            { en: "Links sticky list/calendar to primary cards", es: "Conecta lista/calendario fijo a tarjetas primarias" },
            { en: "Auto-uncollapses targets + reduced-motion scroll", es: "Descolapsa objetivos + scroll con reduced-motion" },
          ],
          [
            { en: "attachAutoCollapse()", es: "attachAutoCollapse()" },
            { en: "Fits 65/35 Viewport decks without page scroll", es: "Ajusta decks Viewport 65/35 sin scroll de página" },
            { en: "Priority order (low -> normal) + 24px hysteresis", es: "Orden por prioridad (low -> normal) + histéresis 24px" },
          ],
          [
            { en: "attachTooltip()", es: "attachTooltip()" },
            { en: "Contextual help triggers", es: "Disparadores de ayuda contextual" },
            { en: "iOS touch-safe + Escape/outside dismiss", es: "Seguro para toque en iOS + cierre con Escape/fuera" },
          ],
          [
            { en: "attachListFilter()", es: "attachListFilter()" },
            { en: "Instant client-side .cards-list search", es: "Búsqueda instantánea en .cards-list" },
            { en: "Accent-insensitive Unicode NFD matching", es: "Coincidencia Unicode NFD insensible a acentos" },
          ],
          [
            { en: "createCardsPreferences()", es: "createCardsPreferences()" },
            { en: "Persists canvas, theme, accent, density", es: "Persiste lienzo, tema, acento y densidad" },
            { en: "Private-browsing safe localStorage wrapper", es: "Wrapper seguro para navegación privada" },
          ],
        ],
      },
      {
        type: "table",
        headers: [
          { en: "@cards/vanilla/extended Export", es: "Export de @cards/vanilla/extended" },
          { en: "Target Controls", es: "Controles Objetivo" },
          { en: "Accessibility & Teardown Contract", es: "Contrato de Accesibilidad y Limpieza" },
        ],
        rows: [
          [
            { en: "attachTabs(root, opts)", es: "attachTabs(root, opts)" },
            { en: ".cards-tabs, .cards-tabs__tab, .cards-tabs__panel", es: ".cards-tabs, .cards-tabs__tab, .cards-tabs__panel" },
            {
              en: "Roving tabindex, ArrowLeft/ArrowRight/Home/End navigation, ARIA panel wiring, and full destroy().",
              es: "Tabindex rotativo, navegación ArrowLeft/ArrowRight/Home/End, enlace ARIA de paneles y destroy() completo.",
            },
          ],
          [
            { en: "attachCombobox(root, opts)", es: "attachCombobox(root, opts)" },
            { en: ".cards-combobox, .cards-combobox__listbox", es: ".cards-combobox, .cards-combobox__listbox" },
            {
              en: "Accent-insensitive Unicode NFD search via normalizeQuery(), aria-activedescendant, Escape restore, and outside-click close.",
              es: "Búsqueda Unicode NFD insensible a acentos vía normalizeQuery(), aria-activedescendant, restauración con Escape y cierre externo.",
            },
          ],
          [
            { en: "createToastManager(opts)", es: "createToastManager(opts)" },
            { en: ".cards-toast-region, .cards-toast", es: ".cards-toast-region, .cards-toast" },
            {
              en: "Safe DOM queue (createElement/textContent) with polite/assertive live roles, hover/focus timer pause, maxVisible eviction, and destroy().",
              es: "Cola DOM segura (createElement/textContent) con roles polite/assertive, pausa por hover/foco, límite maxVisible y destroy().",
            },
          ],
          [
            { en: "attachDropzone(root, opts)", es: "attachDropzone(root, opts)" },
            { en: "File Dropzone (.cards-dropzone)", es: "Zona para soltar archivos (.cards-dropzone)" },
            {
              en: "Pair a native file input with dropped-file validation. Use accept, maxSizeBytes, and maxFiles and handle accepted and rejected files in the host. Destroy the handle when the form unmounts.",
              es: "Combina un selector de archivos nativo con validación al soltar. Usa accept, maxSizeBytes y maxFiles y gestiona los archivos aceptados y rechazados en la aplicación. Destruye el controlador al desmontar el formulario.",
            },
          ],
        ],
      },
      {
        type: "callout",
        variant: "success",
        title: {
          en: "Verified Core Budget: < 10 KB Gzipped (Extended Decoupled)",
          es: "Presupuesto Base Verificado: < 10 KB Gzip (Extended Desacoplado)",
        },
        body: {
          en: "The core @cards/vanilla/min ESM bundle stays below 10,240 bytes gzipped. Import table, media, and stream renderers from @cards/vanilla/extended.",
          es: "El paquete ESM base @cards/vanilla/min se mantiene por debajo de 10,240 bytes gzip. Importa los renderizadores de tabla, medios y flujo desde @cards/vanilla/extended.",
        },
      },
      {
        type: "list",
        items: [
          {
            en: "Form Modal / Bottom Sheet (.cards-modal). Use CardsModal in React or a native dialog opened with showModal() in Vanilla. Keep the header and footer sticky around .cards-modal__body. Below 640px, the panel anchors to the bottom. Give it an accessible name and restore focus to its trigger on dismissal.",
            es: "Modal de formulario / panel inferior (.cards-modal). Usa CardsModal en React o un diálogo nativo abierto con showModal() en Vanilla. Mantén fijos el encabezado y el pie alrededor de .cards-modal__body. Por debajo de 640px, el panel se ancla abajo. Dale un nombre accesible y devuelve el foco al botón de apertura al cerrar.",
          },
          {
            en: "Stream / Composer. Pass onSubmit to mountStreamCard() to handle local input. Enter submits, Shift+Enter adds a line, and Enter during IME composition stays with the input method.",
            es: "Flujo / compositor. Pasa onSubmit a mountStreamCard() para gestionar la entrada local. Enter envía, Mayús+Enter añade una línea y Enter durante la composición IME queda bajo el control del método de entrada.",
          },
        ],
      },
    ],
  },
  {
    id: "ch-recipes",
    number: "07",
    kicker: {
      en: "CHAPTER 07 // REACT 19, NEXT.JS 16 SSR & PRODUCTION RECIPES",
      es: "CAPÍTULO 07 // REACT 19, NEXT.JS 16 SSR Y RECETAS DE PRODUCCIÓN",
    },
    title: {
      en: "React 19 / Next.js 16 SSR, Hooks & Governance",
      es: "React 19 / Next.js 16 SSR, Hooks y Gobernanza",
    },
    summary: {
      en: "Official @cards/react SSR guide: zero-FOUC getCardsRootAttributes(), composable primitives, <CardView>/<DeckView> ReactNode slots, <CardsOverlay> createPortal, hooks, Leaflet slots, and SemVer.",
      es: "Guía oficial SSR de @cards/react: getCardsRootAttributes() sin FOUC, primitivas componibles, slots ReactNode en <CardView>/<DeckView>, <CardsOverlay> createPortal, hooks, Leaflet y SemVer.",
    },
    keywords: "recipes react 19 nextjs 16 ssr getCardsRootAttributes zero fouc CardView DeckView CardsOverlay createPortal hooks useCardsOverlay useScrollSpy useAutoCollapse useCardsTooltip useTransientSlot useCardsToast leaflet maplibre tarball semver incremental migration migración recetas",
    blocks: [
      {
        type: "paragraph",
        text: {
          en: "@cards/react ships as a first-class, SSR-safe React 19 / Next.js 16 adapter with react and react-dom (>= 19.0.0) strictly as peer dependencies. Import getCardsRootAttributes from @cards/react/ssr inside Server Components to hydrate exact data-cards-* attributes on <html> with zero FOUC, and compose either native JSX primitives or JSON-driven <CardView>/<DeckView> components.",
          es: "@cards/react es el adaptador oficial para React 19 / Next.js 16 compatible con SSR, con react y react-dom (>= 19.0.0) estrictamente como peer dependencies. Importa getCardsRootAttributes desde @cards/react/ssr en Server Components para hidratar los atributos data-cards-* exactos en <html> sin FOUC, y compone tanto primitivas JSX como <CardView>/<DeckView> guiados por JSON.",
        },
      },
      {
        type: "callout",
        variant: "info",
        title: { en: "Incremental Migration Guide", es: "Guía de migración gradual" },
        body: {
          en: "Install the matching v1.2.0 tarballs from Quickstart. Migrate one surface at a time and check its behavior in both themes and at narrow widths.",
          es: "Instala los tarballs de la misma versión v1.2.0 desde Inicio rápido. Migra una superficie a la vez y comprueba su comportamiento en ambos temas y en anchuras reducidas.",
        },
      },
      {
        type: "list",
        items: [
          {
            en: "Vanilla static sites. Load cards.css, apply the root data-cards-* attributes, and add .cards-surface to existing cards. Validate each JSON spec before mounting. For table, media, and stream, call mountExtendedCard() directly or pass it as the mountCard option to mountDeck().",
            es: "Sitios estáticos con Vanilla. Carga cards.css, aplica los atributos data-cards-* en la raíz y añade .cards-surface a las tarjetas existentes. Valida cada especificación JSON antes de montarla. Para tabla, medios y flujo, llama a mountExtendedCard() o pásala en la opción mountCard de mountDeck().",
          },
          {
            en: "Next.js / React 19. Import @cards/css once in the root layout and apply getCardsRootAttributes() from @cards/react/ssr on the server. Replace individual surfaces with CardView or DeckView. Keep modal, dropzone, and composer callbacks in client components.",
            es: "Next.js / React 19. Importa @cards/css una vez en el layout raíz y aplica getCardsRootAttributes() de @cards/react/ssr en el servidor. Sustituye cada superficie con CardView o DeckView. Mantén las funciones del modal, la zona de archivos y el compositor en componentes cliente.",
          },
        ],
      },
      {
        type: "code",
        id: "recipe-nextjs-ssr-fouc",
        language: "tsx",
        label: {
          en: "Next.js 16 App Router — Zero-FOUC Cookie Pattern (getCardsRootAttributes)",
          es: "Next.js 16 App Router — Patrón de Cookies Cero-FOUC (getCardsRootAttributes)",
        },
        code: `// app/layout.tsx (React Server Component)
import "@cards/css";
import { cookies } from "next/headers";
import { getCardsRootAttributes } from "@cards/react/ssr";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const rootAttrs = getCardsRootAttributes({
    theme: cookieStore.get("cards-theme")?.value,
    accent: cookieStore.get("cards-accent")?.value,
    density: cookieStore.get("cards-density")?.value,
    canvas: cookieStore.get("cards-canvas")?.value,
    locale: cookieStore.get("cards-locale")?.value,
    defaults: { theme: "dark", accent: "transit", density: "comfortable", canvas: "fluid", locale: "es" },
    allowedLocales: ["en", "es"],
  });

  return (
    <html {...rootAttrs}>
      <body className="cards-page">{children}</body>
    </html>
  );
}`,
      },
      {
        type: "code",
        id: "recipe-react-primitives-overlay",
        language: "tsx",
        label: {
          en: "React 19 — Composable Primitives, <CardView>/<DeckView> ReactNode Slots & <CardsOverlay>",
          es: "React 19 — Primitivas Componibles, Slots ReactNode en <CardView>/<DeckView> y <CardsOverlay>",
        },
        code: `"use client";
import { useRef } from "react";
import {
  CardsWorkspace,
  CardsWorkspacePrimary,
  CardsWorkspaceSecondary,
  CardsStack,
  CardView,
  CardsOverlay,
  CardsToastRegion,
  useCardsOverlay,
  useCardsToast,
} from "@cards/react";
import type { CardSpec } from "@cards/core";

export function TransitCockpit({ mapSpec }: { mapSpec: CardSpec }) {
  const appRef = useRef<HTMLDivElement | null>(null);
  const overlay = useCardsOverlay();
  const toast = useCardsToast({ defaultDurationMs: 5000 });

  return (
    <div ref={appRef}>
      <CardsWorkspace>
        <CardsWorkspacePrimary>
          <CardView
            spec={mapSpec}
            locale="es"
            slots={{
              "header-actions": (
                <button
                  type="button"
                  className="cards-button cards-button--sm"
                  onClick={() => toast.push({ title: "GPS", message: "Calibrated.", variant: "success" })}
                >
                  Sync
                </button>
              ),
              "map-canvas": <div className="my-leaflet-host" />,
            }}
            onAction={(event) => {
              if (event.type === "expand") overlay.open({ title: mapSpec.id, payload: mapSpec });
            }}
          />
        </CardsWorkspacePrimary>
        <CardsWorkspaceSecondary>
          <CardsStack />
        </CardsWorkspaceSecondary>
      </CardsWorkspace>

      {/* createPortal modal with inert background isolation and focus restoration */}
      <CardsOverlay
        open={overlay.isOpen}
        onClose={overlay.close}
        title={overlay.state.title}
        backgroundRoot={appRef}
      >
        <CardView spec={mapSpec} locale="es" />
      </CardsOverlay>
      <CardsToastRegion toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  );
}`,
      },
      {
        type: "table",
        headers: [
          { en: "@cards/react Hook / Primitive", es: "Hook / Primitiva de @cards/react" },
          { en: "Purpose", es: "Propósito" },
          { en: "SSR & Accessibility Safeguard", es: "Salvaguarda SSR y Accesibilidad" },
        ],
        rows: [
          [
            { en: "getCardsRootAttributes()", es: "getCardsRootAttributes()" },
            { en: "Maps cookies/defaults to data-cards-* and lang props", es: "Mapea cookies/defaults a props data-cards-* y lang" },
            { en: "Pure server-safe function via @cards/react/ssr (zero FOUC)", es: "Función pura en servidor vía @cards/react/ssr (cero FOUC)" },
          ],
          [
            { en: "CardsWorkspace / CardsBento / CardsStack / CardsCard", es: "CardsWorkspace / CardsBento / CardsStack / CardsCard" },
            { en: "Composable layout & surface JSX primitives + 8 archetype components", es: "Primitivas JSX de layout y superficie + 8 arquetipos" },
            { en: "Clean semantic HTML rendered identically on server and client", es: "HTML semántico limpio renderizado igual en servidor y cliente" },
          ],
          [
            { en: "<CardView> / <DeckView>", es: "<CardView> / <DeckView>" },
            { en: "JSON-driven rendering with ReactNode slots & typed onAction", es: "Render guiado por JSON con slots ReactNode y onAction tipado" },
            { en: "assertCardSpec()/sanitizeUrl() enforcement with safe JSX rendering", es: "Validación assertCardSpec()/sanitizeUrl() con renderizado JSX seguro" },
          ],
          [
            { en: "<CardsOverlay> / <CardsLightbox>", es: "<CardsOverlay> / <CardsLightbox>" },
            { en: "createPortal modal dialogs and gallery lightbox", es: "Diálogos modales createPortal y lightbox de galería" },
            { en: "useSyncExternalStore hydration guard, inert lock, Escape & focus restore", es: "Guarda de hidratación useSyncExternalStore, bloqueo inert, Escape y foco" },
          ],
          [
            { en: "useCardsOverlay / useScrollSpy / useAutoCollapse", es: "useCardsOverlay / useScrollSpy / useAutoCollapse" },
            { en: "Modal state, IntersectionObserver rail sync, Viewport priority collapse", es: "Estado modal, sincronización de riel y colapso por prioridad en Viewport" },
            { en: "Effect-gated DOM APIs + shared @cards/core planner", es: "APIs DOM protegidas en effects + planificador compartido en @cards/core" },
          ],
          [
            { en: "useCardsTooltip / useTransientSlot / useCardsToast", es: "useCardsTooltip / useTransientSlot / useCardsToast" },
            { en: "Hover/tap tooltips, timed transient UI banners, toast queue state", es: "Tooltips hover/toque, banners transitorios y cola de toasts" },
            { en: "iOS tap-safe, Escape/outside dismiss, automatic timer cleanup", es: "Seguro para toque en iOS, cierre Escape/externo y limpieza de timers" },
          ],
          [
            { en: "CardsTabs / CardsCombobox / CardsSlider / CardsSwitch / CardsCheckbox / CardsSelect / CardsToolbar", es: "CardsTabs / CardsCombobox / CardsSlider / CardsSwitch / CardsCheckbox / CardsSelect / CardsToolbar" },
            { en: "Accessible v1.1.0 form, navigation, and mobile PWA controls", es: "Controles accesibles v1.1.0 de formulario, navegación y PWA móvil" },
            { en: "Accent-insensitive search, tabular-nums, keyboard arrows, >= 44px touch", es: "Búsqueda sin acentos, tabular-nums, flechas de teclado y toque >= 44px" },
          ],
        ],
      },
      {
        type: "code",
        id: "recipe-leaflet-slot",
        language: "ts",
        label: {
          en: "Vanilla Recipe — Injecting Leaflet / MapLibre via map-canvas Named Slot",
          es: "Receta Vanilla — Inyección de Leaflet / MapLibre vía Slot Nombrado map-canvas",
        },
        code: `import L from "leaflet";
import { mountCard } from "@cards/vanilla";
import { attachMapCooperativeZoom } from "@cards/vanilla/extended";
import type { MapCardSpec } from "@cards/core";

const mapSpec: MapCardSpec = {
  id: "hub-map",
  type: "map",
  header: { title: { en: "Simulated transit hub", es: "Nodo de tránsito simulado" } },
  slots: { "map-canvas": "live-leaflet-map" },
  place: { en: "Central Station", es: "Estación Central" },
  lat: 0.12,
  lng: -0.24,
};

const card = mountCard(container, mapSpec, {
  slots: {
    "map-canvas": (slotHost) => {
      const map = L.map(slotHost, { scrollWheelZoom: false }).setView([mapSpec.lat, mapSpec.lng], 13);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);
      const zoom = attachMapCooperativeZoom(slotHost, { map, locale: "en" });
      // Returned cleanup runs automatically on card.update() or card.destroy()
      return () => {
        zoom.destroy();
        map.remove();
      };
    },
  },
});`,
      },
      {
        type: "code",
        id: "recipe-map-slot-json",
        language: "json",
        label: {
          en: "Map CardSpec with map-canvas Slot — Open in Playground",
          es: "Map CardSpec con Slot map-canvas — Abrir en Playground",
        },
        playgroundSpec: "card",
        code: JSON.stringify(
          {
            $schema: "https://cards.ronet.site/schemas/v1/card.schema.json",
            id: "manual-map-recipe",
            type: "map",
            header: {
              kicker: { en: "RECIPE B // MAP-CANVAS SLOT", es: "RECETA B // SLOT MAP-CANVAS" },
              title: { en: "Simulated transit hub", es: "Nodo de tránsito simulado" },
            },
            slots: { "map-canvas": "live-leaflet-map" },
            place: { en: "Central Interchange", es: "Intercambiador Central" },
            lat: 0.12,
            lng: -0.24,
            waypoints: [
              {
                id: "wp-central",
                label: { en: "Central Station", es: "Estación Central" },
                lat: 0.12,
                lng: -0.24,
              },
              {
                id: "wp-relay",
                label: { en: "Relay Station", es: "Estación Relevo" },
                lat: 0.18,
                lng: -0.16,
              },
            ],
          },
          null,
          2,
        ),
      },
      {
        type: "list",
        items: [
          {
            en: "Accessibility Checklist: full keyboard navigation, inert background locking on modals, prefers-reduced-motion compliance, and >= 44px touch targets on mobile/coarse pointers.",
            es: "Lista de Accesibilidad: navegación completa por teclado, bloqueo inert del fondo en modales, cumplimiento de prefers-reduced-motion y áreas táctiles >= 44px en dispositivos móviles.",
          },
          {
            en: "Synchronized SemVer Policy: @cards/css, @cards/core, @cards/vanilla, @cards/react, and @cards/docs share one locked version (1.2.0), enforced automatically by pnpm check.",
            es: "Política SemVer Sincronizada: @cards/css, @cards/core, @cards/vanilla, @cards/react y @cards/docs comparten una única versión bloqueada (1.2.0), validada automáticamente por pnpm check.",
          },
          {
            en: "Contributor Gate: run pnpm check (hygiene, SemVer parity, typecheck, unit tests, bundle budget, and production build) and confirm exit code 0 before opening any Pull Request.",
            es: "Compuerta de Contribución: ejecuta pnpm check (higiene, paridad SemVer, typecheck, pruebas unitarias, presupuesto de paquete y build de producción) y confirma código de salida 0 antes de abrir cualquier Pull Request.",
          },
        ],
      },
    ],
  },
];

export function getManualUiCopy(locale: CatalogLocale): ManualUiCopy {
  return MANUAL_UI_COPY[locale];
}
