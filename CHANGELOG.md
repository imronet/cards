# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0-alpha.1] - 2026-12-07

### Added

- `@cards/css` responsive layout engine in `@layer cards.layout` (`packages/css/src/layout.css`), bundled in cascade order (`layers` -> `tokens` -> `base` -> `layout`):
  - Optional application shell (`.cards-shell`, `.cards-shell__sidebar`, `.cards-shell__main`, `.cards-shell__horizon`, `.cards-shell__body`, `.cards-shell__composer`) with responsive mobile collapse and `scrollbar-gutter: stable`.
  - Container-first card surface (`.cards-surface`, `.cards-card`) with `container-type: inline-size; container-name: cards-surface`, elevation and interactive modifiers (`--subtle`, `--elevated`, `--inset`, `--interactive`), and `@container cards-surface` adaptive utilities (`.cards-split`, `.cards-subgrid`).
  - Responsive Bento Grid (`.cards-bento`) with `--cards-bento-min`, explicit `[data-cards-cols="2|3|12"]` modes, safe narrow-viewport span clamping (`.cards-span-2`, `.cards-span-3`, `.cards-span-full`), standalone `.cards-container`, and overflow protection (`.cards-truncate`).
- Automated layout contract tests in `packages/css/test/layout.test.mjs`.
- Interactive density switcher, live Container Query width resizer sandbox, and Bento Grid showcase in `@cards/docs`.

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
