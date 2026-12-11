# C.A.R.D.S.

**Context-Aware Responsive Design System** — *Mythic Signal 02*

`v1.1.0-alpha.1` | `9.93 KB gzip (@cards/vanilla/min)` | `Cero Dependencias de Runtime` | `ES` / [English (README.md)](./README.md)

[Catálogo en Vivo](https://cards.ronet.site/#catalog) | [Playground JSON](https://cards.ronet.site/#playground) | [Manual Open-Source](https://cards.ronet.site/#manual) | [Card Schema v1](https://cards.ronet.site/schemas/v1/card.schema.json) | [Deck Schema v1](https://cards.ronet.site/schemas/v1/deck.schema.json)

---

C.A.R.D.S. es un sistema de diseño **CSS-first**, **guiado por JSON Schema** y **Vanilla-first** para interfaces de tarjetas adaptativas que responden al tamaño interno de su contenedor (`cqi`) en lugar de depender solo de breakpoints de viewport.

## Arquitectura

```text
+-----------------------------------------------------------------------+
|  JSON Spec (CardSpec / DeckSpec)  <-- Esquemas Draft 2020-12 (v1)     |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|  @cards/core    Contratos TS sin deps, validador, i18n, anti-XSS      |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|  @cards/vanilla Renderizador DOM seguro (9.93 KB gz) + 6 primitivas   |
|                 (Overlay, Scroll-Spy, Auto-Collapse, Tooltip, Filtro) |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|  @cards/css     Cascada de 5 @layer, tokens Mythic Signal 02,         |
|                 Dark/Light + Signal/Transit/Monochrome, @container    |
+-----------------------------------------------------------------------+
```

## Workspaces del Monorepo

| Workspace | Paquete | Versión | Rol |
| --- | --- | --- | --- |
| `packages/css` | `@cards/css` | `1.1.0-alpha.1` | Tokens Mythic Signal 02, cascada de 5 `@layer`, layouts con Container Queries |
| `packages/core` | `@cards/core` | `1.1.0-alpha.1` | Contratos TypeScript sin dependencias, JSON Schema v1, validador y sanitizador URL |
| `packages/vanilla` | `@cards/vanilla` | `1.1.0-alpha.1` | Renderizador DOM seguro (`mountCard`/`mountDeck`) + 6 primitivas (9.93 KB gz) + subruta `./extended` |
| `packages/react` | `@cards/react` | `1.1.0-alpha.1` | Base del adaptador React 19 compatible con SSR (`react`/`react-dom` >= 19 como peer dependencies) |
| `apps/docs` | `@cards/docs` | `1.1.0-alpha.1` | Catálogo bilingüe, Playground JSON en vivo y Manual de 7 capítulos (`cards.ronet.site`) |

## Los 8 Arquetipos de Tarjeta y 3 Micro-Primitivas

| Arquetipo | Uso Principal | Adaptación por Contenedor (`@container cards-surface`) |
| --- | --- | --- |
| `hero` | Banner de identidad, emblema monograma/imagen, bajada | Apilado `< 26rem`, dividido asimétrico `>= 26rem` |
| `telemetry` | KPIs, medidores de cuota `tabular-nums`, grillas de salud | Columnas KPI autoajustables + barras de cuota |
| `dossier` | Especificaciones clave-valor, etiquetas, prosa editorial | 1 columna `< 26rem`, grilla de 2 columnas `>= 26rem` |
| `list` | Índice filtrable, riel scroll-spy, filas densas interactivas | Filas táctiles de 44px con insignias finales |
| `step` | Flujos guiados, selección de opciones, instrucciones | Franja horizontal de opciones en contenedores anchos |
| `gallery` | Láminas multimedia con lightbox accesible integrado | 1 col `< 22rem`, 2 cols `>= 22rem`, 3 cols `>= 40rem` |
| `map` | Coordenadas, waypoints, iframe o slot `map-canvas` | Marco adaptativo + chips interactivos de waypoints |
| `calendar` | Matriz de 7 columnas con estados semánticos por día | Grilla sin desborde `min-width: 0` + leyenda |

Micro-primitivas compartidas disponibles en cualquier tarjeta: **Callout** (`.cards-callout`), **Meta Strip** (`.cards-meta-strip`) y **Note** (`.cards-note`).

## Inicio Rápido en Dos Rutas

### Ruta A — Solo CSS (Cero JavaScript)

```html
<html lang="es" data-cards-theme="dark" data-cards-accent="signal" data-cards-canvas="contained">
  <head>
    <link rel="stylesheet" href="node_modules/@cards/css/dist/cards.css" />
  </head>
  <body class="cards-page">
    <article class="cards-card cards-surface">
      <header class="cards-card__header">
        <span class="cards-card__kicker">ESTADO // NODO-01</span>
        <h2 class="cards-card__title">Telemetría del Clúster</h2>
      </header>
      <div class="cards-card__body">
        <p class="cards-prose">Superficie de tarjeta sin JS con tokens Mythic Signal 02.</p>
      </div>
    </article>
  </body>
</html>
```

### Ruta B — Especificación JSON + `@cards/vanilla`

```ts
import "@cards/css";
import { mountCard } from "@cards/vanilla";
import type { CardSpec } from "@cards/core";

const spec: CardSpec = {
  schemaVersion: "1.0",
  id: "hero-01",
  archetype: "hero",
  title: { en: "C.A.R.D.S.", es: "C.A.R.D.S." },
  body: {
    headline: { en: "Context-Aware UI", es: "Interfaz Consciente del Contexto" },
    lead: { en: "Safe DOM construction with zero innerHTML.", es: "Construcción DOM segura sin innerHTML." },
    emblem: { kind: "monogram", value: "CS" },
  },
};

const handle = mountCard(document.getElementById("app")!, spec, { locale: "es" });
```

## Desarrollo Local y Verificación

Requisitos: Node.js 22+ y pnpm 10+.

```bash
pnpm install
pnpm check
```

Ejecutar el sitio local de documentación (Catálogo, Playground y Manual):

```bash
pnpm --filter @cards/docs dev
```

`pnpm check` verifica higiene UTF-8 sin emojis, paridad SemVer sincronizada (`1.1.0-alpha.1`), tipado estricto TypeScript, pruebas unitarias y de paridad, presupuesto de paquete de 10 KB gzip y compilación de producción en todos los workspaces.

## Licencia

MIT. Ver [LICENSE](./LICENSE).
