import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const docsRequire = createRequire(new URL("../../apps/docs/package.json", import.meta.url));
const viteRequire = createRequire(docsRequire.resolve("vite/package.json"));
const { buildSync } = viteRequire("esbuild");
const cssPath = fileURLToPath(new URL("../../packages/css/dist/cards.css", import.meta.url));
let fixture: string;

test.beforeAll(() => {
  fixture = buildSync({
    entryPoints: [fileURLToPath(new URL("../../packages/react/test/modal-dropzone.fixture.tsx", import.meta.url))],
    bundle: true,
    write: false,
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
  }).outputFiles[0].text;
});

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setContent('<html lang="en" data-cards-theme="dark"><head><title>Importer</title></head><body><div id="app"></div></body></html>');
  await page.addStyleTag({ path: cssPath });
  await page.addScriptTag({ content: fixture });
});

test("the modal isolates its background, cycles focus and restores focus after dismissal and unmount", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open importer" });
  const modal = page.getByRole("dialog", { name: "Import statements" });
  const close = modal.getByRole("button", { name: "Close" });
  const unmount = modal.getByRole("button", { name: "Unmount importer" });
  await trigger.click();
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(unmount).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(modal.locator('input[type="file"]')).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
  await expect(page.locator("main")).not.toHaveAttribute("inert");
  await expect(trigger).toBeFocused();

  const backdrop = page.locator(".cards-modal-backdrop");
  await trigger.click();
  await backdrop.click({ position: { x: 4, y: 4 } });
  await expect(modal).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await page.getByLabel("Allow Escape and backdrop").uncheck();
  await trigger.click();
  await page.keyboard.press("Escape");
  await backdrop.click({ position: { x: 4, y: 4 } });
  await expect(modal).toBeVisible();
  await unmount.click();
  await expect(modal).toHaveCount(0);
  await expect(page.locator("main")).not.toHaveAttribute("inert");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Allow Escape and backdrop")).toBeFocused();
});

test("the mobile sheet anchors to the viewport and the dropzone handles picker, drag and removal", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.getByRole("button", { name: "Open importer" }).click();
  const modal = page.getByRole("dialog");
  const bounds = await modal.boundingBox();
  expect(bounds?.x).toBe(0);
  expect(bounds?.width).toBe(360);
  expect((bounds?.y ?? 0) + (bounds?.height ?? 0)).toBe(700);
  await expect(modal).toHaveCSS("animation-name", "none");
  const body = modal.locator(".cards-modal__body");
  expect(await body.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);

  const zone = modal.locator(".cards-dropzone");
  const input = zone.locator('input[type="file"]');
  await page.keyboard.press("Tab");
  await expect(input).toBeFocused();
  await expect(zone.locator("label")).toHaveCSS("outline-style", "solid");
  const chooser = page.waitForEvent("filechooser");
  await page.keyboard.press("Space");
  await (await chooser).setFiles({ name: "first.csv", mimeType: "text/csv", buffer: Buffer.from("abc") });
  await expect(zone.getByText("first.csv")).toBeVisible();
  const remove = zone.getByRole("button", { name: "Remove first.csv" });
  expect((await remove.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await remove.click();
  await expect(zone.getByText("first.csv")).toHaveCount(0);

  const transfer = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(["a"], "drop.csv"));
    data.items.add(new File(["b"], "invalid.txt"));
    return data;
  });
  const label = zone.getByText("Choose statements", { exact: true });
  await zone.dispatchEvent("dragenter", { dataTransfer: transfer });
  await label.dispatchEvent("dragenter", { dataTransfer: transfer });
  await zone.dispatchEvent("dragleave", { dataTransfer: transfer });
  await expect(zone).toHaveAttribute("data-cards-drop-state", "drag-over");
  await label.dispatchEvent("drop", { dataTransfer: transfer });
  await transfer.dispose();
  await expect(zone).toHaveAttribute("data-cards-drop-state", "error");
  await expect(zone.getByRole("alert")).toHaveText("INVALID_TYPE");
  await expect(zone.getByText("drop.csv")).toBeVisible();

  for (const theme of ["dark", "light"]) {
    await page.locator("html").evaluate((element, value) => element.setAttribute("data-cards-theme", value), theme);
    const { violations } = await new AxeBuilder({ page }).include(".cards-modal")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations).toEqual([]);
  }
});
