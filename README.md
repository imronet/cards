# C.A.R.D.S.

**Context-Aware Responsive Design System**

Version: `0.2.0-alpha.1` | Language: English | [Espanol (README.es.md)](./README.es.md)

C.A.R.D.S. is a CSS-first, schema-driven, Vanilla-first design system built for adaptive card interfaces that respond to container context rather than viewport breakpoints alone.

## Architecture Overview

- **CSS-First**: Explicit CSS `@layer` cascade (`cards.tokens`, `cards.base`, `cards.layout`, `cards.components`, `cards.utilities`), `--cards-*` Mythic Signal 02 tokens with Dark/Light themes (`data-cards-theme`) and WCAG AA accent packs (`data-cards-accent="signal|transit|monochrome"`), and Container Queries (`cqi`) as the primary layout mechanism.
- **JSON Schema Contracts**: Strict, typed card data and layout contracts designed for deterministic validation and cross-runtime portability.
- **Vanilla-First**: Zero-bloat core and DOM primitives with no mandatory framework runtime.

## Workspace Layout

| Workspace | Package | Purpose |
| --- | --- | --- |
| `packages/css` | `@cards/css` | Design tokens, cascade layers, and responsive CSS primitives |
| `packages/core` | `@cards/core` | Zero-dependency TypeScript contracts, metadata, and validation |
| `packages/vanilla` | `@cards/vanilla` | Zero-bloat Vanilla DOM adapter consuming `@cards/core` and `@cards/css` |
| `apps/docs` | `@cards/docs` | Static documentation and playground app deployed to `cards.ronet.site` |

## Local Quickstart

Requirements: Node.js 22+ and pnpm 10+.

```bash
pnpm install
pnpm check
```

Run the local docs dev server:

```bash
pnpm --filter @cards/docs dev
```

## Roadmap

- **M0 — Foundation**: Monorepo setup, CI pipeline, SemVer parity gate, Pages deployment, and OSS docs.
- **M1 — Tokens and Layers**: Mythic Signal 02 token architecture, surface scales, and typography primitives.
- **M2 — Core Schema**: Card JSON Schema specification, runtime validators, and strict TypeScript types.
- **M3 — Container Layouts**: Container Query (`cqi`) card layouts, density modes, and responsive slots.
- **M4 — Vanilla Runtime**: Safe DOM rendering primitives, accessibility contracts, and reduced-motion support.
- **M5 — Docs and Playground**: Interactive documentation, live schema inspector, and public release.

## License

MIT. See [LICENSE](./LICENSE).
