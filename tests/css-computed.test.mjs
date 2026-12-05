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
