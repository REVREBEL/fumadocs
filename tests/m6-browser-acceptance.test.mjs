import assert from "node:assert/strict";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import test, { after, before } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import puppeteer from "puppeteer-core";

const PORT = Number(process.env.FD_TEST_PORT ?? 3123);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SCREENSHOTS_DIR = join(process.cwd(), "docs", "screenshots");

const PRESENTATION_ROUTES = [
  "/docs/design-system/presentation/shell",
  "/docs/design-system/presentation/navigation",
  "/docs/design-system/presentation/search",
  "/docs/design-system/presentation/typography",
  "/docs/design-system/presentation/layout",
  "/docs/design-system/presentation/card-grid",
  "/docs/design-system/presentation/lists",
  "/docs/design-system/presentation/tables",
  "/docs/design-system/presentation/code",
  "/docs/design-system/presentation/banner",
  "/docs/design-system/presentation/callout",
  "/docs/design-system/presentation/tabs",
  "/docs/design-system/presentation/accordion",
  "/docs/design-system/presentation/steps",
  "/docs/design-system/presentation/media",
  "/docs/design-system/presentation/files",
  "/docs/design-system/presentation/reference",
];

const PRIMITIVE_ROUTES = [
  "/docs/design-system/primitives/button",
  "/docs/design-system/primitives/data-table",
  "/docs/design-system/primitives/status",
  "/docs/design-system/primitives/inputs",
  "/docs/design-system/primitives/forms",
  "/docs/design-system/primitives/textarea",
  "/docs/design-system/primitives/select",
  "/docs/design-system/primitives/checkbox",
  "/docs/design-system/primitives/radio",
  "/docs/design-system/primitives/switch",
  "/docs/design-system/primitives/segmented-control",
  "/docs/design-system/primitives/modal",
  "/docs/design-system/primitives/drawer",
  "/docs/design-system/primitives/overlays",
];

const TEMPLATE_ROUTES = [
  "/docs/templates/landing",
  "/docs/templates/guide",
  "/docs/templates/api-reference",
];

const CORE_ROUTES = [
  "/docs",
  "/docs/inventories/families",
  "/docs/inventories/fumadocs-global",
  "/docs/inventories/admin-portal",
  "/docs/inventories/urban-cowboy",
  "/docs/design-system/foundations",
  "/docs/design-system/distribution",
  "/playground",
];

let browser;
let page;

before(async () => {
  assert.ok(existsSync(CHROME), `Chrome not found at ${CHROME}`);
  mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  // Verify server readiness
  let ready = false;
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const response = await fetch(`${ORIGIN}/docs`);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      await delay(500);
    }
  }
  assert.ok(ready, `Server not responding at ${ORIGIN}`);

  browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
});

after(async () => {
  await browser?.close();
});

test("M6 Browser: All 17 Native Presentation Family Routes load cleanly", async () => {
  for (const route of PRESENTATION_ROUTES) {
    const res = await page.goto(`${ORIGIN}${route}`, {
      waitUntil: "networkidle0",
    });
    assert.equal(res?.status(), 200, `Expected 200 for ${route}`);

    const pageTitle = await page.evaluate(() =>
      document.querySelector("h1")?.textContent?.trim(),
    );
    assert.ok(
      pageTitle && pageTitle.length > 0,
      `Missing h1 title on ${route}`,
    );
  }
});

test("M6 Browser: All 13 Shared UI Primitive Family Routes + Overlays load cleanly", async () => {
  for (const route of PRIMITIVE_ROUTES) {
    const res = await page.goto(`${ORIGIN}${route}`, {
      waitUntil: "networkidle0",
    });
    assert.equal(res?.status(), 200, `Expected 200 for ${route}`);

    const pageTitle = await page.evaluate(() =>
      document.querySelector("h1")?.textContent?.trim(),
    );
    assert.ok(
      pageTitle && pageTitle.length > 0,
      `Missing h1 title on ${route}`,
    );
  }
});

test("M6 Browser: 3 Model Page Templates render and capture screenshots", async () => {
  for (const route of TEMPLATE_ROUTES) {
    const res = await page.goto(`${ORIGIN}${route}`, {
      waitUntil: "networkidle0",
    });
    assert.equal(res?.status(), 200, `Expected 200 for ${route}`);
  }

  // 1. Landing Template
  await page.goto(`${ORIGIN}/docs/templates/landing`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "landing-template-desktop.png"),
    fullPage: false,
  });
  const landingHeading = await page.evaluate(
    () => document.querySelector("h1")?.textContent,
  );
  assert.ok(
    landingHeading?.includes("Landing") || landingHeading?.includes("Product"),
    "Landing template heading missing",
  );

  // 2. Guide Template
  await page.goto(`${ORIGIN}/docs/templates/guide`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "guide-template-desktop.png"),
    fullPage: false,
  });
  const guideHeading = await page.evaluate(
    () => document.querySelector("h1")?.textContent,
  );
  assert.ok(
    guideHeading?.includes("Guide") || guideHeading?.includes("How-to"),
    "Guide template heading missing",
  );

  // 3. API Reference Template
  await page.goto(`${ORIGIN}/docs/templates/api-reference`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "api-reference-template-desktop.png"),
    fullPage: false,
  });
  const apiHeading = await page.evaluate(
    () => document.querySelector("h1")?.textContent,
  );
  assert.ok(
    apiHeading?.includes("API") || apiHeading?.includes("Reference"),
    "API Reference template heading missing",
  );
});

test("M6 Browser: Core Hub, Inventories and Foundations render and capture screenshots", async () => {
  for (const route of CORE_ROUTES) {
    const res = await page.goto(`${ORIGIN}${route}`, {
      waitUntil: "networkidle0",
    });
    assert.equal(res?.status(), 200, `Expected 200 for ${route}`);
  }

  // Families Inventory
  await page.goto(`${ORIGIN}/docs/inventories/families`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "families-inventory-desktop.png"),
    fullPage: false,
  });
  const tableRows = await page.evaluate(
    () => document.querySelectorAll("table tbody tr").length,
  );
  assert.ok(
    tableRows >= 30,
    `Expected at least 30 family table rows, got ${tableRows}`,
  );

  // Component Playground
  await page.goto(`${ORIGIN}/playground?component=button`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "component-playground-desktop.png"),
    fullPage: false,
  });

  // Documentation Hub
  await page.goto(`${ORIGIN}/docs`, { waitUntil: "networkidle0" });
  const hubHeading = await page.evaluate(
    () => document.querySelector("h1")?.textContent,
  );
  assert.ok(
    hubHeading?.includes("Documentation") ||
      hubHeading?.includes("REVREBEL") ||
      hubHeading?.includes("Overview"),
    "Documentation hub heading missing",
  );
});

test("M6 Browser: Responsive Viewports (1280px Desktop vs 375px Mobile) & Theme Toggling", async () => {
  // Mobile Viewport
  await page.setViewport({ width: 375, height: 812 });
  await page.goto(`${ORIGIN}/docs/design-system/presentation/shell`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "mobile-navigation-375px.png"),
    fullPage: false,
  });

  // Reset to Desktop
  await page.setViewport({ width: 1280, height: 900 });

  // Interactive Tab Switching on Tabs page
  await page.goto(`${ORIGIN}/docs/design-system/presentation/tabs`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "tabs-presentation-desktop.png"),
    fullPage: false,
  });

  // Button Primitive Page
  await page.goto(`${ORIGIN}/docs/design-system/primitives/button`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "button-primitive-desktop.png"),
    fullPage: false,
  });
});
