# C.A.R.D.S.

**Context-Aware Responsive Design System** — *Mythic Signal 02*

`v1.2.1-alpha.1` | `9,949 bytes gzipped (@cards/vanilla/min)` | `React 19 SSR Adapter` | `EN` / [Español (README.es.md)](./README.es.md)

[Live Catalog](https://cards.ronet.site/#catalog) | [JSON Playground](https://cards.ronet.site/#playground) | [Open-Source Manual](https://cards.ronet.site/#manual) | [Card Schema v1](https://cards.ronet.site/schemas/v1/card.schema.json) | [Deck Schema v1](https://cards.ronet.site/schemas/v1/deck.schema.json)

---

C.A.R.D.S. is a **CSS-first**, **JSON Schema-driven**, **Vanilla & React 19** design system for adaptive card interfaces that respond to their container's inline size (`cqi`) rather than viewport breakpoints alone.

In v1.2.0, the ledger pairs tabular amounts with bulk selection, media tiles support grid and compact list layouts, and the agent stream anchors a composer under turns and grounded cards. The bilingual site showcases all 11 archetypes, file validation in a form modal, and two new Playground presets. Playwright and axe-core gate the release across four viewport sizes and both themes.

## Architecture

```text
+-----------------------------------------------------------------------+
|  JSON Spec (CardSpec / DeckSpec)  <-- Draft 2020-12 Schemas (v1)      |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|  @cards/core    Zero-dep TypeScript contracts, validator, i18n, XSS   |
+-------------------+-----------------------------------+---------------+
                    |                                   |
                    v                                   v
+-----------------------------------+ +---------------------------------+
|  @cards/vanilla                   | |  @cards/react                   |
|  Core: < 10 KB gz DOM renderer +  | |  SSR-safe React 19 / Next.js 16 |
|        6 context-aware primitives | |  adapter, getCardsRootAttributes|
|  ./extended: tabs, combobox,      | |  composable primitives, hooks,  |
|              toast manager        | |  CardView/DeckView, Overlay     |
+-------------------+---------------+ +-----------------+---------------+
                    |                                   |
                    +-----------------+-----------------+
                                      |
                                      v
+-----------------------------------------------------------------------+
|  @cards/css     5 explicit @layer cascade, Mythic Signal 02 tokens,   |
|                 Dark/Light + Signal/Transit/Monochrome, @container,   |
|                 11 archetypes + form, navigation & mobile PWA controls |
+-----------------------------------------------------------------------+
```

## Monorepo Workspaces

| Workspace | Package | Version | Role |
| --- | --- | --- | --- |
| `packages/css` | `@cards/css` | `1.2.1-alpha.1` | Mythic Signal 02 tokens, 5 `@layer` cascade, Container Query layouts, 11 archetypes, and form/navigation/PWA controls |
| `packages/core` | `@cards/core` | `1.2.1-alpha.1` | Zero-dep TypeScript contracts, JSON Schema v1, runtime validator, URL sanitizer, `normalizeQuery`, auto-collapse planner |
| `packages/vanilla` | `@cards/vanilla` | `1.2.1-alpha.1` | Safe DOM renderer (`mountCard`/`mountDeck`) + 6 core primitives (`< 10 KB` gz) + tree-shakable `@cards/vanilla/extended` subpath (`attachTabs`, `attachCombobox`, `createToastManager`, `mountExtendedCard`, `attachDropzone`, `attachMapCooperativeZoom`) |
| `packages/react` | `@cards/react` | `1.2.1-alpha.1` | SSR-safe React 19 / Next.js 16 adapter (`@cards/react/ssr`, composable primitives, `<CardView>`/`<DeckView>`, `<CardsTable>`, `<CardsModal>`, `<CardsMediaGrid>`, `<CardsStream>`, 7 hooks incl. `useMapCooperativeZoom`, accessible form/nav controls) |
| `apps/docs` | `@cards/docs` | `1.2.1-alpha.1` | Bilingual Catalog + Form Controls Lab, Live JSON Playground, and 7-Chapter Manual (`cards.ronet.site`) |

## The 11 Card Archetypes, Micro-Primitives & Controls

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
| `table` | Data table and financial ledger with bulk selection | Sticky header, expandable details, and stacked narrow rows |

| `media` | Cover art and host-controlled playback | Responsive `grid-2x2` and `list-compact` layouts |
| `stream` | Chat turns, tool status, and grounded cards | Scrollable log with an attached composer |

Shared micro-primitives available in any card: **Callout** (`.cards-callout`), **Meta Strip** (`.cards-meta-strip`), and **Note** (`.cards-note`).

Interactive form, navigation, and mobile PWA controls (`@cards/css`, `@cards/vanilla/extended`, and `@cards/react`): **Tabs** (`.cards-tabs`), **Searchable Combobox** (`.cards-combobox`), **Range Slider** (`.cards-slider`), **Switch** (`.cards-switch`), **Checkbox** (`.cards-checkbox`), **Select** (`.cards-select`), **Toast Region** (`.cards-toast-region` / `.cards-toast`), **Mobile Toolbar** (`.cards-toolbar`), **Form Modal** (`.cards-modal`), and **File Dropzone** (`.cards-dropzone`).

## Quickstart & Installation

### Install from GitHub Release Tarballs (Zero `workspace:*` Leaks)

Every GitHub Release ships self-contained `.tar.gz` bundles with resolved dependency versions, promoted `dist` exports, and `SHA256SUMS.txt`:

```bash
# React 19 / Next.js 16 projects
pnpm add \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-css-v1.2.0.tar.gz \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-core-v1.2.0.tar.gz \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-react-v1.2.0.tar.gz

# Vanilla DOM projects (core + @cards/vanilla/extended)
pnpm add \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-css-v1.2.0.tar.gz \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-core-v1.2.0.tar.gz \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-vanilla-v1.2.0.tar.gz
```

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

### Path B — JSON Spec + `@cards/vanilla` (+ `@cards/vanilla/extended`)

```ts
import "@cards/css";
import { mountCard } from "@cards/vanilla";
import { attachCombobox, attachTabs, createToastManager } from "@cards/vanilla/extended";
import type { CardSpec } from "@cards/core";

const spec: CardSpec = {
  id: "hero-01",
  type: "hero",
  emblem: { kind: "text", value: "CS" },
  header: {
    title: { en: "C.A.R.D.S.", es: "C.A.R.D.S." },
    subtitle: {
      en: "Safe DOM construction with zero innerHTML.",
      es: "Construcción DOM segura sin innerHTML.",
    },
  },
};

const handle = mountCard(document.getElementById("app")!, spec, { locale: "en" });
const toasts = createToastManager();
toasts.push({ title: "READY", message: "Extended controllers mounted.", variant: "success" });
```

### Path C — React 19 / Next.js 16 SSR (`@cards/react`)

```tsx
// app/layout.tsx (Server Component — zero-FOUC root attributes)
import "@cards/css";
import { cookies } from "next/headers";
import { getCardsRootAttributes } from "@cards/react/ssr";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  const rootAttrs = getCardsRootAttributes({
    theme: store.get("cards-theme")?.value,
    accent: store.get("cards-accent")?.value,
    density: store.get("cards-density")?.value,
    canvas: store.get("cards-canvas")?.value,
    locale: store.get("cards-locale")?.value,
    defaults: { theme: "dark", accent: "transit", canvas: "fluid", locale: "en" },
  });

  return (
    <html {...rootAttrs}>
      <body className="cards-page">{children}</body>
    </html>
  );
}
```

## Local Development & Verification

Requirements: Node.js 22+ and pnpm 10+.

```bash
pnpm install
pnpm check
pnpm test:e2e
```

Run the local documentation site (Catalog, Playground, and Manual):

```bash
pnpm --filter @cards/docs dev
```

`pnpm check` enforces UTF-8/no-emoji hygiene, synchronized SemVer parity (`1.2.1-alpha.1`), TypeScript strict typechecking, unit/parity tests, the 10 KB gzipped bundle budget, and production builds across all workspaces.

## License

MIT. See [LICENSE](./LICENSE).
