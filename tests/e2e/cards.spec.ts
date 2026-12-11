import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1280", width: 1280, height: 800 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

const VIEWS = ["catalog", "playground", "manual"] as const;

const EIGHT_ARCHETYPE_CARD_IDS = [
  "catalog-hero",
  "catalog-telemetry",
  "catalog-dossier",
  "catalog-step",
  "catalog-gallery",
  "catalog-map",
  "catalog-calendar",
  "catalog-list",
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

    test(`all 8 archetypes render visibly in #catalog at ${vp.name} with zero runtime errors`, async ({
      page,
    }) => {
      const errors = attachErrorCollectors(page);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await openView(page, "catalog");

      // Ensure fluid mode so all 8 cards are uncollapsed and visible
      await clickTopbarButton(page, "Fluid");
      await waitForLayoutSettle(page);

      for (const cardId of EIGHT_ARCHETYPE_CARD_IDS) {
        const card = page.locator(`[data-cards-card-id="${cardId}"]`).first();
        await expect(card, `Card ${cardId} should be visible`).toBeVisible();
        const box = await card.boundingBox();
        expect(box, `Card ${cardId} should have non-zero bounding box`).not.toBeNull();
        expect(box!.width).toBeGreaterThan(0);
        expect(box!.height).toBeGreaterThan(0);
      }

      // Confirm extended archetypes internal primitives render visibly
      await expect(
        page.locator('[data-cards-card-id="catalog-gallery"] .cards-gallery__trigger').first(),
      ).toBeVisible();
      await expect(
        page.locator('[data-cards-card-id="catalog-map"] .cards-map__coords').first(),
      ).toBeVisible();
      await expect(
        page.locator('[data-cards-card-id="catalog-calendar"] .cards-calendar__day').first(),
      ).toBeVisible();

      expect(errors.consoleErrors, "Unexpected console.error messages").toEqual([]);
      expect(errors.pageErrors, "Unexpected uncaught page errors").toEqual([]);
    });
  }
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

      for (const cardId of ["catalog-dossier", "catalog-telemetry"] as const) {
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
    await waitForLayoutSettle(page);

    const dims = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));

    expect(
      dims.scrollHeight,
      `Viewport mode vertical overflow: scrollHeight=${dims.scrollHeight} > innerHeight=${dims.innerHeight}`,
    ).toBeLessThanOrEqual(dims.innerHeight + 1);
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
    await expect(
      page.locator(".docs-cqi-section > .cards-card__header .cards-card__title"),
    ).toHaveText("Container Query Width Resizer");
    await expect(
      page.locator(".docs-controls-section > .cards-card__header .cards-card__title"),
    ).toHaveText("Form & Navigation Controls");

    // Switch to Spanish
    await clickTopbarButton(page, "ES");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator(".docs-topbar__nav a[href='#catalog']")).toHaveText("Catálogo");
    await expect(
      page.locator(".docs-cqi-section > .cards-card__header .cards-card__title"),
    ).toHaveText("Simulador de Ancho con Container Queries");
    await expect(
      page.locator(".docs-controls-section > .cards-card__header .cards-card__title"),
    ).toHaveText("Controles de Formulario y Navegación");

    // Verify Spanish in #playground
    await page.locator(".docs-topbar__nav a[href='#playground']").click();
    await expect(page.locator('main[data-docs-view="playground"]')).toBeVisible();
    await expect(page.locator(".docs-playground__intro h1")).toContainText("Playground");
    await expect(page.locator(".docs-validation-console__label")).toContainText(
      "CONSOLA DE VALIDACIÓN",
    );

    // Verify Spanish in #manual
    await page.locator(".docs-topbar__nav a[href='#manual']").click();
    await expect(page.locator('main[data-docs-view="manual"]')).toBeVisible();
    await expect(page.locator(".docs-manual__h1")).toContainText("Referencia Técnica");
    await expect(page.locator("#ch-quickstart .cards-card__title")).toContainText("Inicio Rápido");
    await expect(page.locator("#ch-recipes .cards-card__title")).toContainText("React 19 / Next.js 16 SSR");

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

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      const blocking = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );

      expect(
        blocking,
        `axe-core violations on #${target.view} (${target.theme} / ${target.accent}):\n${JSON.stringify(
          blocking.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => ({ target: n.target, failureSummary: n.failureSummary })),
          })),
          null,
          2,
        )}`,
      ).toEqual([]);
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
      await comboboxInput.fill("estacion");
      await expect(comboboxInput).toHaveAttribute("aria-expanded", "true");
      await expect(comboboxListbox).toBeVisible();

      const cadOption = comboboxListbox
        .locator(".cards-combobox__option")
        .filter({ hasText: "Estación CAD" });
      await expect(cadOption).toBeVisible();
      await cadOption.click();

      await expect(comboboxInput).toHaveAttribute("aria-expanded", "false");
      await expect(comboboxInput).toHaveValue("Estación CAD");
      await expect(comboboxReadout).toContainText("Estación CAD");
      await expect(comboboxReadout).toContainText("E42");

      // Unaccented query followed by Escape dismiss restores committed selection
      await comboboxInput.fill("bogota");
      await expect(comboboxInput).toHaveAttribute("aria-expanded", "true");
      await expect(
        comboboxListbox.locator(".cards-combobox__option").filter({ hasText: "Bogotá — Calle 26" }),
      ).toBeVisible();
      await comboboxInput.press("Escape");
      await expect(comboboxInput).toHaveAttribute("aria-expanded", "false");
      await expect(comboboxListbox).toBeHidden();
      await expect(comboboxInput).toHaveValue("Estación CAD");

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
