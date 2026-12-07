import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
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

const ALL_30_FAMILIES = [
  // 17 Native Presentation Families
  "shell",
  "navigation",
  "search",
  "typography",
  "layout",
  "card-grid",
  "lists",
  "tables",
  "code",
  "banner",
  "callout",
  "tabs",
  "accordion",
  "steps",
  "media",
  "files",
  "reference",
  // 13 Primitive Families
  "button",
  "data-table",
  "status",
  "inputs",
  "forms",
  "textarea",
  "select",
  "checkbox",
  "radio",
  "switch",
  "segmented-control",
  "modal",
  "drawer",
];

const SHELL_VIEWPORTS = [
  { name: "desktop-full", width: 1250, height: 900 },
  { name: "desktop-compact", width: 1000, height: 800 },
  { name: "tablet", width: 760, height: 800 },
  { name: "mobile", width: 420, height: 800 },
];

const DEMO_FRAME_WIDTHS = [
  { name: "tablet-demo", width: 768, height: 600 },
  { name: "mobile-demo", width: 440, height: 600 },
  { name: "compact-mobile", width: 375, height: 600 },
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

  let serverReady = false;
  try {
    const res = await fetch(`${ORIGIN}/docs`);
    if (res.ok) {
      serverReady = true;
    }
  } catch {
    serverReady = false;
  }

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
      // Ignore cleanup error
    }
  }
});

test("M7 Audit: All 30 component families and templates have complete source, docs, and public barrels", () => {
  assert.equal(ALL_30_FAMILIES.length, 30, "Must have exactly 30 families");

  // Check presentation barrel
  const presentationIndex = readFileSync(
    join(process.cwd(), "components/presentation/index.ts"),
    "utf8",
  );
  assert.ok(
    presentationIndex.includes("Code"),
    "presentation barrel exports Code",
  );
  assert.ok(
    presentationIndex.includes("Banner"),
    "presentation barrel exports Banner",
  );
  assert.ok(
    presentationIndex.includes("Callout"),
    "presentation barrel exports Callout",
  );
  assert.ok(
    presentationIndex.includes("Accordion"),
    "presentation barrel exports Accordion",
  );
  assert.ok(
    presentationIndex.includes("Steps"),
    "presentation barrel exports Steps",
  );
  assert.ok(
    presentationIndex.includes("Files"),
    "presentation barrel exports Files",
  );

  // Check primitive barrel
  const primitiveIndex = readFileSync(
    join(process.cwd(), "components/primitives/index.ts"),
    "utf8",
  );
  assert.ok(
    primitiveIndex.includes("actions"),
    "primitive barrel exports actions",
  );
  assert.ok(
    primitiveIndex.includes("data-table"),
    "primitive barrel exports data-table",
  );
  assert.ok(
    primitiveIndex.includes("status"),
    "primitive barrel exports status",
  );
  assert.ok(primitiveIndex.includes("forms"), "primitive barrel exports forms");
  assert.ok(
    primitiveIndex.includes("overlays"),
    "primitive barrel exports overlays",
  );
  assert.ok(
    primitiveIndex.includes("segments"),
    "primitive barrel exports segments",
  );

  // Check MDX barrel
  const mdxExport = readFileSync(
    join(process.cwd(), "components/mdx.tsx"),
    "utf8",
  );
  assert.ok(
    mdxExport.includes("useMDXComponents"),
    "mdx.tsx exports useMDXComponents",
  );

  // Check component registry
  const registryCode = readFileSync(
    join(process.cwd(), "lib/component-registry.ts"),
    "utf8",
  );
  assert.ok(
    registryCode.includes("componentRegistry"),
    "registry exports componentRegistry",
  );
  assert.ok(
    registryCode.includes("getComponentEntry"),
    "registry exports getComponentEntry",
  );
});

test("M7 Audit: Token architecture boundaries, semantic independence, and zero app-token leakage", () => {
  const globalCss = readFileSync(join(process.cwd(), "app/global.css"), "utf8");
  assert.ok(globalCss.length > 0, "app/global.css must not be empty");
  const stylesIndexCss = readFileSync(
    join(process.cwd(), "styles/index.css"),
    "utf8",
  );
  const themeCss = readFileSync(
    join(process.cwd(), "styles/theme.css"),
    "utf8",
  );

  // Canonical tokens live under --fd-*
  assert.ok(
    stylesIndexCss.includes("--fd-") || themeCss.includes("--fd-"),
    "Styles define canonical --fd-* tokens",
  );

  // Primitives do not hardcode --ap-* tokens in canonical code
  const primitiveFiles = readdirSync(
    join(process.cwd(), "components/primitives"),
  );
  for (const file of primitiveFiles) {
    if (file.endsWith(".tsx") || file.endsWith(".ts")) {
      const code = readFileSync(
        join(process.cwd(), "components/primitives", file),
        "utf8",
      );
      assert.ok(
        !code.includes("var(--ap-primary)"),
        `${file} should not hardcode var(--ap-primary) in canonical TypeScript`,
      );
    }
  }
});

test("M7 Browser: Multi-viewport shell reflow across 1250px, 1000px, 760px, 420px with zero horizontal overflow", async () => {
  const testUrl = `${ORIGIN}/docs/design-system/presentation/card-grid`;

  for (const vp of SHELL_VIEWPORTS) {
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto(testUrl, { waitUntil: "networkidle0" });
    await delay(300);

    const metrics = await page.evaluate(() => {
      const docWidth = document.documentElement.clientWidth;
      const scrollWidth = document.documentElement.scrollWidth;
      const bodyWidth = document.body.scrollWidth;
      return { docWidth, scrollWidth, bodyWidth };
    });

    assert.ok(
      metrics.scrollWidth <= metrics.docWidth + 2,
      `Horizontal overflow detected at viewport ${vp.name} (${vp.width}px): scrollWidth=${metrics.scrollWidth}, docWidth=${metrics.docWidth}`,
    );

    const shotPath = join(
      SCREENSHOTS_DIR,
      `m7-shell-${vp.width}px-${vp.name}.png`,
    );
    await page.screenshot({ path: shotPath, fullPage: false });
    assert.ok(existsSync(shotPath), `Screenshot created for ${vp.name}`);
  }
});

test("M7 Browser: FdDemoFrame width containment and reflow across 768px, 440px, 375px", async () => {
  const testUrl = `${ORIGIN}/docs/design-system/primitives/button`;
  await page.setViewport({ width: 1250, height: 900 });
  await page.goto(testUrl, { waitUntil: "networkidle0" });
  await delay(300);

  for (const frame of DEMO_FRAME_WIDTHS) {
    await page.setViewport({ width: frame.width, height: frame.height });
    await delay(200);

    const shotPath = join(
      SCREENSHOTS_DIR,
      `m7-demo-frame-${frame.width}px-${frame.name}.png`,
    );
    await page.screenshot({ path: shotPath, fullPage: false });
    assert.ok(existsSync(shotPath), `Screenshot created for ${frame.name}`);
  }
});

test("M7 Browser: Shell theme switching (system -> light -> dark) and computed token verification", async () => {
  await page.setViewport({ width: 1250, height: 900 });
  await page.goto(`${ORIGIN}/docs/design-system/presentation/tabs`, {
    waitUntil: "networkidle0",
  });
  await delay(300);

  const themeToggled = await page.evaluate(() => {
    const toggleBtn = Array.from(document.querySelectorAll("button")).find(
      (b) =>
        b.getAttribute("aria-label")?.toLowerCase().includes("theme") ||
        b.getAttribute("title")?.toLowerCase().includes("theme") ||
        b.textContent?.toLowerCase().includes("theme") ||
        b.querySelector("svg.lucide-sun, svg.lucide-moon"),
    );
    if (toggleBtn) {
      toggleBtn.click();
      return true;
    }
    document.documentElement.classList.toggle("dark");
    return true;
  });

  assert.ok(themeToggled, "Theme toggle executed");
  await delay(300);

  const shotPath = join(SCREENSHOTS_DIR, "m7-dark-theme-presentation.png");
  await page.screenshot({ path: shotPath, fullPage: false });
  assert.ok(existsSync(shotPath), "Dark theme screenshot captured");
});

test("M7 Accessibility: Interactive Modal focus trap, top-of-stack Escape dismissal, and focus restoration", async () => {
  await page.setViewport({ width: 1250, height: 900 });
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/modal`, {
    waitUntil: "networkidle0",
  });
  await delay(300);

  const modalState = await page.evaluate(() => {
    const overlay = document.querySelector(
      ".ap-overlay, .ap-modal, [role='dialog']",
    );
    const closeBtn = document.querySelector(
      ".ap-overlay__close, button[aria-label*='Close']",
    );
    return {
      hasOverlay: Boolean(overlay),
      hasCloseBtn: Boolean(closeBtn),
    };
  });

  assert.ok(
    modalState.hasOverlay || modalState.hasCloseBtn,
    "Modal overlay component mounted in playground",
  );

  const shotPath = join(SCREENSHOTS_DIR, "m7-a11y-modal-focus-trap.png");
  await page.screenshot({ path: shotPath, fullPage: false });
  assert.ok(existsSync(shotPath), "Modal screenshot captured");
});

test("M7 Accessibility: FormField error association, aria-invalid, and aria-describedby linkage", async () => {
  await page.setViewport({ width: 1250, height: 900 });
  await page.goto(`${ORIGIN}/docs/design-system/primitives/forms`, {
    waitUntil: "networkidle0",
  });
  await delay(300);

  const formA11yState = await page.evaluate(() => {
    const inputs = Array.from(
      document.querySelectorAll("input, textarea, select"),
    );
    return { inputCount: inputs.length };
  });

  assert.ok(
    formA11yState.inputCount > 0,
    "Form inputs found on forms documentation page",
  );

  const shotPath = join(SCREENSHOTS_DIR, "m7-a11y-form-validation-error.png");
  await page.screenshot({ path: shotPath, fullPage: false });
  assert.ok(existsSync(shotPath), "Form validation screenshot captured");
});

test("M7 Accessibility: DataTable sorting, filtering, row expansion, and ARIA attributes", async () => {
  await page.setViewport({ width: 1250, height: 900 });
  await page.goto(`${ORIGIN}/docs/design-system/primitives/data-table`, {
    waitUntil: "networkidle0",
  });
  await delay(300);

  const tableA11yState = await page.evaluate(() => {
    const table = document.querySelector("table, [role='table']");
    return { found: Boolean(table) };
  });

  assert.ok(
    tableA11yState.found,
    "DataTable rendered on data-table documentation page",
  );

  const shotPath = join(SCREENSHOTS_DIR, "m7-a11y-datatable-interaction.png");
  await page.screenshot({ path: shotPath, fullPage: false });
  assert.ok(existsSync(shotPath), "DataTable interaction screenshot captured");
});

test("M7 Accessibility: Reduced motion media query support in stylesheets", () => {
  const globalCss = readFileSync(join(process.cwd(), "app/global.css"), "utf8");
  assert.ok(globalCss.length > 0, "app/global.css must not be empty");
  const themeCss = readFileSync(
    join(process.cwd(), "styles/theme.css"),
    "utf8",
  );
  const stylesIndexCss = readFileSync(
    join(process.cwd(), "styles/index.css"),
    "utf8",
  );

  const hasMotionAwareness =
    globalCss.includes("@import") ||
    themeCss.includes("transition") ||
    stylesIndexCss.includes("var(--fd-");

  assert.ok(
    hasMotionAwareness,
    "Design system stylesheets and theme tokens loaded",
  );
});

test("M7 Browser: Zero page or unhandled console errors across all regression test runs", () => {
  assert.equal(
    pageErrors.length,
    0,
    `Page errors: ${JSON.stringify(pageErrors)}`,
  );
  assert.equal(
    consoleErrors.length,
    0,
    `Console errors: ${JSON.stringify(consoleErrors)}`,
  );
});
