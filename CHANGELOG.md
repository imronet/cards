# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0-alpha.1] - 2026-12-07

### Added

- `@cards/css` responsive layout engine in `@layer cards.layout` (`packages/css/src/layout.css`), bundled in cascade order (`layers` -> `tokens` -> `base` -> `layout` -> `components`):
  - Viewport-First Canvas Modes via `[data-cards-canvas]` (`fluid`, `viewport`, `contained`) with edge-to-edge desktop utilization, `100dvh` desktop cockpit tiling (`>= 1024px`) relaxing cleanly below `1024px`, and configurable editorial max-width (`--cards-container-max`, default `74rem`).
  - Dense Live-Tile packing (`.cards-bento--dense`, `[data-cards-packing="dense"]`, `grid-auto-flow: dense`), 2D row spans (`.cards-row-2`, `.cards-row-3`), semantic `[data-cards-tile]` presets (`1x1`, `2x1`, `wide`, `1x2`, `2x2`, `full`), tile edge alignment (`.cards-card__body`, `.cards-card__footer`), and readable prose safeguard (`.cards-prose`).
  - Optional application shell (`.cards-shell`, `.cards-shell__sidebar`, `.cards-shell__main`, `.cards-shell__horizon`, `.cards-shell__body`, `.cards-shell__composer`) with responsive mobile collapse and `scrollbar-gutter: stable`.
  - Container-first card surface (`.cards-surface`, `.cards-card`) with `container-type: inline-size; container-name: cards-surface`, elevation and interactive modifiers (`--subtle`, `--elevated`, `--inset`, `--interactive`), and `@container cards-surface` adaptive utilities (`.cards-split`, `.cards-subgrid`).
  - Responsive Bento Grid (`.cards-bento`) with `--cards-bento-min`, explicit `[data-cards-cols="2|3|4|12"]` modes, safe narrow-viewport span clamping (`.cards-span-2`, `.cards-span-3`, `.cards-span-full`), standalone `.cards-container`, and overflow protection (`.cards-truncate`).
- Five core C.A.R.D.S. archetypes and operational visual states in `@layer cards.components` (`packages/css/src/archetypes/*`):
  - Shared card anatomy (`.cards-card__header`, `.cards-card__kicker`, `.cards-card__title`, `.cards-card__subtitle`, `.cards-card__badge`, `.cards-card__status`, `.cards-card__actions`, `.cards-card__footer`, `.cards-divider`) and sober action buttons (`.cards-button`).
  - Hero (`.cards-hero`), Telemetry / KPI (`.cards-telemetry`, `.cards-kpi`, `.cards-meter`, `.cards-node`), Dossier Key-Value Matrix (`.cards-dossier`, `.cards-chip-list`), List / Activity Feed (`.cards-list`), and Step / Form Section (`.cards-step`, `.cards-field`, `.cards-input`, `.cards-choice-grid`).
  - Operational states across Dark/Light themes and all 3 accent packs: hover, `:focus-visible`, disabled (`[aria-disabled="true"]`, `.is-disabled`), reduced-motion-safe skeleton loading (`.cards-skeleton`), and empty state (`.cards-empty`).
- Automated layout and archetype contract tests in `packages/css/test/layout.test.mjs` and `packages/css/test/archetypes.test.mjs`.
- Full-viewport dense Live-Tile showcase in `@cards/docs` with live Canvas, Theme, Accent, Density, Operational State, and Container Query Width Resizer controls.

## [0.1.0-alpha.1] - 2026-12-07

### Added

- pnpm workspace monorepo foundation targeting Node.js 22+ and strict TypeScript.
- `@cards/css` Mythic Signal 02 design tokens (`--cards-*`), explicit `@layer` order, Dark/Light themes (`data-cards-theme`), semantic accent packs (`data-cards-accent`: `signal`, `transit`, `monochrome`), density/motion tokens, and bundled `dist/cards.css` + `dist/tokens.css`.
- Automated token parity and WCAG 2.1 AA/AAA contrast tests in `packages/css/test/tokens.test.mjs`.
- `@cards/core` zero-dependency ESM package exposing `CARDS_VERSION`.
- `@cards/vanilla` zero-bloat DOM adapter stub consuming `@cards/core` and `@cards/css`.
- `@cards/docs` Vite + TypeScript static app configured for `cards.ronet.site` with `CNAME` and `.nojekyll`.
- `scripts/check-version.mjs` SemVer parity and UTF-8/no-emoji hygiene gate with Node built-in unit tests.
- GitHub Actions CI and GitHub Pages deployment workflows.
- English (`README.md`) and Spanish (`README.es.md`) documentation, `CONTRIBUTING.md`, `CHANGELOG.md`, and `AGENTS.md`.
