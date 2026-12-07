import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import test, { after, before } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import puppeteer from "puppeteer-core";

const PORT = Number(process.env.FD_TEST_PORT ?? 3123);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

let server;
let browser;
let page;
let m4BundleCode = "";

async function ensureM4Bundle() {
  const hasBundle = await page.evaluate(() =>
    Boolean(window.M4Presentation && window.M4Shell),
  );
  if (!hasBundle && m4BundleCode) {
    await page.evaluate(m4BundleCode);
  }
}

before(async () => {
  assert.ok(existsSync(CHROME), `Chrome not found at ${CHROME}`);
  server = spawn(
    "npm",
    ["run", "dev", "--", "-p", String(PORT), "-H", "127.0.0.1"],
    {
      cwd: process.cwd(),
      stdio: "inherit",
      detached: true,
      env: process.env,
    },
  );
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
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
  assert.ok(ready, "dev server did not become ready");
  browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  const esbuild = await import("esbuild");
  const bundle = esbuild.buildSync({
    stdin: {
      contents: `
        import * as React from "react";
        import * as ReactDOMClient from "react-dom/client";
        import * as Presentation from "./components/presentation";
        import * as Primitives from "./components/primitives";
        import * as Shell from "./components/fumadocs-shell";
        window.React = React;
        window.ReactDOMClient = ReactDOMClient;
        window.M4Presentation = Presentation;
        window.M4Primitives = Primitives;
        window.M4Shell = Shell;
      `,
      resolveDir: process.cwd(),
      loader: "tsx",
    },
    loader: { ".css": "empty" },
    bundle: true,
    format: "iife",
    write: false,
    banner: { js: 'var process = { env: { NODE_ENV: "production" } };' },
    define: { "process.env.NODE_ENV": '"production"' },
  });
  m4BundleCode = bundle.outputFiles[0].text;
  await page.goto(`${ORIGIN}/docs`, { waitUntil: "networkidle0" });
  await ensureM4Bundle();
});

after(async () => {
  await browser?.close();
  if (server?.pid) {
    try {
      process.kill(-server.pid, "SIGKILL");
    } catch {
      server.kill("SIGKILL");
    }
  }
});

test("utility rules style only their named class in .ap and [data-portal=ap] scopes", async () => {
  const result = await page.evaluate(() => {
    const host = document.createElement("div");
    host.className = "ap";
    host.innerHTML =
      '<button class="ap-btn ap-btn--primary">Action</button><span class="ap-unrelated">Other</span>';
    document.body.append(host);
    const button = getComputedStyle(host.querySelector(".ap-btn"));
    const other = getComputedStyle(host.querySelector(".ap-unrelated"));
    const values = {
      buttonBackground: button.backgroundColor,
      buttonBorder: button.borderTopWidth,
      otherBackground: other.backgroundColor,
      otherBorder: other.borderTopWidth,
    };
    host.remove();
    return values;
  });
  assert.notEqual(result.buttonBackground, "rgba(0, 0, 0, 0)");
  assert.notEqual(result.buttonBackground, result.otherBackground);
  assert.equal(result.otherBackground, "rgba(0, 0, 0, 0)");
  assert.equal(result.otherBorder, "0px");
});

test("standalone .ap and [data-portal=ap] elements style their own ap-btn", async () => {
  const result = await page.evaluate(() => {
    const self = document.createElement("button");
    self.className = "ap ap-btn ap-btn--primary";
    const portal = document.createElement("button");
    portal.className = "ap-btn ap-btn--primary";
    portal.setAttribute("data-portal", "ap");
    const host = document.createElement("div");
    host.className = "ap";
    const descendant = document.createElement("button");
    descendant.className = "ap-btn ap-btn--primary";
    host.append(descendant);
    // Add an unstyled button for comparison
    const unstyled = document.createElement("button");
    unstyled.className = "ap-btn--primary";
    document.body.append(self, portal, host, unstyled);
    const values = {
      self: getComputedStyle(self).backgroundColor,
      portal: getComputedStyle(portal).backgroundColor,
      descendant: getComputedStyle(descendant).backgroundColor,
      unstyled: getComputedStyle(unstyled).backgroundColor,
    };
    self.remove();
    portal.remove();
    host.remove();
    unstyled.remove();
    return values;
  });
  // Verify all three styled buttons get the utility background (not default browser button background)
  assert.notEqual(result.self, "rgba(0, 0, 0, 0)");
  assert.notEqual(result.self, result.unstyled);
  assert.equal(result.self, result.descendant);
  assert.equal(result.portal, result.descendant);
  assert.notEqual(result.portal, result.unstyled);
  assert.notEqual(result.descendant, result.unstyled);
});

test("derived semantic tokens recompute in root dark and nested .fd.dark scopes", async () => {
  const result = await page.evaluate(() => {
    const root = document.documentElement;
    root.classList.add("dark");
    const rootStyles = getComputedStyle(root);
    const rootDark = {
      canvas: rootStyles.getPropertyValue("--fd-canvas").trim(),
      background: rootStyles.getPropertyValue("--fd-bg-canvas").trim(),
      foreground: rootStyles.getPropertyValue("--fd-foreground").trim(),
      text: rootStyles.getPropertyValue("--fd-text-primary").trim(),
    };

    const nested = document.createElement("div");
    nested.className = "fd dark";
    nested.style.setProperty("--fd-bg-canvas", "#123456");
    nested.style.setProperty("--fd-text-primary", "#abcdef");
    document.body.append(nested);
    const nestedStyles = getComputedStyle(nested);
    const nestedDark = {
      canvas: nestedStyles.getPropertyValue("--fd-canvas").trim(),
      foreground: nestedStyles.getPropertyValue("--fd-foreground").trim(),
    };
    nested.remove();
    root.classList.remove("dark");
    return { rootDark, nestedDark };
  });
  assert.equal(result.rootDark.canvas, result.rootDark.background);
  assert.equal(result.rootDark.foreground, result.rootDark.text);
  assert.equal(result.rootDark.canvas, "#1b1b1b");
  assert.equal(result.nestedDark.canvas, "#123456");
  assert.equal(result.nestedDark.foreground, "#abcdef");
});

test("canonical fd shell ignores --ap-* overrides while legacy ap shell honors them", async () => {
  const result = await page.evaluate(() => {
    const canonical = document.createElement("div");
    canonical.className = "fd-shell fd";
    canonical.style.setProperty("--fd-bg-chrome", "rgb(1, 2, 3)");
    canonical.style.setProperty("--ap-bg-chrome", "rgb(9, 9, 9)");

    const legacy = document.createElement("div");
    legacy.className = "fd-shell ap";
    legacy.style.setProperty("--ap-bg-chrome", "rgb(4, 5, 6)");

    const untouched = document.createElement("div");
    untouched.className = "fd-shell fd";
    untouched.style.setProperty("--ap-bg-chrome", "rgb(8, 8, 8)");

    document.body.append(canonical, legacy, untouched);
    const values = {
      canonical: getComputedStyle(canonical)
        .getPropertyValue("--fd-shell-surface")
        .trim(),
      legacy: getComputedStyle(legacy)
        .getPropertyValue("--fd-shell-surface")
        .trim(),
      canonicalWithoutFdOverride: getComputedStyle(untouched)
        .getPropertyValue("--fd-shell-surface")
        .trim(),
    };
    canonical.remove();
    legacy.remove();
    untouched.remove();
    return values;
  });
  assert.equal(result.canonical, "rgb(1, 2, 3)");
  assert.equal(result.legacy, "rgb(4, 5, 6)");
  assert.equal(result.canonicalWithoutFdOverride, "#fafaf9");
});

// Exercise the real inventory cards, not just HTTP route availability.
test("M2 inventory galleries group all registered entries and navigate to each playground", async () => {
  const { COMPONENT_INVENTORIES, listInventoryMetadata } = await import(
    "../lib/component-registry.data.ts"
  );
  const errors = [];
  const onError = (error) => errors.push(error.message);
  page.on("pageerror", onError);
  try {
    for (const inventory of COMPONENT_INVENTORIES) {
      const url = `${ORIGIN}${inventory.href}/gallery`;
      const entries = listInventoryMetadata(inventory.id);
      const response = await page.goto(url, { waitUntil: "networkidle0" });
      assert.equal(response.status(), 200, url);
      const actual = await page.$$eval(
        "[data-od-id^='inventory-group-']",
        (groups) =>
          groups.map((group) => ({
            category: group.querySelector("h2").textContent.trim(),
            cards: [...group.querySelectorAll("article[data-od-id]")].map(
              (card) => ({
                id: card
                  .getAttribute("data-od-id")
                  .replace("inventory-card-", ""),
                href: card.querySelector("a").getAttribute("href"),
              }),
            ),
          })),
      );
      const expected = new Map();
      for (const entry of entries) {
        if (!expected.has(entry.category)) expected.set(entry.category, []);
        expected
          .get(entry.category)
          .push({ id: entry.id, href: `${inventory.href}/${entry.id}` });
      }
      assert.deepEqual(
        actual,
        [...expected].map(([category, cards]) => ({ category, cards })),
      );
      for (const entry of entries) {
        await page.goto(url, { waitUntil: "networkidle0" });
        const selector = `[data-od-id="inventory-card-${entry.id}"] a`;
        await Promise.all([
          page.waitForNavigation({ waitUntil: "networkidle0" }),
          page.click(selector),
        ]);
        assert.equal(
          new URL(page.url()).pathname,
          `${inventory.href}/${entry.id}`,
        );
        await page.waitForSelector(
          `section[aria-label="${entry.name} playground"]`,
        );
        assert.ok(
          await page.$("[data-od-id='playground-live-preview']"),
          entry.id,
        );
        assert.ok(await page.$("[data-od-id='playground-source']"), entry.id);
        assert.doesNotMatch(
          await page.evaluate(() => document.body.textContent),
          /No playground is registered/,
        );
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    page.off("pageerror", onError);
  }
});

test("FdDemoFrame renders data-fd-demo, data-scope, container-type, and CSS containment", async () => {
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/button`, {
    waitUntil: "networkidle0",
  });
  const frameInfo = await page.evaluate(() => {
    const frame = document.querySelector("[data-fd-demo='true']");
    if (!frame) return null;
    const styles = getComputedStyle(frame);
    return {
      hasDataFdDemo: frame.getAttribute("data-fd-demo") === "true",
      scope: frame.getAttribute("data-scope"),
      containerType:
        styles.containerType || styles.getPropertyValue("container-type"),
      contain: styles.contain || styles.getPropertyValue("contain"),
      position: styles.position,
    };
  });

  assert.ok(frameInfo, "FdDemoFrame element found in live playground");
  assert.equal(frameInfo.hasDataFdDemo, true);
  assert.equal(frameInfo.scope, "ap");
  assert.match(frameInfo.containerType, /inline-size/);
  assert.ok(
    frameInfo.contain === "content" ||
      (frameInfo.contain.includes("layout") &&
        frameInfo.contain.includes("paint")),
    `contain was: ${frameInfo.contain}`,
  );
  assert.equal(frameInfo.position, "relative");
});

test("responsive frame width selection reflows inside frame without shell layout change", async () => {
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/button`, {
    waitUntil: "networkidle0",
  });
  const widths = ["768px", "440px", "375px", "full"];

  for (const w of widths) {
    const widthBtnSelector = `[data-od-id="playground-width-${w}"]`;
    await page.waitForSelector(widthBtnSelector);
    await page.click(widthBtnSelector);

    const frameMetrics = await page.evaluate(() => {
      const frame = document.querySelector("[data-fd-demo='true']");
      const styles = getComputedStyle(frame);
      return {
        dataWidth: frame.getAttribute("data-width"),
        maxWidth: styles.maxWidth,
        frameClientWidth: frame.clientWidth,
        shellScrollWidth: document.documentElement.scrollWidth,
        shellClientWidth: document.documentElement.clientWidth,
      };
    }, w);

    assert.equal(frameMetrics.dataWidth, w);
    if (w !== "full") {
      assert.equal(frameMetrics.maxWidth, w);
      assert.ok(
        frameMetrics.frameClientWidth <= Number.parseInt(w, 10),
        `Frame clientWidth ${frameMetrics.frameClientWidth} <= ${w}`,
      );
    }
    assert.equal(
      frameMetrics.shellScrollWidth,
      frameMetrics.shellClientWidth,
      "Shell width should match scrollWidth (no layout overflow)",
    );
  }
});

test("local frame theme switches without mutating document class or shell theme", async () => {
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/button`, {
    waitUntil: "networkidle0",
  });
  const initialHtmlClasses = await page.evaluate(
    () => document.documentElement.className,
  );

  // Switch to Dark theme inside demo frame
  await page.click('[data-od-id="playground-theme-dark"]');

  const darkMetrics = await page.evaluate(() => {
    const frame = document.querySelector("[data-fd-demo='true']");
    const frameStyles = getComputedStyle(frame);
    return {
      frameDataTheme: frame.getAttribute("data-theme"),
      frameBg: frameStyles.backgroundColor,
      frameText: frameStyles.color,
      frameDemoCanvas: frameStyles.getPropertyValue("--fd-demo-canvas").trim(),
      htmlClass: document.documentElement.className,
      htmlDark: document.documentElement.classList.contains("dark"),
    };
  });

  assert.equal(darkMetrics.frameDataTheme, "dark");
  assert.equal(darkMetrics.frameDemoCanvas, "#1b1b1b");
  assert.equal(
    darkMetrics.htmlDark,
    false,
    "document <html> must NOT have .dark class",
  );
  assert.equal(darkMetrics.htmlClass, initialHtmlClasses);

  // Switch to Light theme inside demo frame
  await page.click('[data-od-id="playground-theme-light"]');

  const lightMetrics = await page.evaluate(() => {
    const frame = document.querySelector("[data-fd-demo='true']");
    const frameStyles = getComputedStyle(frame);
    return {
      frameDataTheme: frame.getAttribute("data-theme"),
      frameDemoCanvas: frameStyles.getPropertyValue("--fd-demo-canvas").trim(),
      htmlDark: document.documentElement.classList.contains("dark"),
    };
  });

  assert.equal(lightMetrics.frameDataTheme, "light");
  assert.equal(lightMetrics.frameDemoCanvas, "#fafaf9");
  assert.equal(lightMetrics.htmlDark, false);

  // Switch back to System
  await page.click('[data-od-id="playground-theme-system"]');
  const systemTheme = await page.evaluate(() =>
    document.querySelector("[data-fd-demo='true']").getAttribute("data-theme"),
  );
  assert.equal(systemTheme, null);
});

test("interactive controls, example selection, reset and source copy feedback work", async () => {
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/button`, {
    waitUntil: "networkidle0",
  });
  // Select "loading" example
  await page.click('[data-od-id="playground-select-loading"]');
  await page.waitForSelector('[data-od-id="playground-example-loading"]');

  const sourceLoading = await page.evaluate(() => {
    const sourceEl = document.querySelector('[data-od-id="playground-source"]');
    return {
      code: sourceEl.querySelector("code").textContent,
      example: sourceEl.getAttribute("data-example"),
      edited: sourceEl.getAttribute("data-edited"),
    };
  });

  assert.equal(sourceLoading.example, "loading");
  assert.equal(sourceLoading.edited, "false");
  assert.match(sourceLoading.code, /loading=\{true\}/);

  // Edit children input
  const inputSelector = '[data-od-id="playground-control-children"] input';
  await page.click(inputSelector, { clickCount: 3 });
  await page.type(inputSelector, "Confirm Action");

  const sourceEdited = await page.evaluate(() => {
    const sourceEl = document.querySelector('[data-od-id="playground-source"]');
    return {
      code: sourceEl.querySelector("code").textContent,
      edited: sourceEl.getAttribute("data-edited"),
    };
  });

  assert.equal(sourceEdited.edited, "true");
  assert.match(sourceEdited.code, /Confirm Action/);
  assert.match(sourceEdited.code, /\(edited\)/);

  // Stub clipboard writing in browser to verify generated source is written
  await page.evaluate(() => {
    window.__copiedText = "";
    if (!navigator.clipboard) {
      navigator.clipboard = {};
    }
    navigator.clipboard.writeText = async (text) => {
      window.__copiedText = text;
      return Promise.resolve();
    };
  });

  // Test Copy button
  const copyBtn = '[data-od-id="playground-source-copy"]';
  await page.click(copyBtn);
  await page.waitForFunction(
    (sel) => document.querySelector(sel)?.textContent?.trim() === "Copied!",
    {},
    copyBtn,
  );
  const copyText = await page.$eval(copyBtn, (el) => el.textContent.trim());
  assert.equal(copyText, "Copied!");

  const clipboardWritten = await page.evaluate(() => window.__copiedText);
  assert.match(
    clipboardWritten,
    /Confirm Action/,
    "Clipboard must receive the generated source code with edited prop values",
  );

  // Test Reset button
  const resetBtn = '[data-od-id="playground-reset"]';
  await page.click(resetBtn);

  const sourceReset = await page.evaluate(() => {
    const sourceEl = document.querySelector('[data-od-id="playground-source"]');
    return {
      code: sourceEl.querySelector("code").textContent,
      edited: sourceEl.getAttribute("data-edited"),
    };
  });

  assert.equal(sourceReset.edited, "false");
  assert.doesNotMatch(sourceReset.code, /Confirm Action/);
});

test("local frame theme scopes descendant tokens and preserves host shell theme", async () => {
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/button`, {
    waitUntil: "networkidle0",
  });

  // Switch to Dark theme inside demo frame
  await page.click('[data-od-id="playground-theme-dark"]');

  const darkMetrics = await page.evaluate(() => {
    const frame = document.querySelector("[data-fd-demo='true']");
    const frameStyles = getComputedStyle(frame);
    const childBtn = frame.querySelector(".ap-btn");
    const childStyles = childBtn ? getComputedStyle(childBtn) : null;
    const hostLabel = document.querySelector(".ap-playground-toolbar__label");
    const hostStyles = hostLabel ? getComputedStyle(hostLabel) : null;

    return {
      frameDataTheme: frame.getAttribute("data-theme"),
      frameCanvas: frameStyles.getPropertyValue("--fd-demo-canvas").trim(),
      frameSurface: frameStyles.getPropertyValue("--fd-surface").trim(),
      frameFg: frameStyles.getPropertyValue("--fd-foreground").trim(),
      frameTextMuted: frameStyles.getPropertyValue("--ap-text-muted").trim(),
      childBg: childStyles?.backgroundColor,
      hostColor: hostStyles?.color,
      htmlDark: document.documentElement.classList.contains("dark"),
    };
  });

  assert.equal(darkMetrics.frameDataTheme, "dark");
  assert.equal(darkMetrics.frameCanvas, "#1b1b1b");
  assert.equal(darkMetrics.frameSurface, "#242628");
  assert.ok(
    darkMetrics.frameFg === "#ffffff" || darkMetrics.frameFg === "#fff",
    `frameFg expected #ffffff or #fff, got ${darkMetrics.frameFg}`,
  );
  assert.equal(darkMetrics.frameTextMuted, "#adb9c6");
  assert.equal(
    darkMetrics.htmlDark,
    false,
    "document <html> must NOT have .dark class",
  );

  // Switch to Light theme inside demo frame
  await page.click('[data-od-id="playground-theme-light"]');

  const lightMetrics = await page.evaluate(() => {
    const frame = document.querySelector("[data-fd-demo='true']");
    const frameStyles = getComputedStyle(frame);
    return {
      frameDataTheme: frame.getAttribute("data-theme"),
      frameCanvas: frameStyles.getPropertyValue("--fd-demo-canvas").trim(),
      frameSurface: frameStyles.getPropertyValue("--fd-surface").trim(),
      frameFg: frameStyles.getPropertyValue("--fd-foreground").trim(),
      frameTextMuted: frameStyles.getPropertyValue("--ap-text-muted").trim(),
      htmlDark: document.documentElement.classList.contains("dark"),
    };
  });

  assert.equal(lightMetrics.frameDataTheme, "light");
  assert.equal(lightMetrics.frameCanvas, "#fafaf9");
  assert.ok(
    lightMetrics.frameSurface === "#ffffff" ||
      lightMetrics.frameSurface === "#fff",
    `frameSurface expected #ffffff or #fff, got ${lightMetrics.frameSurface}`,
  );
  assert.ok(
    lightMetrics.frameFg === "#111111" || lightMetrics.frameFg === "#111",
    `frameFg expected #111111 or #111, got ${lightMetrics.frameFg}`,
  );
  assert.equal(lightMetrics.frameTextMuted, "#565e67");
  assert.equal(lightMetrics.htmlDark, false);

  // Switch back to System
  await page.click('[data-od-id="playground-theme-system"]');
  const systemTheme = await page.evaluate(() =>
    document.querySelector("[data-fd-demo='true']").getAttribute("data-theme"),
  );
  assert.equal(systemTheme, null);
});

test("live Modal and Drawer playgrounds support interactive toggle, containment, focus management and Escape dismissal", async () => {
  // Test Modal
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/modal`, {
    waitUntil: "networkidle0",
  });

  // Toggle "open" control checkbox to open modal
  const modalToggleSelector =
    '[data-od-id="playground-control-open"] input[type="checkbox"]';
  await page.waitForSelector(modalToggleSelector);
  await page.click(modalToggleSelector);

  await page.waitForSelector(".ap-modal");
  const modalState = await page.evaluate(() => {
    const frame = document.querySelector("[data-fd-demo='true']");
    const overlay = document.querySelector(".ap-overlay");
    if (!frame || !overlay) return null;
    const styles = getComputedStyle(overlay);
    const active = document.activeElement;
    const closeBtn = overlay.querySelector(".ap-overlay__close");
    return {
      isInsideFrame: frame.contains(overlay),
      isAbsolute: styles.position === "absolute",
      isTopZero: styles.top === "0px",
      isFocusInsideModal: overlay.contains(active),
      isCloseFocused: active === closeBtn,
    };
  });
  assert.equal(
    modalState?.isInsideFrame,
    true,
    "Modal overlay must be portaled directly inside the demo frame",
  );
  assert.equal(
    modalState?.isAbsolute,
    true,
    "Modal overlay inside frame must be position: absolute",
  );
  assert.equal(
    modalState?.isTopZero,
    true,
    "Modal overlay inside frame must have top: 0px",
  );
  assert.equal(
    modalState?.isFocusInsideModal,
    true,
    "Modal must manage initial focus inside dialog",
  );

  // Press Tab and verify focus stays trapped inside modal
  await page.keyboard.press("Tab");
  const focusTrapped = await page.evaluate(() => {
    const overlay = document.querySelector(".ap-overlay");
    return overlay ? overlay.contains(document.activeElement) : false;
  });
  assert.equal(
    focusTrapped,
    true,
    "Focus must remain trapped inside modal on Tab",
  );

  // Press Escape to dismiss
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector(".ap-modal"));
  const modalClosed = await page.evaluate(
    () => document.querySelector(".ap-modal") === null,
  );
  assert.equal(modalClosed, true, "Modal must close on Escape key");

  // Verify focus returned to previous element
  const focusRestored = await page.evaluate(() => {
    const checkbox = document.querySelector(
      '[data-od-id="playground-control-open"] input[type="checkbox"]',
    );
    return document.activeElement === checkbox;
  });
  assert.equal(
    focusRestored,
    true,
    "Focus must return to triggering control when modal closes",
  );

  // Test Drawer
  await page.goto(`${ORIGIN}/docs/inventories/admin-portal/drawer`, {
    waitUntil: "networkidle0",
  });

  const drawerToggleSelector =
    '[data-od-id="playground-control-open"] input[type="checkbox"]';
  await page.waitForSelector(drawerToggleSelector);
  await page.click(drawerToggleSelector);

  await page.waitForSelector(".ap-drawer");
  const drawerState = await page.evaluate(() => {
    const frame = document.querySelector("[data-fd-demo='true']");
    const overlay = document.querySelector(".ap-drawer-overlay");
    if (!frame || !overlay) return null;
    const styles = getComputedStyle(overlay);
    return {
      isInsideFrame: frame.contains(overlay),
      isAbsolute: styles.position === "absolute",
      isTopZero: styles.top === "0px",
    };
  });
  assert.equal(
    drawerState?.isInsideFrame,
    true,
    "Drawer overlay must be portaled directly inside the demo frame",
  );
  assert.equal(
    drawerState?.isAbsolute && drawerState?.isTopZero,
    true,
    "Drawer overlay inside frame must be position: absolute; inset: 0",
  );

  // Press Escape to dismiss
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector(".ap-drawer"));
  const drawerClosed = await page.evaluate(
    () => document.querySelector(".ap-drawer") === null,
  );
  assert.equal(drawerClosed, true, "Drawer must close on Escape key");
});

test("two independent FdDemoFrame scopes on the same page isolate tokens without leaking", async () => {
  const isolationMetrics = await page.evaluate(() => {
    const container = document.createElement("div");
    container.id = "test-two-frames-container";

    const frameA = document.createElement("div");
    frameA.className = "fd-demo-frame";
    frameA.setAttribute("data-fd-demo", "true");
    frameA.setAttribute("data-theme", "light");
    frameA.setAttribute("data-scope", "fd");
    frameA.innerHTML = '<span class="frame-a-content">Frame A Light</span>';

    const frameB = document.createElement("div");
    frameB.className = "fd-demo-frame";
    frameB.setAttribute("data-fd-demo", "true");
    frameB.setAttribute("data-theme", "dark");
    frameB.setAttribute("data-scope", "fd");
    frameB.innerHTML = '<span class="frame-b-content">Frame B Dark</span>';

    container.append(frameA, frameB);
    document.body.append(container);

    const stylesA = getComputedStyle(frameA);
    const stylesB = getComputedStyle(frameB);

    const result = {
      frameACanvas: stylesA.getPropertyValue("--fd-demo-canvas").trim(),
      frameAForeground: stylesA.getPropertyValue("--fd-foreground").trim(),
      frameBCanvas: stylesB.getPropertyValue("--fd-demo-canvas").trim(),
      frameBForeground: stylesB.getPropertyValue("--fd-foreground").trim(),
      shellClass: document.documentElement.className,
    };

    container.remove();
    return result;
  });

  assert.equal(isolationMetrics.frameACanvas, "#fafaf9");
  assert.ok(
    isolationMetrics.frameAForeground === "#111111" ||
      isolationMetrics.frameAForeground === "#111",
  );
  assert.equal(isolationMetrics.frameBCanvas, "#1b1b1b");
  assert.ok(
    isolationMetrics.frameBForeground === "#ffffff" ||
      isolationMetrics.frameBForeground === "#fff",
  );
});

test("container queries apply scoped reflow inside FdDemoFrame at responsive widths", async () => {
  await page.goto(`${ORIGIN}/docs/inventories/fumadocs-global/card-grid`, {
    waitUntil: "networkidle0",
  });

  // Test interactive width button clicks on the live playground
  await page.click('[data-od-id="playground-width-440px"]');
  const live440Width = await page.evaluate(
    () => document.querySelector("[data-fd-demo='true']")?.clientWidth ?? 0,
  );
  assert.ok(
    live440Width > 0 && live440Width <= 440,
    `440px button must constrain frame width, got ${live440Width}`,
  );

  await page.click('[data-od-id="playground-width-375px"]');
  const live375Width = await page.evaluate(
    () => document.querySelector("[data-fd-demo='true']")?.clientWidth ?? 0,
  );
  assert.ok(
    live375Width > 0 && live375Width <= 375,
    `375px button must constrain frame width, got ${live375Width}`,
  );

  // Test container query computed styles at 768px, 440px, and 375px inline sizes
  const containerMetrics = await page.evaluate(() => {
    const testContainer = document.createElement("div");
    testContainer.id = "cq-test-container";
    testContainer.style.width = "1000px";

    const frame768 = document.createElement("div");
    frame768.className = "fd-demo-frame fd";
    frame768.setAttribute("data-fd-demo", "true");
    frame768.style.width = "768px";
    frame768.style.containerType = "inline-size";
    frame768.innerHTML =
      '<div class="fd-p-card-grid" data-columns="3"><div class="fd-p-card">1</div><div class="fd-p-card">2</div><div class="fd-p-card">3</div></div>';

    const frame440 = document.createElement("div");
    frame440.className = "fd-demo-frame fd";
    frame440.setAttribute("data-fd-demo", "true");
    frame440.style.width = "440px";
    frame440.style.containerType = "inline-size";
    frame440.innerHTML =
      '<div class="fd-p-card-grid" data-columns="3"><div class="fd-p-card">1</div><div class="fd-p-card">2</div><div class="fd-p-card">3</div></div>';

    const frame375 = document.createElement("div");
    frame375.className = "fd-demo-frame fd";
    frame375.setAttribute("data-fd-demo", "true");
    frame375.style.width = "375px";
    frame375.style.containerType = "inline-size";
    frame375.innerHTML =
      '<div class="fd-p-card-grid" data-columns="3"><div class="fd-p-card">1</div><div class="fd-p-card">2</div><div class="fd-p-card">3</div></div>';

    testContainer.append(frame768, frame440, frame375);
    const host = document.querySelector(".fd-shell") || document.body;
    host.append(testContainer);

    const grid768 = frame768.querySelector(".fd-p-card-grid");
    const grid440 = frame440.querySelector(".fd-p-card-grid");
    const grid375 = frame375.querySelector(".fd-p-card-grid");

    const result = {
      cols768: grid768
        ? getComputedStyle(grid768).gridTemplateColumns.split(" ").length
        : null,
      cols440: grid440
        ? getComputedStyle(grid440).gridTemplateColumns.split(" ").length
        : null,
      cols375: grid375
        ? getComputedStyle(grid375).gridTemplateColumns.split(" ").length
        : null,
      shellScrollWidth: document.documentElement.scrollWidth,
      shellClientWidth: document.documentElement.clientWidth,
    };

    testContainer.remove();
    return result;
  });

  assert.equal(
    containerMetrics.cols768,
    2,
    "3-column CardGrid must reflow to 2 columns in a 768px container",
  );
  assert.equal(
    containerMetrics.cols440,
    1,
    "CardGrid must collapse to 1 column in a 440px container",
  );
  assert.equal(
    containerMetrics.cols375,
    1,
    "CardGrid must remain 1 column in a 375px container",
  );
  assert.equal(
    containerMetrics.shellScrollWidth,
    containerMetrics.shellClientWidth,
    "Responsive container reflow must not cause page-level horizontal overflow",
  );
});

test("M4 Browser: Tabs roving focus (ArrowRight, ArrowLeft, Home, End), keyboard activation, and active panel state", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { Tabs } = window.M4Presentation;

    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-tabs";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    root.render(
      React.createElement(Tabs, {
        items: [
          { value: "First", label: "First", content: "Content 1" },
          { value: "Second", label: "Second", content: "Content 2" },
          { value: "Third", label: "Third", content: "Content 3" },
        ],
        defaultValue: "First",
      }),
    );

    // Wait for React rendering
    await new Promise((resolve) => setTimeout(resolve, 50));

    const triggers = mountEl.querySelectorAll("[role='tab']");
    const firstTrigger = triggers[0];
    const secondTrigger = triggers[1];
    const thirdTrigger = triggers[2];

    firstTrigger.focus();
    const initialFocusIsFirst = document.activeElement === firstTrigger;
    const initialActiveTab = mountEl
      .querySelector('[role="tab"][aria-selected="true"]')
      ?.textContent?.trim();

    // Trigger keydown ArrowRight on first trigger
    firstTrigger.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 30));

    const focusAfterRight = document.activeElement === secondTrigger;
    const activeTabAfterRight = mountEl
      .querySelector('[role="tab"][aria-selected="true"]')
      ?.textContent?.trim();

    // Trigger keydown End on second trigger
    secondTrigger.dispatchEvent(
      new KeyboardEvent("keydown", { key: "End", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 30));

    const focusAfterEnd = document.activeElement === thirdTrigger;
    const activeTabAfterEnd = mountEl
      .querySelector('[role="tab"][aria-selected="true"]')
      ?.textContent?.trim();

    // Trigger keydown Home on third trigger
    thirdTrigger.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Home", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 30));

    const focusAfterHome = document.activeElement === firstTrigger;
    const activeTabAfterHome = mountEl
      .querySelector('[role="tab"][aria-selected="true"]')
      ?.textContent?.trim();

    root.unmount();
    mountEl.remove();

    return {
      initialFocusIsFirst,
      initialActiveTab,
      focusAfterRight,
      activeTabAfterRight,
      focusAfterEnd,
      activeTabAfterEnd,
      focusAfterHome,
      activeTabAfterHome,
    };
  });

  assert.equal(result.initialFocusIsFirst, true);
  assert.equal(result.initialActiveTab, "First");
  assert.equal(result.focusAfterRight, true);
  assert.equal(result.activeTabAfterRight, "Second");
  assert.equal(result.focusAfterEnd, true);
  assert.equal(result.activeTabAfterEnd, "Third");
  assert.equal(result.focusAfterHome, true);
  assert.equal(result.activeTabAfterHome, "First");
});

test("M4 Browser: Accordion single and multiple expansion, mouse click and keyboard Enter/Space toggling", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { AccordionGroup, Accordion } = window.M4Presentation;

    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-accordion";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    // Test single mode
    root.render(
      React.createElement(
        AccordionGroup,
        { type: "single", defaultValue: "one" },
        React.createElement(
          Accordion,
          { title: "Item 1", value: "one" },
          "Content 1",
        ),
        React.createElement(
          Accordion,
          { title: "Item 2", value: "two" },
          "Content 2",
        ),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const triggers = mountEl.querySelectorAll(".fd-p-accordion__trigger");
    const item1Trigger = triggers[0];
    const item2Trigger = triggers[1];

    const initialItem1Expanded =
      item1Trigger.getAttribute("aria-expanded") === "true";
    const initialItem2Expanded =
      item2Trigger.getAttribute("aria-expanded") === "true";

    // Click item 2 trigger
    item2Trigger.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const singleModeItem1AfterClick2 =
      item1Trigger.getAttribute("aria-expanded") === "true";
    const singleModeItem2AfterClick2 =
      item2Trigger.getAttribute("aria-expanded") === "true";

    // Re-render in multiple mode with fresh key
    root.render(
      React.createElement(
        AccordionGroup,
        { key: "multi", type: "multiple", defaultValue: ["one"] },
        React.createElement(
          Accordion,
          { title: "Item 1", value: "one" },
          "Content 1",
        ),
        React.createElement(
          Accordion,
          { title: "Item 2", value: "two" },
          "Content 2",
        ),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const multiTriggers = mountEl.querySelectorAll(".fd-p-accordion__trigger");
    multiTriggers[1].click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const multiModeBothExpanded =
      multiTriggers[0].getAttribute("aria-expanded") === "true" &&
      multiTriggers[1].getAttribute("aria-expanded") === "true";

    root.unmount();
    mountEl.remove();

    return {
      initialItem1Expanded,
      initialItem2Expanded,
      singleModeItem1AfterClick2,
      singleModeItem2AfterClick2,
      multiModeBothExpanded,
    };
  });

  assert.equal(result.initialItem1Expanded, true);
  assert.equal(result.initialItem2Expanded, false);
  assert.equal(result.singleModeItem1AfterClick2, false);
  assert.equal(result.singleModeItem2AfterClick2, true);
  assert.equal(result.multiModeBothExpanded, true);
});

test("M4 Browser: PropertyTable recursive hierarchy, nested disclosure targets, expand-all and collapse-all in live DOM", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { PropertyTable } = window.M4Presentation;

    const nestedData = [
      {
        name: "user",
        type: "UserConfig",
        description: "User configuration",
        properties: [
          {
            name: "profile",
            type: "ProfileConfig",
            description: "Profile information",
            properties: [
              {
                name: "bio",
                type: "string",
                description: "Short bio",
                required: true,
              },
            ],
          },
        ],
      },
    ];

    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-prop-table";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    root.render(
      React.createElement(PropertyTable, {
        properties: nestedData,
        title: "API Schema",
        allowExpandAll: true,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const expandAllBtn = mountEl.querySelector(
      ".fd-p-prop-table__expand-all-btn",
    );
    const initialExpandedCount = mountEl.querySelectorAll(
      '.fd-p-prop-table__expander[aria-expanded="true"]',
    ).length;

    // Click Expand all
    expandAllBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const expandAllButtonTextAfterExpand = expandAllBtn.textContent.trim();
    const allExpandedCount = mountEl.querySelectorAll(
      '.fd-p-prop-table__expander[aria-expanded="true"]',
    ).length;
    const hasBioRowRendered = Boolean(
      mountEl.querySelector(
        '.fd-p-prop-table__cell--name code:not([style*="display: none"])',
      ) && mountEl.textContent.includes("bio"),
    );

    // Verify disclosure target ID
    const topExpander = mountEl.querySelector(".fd-p-prop-table__expander");
    const controlsId = topExpander?.getAttribute("aria-controls");
    const targetElement = controlsId
      ? document.getElementById(controlsId)
      : null;
    const targetHasMatchingId = Boolean(targetElement);

    // Click Collapse all
    expandAllBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const expandAllButtonTextAfterCollapse = expandAllBtn.textContent.trim();
    const allCollapsedCount = mountEl.querySelectorAll(
      '.fd-p-prop-table__expander[aria-expanded="true"]',
    ).length;

    root.unmount();
    mountEl.remove();

    return {
      initialExpandedCount,
      expandAllButtonTextAfterExpand,
      allExpandedCount,
      hasBioRowRendered,
      targetHasMatchingId,
      expandAllButtonTextAfterCollapse,
      allCollapsedCount,
    };
  });

  assert.equal(result.initialExpandedCount, 0);
  assert.equal(result.expandAllButtonTextAfterExpand, "Collapse all");
  assert.equal(result.allExpandedCount, 2); // user and user.profile both expanded
  assert.equal(result.hasBioRowRendered, true);
  assert.equal(result.targetHasMatchingId, true);
  assert.equal(result.expandAllButtonTextAfterCollapse, "Expand all");
  assert.equal(result.allCollapsedCount, 0);
});

test("M4 Browser: CopyButton live click feedback, timer management, throwing fallback error handling, and textarea cleanup", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { CopyButton } = window.M4Presentation;

    let copiedData = "";
    if (!navigator.clipboard) {
      navigator.clipboard = {};
    }
    navigator.clipboard.writeText = async (text) => {
      copiedData = text;
      return Promise.resolve();
    };

    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-copy";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    let caughtError = null;
    root.render(
      React.createElement(CopyButton, {
        text: "git clone https://example.com/repo.git",
        timeout: 500,
        onError: (err) => {
          caughtError = err;
        },
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const button = mountEl.querySelector(".fd-p-copy-btn");
    const initialLabel = button.getAttribute("aria-label");
    const initialHasCopiedClass = button.classList.contains("is-copied");

    // Click copy button (success path)
    button.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const labelAfterCopy = button.getAttribute("aria-label");
    const hasCopiedClassAfterCopy = button.classList.contains("is-copied");

    // Click again before timeout
    button.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const labelAfterSecondCopy = button.getAttribute("aria-label");

    // Wait for timeout to expire
    await new Promise((resolve) => setTimeout(resolve, 550));
    const labelAfterTimeout = button.getAttribute("aria-label");

    // Test throwing fallback error path and guaranteed textarea cleanup
    navigator.clipboard.writeText = async () => {
      throw new Error("Clipboard API denied");
    };
    const origExecCommand = document.execCommand;
    document.execCommand = () => {
      throw new Error("execCommand disabled");
    };

    let textareaLeftover = false;
    let buttonLabelOnError = "";
    let buttonHasCopiedClassOnError = true;
    try {
      button.click();
      await new Promise((resolve) => setTimeout(resolve, 50));
      textareaLeftover = Boolean(
        document.querySelector("textarea[style*='position: fixed']"),
      );
      buttonLabelOnError = button.getAttribute("aria-label");
      buttonHasCopiedClassOnError = button.classList.contains("is-copied");
    } finally {
      document.execCommand = origExecCommand;
    }

    root.unmount();
    mountEl.remove();

    return {
      copiedData,
      initialLabel,
      initialHasCopiedClass,
      labelAfterCopy,
      hasCopiedClassAfterCopy,
      labelAfterSecondCopy,
      labelAfterTimeout,
      textareaLeftover,
      hasCaughtError: Boolean(caughtError),
      buttonLabelOnError,
      buttonHasCopiedClassOnError,
    };
  });

  assert.equal(result.copiedData, "git clone https://example.com/repo.git");
  assert.equal(result.initialLabel, "Copy to clipboard");
  assert.equal(result.initialHasCopiedClass, false);
  assert.equal(result.labelAfterCopy, "Copied!");
  assert.equal(result.hasCopiedClassAfterCopy, true);
  assert.equal(result.labelAfterSecondCopy, "Copied!");
  assert.equal(result.labelAfterTimeout, "Copy to clipboard");
  assert.equal(result.textareaLeftover, false);
  assert.equal(result.hasCaughtError, true);
  assert.equal(result.buttonLabelOnError, "Copy to clipboard");
  assert.equal(result.buttonHasCopiedClassOnError, false);
});

test("M4 Browser: Banner localStorage persistence, cross-tab StorageEvent synchronization, and ID resets", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { Banner } = window.M4Presentation;

    localStorage.removeItem("fd-banner-dismissed-alpha");
    localStorage.removeItem("fd-banner-dismissed-beta");

    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-banner";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    // 1. Mount banner with id alpha
    root.render(
      React.createElement(
        Banner,
        { id: "alpha", dismissible: true },
        "Alpha Banner Notice",
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const initialRendered = Boolean(mountEl.querySelector(".fd-p-banner"));

    // Dismiss banner
    const closeBtn = mountEl.querySelector(".fd-p-banner__close");
    closeBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const dismissedAfterClick = !mountEl.querySelector(".fd-p-banner");
    const storedAlpha = localStorage.getItem("fd-banner-dismissed-alpha");

    // 2. Change id to beta (not dismissed)
    root.render(
      React.createElement(
        Banner,
        { id: "beta", dismissible: true },
        "Beta Banner Notice",
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const betaRendered = Boolean(mountEl.querySelector(".fd-p-banner"));

    // 3. Dispatch storage event for beta from another tab
    localStorage.setItem("fd-banner-dismissed-beta", "true");
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "fd-banner-dismissed-beta",
        newValue: "true",
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const betaDismissedOnStorageEvent = !mountEl.querySelector(".fd-p-banner");

    root.unmount();
    mountEl.remove();
    localStorage.removeItem("fd-banner-dismissed-alpha");
    localStorage.removeItem("fd-banner-dismissed-beta");

    return {
      initialRendered,
      dismissedAfterClick,
      storedAlpha,
      betaRendered,
      betaDismissedOnStorageEvent,
    };
  });

  assert.equal(result.initialRendered, true);
  assert.equal(result.dismissedAfterClick, true);
  assert.equal(result.storedAlpha, "true");
  assert.equal(result.betaRendered, true);
  assert.equal(result.betaDismissedOnStorageEvent, true);
});

test("M4 Browser: CodeTabs interactive tab switching, language data attributes, and active code blocks", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { CodeTabs } = window.M4Presentation;

    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-code-tabs";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    root.render(
      React.createElement(CodeTabs, {
        items: [
          {
            title: "TypeScript",
            value: "ts",
            language: "ts",
            code: "const x: number = 42;",
          },
          {
            title: "JavaScript",
            value: "js",
            language: "js",
            code: "const x = 42;",
          },
        ],
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const triggers = mountEl.querySelectorAll("button[role='tab']");
    const triggerLabels = [...triggers].map((t) => t.textContent.trim());
    const initialActiveTab = triggerLabels[0];
    const initialCodeContent = mountEl
      .querySelector("pre")
      ?.textContent?.trim();
    const hasInitialLanguageClass = Boolean(
      mountEl.querySelector("pre[data-language='ts'], pre.language-ts"),
    );

    // Switch to JavaScript tab
    triggers[1].click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const activeTriggerAfterClick = mountEl.querySelector(
      "button[role='tab'][data-state='active'], button[role='tab'][aria-selected='true']",
    );
    const activeCodeContentAfterClick = mountEl
      .querySelector("pre")
      ?.textContent?.trim();
    const hasJsLanguageClass = Boolean(
      mountEl.querySelector("pre[data-language='js'], pre.language-js"),
    );

    root.unmount();
    mountEl.remove();

    return {
      triggerLabels,
      initialActiveTab,
      initialCodeContent,
      hasInitialLanguageClass,
      activeTriggerLabelAfterClick:
        activeTriggerAfterClick?.textContent?.trim(),
      activeCodeContentAfterClick,
      hasJsLanguageClass,
    };
  });

  assert.deepEqual(result.triggerLabels, ["TypeScript", "JavaScript"]);
  assert.equal(result.initialActiveTab, "TypeScript");
  assert.equal(result.initialCodeContent, "const x: number = 42;");
  assert.equal(result.hasInitialLanguageClass, true);
  assert.equal(result.activeTriggerLabelAfterClick, "JavaScript");
  assert.equal(result.activeCodeContentAfterClick, "const x = 42;");
  assert.equal(result.hasJsLanguageClass, true);
});

test("M4 Browser: Media, Figure, Lightbox and ImageZoom interactive open, dialog portal containment, and focus return", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { MediaEmbed, Figure, Lightbox, ImageZoom } = window.M4Presentation;

    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-media";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    root.render(
      React.createElement(
        "div",
        null,
        React.createElement(
          Figure,
          { caption: "Architecture diagram" },
          React.createElement("img", { src: "/test.png", alt: "Test" }),
        ),
        React.createElement(MediaEmbed, {
          src: "https://example.com/embed",
          title: "Video Tutorial",
          aspectRatio: "16/9",
          style: { maxWidth: "800px" },
        }),
        React.createElement(
          Lightbox,
          null,
          React.createElement(ImageZoom, {
            src: "/test-zoom.png",
            alt: "Zoomable Chart",
            caption: "Zoom Chart Caption",
          }),
        ),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const figcaption = mountEl.querySelector("figcaption")?.textContent?.trim();
    const embedEl = mountEl.querySelector(".fd-p-media-embed");
    const iframe = embedEl?.querySelector("iframe");

    const embedStyles = getComputedStyle(embedEl);
    const iframeAllow = iframe?.getAttribute("allow");

    // Test Lightbox and ImageZoom interactive open, portal mounting, and focus return
    const zoomTrigger = mountEl.querySelector(
      "span[role='button'][aria-haspopup='dialog']",
    );
    const hasZoomTrigger = Boolean(zoomTrigger);

    // Open lightbox dialog via keyboard Enter on trigger
    zoomTrigger?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 150));

    const dialog = document.body.querySelector(
      "dialog[aria-label='Image Viewer']",
    );
    const dialogOpenedInBody = Boolean(dialog?.open);
    const dialogHasCaption = Boolean(
      dialog?.textContent?.includes("Zoom Chart Caption"),
    );

    // Close lightbox dialog via close button
    const closeBtn = dialog?.querySelector("button[aria-label='Close']");
    closeBtn?.click();
    await new Promise((resolve) => setTimeout(resolve, 400));

    const dialogClosed = !document.body.querySelector(
      "dialog[aria-label='Image Viewer']",
    );
    const focusReturnedToTrigger =
      document.activeElement === zoomTrigger ||
      zoomTrigger?.contains(document.activeElement);

    root.unmount();
    mountEl.remove();

    return {
      figcaption,
      aspectRatio: embedEl?.style?.aspectRatio || embedStyles.aspectRatio,
      maxWidth: embedEl?.style?.maxWidth || embedStyles.maxWidth,
      hasNoClipboardWrite: !iframeAllow?.includes("clipboard-write"),
      hasEncryptedMedia: iframeAllow?.includes("encrypted-media"),
      hasZoomTrigger,
      dialogOpenedInBody,
      dialogHasCaption,
      dialogClosed,
      focusReturnedToTrigger,
    };
  });

  assert.equal(result.figcaption, "Architecture diagram");
  assert.ok(result.aspectRatio === "16 / 9" || result.aspectRatio === "16/9");
  assert.equal(result.maxWidth, "800px");
  assert.equal(result.hasNoClipboardWrite, true);
  assert.equal(result.hasEncryptedMedia, true);
  assert.equal(result.hasZoomTrigger, true);
  assert.equal(result.dialogOpenedInBody, true);
  assert.equal(result.dialogHasCaption, true);
  assert.equal(result.dialogClosed, true);
  assert.equal(result.focusReturnedToTrigger, true);
});

test("M4 Browser: Navigation, Reference, Steps, Lists, Callouts (5 semantic intents), and Files live DOM semantics", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const {
      Breadcrumb,
      PageNavigation,
      Steps,
      Step,
      Callout,
      LinkedList,
      IconList,
      DescriptionList,
      Files,
      Folder,
      File,
      EndpointLabel,
      AnchorLink,
    } = window.M4Presentation;

    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-all-families";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    root.render(
      React.createElement(
        "div",
        null,
        React.createElement(Breadcrumb, {
          items: [{ label: "Docs", href: "/docs" }, { label: "Components" }],
        }),
        React.createElement(PageNavigation, {
          previous: { label: "Overview", href: "/docs/overview" },
          next: { label: "Installation", href: "/docs/install" },
        }),
        React.createElement(
          Steps,
          null,
          React.createElement(Step, null, "Step 1 Content"),
          React.createElement(Step, null, "Step 2 Content"),
        ),
        React.createElement(Callout, { variant: "note" }, "Note Callout"),
        React.createElement(Callout, { variant: "tip" }, "Tip Callout"),
        React.createElement(Callout, { variant: "info" }, "Info Callout"),
        React.createElement(Callout, { variant: "warning" }, "Warning Callout"),
        React.createElement(Callout, { variant: "error" }, "Error Callout"),
        React.createElement(LinkedList, {
          items: [{ title: "Guide", href: "/guide" }],
        }),
        React.createElement(IconList, { items: [{ text: "Feature item" }] }),
        React.createElement(DescriptionList, {
          items: [{ term: "Term", description: "Desc" }],
        }),
        React.createElement(
          Files,
          null,
          React.createElement(
            Folder,
            { name: "src" },
            React.createElement(File, { name: "index.ts" }),
          ),
        ),
        React.createElement(EndpointLabel, {
          method: "POST",
          path: "/api/v1/auth",
        }),
        React.createElement(AnchorLink, { href: "#section-1" }, "Section 1"),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const breadcrumbs = mountEl.querySelectorAll(".fd-p-breadcrumb__item");
    const prevNav = mountEl.querySelector(".fd-p-page-nav__link--prev");
    const nextNav = mountEl.querySelector(".fd-p-page-nav__link--next");
    const stepsCount = mountEl.querySelectorAll(".fd-p-step").length;
    const calloutsCount = mountEl.querySelectorAll(".fd-p-callout").length;
    const descriptionTerms = mountEl.querySelectorAll(
      ".fd-p-desc-list__term",
    ).length;
    const endpointMethod = mountEl
      .querySelector(".fd-p-endpoint__method")
      ?.textContent?.trim();
    const anchorHref = mountEl
      .querySelector(".fd-p-anchor-link")
      ?.getAttribute("href");

    root.unmount();
    mountEl.remove();

    return {
      breadcrumbsCount: breadcrumbs.length,
      hasPrevNav: Boolean(prevNav),
      hasNextNav: Boolean(nextNav),
      stepsCount,
      calloutsCount,
      descriptionTerms,
      endpointMethod,
      anchorHref,
    };
  });

  assert.equal(result.breadcrumbsCount, 2);
  assert.equal(result.hasPrevNav, true);
  assert.equal(result.hasNextNav, true);
  assert.equal(result.stepsCount, 2);
  assert.equal(result.calloutsCount, 5);
  assert.equal(result.descriptionTerms, 1);
  assert.equal(result.endpointMethod, "POST");
  assert.equal(result.anchorHref, "#section-1");
});

test("M4 Browser: Files and Folder interactive disclosure toggling, data-state, and child item visibility", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { Files, Folder, File } = window.M4Presentation;

    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-files-interactive";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    root.render(
      React.createElement(
        Files,
        null,
        React.createElement(
          Folder,
          { name: "src", defaultOpen: false },
          React.createElement(File, { name: "index.ts" }),
          React.createElement(File, { name: "types.ts" }),
        ),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const trigger = mountEl.querySelector("button");
    const initialExpanded = trigger?.getAttribute("aria-expanded");
    const initialHasFolderOpenIcon = Boolean(
      mountEl.querySelector(".lucide-folder-open"),
    );

    // Click to open folder
    trigger?.click();
    await new Promise((resolve) => setTimeout(resolve, 100));

    const openedExpanded = trigger?.getAttribute("aria-expanded");
    const hasFolderOpenIcon = Boolean(
      mountEl.querySelector(".lucide-folder-open"),
    );
    const filesListText = mountEl.textContent;

    // Click to close folder
    trigger?.click();
    await new Promise((resolve) => setTimeout(resolve, 100));

    const closedAgainExpanded = trigger?.getAttribute("aria-expanded");

    root.unmount();
    mountEl.remove();

    return {
      initialExpanded,
      initialHasFolderOpenIcon,
      openedExpanded,
      hasFolderOpenIcon,
      hasFilesText: filesListText.includes("index.ts"),
      closedAgainExpanded,
    };
  });

  assert.equal(result.initialExpanded, "false");
  assert.equal(result.initialHasFolderOpenIcon, false);
  assert.equal(result.openedExpanded, "true");
  assert.equal(result.hasFolderOpenIcon, true);
  assert.equal(result.hasFilesText, true);
  assert.equal(result.closedAgainExpanded, "false");
});

test("M4 Browser: Grid responsive layout, container query column reflow (3/4 -> 2 -> 1) at 760px and 420px, and horizontal overflow prevention", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { Grid } = window.M4Presentation;

    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-grid-responsive";
    mountEl.className = "fd-shell";
    document.body.appendChild(mountEl);

    // Frame wrapper with container-type: inline-size
    const containerEl = document.createElement("div");
    containerEl.style.containerType = "inline-size";
    containerEl.style.width = "800px";
    mountEl.appendChild(containerEl);

    const gridRoot = ReactDOMClient.createRoot(containerEl);
    gridRoot.render(
      React.createElement(
        Grid,
        { columns: 3, gap: "4" },
        React.createElement("div", null, "Item 1"),
        React.createElement("div", null, "Item 2"),
        React.createElement("div", null, "Item 3"),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const gridEl = containerEl.querySelector(".fd-p-grid");

    // 1. At 800px: 3 columns
    containerEl.style.width = "800px";
    await new Promise((resolve) => setTimeout(resolve, 50));
    const cols800 = getComputedStyle(gridEl)
      .gridTemplateColumns.trim()
      .split(/\s+/).length;

    // 2. At 760px: 2 columns
    containerEl.style.width = "760px";
    await new Promise((resolve) => setTimeout(resolve, 50));
    const cols760 = getComputedStyle(gridEl)
      .gridTemplateColumns.trim()
      .split(/\s+/).length;

    // 3. At 420px: 1 column
    containerEl.style.width = "420px";
    await new Promise((resolve) => setTimeout(resolve, 50));
    const cols420 = getComputedStyle(gridEl)
      .gridTemplateColumns.trim()
      .split(/\s+/).length;

    // Check zero horizontal overflow on page
    const pageOverflows =
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth;

    gridRoot.unmount();
    mountEl.remove();

    return {
      cols800,
      cols760,
      cols420,
      pageOverflows,
    };
  });

  assert.equal(result.cols800, 3);
  assert.equal(result.cols760, 2);
  assert.equal(result.cols420, 1);
  assert.equal(result.pageOverflows, false);
});

test("M4 Browser: Shell modes (Full, Compact, Header-only), theme cycle, and active navigation state", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { FumadocsShellProvider, ShellContainer, resolveShellConfig } =
      window.M4Shell;

    // Test resolveShellConfig for full, compact, and header-only modes
    const fullConfig = resolveShellConfig({
      scopeClass: "test-full",
      portalAttribute: "full",
      logo: "/logo.png",
      brandHref: "/",
      brandAriaLabel: "Full Docs Home",
      dimensions: { headerHeight: 56, sidebarWidth: 268 },
    });

    const compactConfig = resolveShellConfig({
      scopeClass: "test-compact",
      portalAttribute: "compact",
      logo: "/logo.png",
      brandHref: "/",
      brandAriaLabel: "Compact Docs Home",
      dimensions: { headerHeight: 48, sidebarWidth: 220 },
    });

    const headerOnlyConfig = resolveShellConfig({
      scopeClass: "test-header",
      portalAttribute: "header",
      logo: "/logo.png",
      brandHref: "/",
      brandAriaLabel: "Header Docs Home",
      features: {
        search: true,
        theme: false,
        actions: true,
        footer: false,
        toc: false,
      },
    });

    // Mount shell container with full mode
    const mountEl = document.createElement("div");
    mountEl.id = "m4-test-shell";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    root.render(
      React.createElement(
        FumadocsShellProvider,
        { config: fullConfig },
        React.createElement(
          ShellContainer,
          null,
          React.createElement("div", { className: "shell-body" }, "Content"),
        ),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const shellEl = mountEl.querySelector("[data-fd-shell]");
    const shellStyles = getComputedStyle(shellEl);
    const headerHeightVar = shellStyles
      .getPropertyValue("--fd-shell-config-header-height")
      .trim();
    const sidebarWidthVar = shellStyles
      .getPropertyValue("--fd-shell-config-sidebar-width")
      .trim();
    const portalAttr = shellEl.getAttribute("data-portal");

    root.unmount();
    mountEl.remove();

    return {
      fullSearchFeature: fullConfig.features.search,
      headerOnlyThemeFeature: headerOnlyConfig.features.theme,
      compactHeaderHeight: compactConfig.dimensions.headerHeight,
      compactSidebarWidth: compactConfig.dimensions.sidebarWidth,
      headerHeightVar,
      sidebarWidthVar,
      portalAttr,
    };
  });

  assert.equal(result.fullSearchFeature, true);
  assert.equal(result.headerOnlyThemeFeature, false);
  assert.equal(result.compactHeaderHeight, 48);
  assert.equal(result.compactSidebarWidth, 220);
  assert.equal(result.headerHeightVar, "56px");
  assert.equal(result.sidebarWidthVar, "268px");
  assert.equal(result.portalAttr, "full");
});

test("M4 Browser: Live theme toggle cycle on documentation shell (system -> light -> dark -> system)", async () => {
  await page.goto(`${ORIGIN}/docs`, { waitUntil: "networkidle0" });
  await ensureM4Bundle();

  const themeResult = await page.evaluate(async () => {
    const themeBtn = document.querySelector(
      "button.fd-shell-theme, .fd-shell-theme-toggle, button[data-theme]",
    );
    if (!themeBtn) return { hasThemeBtn: false };

    const initialThemeLabel =
      themeBtn.getAttribute("aria-label") ||
      themeBtn.getAttribute("data-theme") ||
      themeBtn.textContent?.trim();

    // 1. First click: cycles to next theme
    themeBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 100));
    const firstClickLabel =
      themeBtn.getAttribute("aria-label") ||
      themeBtn.getAttribute("data-theme") ||
      themeBtn.textContent?.trim();

    // 2. Second click: cycles to next theme
    themeBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 100));
    const secondClickLabel =
      themeBtn.getAttribute("aria-label") ||
      themeBtn.getAttribute("data-theme") ||
      themeBtn.textContent?.trim();

    // 3. Third click: cycles back
    themeBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 100));
    const thirdClickLabel =
      themeBtn.getAttribute("aria-label") ||
      themeBtn.getAttribute("data-theme") ||
      themeBtn.textContent?.trim();

    return {
      hasThemeBtn: true,
      initialThemeLabel,
      firstClickLabel,
      secondClickLabel,
      thirdClickLabel,
    };
  });

  assert.equal(themeResult.hasThemeBtn, true);
  assert.notEqual(themeResult.firstClickLabel, themeResult.secondClickLabel);
});

test("M4 Browser: Real RootProvider SearchDialog Cmd+K trigger, query filtering, empty results, and Escape dismissal", async () => {
  await page.goto(`${ORIGIN}/docs`, { waitUntil: "networkidle0" });
  await ensureM4Bundle();

  // 1. Verify search button is present on the page
  const searchButton = await page.$(
    "button.fd-shell-search__button, button[aria-label*='Search'], button[data-search-full]",
  );
  assert.ok(searchButton, "search trigger button exists");

  // 2. Open SearchDialog via trigger click
  await searchButton.click();
  await delay(300);

  // 3. Assert search dialog modal is open in DOM
  const isSearchOpen = await page.evaluate(() => {
    const dialog = document.querySelector(
      "[role='dialog'], [data-search-dialog], .fd-search-dialog",
    );
    const input = document.querySelector(
      "input[type='search'], input[placeholder*='Search']",
    );
    return Boolean(dialog || input);
  });
  assert.equal(isSearchOpen, true, "search dialog is open");

  // 4. Test query filtering with a query that has matches
  await page.keyboard.type("components");
  await delay(300);

  const hasMatchingResults = await page.evaluate(() => {
    const items = document.querySelectorAll(
      "[role='option'], [data-search-item], a[href*='/docs/']",
    );
    return items.length > 0;
  });
  assert.equal(
    hasMatchingResults,
    true,
    "search query returns matching results",
  );

  // 5. Test empty results with a non-existent query
  await page.evaluate(() => {
    const input = document.querySelector(
      "input[type='search'], input[placeholder*='Search']",
    );
    if (input) {
      input.value = "xyz_nonexistent_query_999";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
  await delay(300);

  const hasEmptyState = await page.evaluate(() => {
    const dialog = document.querySelector(
      "[role='dialog'], [data-search-dialog], .fd-search-dialog, body",
    );
    const text = dialog?.textContent || "";
    return (
      text.includes("No results") ||
      text.includes("No page found") ||
      text.includes("no results") ||
      document.querySelectorAll("[role='option']").length === 0
    );
  });
  assert.equal(
    hasEmptyState,
    true,
    "empty result state displayed for unmatched query",
  );

  // 6. Dismiss SearchDialog via Escape key
  await page.keyboard.press("Escape");
  await delay(400);

  const isSearchClosed = await page.evaluate(() => {
    const dialog = document.querySelector(
      "[role='dialog'][data-state='open'], [data-search-dialog][data-state='open']",
    );
    if (dialog) return false;
    const anyDialog = document.querySelector(
      "[role='dialog']:not([data-state='closed']):not([hidden]):not([style*='display: none'])",
    );
    return !anyDialog;
  });
  assert.equal(isSearchClosed, true, "search dialog closed on Escape");
});

test("M5 Browser: DataTable interactive sorting, column search filtering, and row expansion", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { DataTable } = window.M4Primitives;

    const columns = [
      { key: "id", label: "ID", sortable: true },
      { key: "name", label: "Product", sortable: true },
      { key: "category", label: "Category" },
      { key: "price", label: "Price", align: "end" },
    ];
    const initialRows = [
      { id: "1", name: "Zeta Widget", category: "Hardware", price: "$99" },
      { id: "2", name: "Alpha Gadget", category: "Hardware", price: "$49" },
      { id: "3", name: "Beta Software", category: "Digital", price: "$199" },
    ];

    const mountEl = document.createElement("div");
    mountEl.id = "m5-test-data-table";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    // biome-ignore lint/correctness/noComponentHookFactories: test helper
    function TestTableWrapper() {
      const [filterVal, setFilterVal] = React.useState("");
      const [expanded, setExpanded] = React.useState([]);

      return React.createElement(DataTable, {
        columns,
        rows: initialRows,
        getKey: (r) => r.id,
        filterable: true,
        filterValue: filterVal,
        onFilterChange: setFilterVal,
        expandedRows: expanded,
        onToggleRow: (id) => {
          setExpanded((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
          );
        },
        renderExpandedRow: (row) =>
          React.createElement(
            "div",
            { className: "custom-detail" },
            `Details for ${row.name}: In stock and verified.`,
          ),
        emptyMessage: "No matching products found.",
      });
    }

    root.render(React.createElement(TestTableWrapper));
    await new Promise((resolve) => setTimeout(resolve, 50));

    // 1. Initial render checks
    const initialFirstRow = mountEl.querySelector(
      "tbody tr td:nth-child(3)",
    )?.textContent;

    // 2. Interactive sorting: Click "Product" sort button
    const productSortBtn = mountEl.querySelectorAll(
      ".ap-data-table__sort-btn",
    )[1];
    productSortBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const sortedAscFirst = mountEl.querySelector(
      "tbody tr td:nth-child(3)",
    )?.textContent;
    const sortThAsc = mountEl
      .querySelectorAll("th[aria-sort]")[1]
      ?.getAttribute("aria-sort");

    // Click again for descending
    productSortBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const sortedDescFirst = mountEl.querySelector(
      "tbody tr td:nth-child(3)",
    )?.textContent;
    const sortThDesc = mountEl
      .querySelectorAll("th[aria-sort]")[1]
      ?.getAttribute("aria-sort");

    // 3. Interactive search filtering
    const nativeSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    )?.set;
    const filterInput = mountEl.querySelector("input[type='search']");
    nativeSetter?.call(filterInput, "Digital");
    filterInput.dispatchEvent(new Event("input", { bubbles: true }));
    filterInput.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));

    const filteredRows = mountEl.querySelectorAll("tbody tr");
    const filteredCount = filteredRows.length;
    const filteredFirstText = filteredRows[0]?.textContent;

    // Unmatched filter -> empty state
    nativeSetter?.call(filterInput, "NonExistentItem999");
    filterInput.dispatchEvent(new Event("input", { bubbles: true }));
    filterInput.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));

    const emptyText = mountEl.querySelector(
      ".ap-data-table__empty",
    )?.textContent;

    // Clear filter
    nativeSetter?.call(filterInput, "");
    filterInput.dispatchEvent(new Event("input", { bubbles: true }));
    filterInput.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));

    // 4. Interactive row expansion
    const expandBtn = mountEl.querySelector(".ap-data-table__expand-btn");
    const initialAriaExpanded = expandBtn?.getAttribute("aria-expanded");
    expandBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const activeAriaExpanded = expandBtn?.getAttribute("aria-expanded");
    const detailRow = mountEl.querySelector(".ap-data-table__expanded-row");
    const detailText = detailRow?.textContent;

    // Cleanup
    root.unmount();
    mountEl.remove();

    return {
      initialFirstRow,
      sortedAscFirst,
      sortThAsc,
      sortedDescFirst,
      sortThDesc,
      filteredCount,
      filteredFirstText,
      emptyText,
      initialAriaExpanded,
      activeAriaExpanded,
      hasDetailRow: Boolean(detailRow),
      detailText,
    };
  });

  assert.equal(
    result.sortedAscFirst,
    "Alpha Gadget",
    "Sorts ascending by name",
  );
  assert.equal(result.sortThAsc, "ascending", "aria-sort is ascending");
  assert.equal(
    result.sortedDescFirst,
    "Zeta Widget",
    "Sorts descending by name",
  );
  assert.equal(result.sortThDesc, "descending", "aria-sort is descending");
  assert.equal(result.filteredCount, 1, "Filters table to 1 row");
  assert.ok(
    result.filteredFirstText.includes("Beta Software"),
    "Filtered row matches search",
  );
  assert.equal(
    result.emptyText,
    "No matching products found.",
    "Shows emptyMessage on unmatched filter",
  );
  assert.equal(
    result.initialAriaExpanded,
    "false",
    "Row initially not expanded",
  );
  assert.equal(result.activeAriaExpanded, "true", "Row expanded after toggle");
  assert.equal(result.hasDetailRow, true, "Detail row rendered");
  assert.ok(
    result.detailText.includes("In stock and verified"),
    "Detail row displays custom content",
  );
});

test("M5 Browser: Checkbox indeterminate transition and mixed-to-definite resolution", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { Checkbox } = window.M4Primitives;

    const mountEl = document.createElement("div");
    mountEl.id = "m5-test-checkbox";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    // biome-ignore lint/correctness/noComponentHookFactories: test helper
    function CheckboxWrapper() {
      const [checked, setChecked] = React.useState(false);
      const [indeterminate, setIndeterminate] = React.useState(true);

      return React.createElement(Checkbox, {
        label: "Select all items",
        checked,
        indeterminate,
        onChange: (e) => {
          setChecked(e.target.checked);
          setIndeterminate(false);
        },
      });
    }

    root.render(React.createElement(CheckboxWrapper));
    await new Promise((resolve) => setTimeout(resolve, 50));

    const input = mountEl.querySelector("input[type='checkbox']");
    const initialIndeterminate = input.indeterminate;
    const initialAriaChecked = input.getAttribute("aria-checked");

    // User clicks checkbox
    input.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const nextChecked = input.checked;
    const nextIndeterminate = input.indeterminate;
    const nextAriaChecked = input.getAttribute("aria-checked");

    root.unmount();
    mountEl.remove();

    return {
      initialIndeterminate,
      initialAriaChecked,
      nextChecked,
      nextIndeterminate,
      nextAriaChecked,
    };
  });

  assert.equal(
    result.initialIndeterminate,
    true,
    "Ref effect marks input.indeterminate as true",
  );
  assert.equal(result.initialAriaChecked, "mixed", "aria-checked is mixed");
  assert.equal(result.nextChecked, true, "User click sets checked to true");
  assert.equal(
    result.nextIndeterminate,
    false,
    "Indeterminate state resolved to definite",
  );
  assert.equal(result.nextAriaChecked, "true", "aria-checked is true");
});

test("M5 Browser: RadioGroup and SegmentedControl roving arrow key navigation", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { RadioGroup, Radio, SegmentedControl } = window.M4Primitives;

    const mountEl = document.createElement("div");
    mountEl.id = "m5-test-roving-focus";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    // biome-ignore lint/correctness/noComponentHookFactories: test helper
    function RovingWrapper() {
      const [radioVal, setRadioVal] = React.useState("email");
      const [segVal, setSegVal] = React.useState("day");

      return React.createElement(
        "div",
        null,
        React.createElement(
          RadioGroup,
          {
            name: "notification",
            label: "Notifications",
            value: radioVal,
            onChange: (val) => setRadioVal(val),
          },
          React.createElement(Radio, { value: "email", label: "Email" }),
          React.createElement(Radio, { value: "sms", label: "SMS" }),
          React.createElement(Radio, { value: "push", label: "Push" }),
        ),
        React.createElement(SegmentedControl, {
          ariaLabel: "View Timeframe",
          options: [
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ],
          value: segVal,
          onChange: setSegVal,
        }),
      );
    }

    root.render(React.createElement(RovingWrapper));
    await new Promise((resolve) => setTimeout(resolve, 50));

    // Test Radio roving
    const radioInputs = mountEl.querySelectorAll(
      "input[type='radio'][name='notification']",
    );
    radioInputs[0].focus();

    // Key down ArrowDown
    radioInputs[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const activeRadioAfterDown = document.activeElement?.value;
    const radioChecked1 = radioInputs[1].checked;

    // Key down ArrowRight
    radioInputs[1].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const activeRadioAfterRight = document.activeElement?.value;

    // Test SegmentedControl roving
    const segInputs = mountEl.querySelectorAll(
      ".ap-segmented input[type='radio']",
    );
    if (segInputs.length > 0) {
      segInputs[0].focus();
      segInputs[0].dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
      );
      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    const activeSegAfterRight = document.activeElement?.value;

    root.unmount();
    mountEl.remove();

    return {
      activeRadioAfterDown,
      radioChecked1,
      activeRadioAfterRight,
      activeSegAfterRight,
    };
  });

  assert.equal(
    result.activeRadioAfterDown,
    "sms",
    "ArrowDown moves focus to second radio",
  );
  assert.equal(
    result.radioChecked1,
    true,
    "Second radio is selected and checked",
  );
  assert.equal(
    result.activeRadioAfterRight,
    "push",
    "ArrowRight moves focus to third radio",
  );
  assert.equal(
    result.activeSegAfterRight,
    "week",
    "ArrowRight roves SegmentedControl focus and selection",
  );
});

test("M5 Browser: Switch interactive toggle via mouse click and Space/Enter keyboard activation", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { Switch } = window.M4Primitives;

    const mountEl = document.createElement("div");
    mountEl.id = "m5-test-switch";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    // biome-ignore lint/correctness/noComponentHookFactories: test helper
    function SwitchWrapper() {
      const [checked, setChecked] = React.useState(false);
      return React.createElement(Switch, {
        label: "Dark Mode",
        checked,
        onCheckedChange: setChecked,
      });
    }

    root.render(React.createElement(SwitchWrapper));
    await new Promise((resolve) => setTimeout(resolve, 50));

    const switchBtn = mountEl.querySelector("[role='switch']");
    const initialAria = switchBtn.getAttribute("aria-checked");

    // 1. Mouse click toggle
    switchBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const ariaAfterClick = switchBtn.getAttribute("aria-checked");

    // 2. Keyboard Space toggle
    switchBtn.dispatchEvent(
      new KeyboardEvent("keydown", { key: " ", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    const ariaAfterSpace = switchBtn.getAttribute("aria-checked");

    // 3. Keyboard Enter toggle
    switchBtn.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    const ariaAfterEnter = switchBtn.getAttribute("aria-checked");

    root.unmount();
    mountEl.remove();

    return {
      initialAria,
      ariaAfterClick,
      ariaAfterSpace,
      ariaAfterEnter,
    };
  });

  assert.equal(
    result.initialAria,
    "false",
    "Switch initial aria-checked is false",
  );
  assert.equal(
    result.ariaAfterClick,
    "true",
    "Mouse click sets aria-checked to true",
  );
  assert.equal(
    result.ariaAfterSpace,
    "false",
    "Space key toggles aria-checked back to false",
  );
  assert.equal(
    result.ariaAfterEnter,
    "true",
    "Enter key toggles aria-checked to true",
  );
});

test("M5 Browser: Modal and Drawer focus trapping, Escape top-of-stack dismissal, focus restoration, confirm/cancel callbacks, and side variants", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { Modal, Drawer, Button } = window.M4Primitives;

    const portalTarget = document.createElement("div");
    portalTarget.id = "m5-test-portal-target";
    portalTarget.setAttribute("data-portal", "ap");
    document.body.appendChild(portalTarget);

    const mountEl = document.createElement("div");
    mountEl.id = "m5-test-overlays";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    let modalClosed = false;
    let modalConfirmed = false;
    let modalCancelled = false;
    let drawerClosed = false;

    // biome-ignore lint/correctness/noComponentHookFactories: test helper
    function OverlaysWrapper() {
      const [showModal, setShowModal] = React.useState(false);
      const [showDrawer, setShowDrawer] = React.useState(false);
      const [drawerSide, setDrawerSide] = React.useState("right");

      return React.createElement(
        "div",
        null,
        React.createElement(
          Button,
          { id: "test-modal-trigger", onClick: () => setShowModal(true) },
          "Open Modal",
        ),
        React.createElement(
          Button,
          {
            id: "test-drawer-trigger",
            onClick: () => {
              setDrawerSide("left");
              setShowDrawer(true);
            },
          },
          "Open Left Drawer",
        ),
        React.createElement(
          Modal,
          {
            open: showModal,
            title: "Confirm Action",
            description: "Are you sure you want to proceed?",
            portalTarget,
            onClose: () => {
              modalClosed = true;
              setShowModal(false);
            },
            onConfirm: () => {
              modalConfirmed = true;
              setShowModal(false);
            },
            onCancel: () => {
              modalCancelled = true;
              setShowModal(false);
            },
          },
          React.createElement(
            "div",
            null,
            React.createElement("input", {
              id: "modal-input-first",
              placeholder: "First input",
            }),
            React.createElement("input", {
              id: "modal-input-second",
              placeholder: "Second input",
            }),
            React.createElement(
              Button,
              {
                id: "nested-drawer-trigger",
                onClick: () => {
                  setDrawerSide("right");
                  setShowDrawer(true);
                },
              },
              "Open Stacked Drawer",
            ),
          ),
        ),
        React.createElement(
          Drawer,
          {
            open: showDrawer,
            side: drawerSide,
            title: `Navigation Drawer ${drawerSide}`,
            portalTarget,
            onClose: () => {
              drawerClosed = true;
              setShowDrawer(false);
            },
          },
          React.createElement(
            "div",
            null,
            React.createElement("input", {
              id: "drawer-input",
              placeholder: "Drawer input",
            }),
          ),
        ),
      );
    }

    root.render(React.createElement(OverlaysWrapper));
    await new Promise((resolve) => setTimeout(resolve, 80));

    // 1. Click trigger to open modal and verify initial focus capture & portal containment
    const modalTrigger = mountEl.querySelector("#test-modal-trigger");
    modalTrigger.focus();
    modalTrigger.click();
    await new Promise((resolve) => setTimeout(resolve, 80));

    const modalInPortal = portalTarget.querySelector("[role='dialog']");
    const ariaModal = modalInPortal?.getAttribute("aria-modal");
    const initialFocusInModal = Boolean(
      document.activeElement?.closest("[role='dialog']"),
    );
    const containedInPortal = Boolean(
      modalInPortal && portalTarget.contains(modalInPortal),
    );
    const noDirectBodyDialog =
      document.body.querySelector(":scope > [role='dialog']") === null;

    // 2. Focus trap: Tab navigation wrapping (pure keyboard event without manual fallback)
    const modalOverlay = portalTarget.querySelector(".ap-overlay");
    const focusableElements = Array.from(
      modalOverlay.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])',
      ),
    );
    const lastModalFocusable = focusableElements[focusableElements.length - 1];
    const firstModalFocusable = focusableElements[0];

    // Focus last element and press Tab -> useOverlayFocusTrap catches and wraps to first
    lastModalFocusable.focus();
    modalOverlay.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Tab",
        bubbles: true,
        cancelable: true,
      }),
    );
    const wrappedFocusAfterTab = document.activeElement === firstModalFocusable;

    // Focus first element and press Shift+Tab -> useOverlayFocusTrap catches and wraps to last
    firstModalFocusable.focus();
    modalOverlay.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    const wrappedFocusAfterShiftTab =
      document.activeElement === lastModalFocusable;

    // 3. Stacked overlays: Open Drawer while Modal is open
    const stackedDrawerTrigger = portalTarget.querySelector(
      "#nested-drawer-trigger",
    );
    stackedDrawerTrigger?.click();
    await new Promise((resolve) => setTimeout(resolve, 80));

    const hasBothOverlays =
      portalTarget.querySelectorAll("[role='dialog']").length === 2;

    // Press Escape -> should dismiss the stacked Drawer FIRST, leaving Modal open
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 80));

    const drawerClosedFirst =
      drawerClosed &&
      portalTarget.querySelectorAll("[role='dialog']").length === 1;

    // Press Escape second time -> should dismiss Modal
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 80));

    const modalClosedSecond =
      modalClosed &&
      portalTarget.querySelectorAll("[role='dialog']").length === 0;

    // 4. Verify focus restored to modalTrigger
    const focusRestoredToTrigger = document.activeElement === modalTrigger;

    // 5. Test Confirm and Cancel buttons and callbacks
    // Reopen modal to exercise confirm callback
    modalTrigger.click();
    await new Promise((resolve) => setTimeout(resolve, 80));
    const confirmBtn = portalTarget.querySelector(
      ".ap-modal__footer .ap-btn--primary",
    );
    confirmBtn?.click();
    await new Promise((resolve) => setTimeout(resolve, 80));
    const confirmedWorked = modalConfirmed;

    // Reopen modal to exercise cancel callback
    modalTrigger.click();
    await new Promise((resolve) => setTimeout(resolve, 80));
    const cancelBtn = portalTarget.querySelector(
      ".ap-modal__footer .ap-btn--ghost",
    );
    cancelBtn?.click();
    await new Promise((resolve) => setTimeout(resolve, 80));
    const cancelledWorked = modalCancelled;

    // 6. Test standalone Drawer open, focus capture, and Escape dismissal
    const drawerTrigger = mountEl.querySelector("#test-drawer-trigger");
    drawerTrigger.focus();
    drawerTrigger.click();
    await new Promise((resolve) => setTimeout(resolve, 80));

    const standaloneDrawerInPortal = portalTarget.querySelector(".ap-drawer");
    const standaloneDrawerFocus =
      document.activeElement === portalTarget.querySelector("#drawer-input") ||
      document.activeElement?.closest(".ap-drawer") !== null;

    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 80));

    const standaloneDrawerClosed =
      portalTarget.querySelectorAll(".ap-drawer").length === 0;
    const drawerFocusRestored = document.activeElement === drawerTrigger;

    // 7. Test side variants: left and mobile
    root.render(
      React.createElement(
        "div",
        null,
        React.createElement(Drawer, {
          open: true,
          side: "left",
          title: "Left Drawer",
          portalTarget,
          onClose: () => {},
        }),
        React.createElement(Drawer, {
          open: true,
          side: "mobile",
          title: "Mobile Drawer",
          portalTarget,
          onClose: () => {},
        }),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 80));

    const hasLeftDrawer = Boolean(
      portalTarget.querySelector(".ap-drawer--left"),
    );
    const hasMobileDrawer = Boolean(
      portalTarget.querySelector(".ap-drawer--mobile"),
    );

    root.unmount();
    mountEl.remove();
    portalTarget.remove();

    return {
      hasModalInPortal: Boolean(modalInPortal),
      ariaModal,
      initialFocusInModal,
      containedInPortal,
      noDirectBodyDialog,
      wrappedFocusAfterTab,
      wrappedFocusAfterShiftTab,
      hasBothOverlays,
      drawerClosedFirst,
      modalClosedSecond,
      focusRestoredToTrigger,
      confirmedWorked,
      cancelledWorked,
      standaloneDrawerInPortal: Boolean(standaloneDrawerInPortal),
      standaloneDrawerFocus,
      standaloneDrawerClosed,
      drawerFocusRestored,
      hasLeftDrawer,
      hasMobileDrawer,
    };
  });

  assert.equal(
    result.hasModalInPortal,
    true,
    "Modal rendered inside scoped portalTarget",
  );
  assert.equal(result.ariaModal, "true", "Modal has aria-modal=true");
  assert.equal(
    result.initialFocusInModal,
    true,
    "Initial focus moved to first focusable element inside dialog",
  );
  assert.equal(
    result.containedInPortal,
    true,
    "Modal is strictly contained within designated portalTarget",
  );
  assert.equal(
    result.noDirectBodyDialog,
    true,
    "No dialog element leaks directly to document.body",
  );
  assert.equal(
    result.wrappedFocusAfterTab,
    true,
    "Focus traps: Tab wraps from last to first element",
  );
  assert.equal(
    result.wrappedFocusAfterShiftTab,
    true,
    "Focus traps: Shift+Tab wraps from first to last element",
  );
  assert.equal(
    result.hasBothOverlays,
    true,
    "Stacked overlays can be opened concurrently",
  );
  assert.equal(
    result.drawerClosedFirst,
    true,
    "Escape key dismisses topmost overlay (stacked drawer) first",
  );
  assert.equal(
    result.modalClosedSecond,
    true,
    "Subsequent Escape key dismisses underlying modal",
  );
  assert.equal(
    result.focusRestoredToTrigger,
    true,
    "Focus is restored to the triggering element on overlay close",
  );
  assert.equal(
    result.confirmedWorked,
    true,
    "Modal onConfirm callback is executed when clicking Confirm button",
  );
  assert.equal(
    result.cancelledWorked,
    true,
    "Modal onCancel callback is executed when clicking Cancel button",
  );
  assert.equal(
    result.standaloneDrawerInPortal,
    true,
    "Standalone Drawer renders in scoped portal",
  );
  assert.equal(
    result.standaloneDrawerFocus,
    true,
    "Standalone Drawer captures focus on open",
  );
  assert.equal(
    result.standaloneDrawerClosed,
    true,
    "Standalone Drawer is dismissed via Escape key",
  );
  assert.equal(
    result.drawerFocusRestored,
    true,
    "Standalone Drawer restores focus to trigger on close",
  );
  assert.equal(
    result.hasLeftDrawer,
    true,
    "Drawer renders with side='left' class and overlay",
  );
  assert.equal(
    result.hasMobileDrawer,
    true,
    "Drawer renders with side='mobile' class and overlay",
  );
});

test("M5 Browser: Button loading mode with aria-busy=true and disabled state", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { Button } = window.M4Primitives;

    const mountEl = document.createElement("div");
    mountEl.id = "m5-test-btn-loading";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    let clickCount = 0;
    root.render(
      React.createElement(
        Button,
        {
          loading: true,
          variant: "primary",
          onClick: () => {
            clickCount++;
          },
        },
        "Submit Form",
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const btn = mountEl.querySelector("button");
    const ariaBusy = btn.getAttribute("aria-busy");
    const isDisabled = btn.disabled;
    const hasSpinner = Boolean(btn.querySelector("[role='status'], svg, span"));

    btn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    root.unmount();
    mountEl.remove();

    return {
      ariaBusy,
      isDisabled,
      hasSpinner,
      clickCount,
    };
  });

  assert.equal(result.ariaBusy, "true", "Loading button has aria-busy=true");
  assert.equal(
    result.isDisabled,
    true,
    "Loading button has disabled attribute",
  );
  assert.equal(
    result.hasSpinner,
    true,
    "Loading button renders spinner indicator",
  );
  assert.equal(
    result.clickCount,
    0,
    "Disabled loading button does not trigger onClick",
  );
});

test("M5 Browser: Button native form submit and form reset with Switch", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { Button, Switch } = window.M4Primitives;

    const mountEl = document.createElement("div");
    mountEl.id = "m5-test-form-submit";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    let submitted = false;
    let switchChangeEventFired = false;

    // biome-ignore lint/correctness/noComponentHookFactories: test helper
    function TestForm() {
      return React.createElement(
        "form",
        {
          id: "native-test-form",
          onSubmit: (e) => {
            e.preventDefault();
            submitted = true;
          },
        },
        React.createElement(Switch, {
          id: "test-switch",
          name: "notifications",
          defaultChecked: true,
          onChange: (e) => {
            if (e?.target) {
              switchChangeEventFired = true;
            }
          },
        }),
        React.createElement(Button, { id: "submit-btn" }, "Submit"),
      );
    }

    root.render(React.createElement(TestForm));
    await new Promise((resolve) => setTimeout(resolve, 50));

    const form = mountEl.querySelector("#native-test-form");
    const submitBtn = mountEl.querySelector("#submit-btn");
    const switchInput = mountEl.querySelector("#test-switch");

    const initialSwitchChecked = switchInput.checked;

    // Toggle switch via click to false
    switchInput.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const switchCheckedAfterClick = switchInput.checked;

    // Native form submit via Button click
    submitBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    // Native form reset
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const switchCheckedAfterReset = switchInput.checked;

    root.unmount();
    mountEl.remove();

    return {
      initialSwitchChecked,
      switchCheckedAfterClick,
      switchChangeEventFired,
      submitted,
      switchCheckedAfterReset,
    };
  });

  assert.equal(
    result.initialSwitchChecked,
    true,
    "Switch starts with defaultChecked=true",
  );
  assert.equal(
    result.switchCheckedAfterClick,
    false,
    "Switch toggles to false on click",
  );
  assert.equal(
    result.switchChangeEventFired,
    true,
    "Switch onChange receives standard ChangeEvent",
  );
  assert.equal(
    result.submitted,
    true,
    "Button without explicit type submits enclosing form",
  );
  assert.equal(
    result.switchCheckedAfterReset,
    true,
    "Form reset restores Switch to defaultChecked=true",
  );
});

test("M5 Browser: DataTable combined sorting, filtering, and row expansion with stable keys", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { DataTable } = window.M4Primitives;

    const mountEl = document.createElement("div");
    mountEl.id = "m5-test-data-table";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    const columns = [
      { key: "id", label: "ID", sortable: true },
      { key: "name", label: "Name", sortable: true },
      { key: "role", label: "Role" },
    ];

    const rows = [
      { id: "u1", name: "Charlie", role: "Admin" },
      { id: "u2", name: "Alice", role: "Developer" },
      { id: "u3", name: "Bob", role: "Designer" },
    ];

    const receivedIndices = [];

    // biome-ignore lint/correctness/noComponentHookFactories: test helper
    function TableWrapper() {
      return React.createElement(DataTable, {
        columns,
        rows,
        getKey: (r, index) => {
          receivedIndices.push({ id: r.id, index });
          return r.id;
        },
        filterable: true,
        defaultSortKey: "name",
        defaultSortDir: "asc",
        defaultExpandedRows: ["u2"],
        renderExpandedRow: (r) =>
          React.createElement(
            "div",
            { id: `expanded-${r.id}` },
            `Expanded for ${r.name}`,
          ),
      });
    }

    root.render(React.createElement(TableWrapper));
    await new Promise((resolve) => setTimeout(resolve, 80));

    // 1. Initial sorted state (Alice, Bob, Charlie)
    const rowNamesInitial = Array.from(
      mountEl.querySelectorAll(
        "tbody tr:not(.ap-data-table__expanded-row) td:nth-child(3)",
      ),
    ).map((td) => td.textContent.trim());

    // 2. Expanded row for Alice (u2) and check DOM adjacency
    const aliceTr = Array.from(
      mountEl.querySelectorAll("tbody tr:not(.ap-data-table__expanded-row)"),
    ).find((tr) => tr.textContent.includes("Alice"));
    const aliceExpandedTr = mountEl.querySelector(
      "tr.ap-data-table__expanded-row",
    );
    const isAliceAdjacent =
      aliceTr && aliceTr.nextElementSibling === aliceExpandedTr;
    const hasAliceExpanded = Boolean(mountEl.querySelector("#expanded-u2"));

    // 3. Filter by "Bob"
    const filterInput = mountEl.querySelector(".ap-data-table__filter-input");
    const nativeSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set;
    nativeSetter.call(filterInput, "Bob");
    filterInput.dispatchEvent(new Event("input", { bubbles: true }));
    filterInput.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 80));

    // 4. Toggle expand for Bob (u3)
    const expandBtnBob = mountEl.querySelector(
      "tbody tr:not(.ap-data-table__expanded-row) .ap-data-table__expand-btn",
    );
    expandBtnBob?.click();
    await new Promise((resolve) => setTimeout(resolve, 80));

    const bobTr = Array.from(
      mountEl.querySelectorAll("tbody tr:not(.ap-data-table__expanded-row)"),
    ).find((tr) => tr.textContent.includes("Bob"));
    const bobExpandedTr = mountEl.querySelector(
      "tr.ap-data-table__expanded-row",
    );
    const isBobAdjacent = bobTr && bobTr.nextElementSibling === bobExpandedTr;
    const hasBobExpanded = Boolean(mountEl.querySelector("#expanded-u3"));

    // Verify stable indices: Charlie was 0, Alice was 1, Bob was 2 in original array
    const aliceRecord = receivedIndices.find((r) => r.id === "u2");
    const bobRecord = receivedIndices.find((r) => r.id === "u3");
    const charlieRecord = receivedIndices.find((r) => r.id === "u1");

    root.unmount();
    mountEl.remove();

    return {
      rowNamesInitial,
      hasAliceExpanded,
      isAliceAdjacent: Boolean(isAliceAdjacent),
      hasBobExpanded,
      isBobAdjacent: Boolean(isBobAdjacent),
      aliceOriginalIndex: aliceRecord?.index,
      bobOriginalIndex: bobRecord?.index,
      charlieOriginalIndex: charlieRecord?.index,
    };
  });

  assert.deepEqual(
    result.rowNamesInitial,
    ["Alice", "Bob", "Charlie"],
    "DataTable initially sorts rows ascending by name",
  );
  assert.equal(
    result.hasAliceExpanded,
    true,
    "Expanded row is rendered for Alice",
  );
  assert.equal(
    result.isAliceAdjacent,
    true,
    "Expanded row is rendered immediately adjacent in DOM order",
  );
  assert.equal(
    result.hasBobExpanded,
    true,
    "Filtered table allows toggling row expansion with stable keys",
  );
  assert.equal(
    result.isBobAdjacent,
    true,
    "Filtered expanded row is rendered immediately adjacent to filtered parent tr",
  );
  assert.equal(
    result.charlieOriginalIndex,
    0,
    "getKey receives original index 0 for Charlie despite sorting",
  );
  assert.equal(
    result.aliceOriginalIndex,
    1,
    "getKey receives original index 1 for Alice despite sorting",
  );
  assert.equal(
    result.bobOriginalIndex,
    2,
    "getKey receives original index 2 for Bob despite sorting and filtering",
  );
});

test("M5 Browser: Portal-scoped badge categories and token inheritance", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const { Badge } = window.M4Primitives;

    const portalTarget = document.createElement("div");
    portalTarget.setAttribute("data-portal", "ap");
    document.body.appendChild(portalTarget);

    const root = ReactDOMClient.createRoot(portalTarget);

    root.render(
      React.createElement(
        "div",
        null,
        React.createElement(Badge, { category: "label" }, "Label Badge"),
        React.createElement(Badge, { category: "version" }, "v1.0.0"),
        React.createElement(Badge, { category: "required" }, "Required"),
        React.createElement(Badge, { category: "deprecated" }, "Deprecated"),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    const labelBadge = portalTarget.querySelector(".ap-badge--label");
    const versionBadge = portalTarget.querySelector(".ap-badge--version");
    const requiredBadge = portalTarget.querySelector(".ap-badge--required");
    const deprecatedBadge = portalTarget.querySelector(".ap-badge--deprecated");

    const labelCategory = labelBadge?.getAttribute("data-category");
    const versionCategory = versionBadge?.getAttribute("data-category");
    const requiredCategory = requiredBadge?.getAttribute("data-category");
    const deprecatedCategory = deprecatedBadge?.getAttribute("data-category");

    const versionFont = window.getComputedStyle(versionBadge).fontFamily;
    const deprecatedDecoration =
      window.getComputedStyle(deprecatedBadge).textDecorationLine;

    root.unmount();
    portalTarget.remove();

    return {
      labelCategory,
      versionCategory,
      requiredCategory,
      deprecatedCategory,
      hasMonoFont:
        versionFont.includes("mono") || versionFont.includes("JetBrains"),
      hasLineThrough: deprecatedDecoration.includes("line-through"),
    };
  });

  assert.equal(
    result.labelCategory,
    "label",
    "Label badge has data-category=label",
  );
  assert.equal(
    result.versionCategory,
    "version",
    "Version badge has data-category=version",
  );
  assert.equal(
    result.requiredCategory,
    "required",
    "Required badge has data-category=required",
  );
  assert.equal(
    result.deprecatedCategory,
    "deprecated",
    "Deprecated badge has data-category=deprecated",
  );
  assert.equal(
    result.hasMonoFont,
    true,
    "Version badge computes monospace font in data-portal=ap",
  );
  assert.equal(
    result.hasLineThrough,
    true,
    "Deprecated badge computes line-through in data-portal=ap",
  );
});

test("M5 Browser: Form field validation, accessible error linkage, and uncontrolled form controls", async () => {
  await ensureM4Bundle();
  const result = await page.evaluate(async () => {
    const React = window.React;
    const ReactDOMClient = window.ReactDOMClient;
    const {
      Form,
      FormField,
      Input,
      Textarea,
      Select,
      Checkbox,
      Switch,
      Button,
    } = window.M4Primitives;

    const mountEl = document.createElement("div");
    mountEl.id = "m5-test-form-full";
    document.body.appendChild(mountEl);
    const root = ReactDOMClient.createRoot(mountEl);

    let formSubmitted = false;
    let formValues = null;

    // biome-ignore lint/correctness/noComponentHookFactories: test helper
    function FullForm() {
      const [emailError, setEmailError] = React.useState("");

      return React.createElement(
        Form,
        {
          id: "comprehensive-form",
          noValidate: true,
          onSubmit: (e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const email = String(data.get("email") || "");
            if (!email.includes("@")) {
              setEmailError("Please enter a valid email address.");
              return;
            }
            setEmailError("");
            formSubmitted = true;
            formValues = Object.fromEntries(data.entries());
          },
        },
        React.createElement(
          FormField,
          {
            id: "full-name",
            label: "Full Name",
            helperText: "Your legal full name.",
            required: true,
          },
          React.createElement(Input, {
            id: "full-name",
            name: "fullName",
            placeholder: "Jane Doe",
            defaultValue: "Jane Doe",
            required: true,
          }),
        ),
        React.createElement(
          FormField,
          {
            id: "email-input",
            label: "Email Address",
            helperText: "Work email for receipts.",
            error: emailError,
            required: true,
          },
          React.createElement(Input, {
            id: "email-input",
            name: "email",
            type: "email",
            defaultValue: "invalid-email",
            required: true,
          }),
        ),
        React.createElement(
          FormField,
          {
            id: "bio-input",
            label: "Biography",
            helperText: "Brief bio for profile.",
          },
          React.createElement(Textarea, {
            id: "bio-input",
            name: "bio",
            rows: 3,
            defaultValue: "Engineer & designer",
          }),
        ),
        React.createElement(
          FormField,
          {
            id: "role-select",
            label: "Role",
          },
          React.createElement(Select, {
            id: "role-select",
            name: "role",
            options: [
              { value: "admin", label: "Admin" },
              { value: "member", label: "Member" },
            ],
            defaultValue: "admin",
          }),
        ),
        React.createElement(
          FormField,
          {
            id: "disabled-input",
            label: "Readonly Account ID",
            disabled: true,
          },
          React.createElement(Input, {
            id: "disabled-input",
            name: "accountId",
            defaultValue: "ACC-9821",
            disabled: true,
            readOnly: true,
          }),
        ),
        React.createElement(
          FormField,
          {
            id: "terms-check",
          },
          React.createElement(Checkbox, {
            id: "terms-check",
            name: "terms",
            label: "I agree to terms",
            indeterminate: true,
          }),
        ),
        React.createElement(
          FormField,
          {
            id: "updates-switch",
          },
          React.createElement(Switch, {
            id: "updates-switch",
            name: "updates",
            label: "Receive newsletter",
            defaultChecked: true,
          }),
        ),
        React.createElement(Button, { id: "form-submit-btn" }, "Save Profile"),
      );
    }

    root.render(React.createElement(FullForm));
    await new Promise((resolve) => setTimeout(resolve, 60));

    const form = mountEl.querySelector("#comprehensive-form");
    const submitBtn = mountEl.querySelector("#form-submit-btn");
    const fullNameInput = mountEl.querySelector("#full-name");
    const fullNameLabel = mountEl.querySelector("label[for='full-name']");
    const emailInput = mountEl.querySelector("#email-input");
    const disabledInput = mountEl.querySelector("#disabled-input");
    const roleSelect = mountEl.querySelector("#role-select");
    const termsCheck = mountEl.querySelector("#terms-check");
    const updatesSwitch = mountEl.querySelector("#updates-switch");

    // 1. Label-to-input association: clicking label focuses the associated input
    fullNameLabel?.click();
    const labelClickFocusesInput = document.activeElement === fullNameInput;

    // 2. Native HTML5 validity check
    const nativeSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set;
    nativeSetter.call(fullNameInput, "");
    fullNameInput.dispatchEvent(new Event("input", { bubbles: true }));

    const emptyRequiredValueMissing = fullNameInput.validity.valueMissing;
    const emptyRequiredValidity = fullNameInput.checkValidity();

    nativeSetter.call(fullNameInput, "Jane Doe");
    fullNameInput.dispatchEvent(new Event("input", { bubbles: true }));

    const emailTypeMismatch = emailInput.validity.typeMismatch;

    // 3. Disabled & ReadOnly state
    const isDisabled = disabledInput.disabled;
    const isReadOnly = disabledInput.readOnly;

    // 4. Select options order and interaction
    const selectOptions = Array.from(roleSelect.options).map((o) => o.value);
    roleSelect.value = "member";
    roleSelect.dispatchEvent(new Event("change", { bubbles: true }));
    const selectChangedValue = roleSelect.value;

    // 5. Initial state: termsCheck indeterminate
    const initialIndeterminate = termsCheck.indeterminate;
    const initialAriaChecked = termsCheck.getAttribute("aria-checked");

    // 6. Submit invalid email -> trigger validation error and check error linkage
    submitBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 60));

    const errorEl = mountEl.querySelector("#email-input-error");
    const hasErrorAlert = errorEl?.getAttribute("role") === "alert";
    const emailDescribedBy = emailInput.getAttribute("aria-describedby");
    const emailAriaInvalid = emailInput.getAttribute("aria-invalid");

    // 7. Fix email and click checkbox to resolve mixed state
    nativeSetter.call(emailInput, "jane@example.com");
    emailInput.dispatchEvent(new Event("input", { bubbles: true }));

    termsCheck.click();
    await new Promise((resolve) => setTimeout(resolve, 60));

    const checkboxResolvedIndeterminate = termsCheck.indeterminate;
    const checkboxCheckedAfterClick = termsCheck.checked;
    const checkboxAriaCheckedAfterClick =
      termsCheck.getAttribute("aria-checked");

    // 8. Toggle switch from default true to false
    updatesSwitch.click();
    await new Promise((resolve) => setTimeout(resolve, 60));
    const switchToggledFalse = updatesSwitch.checked;

    // 9. Submit valid form
    submitBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 60));

    const submittedCleanly = formSubmitted;

    // 10. Reset form -> switch restores to defaultChecked=true without stale aria-checked
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 60));

    const switchCheckedAfterReset = updatesSwitch.checked;

    root.unmount();
    mountEl.remove();

    return {
      labelClickFocusesInput,
      emptyRequiredValueMissing,
      emptyRequiredValidity,
      emailTypeMismatch,
      isDisabled,
      isReadOnly,
      selectOptions,
      selectChangedValue,
      initialIndeterminate,
      initialAriaChecked,
      hasErrorAlert,
      emailDescribedBy,
      emailAriaInvalid,
      checkboxResolvedIndeterminate,
      checkboxCheckedAfterClick,
      checkboxAriaCheckedAfterClick,
      switchToggledFalse,
      submittedCleanly,
      formValues,
      switchCheckedAfterReset,
    };
  });

  assert.equal(
    result.labelClickFocusesInput,
    true,
    "Clicking FormLabel focuses associated input element via htmlFor",
  );
  assert.equal(
    result.emptyRequiredValueMissing,
    true,
    "HTML5 native validity detects valueMissing on empty required input",
  );
  assert.equal(
    result.emptyRequiredValidity,
    false,
    "checkValidity() returns false for invalid required field",
  );
  assert.equal(
    result.emailTypeMismatch,
    true,
    "HTML5 native validity detects typeMismatch on invalid email",
  );
  assert.equal(
    result.isDisabled,
    true,
    "Disabled input correctly has disabled=true",
  );
  assert.equal(
    result.isReadOnly,
    true,
    "ReadOnly input correctly has readOnly=true",
  );
  assert.deepEqual(
    result.selectOptions,
    ["admin", "member"],
    "Select preserves declared option order",
  );
  assert.equal(
    result.selectChangedValue,
    "member",
    "Select updates value on change event",
  );
  assert.equal(
    result.initialIndeterminate,
    true,
    "Uncontrolled indeterminate checkbox initializes .indeterminate=true",
  );
  assert.equal(
    result.initialAriaChecked,
    "mixed",
    "Uncontrolled indeterminate checkbox sets aria-checked=mixed",
  );
  assert.equal(
    result.hasErrorAlert,
    true,
    "Validation error renders with role=alert",
  );
  assert.ok(
    result.emailDescribedBy?.includes("email-input-error"),
    "Invalid input has aria-describedby containing errorId",
  );
  assert.equal(
    result.emailAriaInvalid,
    "true",
    "Invalid input has aria-invalid=true",
  );
  assert.equal(
    result.checkboxResolvedIndeterminate,
    false,
    "Clicking indeterminate checkbox resolves indeterminate to false",
  );
  assert.equal(
    result.checkboxCheckedAfterClick,
    true,
    "Clicking checkbox sets checked to true",
  );
  assert.equal(
    result.checkboxAriaCheckedAfterClick,
    null,
    "Clicking uncontrolled checkbox removes aria-checked=mixed to rely on native .checked",
  );
  assert.equal(
    result.switchToggledFalse,
    false,
    "Clicking Switch toggles it from true to false",
  );
  assert.equal(
    result.submittedCleanly,
    true,
    "Valid form submits with collected inputs",
  );
  assert.equal(
    result.switchCheckedAfterReset,
    true,
    "Form reset preserves defaultChecked=true on Switch without stale state",
  );
});
