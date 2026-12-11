# C.A.R.D.S.

**Context-Aware Responsive Design System** — *Mythic Signal 02*

`v1.1.0-alpha.1` | `9.93 KB gzipped (@cards/vanilla/min)` | `Zero Runtime Dependencies` | `EN` / [Español (README.es.md)](./README.es.md)

[Live Catalog](https://cards.ronet.site/#catalog) | [JSON Playground](https://cards.ronet.site/#playground) | [Open-Source Manual](https://cards.ronet.site/#manual) | [Card Schema v1](https://cards.ronet.site/schemas/v1/card.schema.json) | [Deck Schema v1](https://cards.ronet.site/schemas/v1/deck.schema.json)

---

C.A.R.D.S. is a **CSS-first**, **JSON Schema-driven**, **Vanilla-first** design system for adaptive card interfaces that respond to their container's inline size (`cqi`) rather than viewport breakpoints alone.

## Architecture

```text
+-----------------------------------------------------------------------+
|  JSON Spec (CardSpec / DeckSpec)  <-- Draft 2020-12 Schemas (v1)      |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|  @cards/core    Zero-dep TypeScript contracts, validator, i18n, XSS   |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|  @cards/vanilla 9.93 KB gzipped safe DOM renderer + 6 primitives      |
|                 (Overlay, Scroll-Spy, Auto-Collapse, Tooltip, Filter) |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|  @cards/css     5 explicit @layer cascade, Mythic Signal 02 tokens,   |
|                 Dark/Light + Signal/Transit/Monochrome, @container    |
+-----------------------------------------------------------------------+
```

## Monorepo Workspaces

| Workspace | Package | Version | Role |
| --- | --- | --- | --- |
| `packages/css` | `@cards/css` | `1.1.0-alpha.1` | Mythic Signal 02 tokens, 5 `@layer` cascade, Container Query layouts |
| `packages/core` | `@cards/core` | `1.1.0-alpha.1` | Zero-dep TypeScript contracts, JSON Schema v1, runtime validator, URL sanitizer |
| `packages/vanilla` | `@cards/vanilla` | `1.1.0-alpha.1` | Safe DOM renderer (`mountCard`/`mountDeck`) + 6 context-aware primitives (9.93 KB gz) + `./extended` subpath |
| `packages/react` | `@cards/react` | `1.1.0-alpha.1` | SSR-safe React 19 adapter scaffold (`react`/`react-dom` >= 19 peer dependencies) |
| `apps/docs` | `@cards/docs` | `1.1.0-alpha.1` | Bilingual Catalog, Live JSON Playground, and 7-Chapter Manual (`cards.ronet.site`) |

## The 8 Card Archetypes & 3 Micro-Primitives

| Archetype | Primary Purpose | Container Adaptation (`@container cards-surface`) |
| --- | --- | --- |
| `hero` | Identity banner, monogram/image emblem, lead copy | Stacked `< 26rem`, asymmetric split `>= 26rem` |
| `telemetry` | KPIs, tabular-nums quota meters, service health grids | Auto-fit KPI columns + meter bars |
| `dossier` | Key-value specs, tags, structured editorial prose | 1 column `< 26rem`, 2-column grid `>= 26rem` |
| `list` | Filterable index, scroll-spy rail, dense interactive rows | 44px touch-safe rows with trailing badges |
| `step` | Guided workflows, route choices, sequential instructions | Horizontal choice strip on wide containers |
| `gallery` | Media plates with built-in accessible lightbox | 1 col `< 22rem`, 2 cols `>= 22rem`, 3 cols `>= 40rem` |
| `map` | Coordinates, waypoints, iframe or `map-canvas` SDK slot | Adaptive frame + interactive waypoint chips |
| `calendar` | 7-column date matrix with semantic day states | Zero-overflow `min-width: 0` grid + legend |

Shared micro-primitives available in any card: **Callout** (`.cards-callout`), **Meta Strip** (`.cards-meta-strip`), and **Note** (`.cards-note`).

## Two-Path Quickstart

### Path A — CSS-Only (Zero JavaScript)

```html
<html lang="en" data-cards-theme="dark" data-cards-accent="signal" data-cards-canvas="contained">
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
</html>
```

### Path B — JSON Spec + `@cards/vanilla`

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

const handle = mountCard(document.getElementById("app")!, spec, { locale: "en" });
```

## Local Development & Verification

Requirements: Node.js 22+ and pnpm 10+.

```bash
pnpm install
pnpm check
```

Run the local documentation site (Catalog, Playground, and Manual):

```bash
pnpm --filter @cards/docs dev
```

`pnpm check` enforces UTF-8/no-emoji hygiene, synchronized SemVer parity (`1.1.0-alpha.1`), TypeScript strict typechecking, unit/parity tests, the 10 KB gzipped bundle budget, and production builds across all workspaces.

## License

MIT. See [LICENSE](./LICENSE).
