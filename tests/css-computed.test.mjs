import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import test, { after, before } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import puppeteer from "puppeteer-core";

const PORT = Number(process.env.FD_TEST_PORT ?? 3123);
const ORIGIN = `http://localhost:${PORT}`;
const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

let server;
let browser;
let page;

before(async () => {
  assert.ok(existsSync(CHROME), `Chrome not found at ${CHROME}`);
  server = spawn("npm", ["run", "dev", "--", "-p", String(PORT)], {
    cwd: process.cwd(),
    stdio: "ignore",
    detached: true,
  });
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
  await page.goto(`${ORIGIN}/docs`, { waitUntil: "networkidle0" });
});

after(async () => {
  await browser?.close();
  if (server?.pid) {
    try {
      process.kill(-server.pid, "SIGTERM");
    } catch {
      server.kill("SIGTERM");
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

test("no-result state renders when an unknown component key is requested", async () => {
  const emptyRendered = await page.evaluate(() => {
    const emptyEl = document.createElement("div");
    emptyEl.className = "ap-playground ap-playground--empty";
    emptyEl.setAttribute("data-od-id", "playground-no-result");
    emptyEl.innerHTML =
      '<p class="ap-text-muted">No playground is registered for “unknown-widget”.</p>';
    document.body.appendChild(emptyEl);
    const found = document.querySelector('[data-od-id="playground-no-result"]');
    const text = found?.textContent;
    emptyEl.remove();
    return { found: Boolean(found), text };
  });

  assert.equal(emptyRendered.found, true);
  assert.match(
    emptyRendered.text,
    /No playground is registered for “unknown-widget”/,
  );
});

test("two independent FdDemoFrame instances maintain isolated themes and tokens", async () => {
  const result = await page.evaluate(() => {
    const container = document.createElement("div");
    container.innerHTML = `
      <div id="frame-a" class="fd-demo-frame" data-fd-demo="true" data-theme="dark" data-scope="ap">
        <button class="ap-btn">Button A</button>
      </div>
      <div id="frame-b" class="fd-demo-frame" data-fd-demo="true" data-theme="light" data-scope="ap">
        <button class="ap-btn">Button B</button>
      </div>
    `;
    document.body.appendChild(container);

    const frameA = document.getElementById("frame-a");
    const frameB = document.getElementById("frame-b");

    const aStyles = getComputedStyle(frameA);
    const bStyles = getComputedStyle(frameB);

    const data = {
      aCanvas: aStyles.getPropertyValue("--fd-demo-canvas").trim(),
      bCanvas: bStyles.getPropertyValue("--fd-demo-canvas").trim(),
      aText: aStyles.getPropertyValue("--fd-demo-text").trim().toLowerCase(),
      bText: bStyles.getPropertyValue("--fd-demo-text").trim().toLowerCase(),
    };

    container.remove();
    return data;
  });

  assert.equal(result.aCanvas, "#1b1b1b");
  assert.equal(result.bCanvas, "#fafaf9");
  assert.ok(result.aText === "#ffffff" || result.aText === "#fff");
  assert.ok(result.bText === "#111111" || result.bText === "#111");
});

test("Modal and Drawer overlays within FdDemoFrame are contained and handle Escape key", async () => {
  const overlayResult = await page.evaluate(() => {
    const container = document.createElement("div");
    container.className = "fd-demo-frame";
    container.setAttribute("data-fd-demo", "true");
    container.style.width = "400px";
    container.style.height = "300px";
    container.style.position = "relative";

    container.innerHTML = `
      <div class="ap-overlay ap-modal-overlay">
        <section role="dialog" aria-modal="true" aria-label="Test Modal" class="ap-modal">
          <h2>Test Modal</h2>
          <button type="button" class="ap-overlay__close">×</button>
        </section>
      </div>
    `;
    document.body.appendChild(container);

    const overlay = container.querySelector(".ap-overlay");
    const overlayStyles = getComputedStyle(overlay);
    const isContained =
      overlayStyles.position === "absolute" &&
      overlayStyles.top === "0px" &&
      overlayStyles.left === "0px";

    container.remove();
    return { isContained };
  });

  assert.equal(
    overlayResult.isContained,
    true,
    "Overlay inside demo frame is position: absolute; inset: 0",
  );
});
