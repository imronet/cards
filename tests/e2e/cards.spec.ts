import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { MEDIA_CARD } from "../../apps/docs/src/extended-specs";

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1280", width: 1280, height: 800 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

const VIEWS = ["catalog", "playground", "manual"] as const;

const ARCHETYPE_CARD_IDS = [
  "catalog-hero",
  "catalog-telemetry",
  "catalog-dossier",
  "catalog-step",
  "catalog-gallery",
  "catalog-map",
  "catalog-calendar",
  "catalog-list",
  "catalog-ledger",
  "catalog-media",
  "catalog-stream",
] as const;
const EXTENDED_PRESETS = [
  { id: "financial-ledger", content: ".cards-table__table" },
  { id: "agent-stream", content: ".cards-stream__feed" },
] as const;

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

interface RuntimeErrors {
  consoleErrors: string[];
  pageErrors: string[];
}

function attachErrorCollectors(page: Page): RuntimeErrors {
  const errors: RuntimeErrors = {
    consoleErrors: [],
    pageErrors: [],
  };

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.consoleErrors.push(msg.text());
    }
  });

  page.on("pageerror", (err) => {
    errors.pageErrors.push(err.message);
  });

  return errors;
}

async function openView(page: Page, view: (typeof VIEWS)[number]): Promise<void> {
  await page.goto(`/#${view}`, { waitUntil: "domcontentloaded" });
  await expect(page.locator(`main[data-docs-view="${view}"]`)).toBeVisible();
}

async function assertZeroHorizontalOverflow(page: Page, contextLabel: string): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    metrics.scrollWidth,
    `${contextLabel}: horizontal overflow detected (scrollWidth=${metrics.scrollWidth} > clientWidth=${metrics.clientWidth})`,
  ).toBeLessThanOrEqual(metrics.clientWidth);
}

async function clickCatalogTab(
  page: Page,
  tabId: "core" | "data" | "agentic" | "cqi",
): Promise<void> {
  const tab = page.locator(`.docs-catalog-tabs > .cards-tabs__list .cards-tabs__tab[data-cards-tab="${tabId}"]`);
  await expect(tab).toBeVisible();
  await tab.click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(`.docs-catalog-panel[data-cards-panel="${tabId}"]`)).toBeVisible();
}

async function clickTopbarButton(page: Page, label: string): Promise<void> {
  const btn = page
    .locator(".docs-topbar__controls button.cards-button")
    .filter({ hasText: new RegExp(`^${label}$`) })
    .first();
  await expect(btn).toBeVisible();
  await btn.click();
}

async function waitForLayoutSettle(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve());
        });
      }),
  );
  await page.waitForTimeout(350);
}

async function openExtendedPreset(page: Page, preset: (typeof EXTENDED_PRESETS)[number]): Promise<void> {
  await page.locator(`[data-preset-id="${preset.id}"]`).click();
  const preview = page.locator(".docs-playground__preview-stage");
  await expect(preview.locator(`[data-cards-deck-id="${preset.id}"] ${preset.content}`)).toBeVisible();
  await expect(page.locator(".docs-validation-console")).toHaveAttribute("data-valid", "true");
}

async function assertWcag(page: Page, context: string): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const blocking = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
  expect(
    blocking.map(({ id, impact, nodes }) => ({
      id, impact, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    })),
    `WCAG 2.1 AA violations on ${context}`,
  ).toEqual([]);
}

test.describe("1. Multi-Viewport Zero Horizontal Overflow & Core Integrity", () => {
  for (const vp of VIEWPORTS) {
    test(`zero horizontal overflow across all views at ${vp.name} (${vp.width}x${vp.height})`, async ({
      page,
    }) => {
      const errors = attachErrorCollectors(page);
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const view of VIEWS) {
        await openView(page, view);
        await waitForLayoutSettle(page);
        await assertZeroHorizontalOverflow(page, `${vp.name} #${view}`);
      }

      expect(errors.consoleErrors, "Unexpected console.error messages").toEqual([]);
      expect(errors.pageErrors, "Unexpected uncaught page errors").toEqual([]);
    });

    test(`all 11 archetypes render visibly in #catalog at ${vp.name} with zero runtime errors`, async ({
      page,
    }) => {
      const errors = attachErrorCollectors(page);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await openView(page, "catalog");

      // Fluid mode exposes all cards without priority collapse.
      await clickTopbarButton(page, "Fluid");
      await waitForLayoutSettle(page);

      const tabGroups: Array<{ tab: "core" | "data" | "agentic"; cardIds: readonly string[] }> = [
        { tab: "core", cardIds: ["catalog-hero", "catalog-dossier", "catalog-step", "catalog-calendar", "catalog-list"] },
        { tab: "data", cardIds: ["catalog-telemetry", "catalog-gallery", "catalog-map", "catalog-ledger", "catalog-media"] },
        { tab: "agentic", cardIds: ["catalog-stream"] },
      ];

      for (const group of tabGroups) {
        await clickCatalogTab(page, group.tab);
        await waitForLayoutSettle(page);
        for (const cardId of group.cardIds) {
          const card = page.locator(`[data-cards-card-id="${cardId}"]`).first();
          await expect(card, `Card ${cardId} should be visible`).toBeVisible();
          const box = await card.boundingBox();
          expect(box, `Card ${cardId} should have non-zero bounding box`).not.toBeNull();
          expect(box!.width).toBeGreaterThan(0);
          expect(box!.height).toBeGreaterThan(0);
        }
      }

      // Confirm extended archetypes internal primitives render visibly in Data & Media tab
      await clickCatalogTab(page, "data");
      await waitForLayoutSettle(page);
      await expect(
        page.locator('[data-cards-card-id="catalog-gallery"] .cards-gallery__trigger').first(),
      ).toBeVisible();
      await expect(
        page.locator('[data-cards-card-id="catalog-map"] .cards-map__coords').first(),
      ).toBeVisible();

      await clickCatalogTab(page, "core");
      await waitForLayoutSettle(page);
      await expect(
        page.locator('[data-cards-card-id="catalog-calendar"] .cards-calendar__day').first(),
      ).toBeVisible();

      expect(errors.consoleErrors, "Unexpected console.error messages").toEqual([]);
      expect(errors.pageErrors, "Unexpected uncaught page errors").toEqual([]);
    });
  }
});

test.describe("Extended Catalog and Playground at every viewport", () => {
  for (const vp of VIEWPORTS) {
    test(`ledger selection, details, and file modal at ${vp.name}`, async ({ page }) => {
      const errors = attachErrorCollectors(page);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await openView(page, "catalog");
      await clickCatalogTab(page, "data");
      const ledger = page.locator('[data-cards-card-id="catalog-ledger"]');
      const rows = ledger.locator(".cards-table__row");
      const selectAll = ledger.getByRole("checkbox", { name: "Select all rows" });
      const bulk = ledger.getByRole("region", { name: "Bulk actions" });

      await expect(bulk).toBeHidden();
      await expect(ledger.locator(".cards-table__cell--num").first()).toHaveCSS("font-variant-numeric", "tabular-nums");
      if (vp.width === 360) {
        await expect(rows.first()).toHaveCSS("flex-direction", "column");
        await assertZeroHorizontalOverflow(page, "mobile stacked ledger");
      }
      await rows.nth(0).getByRole("checkbox").check();
      await rows.nth(1).getByRole("checkbox").check();
      await expect(bulk).toBeVisible();
      await expect(bulk).toHaveCSS("position", "sticky");
      await expect(bulk.locator(".cards-table__bulk-count")).toHaveText("2 SELECTED");
      await bulk.getByRole("button", { name: "Mark reviewed" }).click();
      await expect(ledger.getByRole("status")).toHaveText("2 entries reviewed");
      await expect(selectAll).toHaveJSProperty("indeterminate", true);
      await selectAll.click();
      await expect(selectAll).toBeChecked();
      await expect(bulk.locator(".cards-table__bulk-count")).toHaveText("3 SELECTED");
      await selectAll.click();
      await expect(bulk).toBeHidden();

      const details = ledger.getByRole("button", { name: "Expand detail for SIM-A" });
      await details.click();
      await expect(ledger.locator('[data-cards-detail-for="SIM-A"]')).toBeVisible();

      const trigger = ledger.getByRole("button", { name: "Validate files" });
      await trigger.click();
      const dialog = page.getByRole("dialog", { name: "Validate sample files" });
      await expect(dialog.locator(".cards-modal__header")).toHaveCSS("position", "sticky");
      await expect(dialog.locator(".cards-modal__footer")).toHaveCSS("position", "sticky");
      const dropzone = dialog.locator(".cards-dropzone");
      await expect(dropzone).toBeVisible();
      if (vp.width === 360) {
        const panel = await dialog.locator(".cards-modal").boundingBox();
        expect(panel!.y + panel!.height).toBeCloseTo(vp.height, 0);
      }
      await dropzone.locator('input[type="file"]').setInputFiles([
        { name: "fixture.csv", mimeType: "text/csv", buffer: Buffer.from("entry,amount\nsample,10") },
        { name: "fixture.json", mimeType: "application/json", buffer: Buffer.from("{}") },
        { name: "fixture.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-fixture") },
        { name: "fixture.txt", mimeType: "text/plain", buffer: Buffer.from("sample") },
      ]);
      await expect(dropzone.getByText("Accepted", { exact: true })).toHaveCount(3);
      await expect(dropzone.getByText("Unsupported format")).toBeVisible();
      await dropzone.getByRole("button", { name: "Remove fixture.txt" }).click();
      await expect(dropzone.getByText("Unsupported format")).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      expect(errors.consoleErrors).toEqual([]);
      expect(errors.pageErrors).toEqual([]);
    });

    test(`media layouts, local composer, and extended presets at ${vp.name}`, async ({ page }) => {
      const errors = attachErrorCollectors(page);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await openView(page, "catalog");
      await clickCatalogTab(page, "data");

      const media = page.locator('[data-cards-card-id="catalog-media"]');
      const items = media.locator(".cards-media__item:visible");
      await expect(media).toHaveClass(/cards-media--grid-2x2/);
      await expect(items).toHaveCount(4);
      for (const cover of await items.locator("img").all()) {
        await cover.scrollIntoViewIfNeeded();
        await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      }
      await media.getByRole("button", { name: "Compact list" }).click();
      await expect(media).toHaveClass(/cards-media--list-compact/);
      await expect(items).toHaveCount(5);
      const play = media.getByRole("button", { name: "Play Pulse sequence" });
      await play.click();
      await expect(play).toHaveAttribute("data-cards-playback", "playing");
      await expect(play).toBeFocused();
      await play.click();
      await expect(play).toHaveAttribute("data-cards-playback", "idle");
      await media.getByRole("button", { name: "Grid", exact: true }).click();
      await expect(items).toHaveCount(4);

      await clickCatalogTab(page, "agentic");
      const stream = page.locator('[data-cards-card-id="catalog-stream"]');
      const input = stream.getByRole("textbox");
      const turns = stream.locator(".cards-stream__turn");
      await expect(stream.locator(".cards-stream__tool")).toBeVisible();
      await expect(stream.locator(".cards-stream__grounded .cards-telemetry")).toBeVisible();
      await input.fill("Synthetic prompt");
      await input.dispatchEvent("keydown", { key: "Enter", isComposing: true });
      await expect(turns).toHaveCount(2);
      await input.press("Shift+Enter");
      await expect(input).toHaveValue("Synthetic prompt\n");
      await input.press("Enter");
      await expect(turns).toHaveCount(3);
      await expect(turns.last()).toHaveAttribute("data-cards-role", "user");
      await expect(turns.last()).toContainText("Synthetic prompt");
      await expect(input).toBeEmpty();

      await openView(page, "playground");
      for (const preset of EXTENDED_PRESETS) {
        await openExtendedPreset(page, preset);
        await assertZeroHorizontalOverflow(page, `${vp.name} #playground ${preset.id}`);
      }
      expect(errors.consoleErrors).toEqual([]);
      expect(errors.pageErrors).toEqual([]);
    });
  }

  test("Playground preserves the stream on nested-stream errors and renders standalone media", async ({ page }) => {
    const errors = attachErrorCollectors(page);
    await openView(page, "playground");
    await openExtendedPreset(page, EXTENDED_PRESETS[1]);
    const editor = page.locator(".docs-json-editor__input");
    const deck = JSON.parse(await editor.inputValue());
    deck.cards[0].turns[1].groundedCards.push(structuredClone(deck.cards[0]));
    await editor.fill(JSON.stringify(deck, null, 2));
    await expect(page.locator(".docs-validation-console")).toContainText("NESTED_STREAM_FORBIDDEN");
    await expect(page.locator(".docs-playground__preserved")).toBeVisible();
    await expect(page.locator(".docs-playground__preview-stage .cards-stream__turn")).toHaveCount(2);

    await editor.fill(JSON.stringify({ ...MEDIA_CARD, maxItems: 4 }, null, 2));
    await expect(page.locator(".docs-validation-console")).toHaveAttribute("data-valid", "true");
    await expect(page.locator(".docs-playground__preview-stage .cards-media__item")).toHaveCount(4);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });
});

test.describe("2. Contained-Mode Collapsed Header Regression Check", () => {
  const regressionViewports = [
    { name: "mobile-360", width: 360, height: 800 },
    { name: "laptop-1280", width: 1280, height: 800 },
    { name: "desktop-1440", width: 1440, height: 900 },
  ] as const;

  for (const vp of regressionViewports) {
    test(`collapsed Dossier & Telemetry header buttons stay inside card bounds at ${vp.name}`, async ({
      page,
    }) => {
      const errors = attachErrorCollectors(page);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await openView(page, "catalog");

      await clickTopbarButton(page, "Contained");
      await expect(page.locator("html")).toHaveAttribute("data-cards-canvas", "contained");
      await waitForLayoutSettle(page);

      for (const [tabId, cardId] of [
        ["core", "catalog-dossier"],
        ["data", "catalog-telemetry"],
      ] as const) {
        await clickCatalogTab(page, tabId);
        await waitForLayoutSettle(page);
        const card = page.locator(`[data-cards-card-id="${cardId}"]`);
        const collapseBtn = card.locator(".cards-card__collapse");
        const expandBtn = card.locator(".cards-card__expand");

        await expect(card).toBeVisible();
        await expect(collapseBtn).toBeVisible();

        // Collapse the card
        await collapseBtn.scrollIntoViewIfNeeded();
        await collapseBtn.click();
        await expect(card).toHaveAttribute("data-cards-collapsed", "true");
        await expect(collapseBtn).toHaveAttribute("aria-expanded", "false");
        await waitForLayoutSettle(page);

        const cardRect = await card.boundingBox();
        expect(cardRect, `${cardId} card bounding box`).not.toBeNull();

        for (const [btnName, btnLocator] of [
          ["collapse", collapseBtn],
          ["expand", expandBtn],
        ] as const) {
          if ((await btnLocator.count()) === 0) {
            continue;
          }
          await expect(btnLocator, `${cardId} ${btnName} button visible`).toBeVisible();
          const btnRect = await btnLocator.boundingBox();
          expect(btnRect, `${cardId} ${btnName} button bounding box`).not.toBeNull();
          expect(btnRect!.width, `${cardId} ${btnName} width > 0`).toBeGreaterThan(0);
          expect(btnRect!.height, `${cardId} ${btnName} height > 0`).toBeGreaterThan(0);
          expect(
            btnRect!.x + btnRect!.width,
            `${cardId} ${btnName} button clipped past card right edge`,
          ).toBeLessThanOrEqual(cardRect!.x + cardRect!.width + 1);
          expect(
            btnRect!.x,
            `${cardId} ${btnName} button clipped past card left edge`,
          ).toBeGreaterThanOrEqual(cardRect!.x - 1);
        }

        // Re-open cleanly via the collapse toggle button
        await collapseBtn.click();
        await expect(card).not.toHaveAttribute("data-cards-collapsed", "true");
        await expect(collapseBtn).toHaveAttribute("aria-expanded", "true");
      }

      await assertZeroHorizontalOverflow(page, `contained-${vp.name}`);
      expect(errors.consoleErrors).toEqual([]);
      expect(errors.pageErrors).toEqual([]);
    });
  }
});

test.describe("3. Zero-Scroll Viewport Mode Lock", () => {
  test("viewport mode locks #catalog at 1440x900 with zero main document vertical scrollbar", async ({
    page,
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openView(page, "catalog");

    await clickTopbarButton(page, "Viewport");
    await expect(page.locator("html")).toHaveAttribute("data-cards-canvas", "viewport");
    await clickCatalogTab(page, "data");
    await waitForLayoutSettle(page);
    const extended = page.locator(".cards-workspace__primary > :is(.cards-table, .cards-media)");
    await expect(extended).toHaveCount(2);

    const dims = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));

    expect(
      dims.scrollHeight,
      `Viewport mode vertical overflow: scrollHeight=${dims.scrollHeight} > innerHeight=${dims.innerHeight}`,
    ).toBeLessThanOrEqual(dims.innerHeight);
    expect(dims.scrollWidth).toBeLessThanOrEqual(dims.clientWidth);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });
});

test.describe("4. Interactive Primitives, Playground, Manual & EN/ES Parity", () => {
  test("EN <-> ES toggle updates localized copy cleanly across #catalog, #playground, and #manual", async ({
    page,
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 1280, height: 800 });

    await openView(page, "catalog");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator(".docs-topbar__nav a[href='#catalog']")).toHaveText("Catalog");
    await clickCatalogTab(page, "cqi");
    await expect(
      page.locator(".docs-cqi-section > .cards-card__header .cards-card__title"),
    ).toHaveText("Container Query Width Resizer");
    await clickCatalogTab(page, "agentic");
    await expect(
      page.locator(".docs-controls-section > .cards-card__header .cards-card__title"),
    ).toHaveText("Form & Navigation Controls");

    // Switch to Spanish
    await clickTopbarButton(page, "ES");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator(".docs-topbar__nav a[href='#catalog']")).toHaveText("Catálogo");
    await expect(
      page.locator(".docs-controls-section > .cards-card__header .cards-card__title"),
    ).toHaveText("Controles de Formulario y Navegación");
    await expect(page.getByPlaceholder("Escribe un mensaje de prueba")).toBeVisible();
    await clickCatalogTab(page, "cqi");
    await expect(
      page.locator(".docs-cqi-section > .cards-card__header .cards-card__title"),
    ).toHaveText("Simulador de Ancho con Container Queries");
    await clickCatalogTab(page, "data");
    await expect(page.getByRole("button", { name: "Validar archivos" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Lista compacta", exact: true })).toBeVisible();

    // Verify Spanish in #playground
    await page.locator(".docs-topbar__nav a[href='#playground']").click();
    await expect(page.locator('main[data-docs-view="playground"]')).toBeVisible();
    await expect(page.locator(".docs-playground__intro h1")).toContainText("Playground");
    await expect(page.locator(".docs-validation-console__label")).toContainText(
      "CONSOLA DE VALIDACIÓN",
    );
    await expect(page.locator('[data-preset-id="financial-ledger"]')).toHaveText("Registro financiero");
    await expect(page.locator('[data-preset-id="agent-stream"]')).toHaveText("Flujo del agente");

    // Verify Spanish in #manual
    await page.locator(".docs-topbar__nav a[href='#manual']").click();
    await expect(page.locator('main[data-docs-view="manual"]')).toBeVisible();
    await expect(page.locator(".docs-manual__h1")).toContainText("Referencia Técnica");
    await expect(page.locator("#ch-quickstart .cards-card__title")).toContainText("Inicio Rápido");
    await expect(page.locator("#ch-recipes .cards-card__title")).toContainText("React 19 / Next.js 16 SSR");
    await expect(page.getByText("Guía de migración gradual", { exact: true })).toBeVisible();

    // Toggle back to English and verify update
    await clickTopbarButton(page, "EN");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator(".docs-topbar__nav a[href='#catalog']")).toHaveText("Catalog");
    await expect(page.locator("#ch-quickstart .cards-card__title")).toContainText("Quickstart");
    await expect(page.locator("#ch-recipes .cards-card__title")).toContainText("React 19 / Next.js 16 SSR");

    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test("Gallery Lightbox and Card Expand overlay open, lock background, and Escape restores focus", async ({
    page,
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await openView(page, "catalog");
    await clickTopbarButton(page, "Fluid");
    await clickCatalogTab(page, "data");
    await waitForLayoutSettle(page);

    // 1) Gallery Lightbox
    const galleryTrigger = page
      .locator('[data-cards-card-id="catalog-gallery"] .cards-gallery__trigger')
      .first();
    await galleryTrigger.scrollIntoViewIfNeeded();
    await galleryTrigger.click();

    const dialog = page.locator('.cards-overlay-dialog[role="dialog"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(".cards-lightbox__img")).toBeVisible();
    const isBgInertDuringLightbox = await page.evaluate(
      () => (document.getElementById("app") as HTMLElement | null)?.inert === true,
    );
    expect(isBgInertDuringLightbox).toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(galleryTrigger).toBeFocused();

    // 2) Card "+" Expand Overlay
    const expandTrigger = page
      .locator('[data-cards-card-id="catalog-telemetry"] .cards-card__expand')
      .first();
    await expandTrigger.scrollIntoViewIfNeeded();
    await expandTrigger.click();

    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(dialog.locator('[data-cards-card-id="catalog-telemetry"]')).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(expandTrigger).toBeFocused();

    const isBgInertAfterClose = await page.evaluate(
      () => (document.getElementById("app") as HTMLElement | null)?.inert === true,
    );
    expect(isBgInertAfterClose).toBe(false);

    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test("Playground reports invalid JSON and unsafe javascript: URL without crashing or wiping last valid preview", async ({
    page,
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await openView(page, "playground");

    const editor = page.locator(".docs-json-editor__input");
    const consolePanel = page.locator(".docs-validation-console");
    const preservedBanner = page.locator(".docs-playground__preserved");
    const previewCards = page.locator(".docs-playground__preview-stage .cards-card");

    await expect(consolePanel).toHaveAttribute("data-valid", "true");
    const initialPreviewCount = await previewCards.count();
    expect(initialPreviewCount).toBeGreaterThan(0);

    // 1) Inject invalid JSON syntax
    await editor.fill('{ "schemaVersion": "1.0", broken');
    await expect(consolePanel).toHaveAttribute("data-valid", "false");
    await expect(consolePanel.locator(".docs-validation-list__item").first()).toBeVisible();
    await expect(preservedBanner).toBeVisible();
    await expect(previewCards).toHaveCount(initialPreviewCount);

    // 2) Inject valid JSON containing an unsafe javascript:alert(1) URL
    const unsafeSpec = JSON.stringify(
      {
        $schema: "https://cards.ronet.site/schemas/v1/card.schema.json",
        id: "xss-probe-card",
        type: "hero",
        header: {
          title: "Security Probe",
        },
        actions: [
          {
            id: "unsafe-link",
            label: "Trigger",
            href: "javascript:alert(1)",
          },
        ],
      },
      null,
      2,
    );

    await editor.fill(unsafeSpec);
    await expect(consolePanel).toHaveAttribute("data-valid", "false");
    await expect(consolePanel).toContainText("UNSAFE_URL");
    await expect(consolePanel).toContainText("$.actions[0].href");
    await expect(preservedBanner).toBeVisible();
    await expect(previewCards).toHaveCount(initialPreviewCount);

    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test("Manual renders all 7 chapters in Contained mode and Open in Playground deep-links example", async ({
    page,
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await openView(page, "manual");
    await waitForLayoutSettle(page);

    const chapters = page.locator(".docs-manual__chapter");
    await expect(chapters).toHaveCount(7);

    // Verify Contained editorial reading mode max-width constraint
    const pageWidth = await page.evaluate(() => {
      const pageEl = document.querySelector(".docs-page");
      return pageEl ? pageEl.getBoundingClientRect().width : 0;
    });
    expect(pageWidth).toBeGreaterThan(0);
    expect(pageWidth).toBeLessThanOrEqual(76 * 16 + 2);

    // Click the first "Open in Playground" button
    const openBtn = page
      .locator(".docs-manual__code-bar button")
      .filter({ hasText: "Open in Playground" })
      .first();
    await expect(openBtn).toBeVisible();
    await openBtn.click();

    await expect(page).toHaveURL(/#playground$/);
    await expect(page.locator('main[data-docs-view="playground"]')).toBeVisible();
    await expect(page.locator(".docs-json-editor__input")).toHaveValue(/manual-quickstart-hero/);
    await expect(page.locator(".docs-validation-console")).toHaveAttribute("data-valid", "true");
    await expect(
      page.locator('.docs-playground__preview-stage [data-cards-card-id="manual-quickstart-hero"]'),
    ).toBeVisible();

    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });
});

test.describe("5. Published Schemas & MPA Route Integrity", () => {
  test("published Draft 2020-12 schemas and /oritinerary/ MPA route return HTTP 200", async ({
    request,
    page,
  }) => {
    for (const schemaPath of [
      "/schemas/v1/card.schema.json",
      "/schemas/v1/deck.schema.json",
    ] as const) {
      const response = await request.get(schemaPath);
      expect(response.status(), `${schemaPath} status`).toBe(200);
      const schema = (await response.json()) as Record<string, unknown>;
      expect(schema.$schema).toBe("https://json-schema.org/draft/2020-12/schema");
      expect(typeof schema.$id).toBe("string");
      expect(String(schema.$id)).toContain(schemaPath);
      if (schemaPath.endsWith("/card.schema.json")) {
        const defs = schema.$defs as { CardArchetype: { enum: string[] } };
        expect(defs.CardArchetype.enum.toSorted()).toEqual([
          "calendar", "dossier", "gallery", "hero", "list", "map", "media", "step", "stream", "table", "telemetry",
        ]);
      }
    }

    const oritineraryRes = await request.get("/oritinerary/");
    expect(oritineraryRes.status(), "/oritinerary/ HTTP status").toBe(200);
    const html = await oritineraryRes.text();
    expect(html.toLowerCase()).toContain("<!doctype html>");

    const errors = attachErrorCollectors(page);
    await page.goto("/oritinerary/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).toBeVisible();
    expect(errors.pageErrors).toEqual([]);
  });
});

test.describe("6. Automated WCAG 2.1 AA Accessibility Audit (@axe-core/playwright)", () => {
  const auditTargets: Array<{
    view: (typeof VIEWS)[number];
    theme: "dark" | "light";
    accent: "signal" | "transit";
  }> = [
    { view: "catalog", theme: "dark", accent: "signal" },
    { view: "catalog", theme: "light", accent: "signal" },
    { view: "catalog", theme: "dark", accent: "transit" },
    { view: "catalog", theme: "light", accent: "transit" },
    { view: "playground", theme: "dark", accent: "signal" },
    { view: "playground", theme: "light", accent: "signal" },
    { view: "manual", theme: "dark", accent: "signal" },
    { view: "manual", theme: "light", accent: "signal" },
  ];

  for (const target of auditTargets) {
    test(`zero critical or serious WCAG 2.1 AA violations on #${target.view} (${target.theme} / ${target.accent})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await openView(page, target.view);

      if (target.view === "catalog") {
        await clickTopbarButton(page, "Fluid");
      }
      await clickTopbarButton(page, target.theme === "dark" ? "Dark" : "Light");
      await expect(page.locator("html")).toHaveAttribute("data-cards-theme", target.theme);
      await clickTopbarButton(page, target.accent === "transit" ? "Transit" : "Signal");
      await expect(page.locator("html")).toHaveAttribute("data-cards-accent", target.accent);
      await waitForLayoutSettle(page);

      const context = `#${target.view} (${target.theme} / ${target.accent})`;
      await assertWcag(page, context);
      if (target.view === "playground") {
        for (const preset of EXTENDED_PRESETS) {
          await openExtendedPreset(page, preset);
          await assertWcag(page, `${context} ${preset.id}`);
        }
      }
    });
  }

  for (const theme of ["Dark", "Light"]) {
    test(`open file modal and validation chips meet WCAG 2.1 AA in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await openView(page, "catalog");
      await clickTopbarButton(page, theme);
      await clickCatalogTab(page, "data");
      await page.getByRole("button", { name: "Validate files" }).click();
      const dialog = page.getByRole("dialog", { name: "Validate sample files" });
      await dialog.locator('input[type="file"]').setInputFiles([
        { name: "fixture.csv", mimeType: "text/csv", buffer: Buffer.from("entry,amount") },
        { name: "fixture.txt", mimeType: "text/plain", buffer: Buffer.from("fixture") },
      ]);
      await expect(dialog.getByText("Accepted")).toBeVisible();
      await assertWcag(page, `mobile catalog dialog (${theme})`);
    });
  }
});

test.describe("7. Form & Navigation Controls Showcase (v1.1.0)", () => {
  for (const vp of VIEWPORTS) {
    test(`interactive tabs, accent-insensitive combobox, slider, switch, toast, and mobile toolbar at ${vp.name} (${vp.width}x${vp.height})`, async ({
      page,
    }) => {
      const errors = attachErrorCollectors(page);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await openView(page, "catalog");

      await clickTopbarButton(page, "Fluid");
      await clickCatalogTab(page, "agentic");
      await waitForLayoutSettle(page);

      const showcase = page.locator("#controls-showcase");
      await expect(showcase).toBeVisible();

      // 1) Tabs: click and keyboard ArrowRight / ArrowLeft
      const tabTrunk = showcase.locator('.cards-tabs__tab[data-cards-tab="trunk"]');
      const tabFares = showcase.locator('.cards-tabs__tab[data-cards-tab="fares"]');
      const tabAlerts = showcase.locator('.cards-tabs__tab[data-cards-tab="alerts"]');
      const panelTrunk = showcase.locator('.cards-tabs__panel[data-cards-panel="trunk"]');
      const panelFares = showcase.locator('.cards-tabs__panel[data-cards-panel="fares"]');
      const panelAlerts = showcase.locator('.cards-tabs__panel[data-cards-panel="alerts"]');

      await expect(tabTrunk).toHaveAttribute("aria-selected", "true");
      await expect(panelTrunk).toBeVisible();
      await expect(panelFares).toBeHidden();

      await tabFares.scrollIntoViewIfNeeded();
      await tabFares.click();
      await expect(tabFares).toHaveAttribute("aria-selected", "true");
      await expect(panelFares).toBeVisible();
      await expect(panelTrunk).toBeHidden();

      await tabFares.focus();
      await page.keyboard.press("ArrowRight");
      await expect(tabAlerts).toBeFocused();
      await expect(tabAlerts).toHaveAttribute("aria-selected", "true");
      await expect(panelAlerts).toBeVisible();

      await page.keyboard.press("ArrowLeft");
      await expect(tabFares).toBeFocused();
      await expect(tabFares).toHaveAttribute("aria-selected", "true");
      await expect(panelFares).toBeVisible();

      // 2) Combobox: accent-insensitive filter, option selection, and Escape dismiss
      const comboboxInput = showcase.locator("#docs-controls-combobox-input");
      const comboboxListbox = showcase.locator("#docs-controls-combobox-listbox");
      const comboboxReadout = showcase.locator('[data-controls-readout="combobox"]');

      await comboboxInput.scrollIntoViewIfNeeded();
      await comboboxInput.click();
      await comboboxInput.fill("relay");
      await expect(comboboxInput).toHaveAttribute("aria-expanded", "true");
      await expect(comboboxListbox).toBeVisible();

      const relayOption = comboboxListbox
        .locator(".cards-combobox__option")
        .filter({ hasText: "Relay Station" });
      await expect(relayOption).toBeVisible();
      await relayOption.click();

      await expect(comboboxInput).toHaveAttribute("aria-expanded", "false");
      await expect(comboboxInput).toHaveValue("Relay Station");
      await expect(comboboxReadout).toContainText("Relay Station");
      await expect(comboboxReadout).toContainText("E42");

      // Unaccented query followed by Escape dismiss restores committed selection
      await comboboxInput.fill("meridion");
      await expect(comboboxInput).toHaveAttribute("aria-expanded", "true");
      await expect(
        comboboxListbox.locator(".cards-combobox__option").filter({ hasText: "Meridian Terminal" }),
      ).toBeVisible();
      await comboboxInput.press("Escape");
      await expect(comboboxInput).toHaveAttribute("aria-expanded", "false");
      await expect(comboboxListbox).toBeHidden();
      await expect(comboboxInput).toHaveValue("Relay Station");

      // 3) Slider live tabular-nums readout, select, switch toggle, and toast push/dismiss
      const sliderInput = showcase.locator("#docs-controls-slider");
      const sliderReadout = showcase.locator('[data-controls-readout="slider"]');
      await sliderInput.scrollIntoViewIfNeeded();
      await sliderInput.fill("45");
      await expect(sliderReadout).toHaveText("45 min");

      const selectEl = showcase.locator("#docs-controls-select");
      await selectEl.selectOption("feeder");
      await expect(selectEl).toHaveValue("feeder");

      const switchBtn = showcase.locator("[data-controls-switch]");
      await expect(switchBtn).toHaveAttribute("aria-checked", "false");
      await switchBtn.click();
      await expect(switchBtn).toHaveAttribute("aria-checked", "true");
      await switchBtn.click();
      await expect(switchBtn).toHaveAttribute("aria-checked", "false");

      const toastTrigger = showcase.locator("[data-controls-toast-trigger]");
      await toastTrigger.scrollIntoViewIfNeeded();
      await toastTrigger.click();

      const activeToast = page.locator(".cards-toast-region .cards-toast").first();
      await expect(activeToast).toBeVisible();
      await expect(activeToast).toContainText("45 min");

      await activeToast.locator(".cards-toast__dismiss").click();
      await expect(page.locator(".cards-toast-region .cards-toast")).toHaveCount(0);

      // 4) Contained Mobile PWA Toolbar preview interaction & bounds check
      const toolbar = showcase.locator("[data-controls-toolbar]");
      const routesToolbarBtn = toolbar.locator('[data-toolbar-id="routes"]');
      await routesToolbarBtn.scrollIntoViewIfNeeded();
      await routesToolbarBtn.click();
      await expect(routesToolbarBtn).toHaveAttribute("aria-current", "page");
      await expect(routesToolbarBtn).toHaveAttribute("data-active", "true");

      const toolbarMetrics = await toolbar.evaluate((el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      }));
      expect(
        toolbarMetrics.scrollWidth,
        `${vp.name}: .cards-toolbar overflowed (scrollWidth=${toolbarMetrics.scrollWidth} > clientWidth=${toolbarMetrics.clientWidth})`,
      ).toBeLessThanOrEqual(toolbarMetrics.clientWidth);

      const toolbarBox = await toolbar.boundingBox();
      expect(toolbarBox).not.toBeNull();
      const itemCount = await toolbar.locator(".cards-toolbar__item").count();
      expect(itemCount).toBe(4);
      for (let i = 0; i < itemCount; i += 1) {
        const itemBox = await toolbar.locator(".cards-toolbar__item").nth(i).boundingBox();
        expect(itemBox).not.toBeNull();
        expect(itemBox!.x).toBeGreaterThanOrEqual(toolbarBox!.x - 1);
        expect(itemBox!.x + itemBox!.width).toBeLessThanOrEqual(
          toolbarBox!.x + toolbarBox!.width + 1,
        );
      }

      await assertZeroHorizontalOverflow(page, `controls-${vp.name}`);
      expect(errors.consoleErrors).toEqual([]);
      expect(errors.pageErrors).toEqual([]);
    });
  }
});

test.describe("8. US-026 Catalog Tabs, Collapse Reflow, Centered CQI, and Theme-Aware Gallery SVGs", () => {
  test("collapsing cards in workspace does not leave oversized secondary void on desktop", async ({
    page,
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await openView(page, "catalog");
    await clickTopbarButton(page, "Fluid");
    await clickCatalogTab(page, "data");
    await waitForLayoutSettle(page);

    const workspace = page.locator(".cards-workspace");
    const secondary = page.locator(".cards-workspace__secondary");
    const secondaryBoxBefore = await secondary.boundingBox();
    expect(secondaryBoxBefore).not.toBeNull();
    // Secondary rail should size to its content instead of stretching to full 100dvh (~712px)
    expect(secondaryBoxBefore!.height).toBeLessThan(650);

    const listCard = secondary.locator('[data-cards-card-id="catalog-list"]');
    await listCard.locator(".cards-card__collapse").click();
    await expect(listCard).toHaveAttribute("data-cards-collapsed", "true");
    await waitForLayoutSettle(page);

    const secondaryBoxAfter = await secondary.boundingBox();
    expect(secondaryBoxAfter).not.toBeNull();
    expect(secondaryBoxAfter!.height).toBeLessThan(120);
    await expect(workspace).toBeVisible();
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test("CQI Lab frames and horizontally centers narrow preview surface with tabular-nums readout", async ({
    page,
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await openView(page, "catalog");
    await clickCatalogTab(page, "cqi");
    await waitForLayoutSettle(page);

    const stage = page.locator("#cqi-simulator .docs-stage");
    const frame = page.locator("#cqi-simulator .docs-resizer-frame");
    const meta = page.locator("#cqi-simulator .docs-stage-meta");
    await expect(meta).toHaveCSS("font-variant-numeric", "tabular-nums");

    await page.locator('#cqi-simulator button:has-text("320px")').click();
    await waitForLayoutSettle(page);

    const stageBox = await stage.boundingBox();
    const frameBox = await frame.boundingBox();
    expect(stageBox).not.toBeNull();
    expect(frameBox).not.toBeNull();
    const stageCenter = stageBox!.x + stageBox!.width / 2;
    const frameCenter = frameBox!.x + frameBox!.width / 2;
    expect(Math.abs(stageCenter - frameCenter)).toBeLessThanOrEqual(4);
    expect(frameBox!.width).toBeCloseTo(320, 0);

    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test("Gallery SVG plates hydrate with theme-aware CSS variables in Dark and Light modes", async ({
    page,
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await openView(page, "catalog");
    await clickCatalogTab(page, "data");
    await waitForLayoutSettle(page);

    const firstImg = page.locator('[data-cards-card-id="catalog-gallery"] .cards-gallery__media').first();
    await expect(firstImg).toHaveAttribute("data-cards-plate-src", "/plates/plate-01.svg");
    await expect.poll(() => firstImg.getAttribute("src")).toMatch(/^blob:/);
    const darkSrc = await firstImg.getAttribute("src");

    await clickTopbarButton(page, "Light");
    await expect(page.locator("html")).toHaveAttribute("data-cards-theme", "light");
    await expect.poll(() => firstImg.getAttribute("src")).not.toBe(darkSrc);
    await expect.poll(() => firstImg.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);

    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });
});

test.describe("9. v1.2.2 Unified Shell Parity, Viewport Containment, Fluid Stream & Media Balance", () => {
  test("Archetypes 09-11 and M5 Controls share unified card chrome and Table/Media expand overlays cleanly", async ({
    page,
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await openView(page, "catalog");
    await clickTopbarButton(page, "Fluid");
    await waitForLayoutSettle(page);

    // Sticky catalog tabs render real localized count badges
    await expect(
      page.locator('.docs-catalog-tabs > .cards-tabs__list .cards-tabs__tab[data-cards-tab="core"]'),
    ).toContainText("(6)");
    await expect(
      page.locator('.docs-catalog-tabs > .cards-tabs__list .cards-tabs__tab[data-cards-tab="data"]'),
    ).toContainText("(6)");
    await expect(
      page.locator('.docs-catalog-tabs > .cards-tabs__list .cards-tabs__tab[data-cards-tab="agentic"]'),
    ).toContainText("(2)");
    await expect(
      page.locator('.docs-catalog-tabs > .cards-tabs__list .cards-tabs__tab[data-cards-tab="cqi"]'),
    ).toContainText("(1)");

    // Data & Media tab: unified chrome + expand overlay on Table (09) & Media (10)
    await clickCatalogTab(page, "data");
    await waitForLayoutSettle(page);

    // Right rail stays expanded by default on desktop
    const listCard = page.locator('.cards-workspace__secondary [data-cards-card-id="catalog-list"]');
    await expect(listCard).toBeVisible();
    await expect(listCard).not.toHaveAttribute("data-cards-collapsed", "true");

    const dialog = page.locator('.cards-overlay-dialog[role="dialog"]');
    for (const [cardId, expectedKicker] of [
      ["catalog-ledger", "ARCHETYPE 09 // TABLE"],
      ["catalog-media", "ARCHETYPE 10 // MEDIA"],
    ] as const) {
      const card = page.locator(`[data-cards-card-id="${cardId}"]`);
      await expect(card.locator(".cards-card__kicker")).toHaveText(expectedKicker);
      await expect(card.locator(".cards-card__subtitle")).toBeVisible();
      await expect(card.locator(".cards-card__status")).toBeVisible();
      await expect(card.locator(".cards-card__collapse")).toBeVisible();
      const expandBtn = card.locator(".cards-card__expand");
      await expect(expandBtn).toBeVisible();

      await expandBtn.scrollIntoViewIfNeeded();
      await expandBtn.click();
      await expect(dialog).toBeVisible();
      await expect(dialog.locator(`[data-cards-card-id="${cardId}"]`)).toBeVisible();
      const bgInert = await page.evaluate(
        () => (document.getElementById("app") as HTMLElement | null)?.inert === true,
      );
      expect(bgInert).toBe(true);
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(expandBtn).toBeFocused();
    }

    // Balanced 2x2 media tiles with capped cover height
    const mediaCovers = page.locator('[data-cards-card-id="catalog-media"] .cards-media__item:visible .cards-media__cover');
    await expect(mediaCovers).toHaveCount(4);
    for (const cover of await mediaCovers.all()) {
      const box = await cover.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.height).toBeLessThanOrEqual(180);
    }

    // Agentic & Forms tab: unified chrome on Stream (11) & M5 Controls + bounded Fluid feed height
    await clickCatalogTab(page, "agentic");
    await waitForLayoutSettle(page);

    const stream = page.locator('[data-cards-card-id="catalog-stream"]');
    await expect(stream.locator(".cards-card__kicker").first()).toHaveText("ARCHETYPE 11 // STREAM");
    await expect(stream.locator(".cards-card__subtitle").first()).toBeVisible();
    await expect(stream.locator(".cards-card__status").first()).toBeVisible();
    const feedBox = await stream.locator(".cards-stream__feed").boundingBox();
    expect(feedBox).not.toBeNull();
    expect(feedBox!.height).toBeLessThanOrEqual(490);

    const controls = page.locator("#controls-showcase");
    await expect(controls).toHaveClass(/cards-card/);
    await expect(controls.locator(".cards-card__status")).toBeVisible();
    await expect(controls.locator(".cards-card__collapse")).toBeVisible();
    await expect(controls.locator(".cards-card__expand")).toBeVisible();

    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test("Viewport mode keeps 100dvh lock without hiding sibling M5 Controls or clipping collapsed headers", async ({
    page,
  }) => {
    const errors = attachErrorCollectors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await openView(page, "catalog");
    await clickTopbarButton(page, "Viewport");
    await expect(page.locator("html")).toHaveAttribute("data-cards-canvas", "viewport");

    for (const tabId of ["core", "data", "agentic", "cqi"] as const) {
      await clickCatalogTab(page, tabId);
      await waitForLayoutSettle(page);

      const dims = await page.evaluate(() => ({
        scrollHeight: document.documentElement.scrollHeight,
        innerHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(dims.scrollHeight, `Viewport ${tabId} vertical overflow`).toBeLessThanOrEqual(dims.innerHeight);
      expect(dims.scrollWidth, `Viewport ${tabId} horizontal overflow`).toBeLessThanOrEqual(dims.clientWidth);

      if (tabId === "data") {
        const listCard = page.locator('.cards-workspace__secondary [data-cards-card-id="catalog-list"]');
        await expect(listCard).toBeVisible();
        await expect(listCard).not.toHaveAttribute("data-cards-collapsed", "true");
      }

      if (tabId === "agentic") {
        await expect(page.locator('[data-cards-card-id="catalog-stream"]')).toBeVisible();
        await expect(page.locator("#controls-showcase")).toBeVisible();
      }

      if (tabId === "cqi") {
        await expect(page.locator("#cqi-simulator")).toBeVisible();
      }
    }

    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });
});
