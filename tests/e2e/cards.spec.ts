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

    // Switch to Spanish
    await clickTopbarButton(page, "ES");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator(".docs-topbar__nav a[href='#catalog']")).toHaveText("Catálogo");
    await expect(
      page.locator(".docs-cqi-section > .cards-card__header .cards-card__title"),
    ).toHaveText("Simulador de Ancho con Container Queries");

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

    // Toggle back to English and verify update
    await clickTopbarButton(page, "EN");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator(".docs-topbar__nav a[href='#catalog']")).toHaveText("Catalog");
    await expect(page.locator("#ch-quickstart .cards-card__title")).toContainText("Quickstart");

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
  const auditTargets: Array<{ view: (typeof VIEWS)[number]; theme: "dark" | "light" }> = [
    { view: "catalog", theme: "dark" },
    { view: "catalog", theme: "light" },
    { view: "playground", theme: "dark" },
    { view: "playground", theme: "light" },
    { view: "manual", theme: "dark" },
    { view: "manual", theme: "light" },
  ];

  for (const target of auditTargets) {
    test(`zero critical or serious WCAG 2.1 AA violations on #${target.view} (${target.theme} theme)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await openView(page, target.view);

      await clickTopbarButton(page, target.theme === "dark" ? "Dark" : "Light");
      await expect(page.locator("html")).toHaveAttribute("data-cards-theme", target.theme);
      await waitForLayoutSettle(page);

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      const blocking = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );

      expect(
        blocking,
        `axe-core violations on #${target.view} (${target.theme}):\n${JSON.stringify(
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
