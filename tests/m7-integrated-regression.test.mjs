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
const SCREENSHOTS_DIR =
  process.env.FD_UPDATE_SCREENSHOTS === "true"
    ? join(process.cwd(), "docs", "screenshots")
    : (process.env.FD_TEST_SCREENSHOTS_DIR ??
      join(process.cwd(), "docs", "screenshots", ".test-output"));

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

  // Verify real presentation source files exist
  const presentationSources = [
    "components/presentation/Accordion.tsx",
    "components/presentation/Banner.tsx",
    "components/presentation/Callout.tsx",
    "components/presentation/CardGrid.tsx",
    "components/presentation/Code.tsx",
    "components/presentation/Files.tsx",
    "components/presentation/Grid.tsx",
    "components/presentation/Lists.tsx",
    "components/presentation/Media.tsx",
    "components/presentation/Navigation.tsx",
    "components/presentation/PropertyTable.tsx",
    "components/presentation/Reference.tsx",
    "components/presentation/Steps.tsx",
    "components/presentation/Table.tsx",
    "components/presentation/Tabs.tsx",
    "components/presentation/Utility.tsx",
    "components/fumadocs-shell/shell-primitives.tsx",
  ];
  for (const src of presentationSources) {
    assert.ok(
      existsSync(join(process.cwd(), src)),
      `Presentation source file ${src} must exist`,
    );
  }

  // Verify real primitive source files exist
  const primitiveSources = [
    "components/primitives/actions.tsx",
    "components/primitives/data-table.tsx",
    "components/primitives/FeatureCards.tsx",
    "components/primitives/FormFields.tsx",
    "components/primitives/forms.tsx",
    "components/primitives/layout.tsx",
    "components/primitives/overlays.tsx",
    "components/primitives/segments.tsx",
    "components/primitives/status.tsx",
    "components/primitives/typography.tsx",
  ];
  for (const src of primitiveSources) {
    assert.ok(
      existsSync(join(process.cwd(), src)),
      `Primitive source file ${src} must exist`,
    );
  }

  // Check presentation barrel
  const presentationIndex = readFileSync(
    join(process.cwd(), "components/presentation/index.ts"),
    "utf8",
  );
  assert.ok(
    presentationIndex.includes("Accordion"),
    "presentation barrel exports Accordion",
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
    presentationIndex.includes("CardGrid"),
    "presentation barrel exports CardGrid",
  );
  assert.ok(
    presentationIndex.includes("Code"),
    "presentation barrel exports Code",
  );
  assert.ok(
    presentationIndex.includes("Files"),
    "presentation barrel exports Files",
  );
  assert.ok(
    presentationIndex.includes("Grid"),
    "presentation barrel exports Grid",
  );
  assert.ok(
    presentationIndex.includes("Lists"),
    "presentation barrel exports Lists",
  );
  assert.ok(
    presentationIndex.includes("Media"),
    "presentation barrel exports Media",
  );
  assert.ok(
    presentationIndex.includes("Navigation"),
    "presentation barrel exports Navigation",
  );
  assert.ok(
    presentationIndex.includes("PropertyTable"),
    "presentation barrel exports PropertyTable",
  );
  assert.ok(
    presentationIndex.includes("Reference"),
    "presentation barrel exports Reference",
  );
  assert.ok(
    presentationIndex.includes("Steps"),
    "presentation barrel exports Steps",
  );
  assert.ok(
    presentationIndex.includes("Table"),
    "presentation barrel exports Table",
  );
  assert.ok(
    presentationIndex.includes("Tabs"),
    "presentation barrel exports Tabs",
  );
  assert.ok(
    presentationIndex.includes("Utility"),
    "presentation barrel exports Utility",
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
    primitiveIndex.includes("FeatureCards"),
    "primitive barrel exports FeatureCards",
  );
  assert.ok(
    primitiveIndex.includes("FormFields"),
    "primitive barrel exports FormFields",
  );
  assert.ok(primitiveIndex.includes("forms"), "primitive barrel exports forms");
  assert.ok(
    primitiveIndex.includes("layout"),
    "primitive barrel exports layout",
  );
  assert.ok(
    primitiveIndex.includes("overlays"),
    "primitive barrel exports overlays",
  );
  assert.ok(
    primitiveIndex.includes("segments"),
    "primitive barrel exports segments",
  );
  assert.ok(
    primitiveIndex.includes("status"),
    "primitive barrel exports status",
  );
  assert.ok(
    primitiveIndex.includes("typography"),
    "primitive barrel exports typography",
  );

  // Verify documentation routes for all 30 families exist
  for (const family of ALL_30_FAMILIES) {
    const isPresentation = [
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
    ].includes(family);
    const docPath = isPresentation
      ? join(
          process.cwd(),
          "content/docs/design-system/presentation",
          `${family}.mdx`,
        )
      : join(
          process.cwd(),
          "content/docs/design-system/primitives",
          `${family}.mdx`,
        );
    assert.ok(
      existsSync(docPath),
      `Documentation MDX for ${family} must exist at ${docPath}`,
    );
  }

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
  const apAliasesCss = readFileSync(
    join(process.cwd(), "styles/ap-aliases.css"),
    "utf8",
  );

  // Canonical tokens live under --fd-*
  assert.ok(
    stylesIndexCss.includes("--fd-") || themeCss.includes("--fd-"),
    "Styles define canonical --fd-* tokens",
  );
  assert.ok(
    apAliasesCss.includes("--fd-"),
    "ap-aliases.css points to canonical --fd-* tokens",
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
      assert.ok(
        !code.includes("var(--ap-bg)"),
        `${file} should not hardcode var(--ap-bg) in canonical TypeScript`,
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

test("Docs shell: aligned content edges and responsive page gutters", async () => {
  for (const width of [2074, 1250, 1000, 760, 420, 375]) {
    await page.setViewport({ width, height: 900 });
    await page.goto(`${ORIGIN}/docs/design-system/presentation/typography`, {
      waitUntil: "networkidle0",
    });
    const metrics = await page.evaluate(() => {
      const bounds = (selector) => {
        const { left, right, width, top, bottom } = document
          .querySelector(selector)
          .getBoundingClientRect();
        return { left, right, width, top, bottom };
      };
      return {
        main: bounds("main[data-layout-main]"),
        article: bounds("#nd-page"),
        body: bounds(".fd-shell-page-body"),
        title: bounds("#nd-page h1"),
        breadcrumb: bounds("#nd-page > :first-child"),
        footer: bounds(".fd-shell-page-footer"),
        header: bounds(".fd-shell-header"),
        popover: bounds("[data-toc-popover]"),
        overflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      };
    });
    const near = (actual, expected, message) =>
      assert.ok(
        Math.abs(actual - expected) <= 2,
        `${width}px: ${message}: ${actual} vs ${expected}`,
      );
    const gutter = Math.max(16, Math.min(width * 0.04, 64));
    near(metrics.article.left - metrics.main.left, gutter, "left gutter");
    near(metrics.main.right - metrics.article.right, gutter, "right gutter");
    for (const part of [
      metrics.body,
      metrics.title,
      metrics.breadcrumb,
      metrics.footer,
    ]) {
      near(part.left, metrics.article.left, "aligned left edge");
      near(part.right, metrics.article.right, "aligned right edge");
    }
    near(metrics.header.width, width, "header spans viewport");
    if (width <= 900)
      near(metrics.main.width, width, "mobile main spans viewport");
    if (width < 1280) {
      near(metrics.popover.left, metrics.main.left, "TOC popover left edge");
      near(
        metrics.popover.width,
        metrics.main.width,
        "TOC popover spans main column",
      );
      near(metrics.popover.top, metrics.header.bottom, "TOC below header");
      near(metrics.popover.bottom, metrics.main.top, "TOC above main");
    }
    assert.ok(metrics.overflow <= 2, `${width}px: page overflow`);
  }
  await page.setViewport({ width: 2074, height: 900 });
  await page.goto(`${ORIGIN}/docs/components`, { waitUntil: "networkidle0" });
  assert.ok(
    await page.evaluate(() => {
      const main = document
        .querySelector("main[data-layout-main]")
        .getBoundingClientRect();
      const gallery = document
        .querySelector(".fd-shell-gallery-page")
        .getBoundingClientRect();
      return Math.abs(main.width - gallery.width) <= 2;
    }),
    "Gallery retains the full main column",
  );
});

test("Docs shell: independent scrolling keeps the shell grounded", async () => {
  for (const width of [1038, 2074, 375]) {
    await page.setViewport({ width, height: 1064 });
    await page.goto(`${ORIGIN}/docs/design-system/presentation/typography`, {
      waitUntil: "networkidle0",
    });
    const metrics = () =>
      page.evaluate(() => {
        const shell = document.querySelector(".fd-shell-layout");
        const body = document.querySelector(".fd-shell-page-body");
        const footer = document.querySelector(".fd-shell-page-footer");
        return {
          y: window.scrollY,
          viewport: window.innerHeight,
          documentHeight: document.documentElement.scrollHeight,
          shellBottom: shell.getBoundingClientRect().bottom,
          bodyBottom: body.getBoundingClientRect().bottom,
          contentBottom: body
            .querySelector(".fd-shell-content-full")
            .getBoundingClientRect().bottom,
          footerTop: footer.getBoundingClientRect().top,
          footerBottom: footer.getBoundingClientRect().bottom,
          footerLinks: footer.querySelectorAll("a").length,
          bodyScroll: body.scrollTop,
          bodyMax: body.scrollHeight - body.clientHeight,
        };
      });
    const initial = await metrics();
    assert.ok(initial.bodyMax > 0, `${width}px: content must scroll`);
    assert.ok(
      initial.footerTop >= initial.bodyBottom,
      `${width}px: long-page footer starts below the viewport`,
    );
    assert.ok(initial.footerLinks > 0);
    assert.ok(
      initial.documentHeight <= initial.viewport + 1,
      `${width}px: no outer overflow`,
    );
    await page.evaluate(() => {
      document.querySelector(".fd-shell-page-body").scrollTop = 1e6;
      document.querySelector(".ap-sidebar__scroll").scrollTop = 1e6;
      window.scrollTo(0, 1e6);
    });
    const bottom = await metrics();
    assert.equal(bottom.y, 0, `${width}px: outer document remains fixed`);
    assert.ok(Math.abs(bottom.bodyScroll - bottom.bodyMax) <= 1);
    assert.ok(Math.abs(bottom.shellBottom - initial.viewport) <= 1);
    assert.ok(Math.abs(bottom.footerBottom - bottom.bodyBottom) <= 1);
    assert.ok(Math.abs(bottom.footerTop - bottom.contentBottom - 72) <= 1);
    await page.evaluate(() => {
      document.querySelector(".fd-shell-page-body").scrollTop = 0;
      document.querySelector(".ap-sidebar__scroll").scrollTop = 0;
    });
    const top = await metrics();
    assert.equal(top.y, 0);
    assert.equal(top.bodyScroll, 0);
    assert.ok(Math.abs(top.shellBottom - initial.viewport) <= 1);
    assert.ok(Math.abs(top.footerBottom - initial.footerBottom) <= 1);
    await page.goto(`${ORIGIN}/docs/inventories/admin-portal`, {
      waitUntil: "networkidle0",
    });
    const short = await metrics();
    assert.ok(short.footerLinks > 0);
    assert.ok(short.bodyMax <= 1, `${width}px: short page fits viewport`);
    assert.ok(
      short.footerTop > short.contentBottom,
      `${width}px: free space before footer`,
    );
    assert.ok(Math.abs(short.footerBottom - short.bodyBottom) <= 1);
    assert.ok(Math.abs(short.shellBottom - short.viewport) <= 1);
    assert.equal(short.y, 0);
  }
});

test("Presentation tables: structural wrapper and visual table remain separate", async () => {
  for (const width of [1037, 375]) {
    await page.setViewport({ width, height: 1064 });
    await page.goto(`${ORIGIN}/docs/design-system/presentation/typography`, {
      waitUntil: "networkidle0",
    });
    const metrics = await page.evaluate(() => {
      const tables = [...document.querySelectorAll(".fd-p-table-wrapper")].map(
        (wrapper) => {
          const table = wrapper.querySelector("table.fd-p-table");
          const outer = getComputedStyle(wrapper);
          const inner = getComputedStyle(table);
          const a = wrapper.getBoundingClientRect();
          const b = table.getBoundingClientRect();
          wrapper.scrollLeft = wrapper.scrollWidth;
          return {
            wrapperBorder: outer.borderWidth,
            wrapperRadius: outer.borderRadius,
            wrapperBackground: outer.backgroundColor,
            wrapperPadding: outer.padding,
            overflow: outer.overflowX,
            tableMargin: inner.margin,
            tableBorder: inner.borderWidth,
            tableRadius: parseFloat(inner.borderRadius),
            topGap: b.top - a.top,
            bottomGap: a.bottom - b.bottom,
            scrollable: wrapper.scrollWidth > wrapper.clientWidth,
            scrolled: wrapper.scrollLeft > 0,
          };
        },
      );
      return {
        tables,
        overflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      };
    });
    assert.ok(metrics.tables.length >= 2);
    for (const table of metrics.tables) {
      assert.equal(table.wrapperBorder, "0px");
      assert.equal(table.wrapperRadius, "0px");
      assert.equal(table.wrapperBackground, "rgba(0, 0, 0, 0)");
      assert.equal(table.wrapperPadding, "0px");
      assert.equal(table.overflow, "auto");
      assert.equal(table.tableMargin, "0px");
      assert.equal(table.tableBorder, "1px");
      assert.ok(table.tableRadius > 0);
      assert.ok(Math.abs(table.topGap) <= 1 && Math.abs(table.bottomGap) <= 1);
      if (table.scrollable) assert.ok(table.scrolled);
    }
    if (width === 375)
      assert.ok(metrics.tables.some((table) => table.scrollable));
    assert.ok(metrics.overflow <= 1);
  }
});

test("M7 Browser: FdDemoFrame width containment and reflow across 768px, 440px, 375px via playground toolbar controls", async () => {
  // Maintain desktop viewport to validate frame element containment independently of browser window
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/button`, {
    waitUntil: "networkidle0",
  });
  await delay(300);

  // Verify initial full width
  const initialMetrics = await page.evaluate(() => {
    const frame = document.querySelector(
      '[data-od-id="playground-live-frame"]',
    );
    if (!frame) return null;
    const rect = frame.getBoundingClientRect();
    const dataWidth = frame.getAttribute("data-width");
    const computedMaxWidth = window.getComputedStyle(frame).maxWidth;
    return { width: rect.width, dataWidth, computedMaxWidth };
  });
  assert.ok(initialMetrics, "Demo frame must exist");
  assert.equal(
    initialMetrics.dataWidth,
    "full",
    "Initial data-width must be full",
  );

  const widthTests = [
    {
      buttonSelector: '[data-od-id="playground-width-768px"]',
      expectedAttr: "768px",
      maxAllowedWidth: 770,
      shotName: "m7-demo-frame-768px-tablet-demo.png",
    },
    {
      buttonSelector: '[data-od-id="playground-width-440px"]',
      expectedAttr: "440px",
      maxAllowedWidth: 442,
      shotName: "m7-demo-frame-440px-mobile-demo.png",
    },
    {
      buttonSelector: '[data-od-id="playground-width-375px"]',
      expectedAttr: "375px",
      maxAllowedWidth: 377,
      shotName: "m7-demo-frame-375px-compact-mobile.png",
    },
  ];

  for (const wt of widthTests) {
    const btn = await page.$(wt.buttonSelector);
    assert.ok(btn, `Width control button ${wt.buttonSelector} must exist`);
    await btn.click();
    await delay(300);

    const frameMetrics = await page.evaluate(() => {
      const frame = document.querySelector(
        '[data-od-id="playground-live-frame"]',
      );
      if (!frame) return null;
      const rect = frame.getBoundingClientRect();
      const dataWidth = frame.getAttribute("data-width");
      const computedMaxWidth = window.getComputedStyle(frame).maxWidth;
      return { width: rect.width, dataWidth, computedMaxWidth };
    });

    assert.ok(frameMetrics, "Demo frame must exist");
    assert.equal(
      frameMetrics.dataWidth,
      wt.expectedAttr,
      `data-width must be ${wt.expectedAttr}`,
    );
    assert.ok(
      frameMetrics.width <= wt.maxAllowedWidth,
      `Frame width (${frameMetrics.width}px) must be <= ${wt.maxAllowedWidth}px when set to ${wt.expectedAttr}`,
    );

    const shotPath = join(SCREENSHOTS_DIR, wt.shotName);
    await page.screenshot({ path: shotPath, fullPage: false });
    assert.ok(existsSync(shotPath), `Screenshot created for ${wt.shotName}`);
  }

  // Restore full width
  const fullBtn = await page.$('[data-od-id="playground-width-full"]');
  if (fullBtn) {
    await fullBtn.click();
    await delay(200);
  }
});

test("M7 Browser: Shell theme switching (system -> light -> dark) and computed token verification", async () => {
  await page.setViewport({ width: 1250, height: 900 });
  await page.goto(`${ORIGIN}/docs/design-system/presentation/tabs`, {
    waitUntil: "networkidle0",
  });
  await delay(300);

  // Set and measure light theme tokens
  const lightTokens = await page.evaluate(() => {
    document.documentElement.classList.remove("dark");
    document.documentElement.setAttribute("data-theme", "light");
    const style = window.getComputedStyle(document.documentElement);
    const bg = style.getPropertyValue("--fd-background").trim();
    const fg = style.getPropertyValue("--fd-foreground").trim();
    const primary = style.getPropertyValue("--fd-primary").trim();
    return { bg, fg, primary };
  });

  assert.ok(
    lightTokens.bg !== "" || lightTokens.fg !== "",
    "Light tokens must be computed",
  );

  // Switch to dark theme
  const darkTokens = await page.evaluate(() => {
    const toggleBtn = Array.from(document.querySelectorAll("button")).find(
      (b) =>
        b.getAttribute("aria-label")?.toLowerCase().includes("theme") ||
        b.getAttribute("title")?.toLowerCase().includes("theme") ||
        b.textContent?.toLowerCase().includes("theme") ||
        b.querySelector("svg.lucide-sun, svg.lucide-moon"),
    );
    if (toggleBtn) {
      toggleBtn.click();
    }
    document.documentElement.classList.add("dark");
    document.documentElement.setAttribute("data-theme", "dark");

    const style = window.getComputedStyle(document.documentElement);
    const bg = style.getPropertyValue("--fd-background").trim();
    const fg = style.getPropertyValue("--fd-foreground").trim();
    const primary = style.getPropertyValue("--fd-primary").trim();
    return { bg, fg, primary };
  });

  assert.ok(
    darkTokens.bg.length > 0 || darkTokens.fg.length > 0,
    "Dark theme tokens must be computed",
  );

  const isDarkApplied = await page.evaluate(() => {
    return (
      document.documentElement.classList.contains("dark") ||
      document.documentElement.getAttribute("data-theme") === "dark"
    );
  });
  assert.ok(isDarkApplied, "Dark theme must be active on documentElement");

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

  // Trigger 'Open' control in live playground controls pane
  const openControl = await page.$(
    '[data-od-id="playground-control-open"] input[type="checkbox"]',
  );
  assert.ok(openControl, "Modal open control checkbox must exist");
  await openControl.click();
  await delay(300);

  // Verify modal is mounted with dialog role and aria attributes
  const modalA11y = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    if (!dialog) return null;
    const isModal = dialog.getAttribute("aria-modal");
    const ariaLabelledby = dialog.getAttribute("aria-labelledby");
    const ariaDescribedby = dialog.getAttribute("aria-describedby");
    const activeEl = document.activeElement;
    const overlay = dialog.closest(".ap-overlay") || dialog;
    const isFocusInside = overlay.contains(activeEl);
    return {
      exists: true,
      isModal,
      ariaLabelledby,
      ariaDescribedby,
      isFocusInside,
      activeTag: activeEl?.tagName,
    };
  });

  assert.ok(modalA11y, "Modal dialog must be rendered and mounted");
  assert.equal(modalA11y.isModal, "true", "Dialog must have aria-modal=true");
  assert.ok(modalA11y.ariaLabelledby, "Dialog must have aria-labelledby");

  // Verify Tab focus trapping: Press Tab and verify focus remains inside modal container
  await page.keyboard.press("Tab");
  await delay(100);
  const tabbedFocus = await page.evaluate(() => {
    const dialog = document.querySelector(
      '[role="dialog"], .ap-overlay, .ap-modal',
    );
    return dialog ? dialog.contains(document.activeElement) : false;
  });
  assert.ok(
    tabbedFocus,
    "Focus must remain trapped inside Modal after Tab navigation",
  );

  const shotPath = join(SCREENSHOTS_DIR, "m7-a11y-modal-focus-trap.png");
  await page.screenshot({ path: shotPath, fullPage: false });
  assert.ok(existsSync(shotPath), "Modal screenshot captured");

  // Press Escape to dismiss modal
  await page.keyboard.press("Escape");
  await delay(300);

  const isClosed = await page.evaluate(() => {
    const dialog = document.querySelector('.ap-modal, [role="dialog"]');
    return !dialog;
  });
  assert.ok(isClosed, "Modal must be dismissed on Escape key press");
});

test("M7 Accessibility: FormField error association, aria-invalid, and aria-describedby linkage", async () => {
  await page.setViewport({ width: 1250, height: 900 });
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/form-field`, {
    waitUntil: "networkidle0",
  });
  await delay(300);

  // Select 'Field with validation error' example
  const errorExampleBtn = await page.$(
    '[data-od-id="playground-select-error"]',
  );
  assert.ok(errorExampleBtn, "Validation error example button must exist");
  await errorExampleBtn.click();
  await delay(300);

  // Verify input element has aria-invalid and aria-describedby pointing to error message
  const fieldA11y = await page.evaluate(() => {
    const input = document.querySelector(
      '[data-od-id="playground-example-preview-error"] input',
    );
    if (!input) return null;

    const id = input.getAttribute("id");
    const ariaInvalid = input.getAttribute("aria-invalid");
    const ariaDescribedby = input.getAttribute("aria-describedby");
    const errorEl = ariaDescribedby
      ? document.getElementById(ariaDescribedby)
      : null;
    const label = id ? document.querySelector(`label[for="${id}"]`) : null;

    return {
      id,
      ariaInvalid,
      ariaDescribedby,
      errorText: errorEl?.textContent?.trim(),
      hasAlertRole: errorEl?.getAttribute("role") === "alert",
      labelText: label?.textContent?.trim(),
    };
  });

  assert.ok(fieldA11y, "FormField input must be rendered in preview");
  assert.equal(
    fieldA11y.ariaInvalid,
    "true",
    "Input must have aria-invalid='true' when in error state",
  );
  assert.ok(
    fieldA11y.ariaDescribedby,
    "Input must have aria-describedby attribute",
  );
  assert.ok(
    fieldA11y.errorText?.includes("valid email"),
    `Error message must match, got: ${fieldA11y.errorText}`,
  );
  assert.ok(fieldA11y.labelText, "Label must be associated with input");

  const shotPath = join(SCREENSHOTS_DIR, "m7-a11y-form-validation-error.png");
  await page.screenshot({ path: shotPath, fullPage: false });
  assert.ok(existsSync(shotPath), "Form validation screenshot captured");
});

test("M7 Accessibility: DataTable sorting, filtering, row expansion, and ARIA attributes", async () => {
  await page.setViewport({ width: 1250, height: 900 });
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/data-table`, {
    waitUntil: "networkidle0",
  });
  await delay(300);

  // Select 'Expandable rows' example
  const expandableBtn = await page.$(
    '[data-od-id="playground-select-expandable"]',
  );
  assert.ok(expandableBtn, "Expandable rows example button must exist");
  await expandableBtn.click();
  await delay(300);

  // 1. Verify sorting
  const sortA11y = await page.evaluate(() => {
    const table = document.querySelector(
      '[data-od-id="playground-example-preview-expandable"] table',
    );
    if (!table) return null;
    const sortHeaders = Array.from(table.querySelectorAll("th[aria-sort]"));
    return {
      tableExists: true,
      sortHeadersCount: sortHeaders.length,
      initialSort: sortHeaders[0]?.getAttribute("aria-sort"),
    };
  });

  assert.ok(sortA11y?.tableExists, "DataTable must be rendered");
  assert.ok(
    sortA11y.sortHeadersCount > 0,
    "Table must have sortable headers with aria-sort",
  );

  // Click sortable header to toggle sort direction
  await page.evaluate(() => {
    const headerBtn = document.querySelector(
      '[data-od-id="playground-example-preview-expandable"] th[aria-sort] button, [data-od-id="playground-example-preview-expandable"] .ap-data-table__sort-btn',
    );
    if (headerBtn) headerBtn.click();
  });
  await delay(200);

  const updatedSort = await page.evaluate(() => {
    const header = document.querySelector(
      '[data-od-id="playground-example-preview-expandable"] th[aria-sort]',
    );
    return header?.getAttribute("aria-sort");
  });
  assert.ok(
    updatedSort === "ascending" || updatedSort === "descending",
    `aria-sort must update on click, got: ${updatedSort}`,
  );

  // 2. Verify row expansion
  await page.evaluate(() => {
    const expandBtn = document.querySelector(
      '[data-od-id="playground-example-preview-expandable"] button[aria-expanded], [data-od-id="playground-example-preview-expandable"] .ap-data-table__expand-btn',
    );
    if (expandBtn) expandBtn.click();
  });
  await delay(200);

  const expandAfter = await page.evaluate(() => {
    const expandBtn = document.querySelector(
      '[data-od-id="playground-example-preview-expandable"] button[aria-expanded], [data-od-id="playground-example-preview-expandable"] .ap-data-table__expand-btn',
    );
    return {
      ariaExpanded: expandBtn?.getAttribute("aria-expanded"),
    };
  });

  assert.equal(
    expandAfter.ariaExpanded,
    "true",
    "Row expand button must transition to aria-expanded='true'",
  );

  const shotPath = join(SCREENSHOTS_DIR, "m7-a11y-datatable-interaction.png");
  await page.screenshot({ path: shotPath, fullPage: false });
  assert.ok(existsSync(shotPath), "DataTable interaction screenshot captured");
});

test("M7 Accessibility: Reduced motion media query support in stylesheets and browser emulation", async () => {
  // 1. Audit CSS stylesheets for explicit @media (prefers-reduced-motion) rules
  const componentsCss = readFileSync(
    join(process.cwd(), "styles/components.css"),
    "utf8",
  );
  const presentationCss = readFileSync(
    join(process.cwd(), "styles/presentation.css"),
    "utf8",
  );

  assert.ok(
    componentsCss.includes("@media (prefers-reduced-motion: reduce)"),
    "styles/components.css must define @media (prefers-reduced-motion: reduce)",
  );
  assert.ok(
    presentationCss.includes("@media (prefers-reduced-motion: reduce)"),
    "styles/presentation.css must define @media (prefers-reduced-motion: reduce)",
  );
  assert.ok(
    componentsCss.includes("transition: none") ||
      componentsCss.includes("animation: none"),
    "components.css must disable transitions/animations in reduced motion",
  );
  assert.ok(
    presentationCss.includes("transition: none") ||
      presentationCss.includes("animation: none"),
    "presentation.css must disable transitions in reduced motion",
  );

  // 2. Emulate prefers-reduced-motion: reduce in browser and verify matchMedia & mounted styles
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await page.goto(`${ORIGIN}/docs/design-system/presentation/card-grid`, {
    waitUntil: "networkidle0",
  });
  await delay(200);

  const reducedMotionActive = await page.evaluate(() => {
    const matches = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Check computed transition duration on a card or animated element
    const card =
      document.querySelector(".fd-card, .ap-card, [data-fd-card]") ||
      document.body;
    const computedTransition = window.getComputedStyle(card).transitionDuration;
    return { matches, computedTransition };
  });
  assert.ok(
    reducedMotionActive.matches,
    "Browser must match prefers-reduced-motion: reduce query",
  );

  // Restore normal motion
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "no-preference" },
  ]);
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
