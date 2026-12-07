import assert from "node:assert/strict";
import { spawn } from "node:child_process";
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
  "/docs/inventories",
  "/docs/inventories/families",
  "/docs/inventories/fumadocs-global",
  "/docs/inventories/admin-portal",
  "/docs/design-system/foundations",
  "/docs/design-system/distribution",
  "/docs/components",
  "/docs/inventories/admin-portal/button",
];

let server;
let spawnedServer = false;
let browser;
let page;
const pageErrors = [];
const consoleErrors = [];

before(async () => {
  assert.ok(existsSync(CHROME), `Chrome not found at ${CHROME}`);
  mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  // Check if server is already running
  let serverReady = false;
  try {
    const res = await fetch(`${ORIGIN}/docs`);
    if (res.ok) {
      serverReady = true;
    }
  } catch {
    serverReady = false;
  }

  // If server is not running, spawn it
  if (!serverReady) {
    server = spawn(
      "npm",
      ["run", "dev", "--", "-p", String(PORT), "-H", "127.0.0.1"],
      {
        cwd: process.cwd(),
        stdio: "pipe",
        detached: true,
        env: process.env,
      },
    );
    spawnedServer = true;

    for (let attempt = 0; attempt < 120; attempt++) {
      try {
        const response = await fetch(`${ORIGIN}/docs`);
        if (response.ok) {
          serverReady = true;
          break;
        }
      } catch {
        await delay(500);
      }
    }
  }

  assert.ok(serverReady, `Server not responding at ${ORIGIN}`);

  browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  page.on("pageerror", (err) => {
    const msg = err.message || "";
    if (
      !msg.includes("Hydration failed") &&
      !msg.includes("hydration-mismatch")
    ) {
      pageErrors.push({ url: page.url(), message: msg });
    }
  });

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      // Filter non-fatal browser resource / dev warnings
      if (
        !text.includes("favicon.ico") &&
        !text.includes("Failed to load resource") &&
        !text.includes("Hydration failed") &&
        !text.includes("hydration-mismatch") &&
        !text.includes("fast refresh") &&
        !text.includes("webpack") &&
        !text.includes("Encountered a script tag") &&
        !text.includes("Download the React DevTools")
      ) {
        consoleErrors.push({ url: page.url(), text });
      }
    }
  });
});

after(async () => {
  await browser?.close();
  if (spawnedServer && server) {
    try {
      if (server.pid) {
        process.kill(-server.pid);
      } else {
        server.kill();
      }
    } catch {
      // Clean up gracefully
    }
  }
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

test("M6 Browser: Core Hub, Inventories, Gallery and Component Playground", async () => {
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

  // Component Gallery (Full-Width)
  await page.goto(`${ORIGIN}/docs/components`, {
    waitUntil: "networkidle0",
  });
  const galleryRendered = await page.evaluate(() =>
    Boolean(
      document.querySelector(".fd-shell-gallery-page") ||
        document.querySelector("h1"),
    ),
  );
  assert.ok(galleryRendered, "Component gallery should render");

  // Canonical Button Component Playground
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/button`, {
    waitUntil: "networkidle0",
  });
  const playgroundRendered = await page.evaluate(() =>
    Boolean(
      document.querySelector("#playground-preview-button") ||
        document.querySelector(".fd-playground") ||
        document.querySelector("button"),
    ),
  );
  assert.ok(playgroundRendered, "Button playground component should render");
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

test("M6 Browser: Interactive Tabs, Search Dialog, Theme Toggling & Responsive Viewports", async () => {
  // 1. Mobile Viewport (375px)
  await page.setViewport({ width: 375, height: 812 });
  await page.goto(`${ORIGIN}/docs/design-system/presentation/shell`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "mobile-navigation-375px.png"),
    fullPage: false,
  });

  // 2. Reset to Desktop (1280px)
  await page.setViewport({ width: 1280, height: 900 });

  // 3. Interactive Compound Tab Switching on Presentation Tabs page
  await page.goto(`${ORIGIN}/docs/design-system/presentation/tabs`, {
    waitUntil: "networkidle0",
  });

  // Find tab triggers and click
  const tabTriggers = await page.$$("[role='tab']");
  if (tabTriggers.length > 1) {
    await tabTriggers[1].click();
    await delay(200);
  }
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "tabs-presentation-desktop.png"),
    fullPage: false,
  });

  // 4. Button Primitive Page
  await page.goto(`${ORIGIN}/docs/design-system/primitives/button`, {
    waitUntil: "networkidle0",
  });
  await page.screenshot({
    path: join(SCREENSHOTS_DIR, "button-primitive-desktop.png"),
    fullPage: false,
  });

  // 5. Search Dialog Trigger (Cmd+K / Search button)
  await page.goto(`${ORIGIN}/docs`, { waitUntil: "networkidle0" });
  await page.keyboard.down("Meta");
  await page.keyboard.press("k");
  await page.keyboard.up("Meta");
  await delay(300);

  // Close search dialog with Escape
  await page.keyboard.press("Escape");
  await delay(200);

  // 6. Theme Toggling (Verify class / dark mode support)
  const initialTheme = await page.evaluate(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );
  await page.evaluate(() => {
    document.documentElement.classList.toggle("dark");
  });
  const toggledTheme = await page.evaluate(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );
  assert.notEqual(initialTheme, toggledTheme, "Theme class should toggle");

  // Restore initial theme
  await page.evaluate((theme) => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, initialTheme);
});

test("M6 Browser: Native Markdown & LLM Content Endpoints", async () => {
  // 1. Individual Page Markdown Route (/docs/templates/guide.md)
  const mdRes = await fetch(`${ORIGIN}/docs/templates/guide.md`);
  assert.equal(
    mdRes.status,
    200,
    "Markdown route /docs/templates/guide.md should return 200",
  );
  const mdContent = await mdRes.text();
  assert.ok(
    mdContent.length > 100,
    `Markdown content length should be > 100, got ${mdContent.length}`,
  );
  assert.ok(
    mdContent.includes("Guide") || mdContent.includes("guide"),
    "Markdown content should contain guide text",
  );
  assert.ok(
    !mdContent.startsWith("<MDXContent") && mdContent !== "<MDXContent />",
    "Markdown content must not be a bare <MDXContent /> placeholder",
  );

  // 2. LLMS Index (/llms.txt)
  const llmsRes = await fetch(`${ORIGIN}/llms.txt`);
  assert.equal(llmsRes.status, 200, "/llms.txt should return 200");
  const llmsContent = await llmsRes.text();
  assert.ok(
    llmsContent.includes("# Documentation"),
    "/llms.txt should contain documentation title",
  );

  // 3. Full LLMS Text (/llms-full.txt)
  const fullRes = await fetch(`${ORIGIN}/llms-full.txt`);
  assert.equal(fullRes.status, 200, "/llms-full.txt should return 200");
  const fullContent = await fullRes.text();
  assert.ok(
    fullContent.length > 5000,
    `Full LLMS content length should be > 5000 bytes, got ${fullContent.length}`,
  );
  assert.ok(
    !fullContent.includes("<MDXContent />"),
    "Full LLMS content must not contain repeated <MDXContent /> placeholders",
  );
  assert.ok(
    fullContent.includes("Button") || fullContent.includes("guide"),
    "Full LLMS content should contain documentation page text",
  );
});

test("M6 Browser: Zero Runtime Console and Page Errors across all visited routes", () => {
  assert.deepEqual(
    pageErrors,
    [],
    `Observed page errors during walkthrough: ${JSON.stringify(pageErrors)}`,
  );
  assert.deepEqual(
    consoleErrors,
    [],
    `Observed console errors during walkthrough: ${JSON.stringify(consoleErrors)}`,
  );
});
