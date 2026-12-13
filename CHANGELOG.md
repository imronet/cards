# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.2] - 2026-12-12

### Fixed

- Unified Mythic Signal 02 card chrome across Archetype 09 (Table / Financial Ledger), Archetype 10 (Media / Signal Media Archive), Archetype 11 (Stream / Agent Stream), and the M5 Form & Navigation Controls panel with consistent EN/ES kickers, concise subtitles, status/metadata badges, collapsed summaries, and standard collapse + expand-to-overlay triggers.
- Fixed Viewport (`100dvh`) desktop column clipping and card crushing in `@cards/css` by giving `.cards-workspace__primary` and `.cards-workspace__secondary` independent vertical scroll containment (`min-height: 0; overflow-y: auto; scrollbar-gutter: stable`) with non-shrinking card items, keeping sibling M5 Controls and CQI Lab visible in Viewport mode, and auto-collapsing lower-priority cards cleanly to single-line headers.
- Bounded `.cards-stream__feed` height in `fluid` and `contained` modes (`clamp(340px, 48vh, 480px)`) with internal message scrolling and improved spacing between turns, tool badges, grounded summary cards, and the anchored composer.
- Balanced `.cards-media--grid-2x2` tiles with capped cover height, compact 2-column info/action footers, framework-level `.cards-media__item[hidden] { display: none; }`, cohesive theme-aware `plate-04.svg`, and guaranteed default expansion of the desktop right sticky index rail when switching catalog tabs.
- Elevated the `#catalog` category tab bar into an opaque sticky bordered surface directly beneath the header with localized real rendered count badges and trimmed redundant copy inside Core & Layout fixtures.

## [1.2.1] - 2026-12-12

### Added

- US-025 adds cooperative wheel zoom for Archetype 07 (Map): `attachMapCooperativeZoom()` in `@cards/vanilla/extended` (strictly decoupled from the `< 10 KB` gzipped core bundle), SSR-safe `useMapCooperativeZoom()` hook and opt-in `cooperativeZoom` prop on `<CardsMap>` in `@cards/react`, shared pure helpers (`resolveMapZoomHint`, `isCooperativeZoomModifier`, `isApplePlatform`) in `@cards/core`, and tokenized `.cards-map__zoom-hint` overlay styles inside `@layer cards.components` with `prefers-reduced-motion` support.
- Disables passive wheel zoom by default on desktop maps, enables zoom only while `Ctrl` or `Cmd` (`ctrlKey` / `metaKey`) is held, preserves normal page scroll on plain wheel interaction with a transient accessible EN/ES overlay hint, and wires cooperative zoom into the docs Map demo and Leaflet recipe.

### Changed

- US-026 reorganizes `#catalog` into 4 bilingual EN/ES `attachTabs()` categories (`Core & Layout`, `Data & Media`, `Agentic & Forms`, `CQI Lab`) with clean mount/destroy lifecycle on tab switch, fixes `.cards-workspace__secondary` height stretching in `fluid`/`contained` modes so collapsing cards reflows without dead voids, frames and centers `.docs-resizer-frame` in the CQI Lab with `tabular-nums` readouts, and hydrates Gallery/Media/Map SVG plates with live `cards.tokens` CSS custom properties in both Dark and Light modes.

## [1.2.0] - 2026-12-12

### Added

- US-023 adds Stream & Anchored Composer with a scrollable conversation log, tool status, embedded grounded cards, and an auto-growing composer with Send and Stop controls.
- Added v1 stream validation with the `NESTED_STREAM_FORBIDDEN` recursion guard, React `<CardsStream>` and `<CardsComposer>` with `<CardView>` support, and `renderStreamCard()`, `mountStreamCard()`, and `attachComposer()` in `@cards/vanilla/extended`.

- US-022 adds the Media Tile & Grid archetype for audio and video catalogs, with responsive grids, compact rows, and host-controlled playback triggers.
- Added the v1 media schema, SSR-safe `<CardsMediaGrid>` and `<CardView>` support, and `renderMediaCard()` and `mountMediaCard()` through `@cards/vanilla/extended`.

- US-020 adds the Data Table / Financial Ledger archetype with sticky headers, tabular numeric columns, semantic cells, expandable details, a responsive stacked layout, and sticky bulk actions.
- Added the strict v1 table schema and runtime validation for unique column keys and row IDs.
- Added SSR-safe `<CardsTable>` and `<CardView>` support, plus `renderTableCard()` and `mountTableCard()` through `@cards/vanilla/extended`.
- US-021 adds `.cards-modal` and `<CardsModal>` with a scrollable form body, a mobile bottom sheet, keyboard focus trapping, and focus restoration.
- Added `.cards-dropzone`, `<CardsDropzone>`, and `@cards/vanilla/extended`'s `attachDropzone()` with shared file validation for picker and drag-and-drop selections.
- US-024 expands the bilingual Catalog and Manual to all 11 archetypes, adds the financial-ledger and agent-stream Playground presets, and documents incremental Vanilla and React 19 / Next.js migration. Valid extended cards mount in the live preview while invalid edits preserve the last valid render.
- Expanded the Playwright and axe-core PR and release gate with four-viewport checks, new interaction coverage, and WCAG 2.1 AA audits in Dark and Light. The `v1.2.0` tag packages checksummed release tarballs with resolved dependency versions.

## [1.1.0] - 2026-12-11

### Highlights — React 19 Adapter, Forms & Navigation Controls (v1.1.0)

C.A.R.D.S. (*Context-Aware Responsive Design System* — *Mythic Signal 02*) ships `v1.1.0` across all synchronized monorepo workspaces (`@cards/css`, `@cards/core`, `@cards/vanilla`, `@cards/react`, and `@cards/docs`):

- **Official SSR-Safe React 19 / Next.js 16 Adapter (`@cards/react`)**: Zero-FOUC `getCardsRootAttributes()` cookie helper (`@cards/react/ssr`), composable layout and archetype primitives (`CardsWorkspace`, `CardsBento`, `CardsStack`, `CardsCard`, `CardsHero` through `CardsCalendar`), JSON-driven `<CardView>` / `<DeckView>` with `ReactNode` named slots, `createPortal`-backed `<CardsOverlay>` / `<CardsLightbox>`, 6 SSR-safe hooks (`useCardsOverlay`, `useScrollSpy`, `useAutoCollapse`, `useCardsTooltip`, `useTransientSlot`, `useCardsToast`), and accessible interactive controls (`CardsTabs`, `CardsCombobox`, `CardsSlider`, `CardsSwitch`, `CardsCheckbox`, `CardsSelect`, `CardsToast`, `CardsToastRegion`, `CardsToolbar`).
- **Pure CSS Form, Navigation & Mobile PWA Primitives (`@cards/css`)**: `.cards-tabs`, `.cards-select`, `.cards-switch`, `.cards-slider`, `.cards-checkbox`, `.cards-combobox`, `.cards-toast-region` / `.cards-toast`, and `.cards-toolbar`, paired with refined WCAG 2.1 AA `[data-cards-accent="transit"]` tokens separating TransMilenio Crimson, TuLlave Emerald (`--cards-accent-secondary`), Amber (`--cards-status-warning`), and Danger (`--cards-status-danger`).
- **Tree-Shakable `@cards/vanilla/extended` Subpath**: Zero-`innerHTML` controllers (`attachTabs()`, `attachCombobox()`, `createToastManager()`, `normalizeQuery()`) decoupled from the `< 10 KB` gzipped core `dist/cards-vanilla.min.js` bundle.
- **Release Tarballs Without `workspace:*` Leaks**: `scripts/package-release.mjs` packages `cards-css`, `cards-core`, `cards-vanilla`, `cards-react`, and `cards-schemas` tarballs plus standalone assets and `SHA256SUMS.txt`, rewriting `workspace:*` dependencies and promoting `publishConfig.exports` cleanly in memory.

### Added

- Interactive bilingual "Form & Navigation Controls" showcase section (`#controls-showcase`) in `cards.ronet.site` (`#catalog`) powered by `@cards/css` and `@cards/vanilla/extended`, demonstrating `.cards-tabs`, accent-insensitive `.cards-combobox`, live `tabular-nums` `.cards-slider`, `.cards-switch`, `.cards-checkbox`, `.cards-select`, `.cards-toast` trigger, and a contained `.cards-toolbar` preview while preserving zero main vertical scrollbar in Viewport mode.
- Updated bilingual Open-Source Manual (`#manual`) covering React 19 / Next.js 16 SSR (`getCardsRootAttributes` zero-FOUC cookie pattern, composable primitives, `<CardView>` / `<DeckView>` with `ReactNode` slots, `<CardsOverlay>` `createPortal`, hooks & controls reference), `@cards/vanilla/extended`, refined `transit` accent tokens, and GitHub Release tarball installation.
- Extended Playwright + `@axe-core/playwright` E2E & WCAG 2.1 AA suite (`tests/e2e/cards.spec.ts`) covering tabs click & arrow navigation, accent-insensitive combobox filtering/selection/Escape dismiss, live slider readout, switch toggle, toast push & dismiss, 360px mobile toolbar bounds, and Dark/Light + Transit accent accessibility audits across `360x800`, `768x1024`, `1280x800`, and `1440x900`.

### Changed

- Promoted synchronized monorepo SemVer across root `package.json`, `@cards/css`, `@cards/core` (`src/version.ts`), `@cards/vanilla`, `@cards/react`, `@cards/docs`, `README.md`, `README.es.md`, and the bilingual Manual from `1.1.0-alpha.1` to `1.1.0`.
- Updated `README.md` and `README.es.md` with `@cards/react`, `@cards/vanilla/extended`, and GitHub Release tarball installation instructions.

## [1.1.0-alpha.1] - 2026-12-11

### Added

- Scaffolded `@cards/react` (`packages/react`) wired into pnpm workspaces, strict TypeScript (`jsx: "react-jsx"`), build, typecheck, and Node SSR-safe ESM import smoke tests, declaring `react` (`>=19.0.0`) and `react-dom` (`>=19.0.0`) strictly as `peerDependencies` and depending on workspace `@cards/core` and `@cards/css`.
- Added tree-shakable `@cards/vanilla/extended` subpath export (`packages/vanilla/src/extended.ts`, exporting `CARDS_EXTENDED_VERSION` and `CARDS_EXTENDED`) decoupled from the `< 10 KB` gzipped core `dist/cards-vanilla.min.js` bundle.
- Added Node SSR import smoke tests verifying `@cards/core`, `@cards/vanilla`, `@cards/vanilla/min`, `@cards/vanilla/extended`, and `@cards/react` import cleanly when `window`, `document`, `localStorage`, `ResizeObserver`, and `IntersectionObserver` are undefined.
- Added `cards-react-v<version>.tar.gz` generation to `scripts/package-release.mjs` with in-memory `package.json` staging that rewrites `workspace:*` dependency ranges to the synced release version and promotes `publishConfig.exports` without mutating tracked repository manifests.
- Added pure CSS form, navigation, notification, and mobile PWA primitives in `packages/css/src/archetypes/forms-nav.css` (`@layer cards.components`): `.cards-tabs`, `.cards-select`, `.cards-switch`, `.cards-slider`, `.cards-checkbox`, `.cards-combobox`, `.cards-toast-region` / `.cards-toast`, and `.cards-toolbar` with safe-area insets, `>= 44px` coarse-pointer touch targets, `:focus-visible` focus rings, `tabular-nums`, and `prefers-reduced-motion: reduce` safety.
- Implemented `@cards/react` core SSR-safe React 19 / Next.js App Router adapter (`packages/react/src/`): zero-FOUC `getCardsRootAttributes()` helper (also exported via `@cards/react/ssr`), composable layout and surface primitives (`CardsWorkspace`, `CardsBento`, `CardsStack` + `CardsStackFill`/`CardsStackFit`, `CardsSurface`/`CardsCard`, `CardsHeader`, `CardsMetaStrip`, `CardsCallout`, `CardsNote`), all 8 composable archetype components (`CardsHero`, `CardsTelemetry`, `CardsDossier`, `CardsList`, `CardsStep`, `CardsGallery`, `CardsMap`, `CardsCalendar`), JSON-driven `<CardView>` and `<DeckView>` with `ReactNode` named slots and typed `onAction` callbacks, and `createPortal`-backed `<CardsOverlay>` / `<CardsLightbox>` with `inert` background isolation, Escape/backdrop dismissal, and exact trigger focus restoration, verified by `react-dom/server` `renderToString`, XSS/sanitization, and static hygiene tests in `packages/react/test/`.
- Added shared accent-insensitive, case-insensitive `normalizeQuery()` helper and pure `computeAutoCollapsePlan()` planner in `@cards/core` (`packages/core/src/sanitize.ts`, `packages/core/src/auto-collapse.ts`), reused across `@cards/react`, `@cards/vanilla`, and `@cards/vanilla/extended` without duplicating logic.
- Implemented SSR-safe `@cards/react` interactive hooks (`packages/react/src/hooks.ts`: `useCardsOverlay`, `useScrollSpy`, `useAutoCollapse`, `useCardsTooltip` with desktop hover/focus + iOS-safe tap toggle and Escape/outside dismissal, `useTransientSlot`, and `useCardsToast`) and accessible controls (`packages/react/src/controls.tsx`: `<CardsCombobox>`, `<CardsSlider>`, `<CardsTabs>`, `<CardsSwitch>`, `<CardsCheckbox>`, `<CardsSelect>`, `<CardsToast>` / `<CardsToastRegion>`, and `<CardsToolbar>` with `sanitizeUrl()` enforcement) backed by unit and `renderToString` SSR tests in `packages/react/test/hooks-and-controls.test.mjs`.
- Added tree-shakable, zero-`innerHTML` Vanilla controllers (`attachTabs()`, `attachCombobox()`, and `createToastManager()`) exclusively under `@cards/vanilla/extended` (`packages/vanilla/src/extended.ts`) with full `destroy()` cleanup verified in `packages/vanilla/test/extended.test.mjs`, keeping core `dist/cards-vanilla.min.js` strictly under `10,240` bytes gzipped.
- Documented external package consumption via GitHub Release tarballs and future `@imronet/cards-*` registry publishing readiness in `CONTRIBUTING.md`.

### Changed

- Refined `[data-cards-accent="transit"]` tokens across Dark and Light themes in `packages/css/src/tokens.css` for crisp semantic separation between TransMilenio Crimson (brand/trunk), TuLlave Emerald (`--cards-accent-secondary`), Amber (`--cards-status-warning`), and Danger (`--cards-status-danger`), backed by automated WCAG 2.1 AA contrast assertions in `packages/css/test/tokens.test.mjs`.

- Bumped synchronized monorepo SemVer across root `package.json`, `@cards/css`, `@cards/core` (`src/version.ts`), `@cards/vanilla`, `@cards/react`, `@cards/docs`, `README.md`, and `README.es.md` from `1.0.0` to `1.1.0-alpha.1`, and added `packages/react/package.json` to `scripts/check-version.mjs` parity checks.
- Audited and hardened distribution manifests (`exports`, `publishConfig.exports`, `types`, `files`, `sideEffects`, `license`, `repository`, `engines`) across `@cards/css`, `@cards/core`, `@cards/vanilla`, and `@cards/react`.

## [1.0.0] - 2026-12-09

### Highlights — General Availability (v1.0.0)

C.A.R.D.S. (*Context-Aware Responsive Design System* — *Mythic Signal 02*) reaches `v1.0.0` General Availability across all synchronized monorepo workspaces (`@cards/css`, `@cards/core`, `@cards/vanilla`, and `@cards/docs`):

- **Design Tokens & 5-Layer CSS Engine (`@cards/css`)**: Mythic Signal 02 design tokens (`--cards-*`) inside explicit `@layer` cascade order (`cards.tokens`, `cards.base`, `cards.layout`, `cards.components`, `cards.utilities`), Dark/Light themes (`data-cards-theme`), three semantic accent packs (`signal`, `transit`, `monochrome`), Container Query-first surfaces (`@container cards-surface`), compartmentalized 65/35 Workspace (`.cards-workspace`) with independent sticky secondary rail, three Canvas modes (`fluid`, `viewport`, `contained`), and pure CSS 3-state card lifecycle (`Collapsed` <-> `Default` <-> `Expanded`).
- **8 Adaptive Archetypes & 3 Micro-Primitives**: `hero`, `telemetry`, `dossier`, `list`, `step`, `gallery`, `map`, and `calendar`, plus shared **Callout**, **Meta Strip**, and **Note** micro-primitives and full operational states (`ready`, `loading`, `empty`, `disabled`).
- **JSON Schema Draft 2020-12 v1 & Zero-Dep Core (`@cards/core`)**: Strict `card.schema.json` and `deck.schema.json` published at `https://cards.ronet.site/schemas/v1/`, TypeScript contracts, deterministic validators (`validateCardSpec()`, `validateDeckSpec()`), named slots (`header-actions`, `body-inject`, `footer`, `map-canvas`), bilingual `LocalizedText` resolution (EN / ES), and strict XSS URL/text sanitization.
- **9.93 KB Gzipped Vanilla DOM Adapter & 6 Context-Aware Primitives (`@cards/vanilla`)**: Safe DOM renderer (`mountCard()`, `mountDeck()`) built strictly with `createElement`/`textContent` (zero `innerHTML`, zero runtime dependencies outside `workspace:*`), paired with `createOverlayController()` (Expand & Lightbox), `attachScrollSpy()`, `attachAutoCollapse()`, `attachTooltip()`, `attachListFilter()`, and `createCardsPreferences()`.
- **Bilingual Documentation Platform (`cards.ronet.site`)**: Interactive UI Catalog (`#catalog`) with Container Query Width Resizer, split-screen Live JSON Playground (`#playground`) with real-time schema validation and code snippet export, and 7-chapter Open-Source Manual (`#manual`) with direct `Open in Playground` deep-linking.

### Added

- Deterministic Playwright + `@axe-core/playwright` E2E & WCAG 2.1 AA QA gate (`playwright.config.ts`, `tests/e2e/cards.spec.ts`, `pnpm test:e2e`) running against the production `apps/docs/dist/` bundle across 4 viewports (`360x800`, `768x1024`, `1280x800`, `1440x900`), verifying zero horizontal overflow, all 8 archetypes, Contained-mode collapsed header button bounds, zero-scroll Viewport mode lock, EN/ES parity, Gallery Lightbox & Expand overlay Escape/focus restoration, Playground invalid-JSON/XSS resilience, Manual chapters & Playground deep-linking, published Draft 2020-12 schemas, `/oritinerary/` MPA route integrity, and zero critical/serious axe-core violations across Dark and Light themes.
- Automated Playwright + axe-core execution in GitHub Actions CI (`.github/workflows/ci.yml`).
- Zero-dependency GitHub Release artifact packager (`scripts/package-release.mjs` with unit test `scripts/package-release.test.mjs`) generating versioned `.tar.gz` archives (`cards-css`, `cards-core`, `cards-vanilla`, `cards-schemas`), standalone direct downloads (`cards.css`, `cards-vanilla.min.js`, `card.schema.json`, `deck.schema.json`), and native Node `crypto` `SHA256SUMS.txt`.
- Automated GitHub Release workflow (`.github/workflows/release.yml`) triggered on `v*.*.*` tags and `workflow_dispatch` with tag-version parity verification, full `pnpm check` + `pnpm test:e2e` gates, release bundle packaging, and `CHANGELOG.md` release notes publication.

### Changed

- Promoted synchronized monorepo SemVer across all packages, `packages/core/src/version.ts`, documentation, and manuals from `1.0.0-rc.1` to `1.0.0`.

## [1.0.0-rc.1] - 2026-12-09

### Added

- Interactive bilingual UI Catalog (EN / ES) on `cards.ronet.site` (`apps/docs`) powered 100% by a schema-validated `DeckSpec` (`workspace-65-35`) mounted via `@cards/vanilla`'s `mountDeck()` and `mountCard()`, showcasing all 8 C.A.R.D.S. archetypes (`hero`, `telemetry`, `dossier`, `step`, `gallery`, `map`, `calendar`, `list`), shared micro-primitives (`.cards-callout`, `.cards-meta-strip`, `.cards-note`), and live operational state toggles (`ready`, `loading`, `empty`, `disabled`) via named slots.
- Dedicated Container Query Width Resizer (`320px`, `480px`, `768px`, `100%`) with a live archetype switcher (`apps/docs/src/catalog/cqi-simulator.ts`) rendering real `mountCard()` instances inside `@container cards-surface` frames.
- Live single-source-of-truth JSON Schema publishing in the `apps/docs` Vite pipeline copying `packages/core/schemas/v1/card.schema.json` and `packages/core/schemas/v1/deck.schema.json` directly to `/schemas/v1/*.schema.json` (served in dev and emitted to `apps/docs/dist/schemas/v1/`).
- Automated catalog, EN/ES i18n key parity, build artifact, and static hygiene tests in `apps/docs/test/catalog.test.mjs`.
- Live split-screen JSON Playground (`#playground`) on `cards.ronet.site` (`apps/docs/src/playground/`) featuring a zero-dependency JetBrains Mono JSON editor with scroll-synced line-number gutter, real-time `@cards/core` validation (`validateDeckSpec()` / `validateCardSpec()` auto-detection with exact JSON error paths and error codes without wiping the last valid preview), live `@cards/vanilla` rendering with `createOverlayController()` expand/lightbox support, and one-click `Format`, `Reset`, `Copy JSON`, and `Copy Snippet` HTML/ESM generator.
- Four curated bilingual (EN / ES) synthetic `DeckSpec` presets (`homelab-cockpit`, `developer-dossier` with bundled local SVG plates, `transit-builder`, and `city-itinerary`) plus a standalone `single-telemetry` `CardSpec` preset in `apps/docs/src/playground/presets.ts`, alongside full EN/ES UI copy in `apps/docs/src/i18n/playground-copy.ts` and automated validation/snippet/i18n parity tests in `apps/docs/test/playground.test.mjs`.
- Complete 7-chapter bilingual Open-Source Manual (`#manual`) on `cards.ronet.site` (`apps/docs/src/manual/manual-content.ts`, `manual-view.ts`) in Contained editorial reading mode with sticky `.cards-list` index wired to `attachScrollSpy()` and `attachListFilter()`, live schema/playground quick links, one-click `Copy` buttons, and direct `Open in Playground` deep-linking for embedded JSON examples, covering Quickstart, Spatial System & The 5 Laws, Design Tokens & Cascade Layers, Archetypes & Micro-Primitives, JSON Schema v1 / Named Slots / i18n / Security, Context-Aware Primitives, and React/Next.js + Leaflet/MapLibre integration recipes.
- Automated manual EN/ES parity, embedded JSON schema validation, and static hygiene tests in `apps/docs/test/manual.test.mjs`.

### Changed

- Bumped synced monorepo release candidate version from `0.4.0-beta.1` to `1.0.0-rc.1` for Milestone 4.
- Replaced the legacy hand-coded HTML showcase in `apps/docs/src/main.ts` with a modular catalog architecture (`i18n/catalog-copy.ts`, `catalog/catalog-deck.ts`, `catalog/catalog-view.ts`, `catalog/cqi-simulator.ts`) wired to `createOverlayController()`, `attachScrollSpy()`, `attachAutoCollapse()`, `attachListFilter()`, `attachTooltip()`, and `createCardsPreferences()`, plus top-bar hash view switching (`#catalog` <-> `#playground` <-> `#manual`) with deterministic `destroy()` teardown on every route transition.
- Refreshed `README.md` and `README.es.md` with Mythic Signal 02 editorial precision, ASCII architecture diagram, live links to `cards.ronet.site` (`#catalog`, `#playground`, `#manual`, `/schemas/v1/*.schema.json`), 8-archetype reference table, 9.93 KB gzipped highlight, and 2-path Quickstart.

## [0.4.0-beta.1] - 2026-12-09

### Added

- Zero-dependency `@cards/vanilla` DOM renderer (`mountCard()`, `mountDeck()`) with modular TypeScript source (`packages/vanilla/src/types.ts`, `dom.ts`, `render-card.ts`, `render-deck.ts`, `index.ts`) supporting all 8 C.A.R.D.S. archetypes (`hero`, `telemetry`, `dossier`, `list`, `step`, `gallery`, `map`, `calendar`), operational states (`ready`, `loading`, `empty`, `disabled`), shared micro-primitives (`metaStrip`, `callouts`, `note`), 0fr/1fr collapsible headers, expandable card triggers, and `workspace-65-35` / `bento` / `stack` decks.
- XSS-safe DOM construction strictly using `createElement` / `createElementNS` (for 1.5px inline SVG icons) and `textContent` with zero `innerHTML`/`outerHTML`, full `sanitizeUrl()` enforcement (`rel="noopener noreferrer" target="_blank"` on external links), `sanitizePlainText()`, and bilingual EN/ES `resolveLocalizedText()` support.
- Named slot injection (`header-actions`, `body-inject`, `footer`, `map-canvas`, including `${cardId}:${slotName}` scoping in decks) supporting both DOM `Node` and callback mount functions with deterministic listener and slot cleanup on `update()` and `destroy()`.
- Compact minified ESM renderer + primitives bundle (`packages/vanilla/dist/cards-vanilla.min.js`, exported via `@cards/vanilla/min`) built via existing Vite `esbuild` tooling with zero added dependencies: **10,171 bytes gzipped (9.93 KB)** vs the 10,240-byte (10 KB) budget (26,800 bytes raw).
- Context-Aware interactive primitive controllers in `@cards/vanilla` (`packages/vanilla/src/primitives/overlay.ts`, `scroll-spy.ts`, `auto-collapse.ts`, `controls.ts`), re-exported from `@cards/vanilla`:
  - **Expand & Gallery Lightbox Controller** (`createOverlayController()`): accessible `.cards-overlay-dialog` (`role="dialog"`, `aria-modal="true"`, `inert` background isolation, Escape/backdrop dismissal, trigger focus restoration, `destroy()` cleanup), uncollapsed card cloning (`openCard()`), sanitized gallery lightbox (`openLightbox()` with `sanitizeUrl(..., "media")`, Prev/Next buttons, Left/Right arrow navigation, tabular-nums counter), and 2-line deck/card wiring via `handleAction()`.
  - **Scroll-Spy Controller** (`attachScrollSpy()`): connects sticky `.cards-list` rows or `.cards-calendar` dates to primary cards, auto-uncollapses target cards on click, honors `prefers-reduced-motion: reduce` (`behavior: "auto"` vs `"smooth"`), highlights active items via `IntersectionObserver`, and disconnects cleanly on `destroy()`.
  - **Context-Aware Auto-Collapse Controller** (`computeAutoCollapsePlan()` + `attachAutoCollapse()`): pure deterministic priority planner (`low` bottom-to-top, then `normal`; never touches `high` or user-pinned cards) with hysteresis headroom (`24px` default) to prevent oscillation and `ResizeObserver` viewport integration.
  - **Sober Controls & Preferences** (`attachTooltip()`, `attachListFilter()`, `createCardsPreferences()`): iOS-safe touch + desktop hover/focus tooltips (`aria-describedby`, Escape/outside-pointerdown dismiss), accent-insensitive Unicode NFD instant `.cards-list` filtering with empty-match state, and private-browsing-safe `localStorage` preference persistence synced to `data-cards-*` attributes.
- Minimal token-driven CSS additions inside `@layer cards.components` (`packages/css/src/archetypes/primitives.css`, `list.css`, `gallery.css`) for `.cards-tooltip`, `.cards-tooltip-trigger`, `.cards-list__filter`, `.cards-list__empty`, active scroll-spy list rows, and `.cards-lightbox__counter` with zero hardcoded hex colors, `prefers-reduced-motion` safety, and `>= 44px` mobile/coarse touch targets.
- Zero-dependency `node --test` unit test suite and minimal DOM shim (`packages/vanilla/test/dom-shim.mjs`, `mount.test.mjs`, `deck.test.mjs`, `primitives.test.mjs`, `bundle-budget.test.mjs`) verifying all 8 archetypes, operational states, XSS/static sink safety across all `packages/vanilla/src/**` files, slot/listener cleanup, interactivity payloads, deck layouts, EP/BVA auto-collapse hysteresis, overlay/lightbox, scroll-spy, tooltips, accent-insensitive filtering, preferences storage resilience, and the 10 KB gzipped bundle budget.
- Live dogfooding in `apps/docs` (`cards.ronet.site/`) wiring `mountCard()`, `createOverlayController()`, `createCardsPreferences()`, `attachTooltip()`, `attachListFilter()`, and `attachAutoCollapse()` directly across the main showcase lab, replacing ad-hoc inline overlay/preferences/auto-collapse JS.

### Removed

- Deleted legacy US-001 `mountCardStatus` stub (`VANILLA_VERSION`, `MountStatusOptions`, `.cards-status-readout`) in favor of `mountCard()` and `mountDeck()`.

## [0.3.0-beta.1] - 2026-12-09

### Added

- Card Schema v1 (`packages/core/schemas/v1/card.schema.json`) targeting JSON Schema Draft 2020-12 (`$id: https://cards.ronet.site/schemas/v1/card.schema.json`) covering all 8 C.A.R.D.S. archetypes (`hero`, `telemetry`, `dossier`, `list`, `step`, `gallery`, `map`, `calendar`) with strict `additionalProperties: false` typo protection and package subpath export (`@cards/core/schemas/v1/card.schema.json`).
- Strict zero-dependency TypeScript contracts in `@cards/core` (`packages/core/src/types.ts`) defining `CardBaseSpec`, the discriminated `CardSpec` union for all 8 archetypes, reusable primitives (`CardBadge`, `CardStatus`, `CardAction`, `CardMetaItem`, `CardCallout`, `CardNote`, `CardEmptyState`, `CardFooter`), and exported schema constants (`CARD_ARCHETYPES`, `CARD_SCHEMA_ID`, `CARD_SCHEMA_DRAFT`).
- Deterministic zero-dependency runtime validator in `@cards/core` (`packages/core/src/validator.ts`) exporting `validateCardSpec()` and `assertCardSpec()` with structured `{ path, field, code, message }` diagnostics, unknown-property detection, coordinate bounds checks, meter math invariants, and strict leap-year-aware `YYYY-MM-DD` calendar validation.
- Comprehensive ISTQB Equivalence Partitioning and Boundary Value Analysis (EP/BVA) unit test suite in `packages/core/test/` covering all 8 archetypes, boundary inputs, typo detection, polymorphic Hero emblems, and JSON Schema structural parity.
- Declarative named slots contract (`CardSlots`, `CARD_SLOT_NAMES`, `CARD_STANDARD_SLOT_NAMES`, `CARD_SLOT_ID_PATTERN`) across `CardBaseSpec`, `card.schema.json` (`$defs.CardSlots`, `$defs.MapCardSlots`, `$defs.SlotId`), and `validateCardSpec()`, enforcing `^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$` identifiers, rejecting unknown slot keys, and restricting `map-canvas` exclusively to `map` cards (`$.slots.map-canvas` / `INVALID_SLOT`).
- Bilingual `LocalizedText` schema/type support (`$defs.LocalizedText`, `$defs.LocalizedTextMap`, `LOCALE_KEY_PATTERN`) across all human-facing fields in `CardBaseSpec` and all 8 archetypes while keeping machine identifiers strict plain strings, paired with a zero-dependency deterministic EN/ES i18n resolver in `packages/core/src/i18n.ts` (`resolveLocalizedText()`, `isLocalizedText()`).
- Zero-dependency XSS-safe URL and plain-text sanitization helpers in `packages/core/src/sanitize.ts` (`sanitizeUrl()`, `isSafeUrl()`, `sanitizePlainText()`) wired directly into `validateCardSpec()` across Hero image emblems, Gallery items, Map/Waypoint links & embeds, Action `href`, and MetaStrip `href` with strict `link`/`media`/`embed` context allowlists and `UNSAFE_URL` diagnostics.
- Dedicated `node --test` suites in `packages/core/test/slots.test.mjs`, `packages/core/test/i18n.test.mjs`, and `packages/core/test/sanitize.test.mjs` covering named slot boundaries, EN/ES locale fallback resolution, and an XSS URL attack matrix.
- Native image emblem support in `@cards/css` (`packages/css/src/archetypes/hero.css`) via `.cards-hero__emblem:has(img)`, `.cards-hero__emblem--media`, and `.cards-hero__emblem img` (`object-fit: cover`, `overflow: hidden`, `padding: 0`) for clean portrait/logo emblem rendering.
- Deck Schema v1 (`packages/core/schemas/v1/deck.schema.json`) targeting JSON Schema Draft 2020-12 (`$id: https://cards.ronet.site/schemas/v1/deck.schema.json`) with `$ref` composition to `./card.schema.json`, strict `additionalProperties: false`, discriminated `workspace-65-35` (`zones.primary` / `zones.secondary`) vs flat `bento`/`stack` (`cards`) layouts, and package subpath export (`@cards/core/schemas/v1/deck.schema.json`).
- Strict zero-dependency `DeckSpec` TypeScript contracts (`WorkspaceDeckSpec`, `FlatDeckSpec`, `DeckBaseSpec`, `DECK_SCHEMA_ID`, `DECK_LAYOUTS`, `DECK_CANVAS_MODES`) and deterministic recursive deck validator (`validateDeckSpec()`, `assertDeckSpec()`) in `@cards/core` (`packages/core/src/deck-validator.ts`) with exact prefixed nested card error paths and cross-zone `DUPLICATE_CARD_ID` detection.
- Comprehensive `node --test` deck suite in `packages/core/test/deck.test.mjs` with 4 realistic synthetic fixtures (Homelab Cockpit, Developer Portfolio Bento, Transit Planner Workspace, Bilingual City Itinerary) and EP/BVA negative tests.

## [0.2.1-alpha.1] - 2026-12-09

### Added

- Three extended C.A.R.D.S. archetypes in `@layer cards.components` (`packages/css/src/archetypes/gallery.css`, `map.css`, `calendar.css`):
  - **Gallery Card** (`.cards-gallery`, `.cards-gallery__grid`, `.cards-gallery--strip`, `.cards-gallery__item`, `.cards-gallery__media`, `.cards-gallery__caption`, `.cards-gallery__trigger`) with Container Query column adaptation (`1 col < 22rem`, `2 cols >= 22rem`, `3 cols >= 40rem`), configurable `--cards-gallery-ratio` (`16 / 10` default, `--square`, `--portrait`), and lightbox modal framing inside `.cards-overlay-dialog` (`.cards-lightbox__figure`, `.cards-lightbox__img`, `.cards-lightbox__caption`).
  - **Map / Location Card** (`.cards-map`, `.cards-map__header`, `.cards-map__coords`, `.cards-map__place`, `.cards-map__external`, `.cards-map__frame`, `.cards-map__embed`, `[data-cards-map-filter="adaptive"]`, `.cards-map__slot`, `.cards-map__waypoints`) with zero external map SDK dependency, tabular-nums coordinates, and adaptive dark/light frame styling.
  - **Calendar Card** (`.cards-calendar`, `.cards-calendar__header`, `.cards-calendar__month`, `.cards-calendar__weekdays`, `.cards-calendar__grid`, `.cards-calendar__day`, `.cards-calendar__dot`, `.cards-calendar__legend`) with 7-column `min-width: 0` container-safe day matrix, tabular-nums day indices, semantic day states (`outside`, `active`, `rest`, `selected`/`aria-current="date"`/`aria-pressed="true"`, `today`), and token-driven legend swatches.
- Three reusable micro-primitives in `@layer cards.components` (`packages/css/src/archetypes/primitives.css`):
  - **Callout** (`.cards-callout` with `--info`, `--warning`, `--success`, `--danger` modifiers, left accent rail, mono kicker, and `.cards-prose` body).
  - **Meta Strip** (`.cards-meta-strip`, `.cards-meta-strip__item`, `.cards-meta-strip__action`) for structured tabular-nums ratings, tags, schedules, and trailing inline links.
  - **Compact Note / Buffer** (`.cards-note`) for lightweight inset rest-day notes, pauses, and editorial footnotes.
- Interactive showcase tiles for Gallery (with Lightbox modal), Map, Calendar, Callout, Meta Strip, and Note in the main `@cards/docs` lab (`cards.ronet.site/`), cleanly docked in Viewport mode to preserve zero main-document scrollbars.
- Automated contract tests in `packages/css/test/archetypes.test.mjs` verifying all 8 archetypes, all 3 micro-primitives, calendar day states, and zero hardcoded hex colors outside `@layer cards.tokens`.

## [0.2.0-alpha.1] - 2026-12-07

### Added

- `@cards/css` responsive layout engine in `@layer cards.layout` (`packages/css/src/layout.css`), bundled in exact 5-layer cascade order (`layers` -> `tokens` -> `base` -> `layout` -> `components` -> `utilities`):
  - Compartmentalized 65/35 Workspace (`.cards-workspace`, `.cards-workspace__primary`, `.cards-workspace__secondary`) decoupling primary multi-column tiles (`1.85fr`) from companion feeds (`1fr`) on desktop (`>= 1024px`), collapsing cleanly to `1fr` below `1024px` down to `320px`, with an independent sticky secondary rail in `fluid` and `contained` modes (`position: sticky`, `calc(100dvh - var(--cards-workspace-sticky-offset, 5.5rem))`) and full-height dual-zone stretch in desktop `viewport` mode.
  - Viewport-First Canvas Modes via `[data-cards-canvas]` (`fluid`, `viewport`, `contained`) with edge-to-edge desktop utilization, guarded zero-scroll `100dvh` desktop cockpit lock (`@media (min-width: 1024px) and (min-height: 760px)` with natural scroll fallback below the guard), vector-crisp pure CSS `max-inline-size` / `padding-inline` transitions, and configurable editorial max-width (`--cards-container-max`, default `74rem`).
  - Vertical Flex Stack (`.cards-stack`, `.cards-stack__fill`, `.cards-stack__fit`) for zero-void vertical space reclamation when companion cards collapse.
  - Dense Live-Tile packing (`.cards-bento--dense`, `[data-cards-packing="dense"]`, `grid-auto-flow: dense`), 2D row spans (`.cards-row-2`, `.cards-row-3`), semantic `[data-cards-tile]` presets (`1x1`, `2x1`, `wide`, `1x2`, `2x2`, `full`), tile edge alignment (`.cards-card__body`, `.cards-card__footer`), and readable prose safeguard (`.cards-prose`).
  - Scoped internal scrolling (`[data-cards-scroll="internal"]`, `.cards-list__items`) with theme-token custom scrollbar styling (`scrollbar-width: thin`, `scrollbar-color`, `::-webkit-scrollbar`) across Dark and Light themes.
  - Optional application shell (`.cards-shell`, `.cards-shell__sidebar`, `.cards-shell__main`, `.cards-shell__horizon`, `.cards-shell__body`, `.cards-shell__composer`) with responsive mobile collapse and `scrollbar-gutter: stable`.
  - Container-first card surface (`.cards-surface`, `.cards-card`) with `container-type: inline-size; container-name: cards-surface`, elevation and interactive modifiers (`--subtle`, `--elevated`, `--inset`, `--interactive`), and `@container cards-surface` adaptive utilities (`.cards-split`, `.cards-subgrid`).
  - Responsive Bento Grid (`.cards-bento`) with `--cards-bento-min`, explicit `[data-cards-cols="2|3|4|12"]` modes, safe narrow-viewport span clamping (`.cards-span-2`, `.cards-span-3`, `.cards-span-full`), standalone `.cards-container`, and overflow protection (`.cards-truncate`).
- Five core C.A.R.D.S. archetypes, expandable card overlay, and operational visual states in `@layer cards.components` (`packages/css/src/archetypes/*`):
  - Shared card anatomy (`.cards-card__header`, `.cards-card__header-tools`, `.cards-card__kicker`, `.cards-card__title`, `.cards-card__subtitle`, `.cards-card__badge`, `.cards-card__status`, `.cards-card__actions`, `.cards-card__footer`, `.cards-divider`) and sober action buttons (`.cards-button`).
  - 3-state spatial card lifecycle (`Collapsed` <-> `Default` <-> `Expanded`): pure CSS Grid `1fr <-> 0fr` collapsible cards (`.cards-card__collapsible`, `.cards-card__collapsible-inner`, `[data-cards-collapsed="true"]`, `.cards-card__collapse`, `.cards-card__summary`) compressing cleanly into a single scannable header strip with hardened non-shrinking `.cards-card__actions` (`flex-shrink: 0`), safe heading ellipsis truncation, and `@container cards-surface (max-width: 24rem)` progressive summary disclosure, paired with CERBERONI-style expandable card overlay primitives (`.cards-card__expand`, `.cards-overlay-backdrop`, `.cards-overlay-dialog`, `[data-cards-expanded="true"]`) using `--cards-z-overlay`, `--cards-z-modal`, `color-mix()` canvas scrim, container-query expansion, and reduced-motion-safe transitions.
  - Hero (`.cards-hero`), Telemetry / KPI (`.cards-telemetry`, `.cards-kpi`, `.cards-meter`, `.cards-node`), Dossier Key-Value Matrix (`.cards-dossier`, `.cards-chip-list`), List / Activity Feed (`.cards-list` with full-height stretch inside bento/shell tiles), and Step / Form Section (`.cards-step`, `.cards-field`, `.cards-input`, `.cards-choice-grid`).
  - Operational states across Dark/Light themes and all 3 accent packs: hover, `:focus-visible`, disabled (`[aria-disabled="true"]`, `.is-disabled`), reduced-motion-safe skeleton loading (`.cards-skeleton`), and empty state (`.cards-empty`).
- Core accessibility baseline, strict reduced motion, and mobile density rules in `@layer cards.base`, `@layer cards.layout`, `@layer cards.components`, and `@layer cards.utilities` (`packages/css/src/utilities.css`):
  - High-contrast `:focus-visible` outlines bound to `var(--cards-focus-ring)` across all interactive controls.
  - Strict `@media (prefers-reduced-motion: reduce)` neutralizing `--cards-duration-*` tokens, status pulse dots, skeleton pulses, collapsible grid transitions, canvas width transitions, and overlay animations.
  - Mobile density tightening below `640px` (`< 640px`) with zero horizontal overflow down to `320px` and `>= 44px` minimum touch targets on `< 640px` and `(pointer: coarse)` devices.
  - Accessibility utilities: `.cards-sr-only`, `.cards-skip-link`, and `.cards-touch-target`.
- Automated layout, archetype, and accessibility contract tests in `packages/css/test/layout.test.mjs`, `packages/css/test/archetypes.test.mjs`, and `packages/css/test/accessibility.test.mjs`.
- Full-viewport 65/35 compartmentalized Live-Tile showcase in `@cards/docs` with skip-link navigation, sticky companion activity rail in Fluid/Contained modes, pure CSS vector-crisp Canvas/Collapse/Overlay transitions, interactive `+` expandable card overlays (with `inert` background isolation, `Escape`/backdrop dismissal, and focus restoration), Theme/Accent/Operational State toggles, System Diagnostics & Layer Contract reference tile, and Container Query Width Resizer.

### Fixed

- Replaced `document.startViewTransition()` and `view-transition-name` rules with pure CSS vector transitions (`max-inline-size` / `padding-inline` canvas morphing and `grid-template-rows: 1fr <-> 0fr` card collapsing) to eliminate Gecko/Firefox bitmap snapshot warping and pixelated text scaling.
- Hardened collapsed card headers with `min-width: 0; flex: 1 1 auto; overflow: hidden;` headings, non-shrinking `.cards-card__actions` (`flex-shrink: 0`), and `@container cards-surface (max-width: 24rem)` summary hiding so Contained and narrow-width cards never clip collapse or expand buttons.
- Eliminated cross-column height coupling and empty vertical voids by isolating primary tiles (`.cards-workspace__primary`) from the sticky companion rail (`.cards-workspace__secondary`) across Fluid, Contained, and Viewport modes.
- `.cards-list` inside stretched bento/shell/workspace tiles now fills 100% height cleanly down to `.cards-card__footer` with zero empty gap underneath `.cards-list__items`, including when wrapped in `.cards-card__collapsible`.
- `[data-cards-canvas="viewport"]` no longer squashes multi-row grids into equal-height clipped tracks or injects accidental internal scrollbars on Telemetry, Dossier, Step, or States cards.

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
