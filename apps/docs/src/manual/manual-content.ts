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
      "Seven concise chapters covering CSS-first layers, spatial laws, all 8 archetypes, JSON Schema v1 contracts, context-aware Vanilla primitives, and production integration recipes.",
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
      "Siete capítulos concisos sobre capas CSS-first, leyes espaciales, los 8 arquetipos, contratos JSON Schema v1, primitivas Vanilla conscientes del contexto y recetas de integración en producción.",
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
      en: "CHAPTER 01 // INSTALLATION & TWO ADOPTION PATHS",
      es: "CAPÍTULO 01 // INSTALACIÓN Y DOS RUTAS DE ADOPCIÓN",
    },
    title: {
      en: "Quickstart",
      es: "Inicio Rápido",
    },
    summary: {
      en: "Adopt C.A.R.D.S. with pure CSS classes (Path A) or deterministic JSON-driven rendering via @cards/vanilla (Path B).",
      es: "Adopta C.A.R.D.S. con clases CSS puras (Ruta A) o renderizado determinista guiado por JSON con @cards/vanilla (Ruta B).",
    },
    keywords: "quickstart install css vanilla mountCard mountDeck inicio rapido instalacion",
    blocks: [
      {
        type: "paragraph",
        text: {
          en: "C.A.R.D.S. is modular by design. Use @cards/css alone when your backend or static site generator already emits semantic HTML, or pair it with @cards/vanilla (9.93 KB gzipped) to mount schema-validated JSON specs directly into any DOM container.",
          es: "C.A.R.D.S. es modular por diseño. Usa @cards/css en solitario cuando tu backend o generador estático ya emite HTML semántico, o combínalo con @cards/vanilla (9.93 KB comprimido con gzip) para montar especificaciones JSON validadas directamente en cualquier contenedor DOM.",
        },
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
  schemaVersion: "1.0",
  id: "quick-hero",
  archetype: "hero",
  title: { en: "C.A.R.D.S. Runtime", es: "Runtime C.A.R.D.S." },
  summary: {
    en: "Mounted safely with createElement and textContent.",
    es: "Montado de forma segura con createElement y textContent.",
  },
  body: {
    headline: { en: "Context-Aware UI", es: "Interfaz Consciente del Contexto" },
    lead: {
      en: "Responsive by container inline size (cqi), never locked to a framework.",
      es: "Responsivo por ancho del contenedor (cqi), sin atarse a ningún framework.",
    },
    emblem: { kind: "monogram", value: "CS" },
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
              badge: { label: "v1.0.0-rc.1", variant: "accent" },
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
      en: "Archetypes (8) & Micro-Primitives (3)",
      es: "Arquetipos (8) y Micro-Primitivas (3)",
    },
    summary: {
      en: "Compact reference for all 8 card archetypes and the 3 shared micro-primitives available inside any card.",
      es: "Referencia compacta de los 8 arquetipos de tarjeta y las 3 micro-primitivas compartidas disponibles en cualquier tarjeta.",
    },
    keywords: "archetypes hero telemetry dossier list step gallery map calendar callout meta-strip note arquetipos",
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
      en: "Context-Aware Primitives (@cards/vanilla)",
      es: "Primitivas Conscientes del Contexto (@cards/vanilla)",
    },
    summary: {
      en: "Six composable, zero-dependency controllers inside a verified 9.93 KB gzipped budget.",
      es: "Seis controladores componibles y sin dependencias dentro de un presupuesto verificado de 9.93 KB comprimido con gzip.",
    },
    keywords: "primitives overlay scroll-spy auto-collapse tooltip list-filter preferences 9.93 kb gzipped primitivas",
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
        type: "callout",
        variant: "success",
        title: {
          en: "Verified Bundle Budget: 9.93 KB Gzipped",
          es: "Presupuesto de Paquete Verificado: 9.93 KB Gzip",
        },
        body: {
          en: "The complete @cards/vanilla/min ESM bundle (all 8 archetypes + all 6 context-aware primitives) weighs 10,171 bytes gzipped (9.93 KB) against the strict 10 KB CI budget.",
          es: "El paquete ESM completo @cards/vanilla/min (los 8 arquetipos + las 6 primitivas conscientes del contexto) pesa 10,171 bytes comprimido con gzip (9.93 KB) frente al presupuesto estricto de 10 KB en CI.",
        },
      },
    ],
  },
  {
    id: "ch-recipes",
    number: "07",
    kicker: {
      en: "CHAPTER 07 // PRODUCTION RECIPES & GOVERNANCE",
      es: "CAPÍTULO 07 // RECETAS DE PRODUCCIÓN Y GOBERNANZA",
    },
    title: {
      en: "Integration Recipes, Accessibility & SemVer",
      es: "Recetas de Integración, Accesibilidad y SemVer",
    },
    summary: {
      en: "Mount C.A.R.D.S. cleanly inside React/Next.js, inject Leaflet/MapLibre into map-canvas slots, and follow the WCAG + SemVer contributor contract.",
      es: "Monta C.A.R.D.S. limpiamente en React/Next.js, inyecta Leaflet/MapLibre en slots map-canvas y sigue el contrato WCAG + SemVer.",
    },
    keywords: "recipes react nextjs useEffect leaflet maplibre map-canvas accessibility a11y semver pnpm check recetas",
    blocks: [
      {
        type: "code",
        id: "recipe-react-nextjs",
        language: "tsx",
        label: {
          en: "Recipe A — Mounting mountDeck() inside React / Next.js",
          es: "Receta A — Montaje de mountDeck() en React / Next.js",
        },
        code: `import { useEffect, useRef } from "react";
import "@cards/css";
import { mountDeck, createOverlayController } from "@cards/vanilla";
import type { DeckSpec } from "@cards/core";

export function CardsWorkspace({ spec, locale }: { spec: DeckSpec; locale: "en" | "es" }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const overlay = createOverlayController({ backgroundRoot: host });
    const deck = mountDeck(host, spec, {
      locale,
      fallbackLocale: "en",
      onAction: (event) => {
        overlay.handleAction(event, deck.element);
      },
    });

    return () => {
      deck.destroy();
      overlay.destroy();
    };
  }, [spec, locale]);

  return <div ref={hostRef} />;
}`,
      },
      {
        type: "code",
        id: "recipe-leaflet-slot",
        language: "ts",
        label: {
          en: "Recipe B — Injecting Leaflet / MapLibre via map-canvas Named Slot",
          es: "Receta B — Inyección de Leaflet / MapLibre vía Slot Nombrado map-canvas",
        },
        code: `import L from "leaflet";
import { mountCard } from "@cards/vanilla";
import type { MapCardSpec } from "@cards/core";

const mapSpec: MapCardSpec = {
  schemaVersion: "1.0",
  id: "hub-map",
  archetype: "map",
  title: "Transit Hub",
  slots: { "map-canvas": "live-leaflet-map" },
  body: {
    placeName: "Central Station",
    coords: { lat: 40.4168, lng: -3.7038 },
  },
};

const card = mountCard(container, mapSpec, {
  slots: {
    "map-canvas": (slotHost) => {
      const map = L.map(slotHost).setView([40.4168, -3.7038], 13);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);
      // Returned cleanup runs automatically on card.update() or card.destroy()
      return () => map.remove();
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
              title: { en: "Madrid Transit Hub", es: "Nodo de Tránsito Madrid" },
            },
            slots: { "map-canvas": "live-leaflet-map" },
            place: { en: "Puerta del Sol — Central Interchange", es: "Puerta del Sol — Intercambiador Central" },
            lat: 40.4168,
            lng: -3.7038,
            waypoints: [
              {
                id: "wp-sol",
                label: { en: "Sol Hub", es: "Estación Sol" },
                lat: 40.4168,
                lng: -3.7038,
              },
              {
                id: "wp-atocha",
                label: { en: "Atocha Rail", es: "Estación Atocha" },
                lat: 40.4065,
                lng: -3.6909,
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
            en: "Synchronized SemVer Policy: @cards/css, @cards/core, @cards/vanilla, and @cards/docs share one locked version (currently 1.0.0-rc.1), enforced automatically by pnpm check.",
            es: "Política SemVer Sincronizada: @cards/css, @cards/core, @cards/vanilla y @cards/docs comparten una única versión bloqueada (actualmente 1.0.0-rc.1), validada automáticamente por pnpm check.",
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
