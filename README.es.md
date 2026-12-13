# C.A.R.D.S.

**Context-Aware Responsive Design System** — *Mythic Signal 02*

`v1.2.1-alpha.1` | `9 949 bytes gzip (@cards/vanilla/min)` | `Adaptador React 19 SSR` | `ES` / [English (README.md)](./README.md)

[Catálogo en Vivo](https://cards.ronet.site/#catalog) | [Playground JSON](https://cards.ronet.site/#playground) | [Manual Open-Source](https://cards.ronet.site/#manual) | [Card Schema v1](https://cards.ronet.site/schemas/v1/card.schema.json) | [Deck Schema v1](https://cards.ronet.site/schemas/v1/deck.schema.json)

---

C.A.R.D.S. es un sistema de diseño **CSS-first**, **guiado por JSON Schema** y nativo para **Vanilla y React 19**, diseñado para interfaces de tarjetas adaptativas que responden al tamaño interno de su contenedor (`cqi`) en lugar de depender solo de breakpoints de viewport.

En v1.2.0, el registro financiero combina importes tabulares con selección masiva, los mosaicos multimedia cambian entre cuadrícula y lista compacta, y el flujo del agente ancla el compositor bajo la conversación y sus tarjetas de respaldo. El sitio bilingüe muestra los 11 arquetipos, la validación de archivos en un formulario modal y dos nuevos ejemplos del Playground. Playwright y axe-core verifican la versión en cuatro tamaños de pantalla y ambos temas.

## Arquitectura

```text
+-----------------------------------------------------------------------+
|  JSON Spec (CardSpec / DeckSpec)  <-- Esquemas Draft 2020-12 (v1)     |
+-----------------------------------+-----------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|  @cards/core    Contratos TS sin deps, validador, i18n, anti-XSS      |
+-------------------+-----------------------------------+---------------+
                    |                                   |
                    v                                   v
+-----------------------------------+ +---------------------------------+
|  @cards/vanilla                   | |  @cards/react                   |
|  Core: < 10 KB gz render DOM +    | |  Adaptador SSR React 19 /       |
|        6 primitivas de contexto   | |  Next.js 16, primitivas, hooks, |
|  ./extended: tabs, combobox,      | |  getCardsRootAttributes,        |
|              gestor de toasts     | |  CardView/DeckView, Overlay     |
+-------------------+---------------+ +-----------------+---------------+
                    |                                   |
                    +-----------------+-----------------+
                                      |
                                      v
+-----------------------------------------------------------------------+
|  @cards/css     Cascada de 5 @layer, tokens Mythic Signal 02,         |
|                 Dark/Light + Signal/Transit/Monochrome, @container,   |
|                 11 arquetipos + controles de formulario y PWA móvil    |
+-----------------------------------------------------------------------+
```

## Workspaces del Monorepo

| Workspace | Paquete | Versión | Rol |
| --- | --- | --- | --- |
| `packages/css` | `@cards/css` | `1.2.1-alpha.1` | Tokens Mythic Signal 02, cascada de 5 `@layer`, layouts con Container Queries, 11 arquetipos y controles de formulario/navegación/PWA |
| `packages/core` | `@cards/core` | `1.2.1-alpha.1` | Contratos TypeScript sin dependencias, JSON Schema v1, validador, sanitizador URL, `normalizeQuery` y planificador auto-collapse |
| `packages/vanilla` | `@cards/vanilla` | `1.2.1-alpha.1` | Renderizador DOM seguro (`mountCard`/`mountDeck`) + 6 primitivas (`< 10 KB` gz) + subruta `@cards/vanilla/extended` (`attachTabs`, `attachCombobox`, `createToastManager`, `mountExtendedCard`, `attachDropzone`, `attachMapCooperativeZoom`) |
| `packages/react` | `@cards/react` | `1.2.1-alpha.1` | Adaptador React 19 / Next.js 16 seguro para SSR (`@cards/react/ssr`, primitivas componibles, `<CardView>`/`<DeckView>`, `<CardsTable>`, `<CardsModal>`, `<CardsMediaGrid>`, `<CardsStream>`, 7 hooks incl. `useMapCooperativeZoom` y controles accesibles) |
| `apps/docs` | `@cards/docs` | `1.2.1-alpha.1` | Catálogo bilingüe + Laboratorio de Controles, Playground JSON en vivo y Manual de 7 capítulos (`cards.ronet.site`) |

## Los 11 Arquetipos, Micro-Primitivas y Controles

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
| `table` | Tabla de datos y libro contable con selección masiva | Encabezado fijo, detalles expandibles y filas apiladas en espacios estrechos |

| `media` | Portadas y reproducción controlada por la aplicación | Diseños adaptables `grid-2x2` y `list-compact` |
| `stream` | Turnos de conversación, estado de herramientas y tarjetas de respaldo | Registro desplazable con compositor anclado |

Micro-primitivas compartidas disponibles en cualquier tarjeta: **Callout** (`.cards-callout`), **Meta Strip** (`.cards-meta-strip`) y **Note** (`.cards-note`).

Controles interactivos de formulario, navegación y PWA móvil (`@cards/css`, `@cards/vanilla/extended` y `@cards/react`): **Pestañas** (`.cards-tabs`), **Combobox buscable** (`.cards-combobox`), **Slider** (`.cards-slider`), **Switch** (`.cards-switch`), **Checkbox** (`.cards-checkbox`), **Select** (`.cards-select`), **Región de Toasts** (`.cards-toast-region` / `.cards-toast`) **Barra Móvil** (`.cards-toolbar`), **Modal de formulario** (`.cards-modal`) y **Zona de archivos** (`.cards-dropzone`).

## Inicio Rápido e Instalación

### Instalación desde Tarballs de GitHub Releases (Sin Fugas `workspace:*`)

Cada GitHub Release incluye paquetes `.tar.gz` autocontenidos con versiones de dependencias resueltas, exports `dist` promovidos y `SHA256SUMS.txt`:

```bash
# Proyectos React 19 / Next.js 16
pnpm add \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-css-v1.2.0.tar.gz \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-core-v1.2.0.tar.gz \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-react-v1.2.0.tar.gz

# Proyectos Vanilla DOM (core + @cards/vanilla/extended)
pnpm add \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-css-v1.2.0.tar.gz \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-core-v1.2.0.tar.gz \
  https://github.com/imronet/cards/releases/download/v1.2.0/cards-vanilla-v1.2.0.tar.gz
```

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

### Ruta B — Especificación JSON + `@cards/vanilla` (+ `@cards/vanilla/extended`)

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

const handle = mountCard(document.getElementById("app")!, spec, { locale: "es" });
const toasts = createToastManager();
toasts.push({ title: "LISTO", message: "Controladores extendidos montados.", variant: "success" });
```

### Ruta C — React 19 / Next.js 16 SSR (`@cards/react`)

```tsx
// app/layout.tsx (Server Component — atributos raíz cero-FOUC)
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
    defaults: { theme: "dark", accent: "transit", canvas: "fluid", locale: "es" },
  });

  return (
    <html {...rootAttrs}>
      <body className="cards-page">{children}</body>
    </html>
  );
}
```

## Desarrollo Local y Verificación

Requisitos: Node.js 22+ y pnpm 10+.

```bash
pnpm install
pnpm check
pnpm test:e2e
```

Ejecutar el sitio local de documentación (Catálogo, Playground y Manual):

```bash
pnpm --filter @cards/docs dev
```

`pnpm check` verifica higiene UTF-8 sin emojis, paridad SemVer sincronizada (`1.2.1-alpha.1`), tipado estricto TypeScript, pruebas unitarias y de paridad, presupuesto de paquete de 10 KB gzip y compilación de producción en todos los workspaces.

## Licencia

MIT. Ver [LICENSE](./LICENSE).
