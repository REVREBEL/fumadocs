import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const foundation = read("styles/foundation.css");
const aliases = read("styles/ap-aliases.css");
const shellStyles = read("styles/index.css");
const utilities = read("styles/utilities.css");
const shellTheme = read("styles/shell-theme-ap.css");

test("canonical token values live only under --fd-*", () => {
  assert.match(foundation, /--fd-color-canvas:\s*#e2e4dd/);
  assert.match(foundation, /--fd-text-primary:/);
  assert.doesNotMatch(
    foundation,
    /--fd-[a-zA-Z0-9_-]+\s*:\s*var\(--ap-/,
    "canonical tokens must not reference application aliases",
  );
});

test("--ap-* aliases point to canonical tokens, never the reverse", () => {
  const declarations = [
    ...aliases.matchAll(/--ap-([a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g),
  ];
  assert.ok(
    declarations.length > 100,
    "alias layer must cover the legacy token set",
  );
  for (const [, name, value] of declarations) {
    assert.equal(
      value.replace(/\s+/g, ""),
      `var(--fd-${name})`,
      `--ap-${name} must alias --fd-${name}`,
    );
  }
  assert.doesNotMatch(aliases, /--fd-[a-zA-Z0-9_-]+\s*:\s*/);
});

test("base scope selectors cover both canonical fd and downstream ap", () => {
  for (const token of [
    ".ap",
    ".fd",
    '[data-portal="ap"]',
    '[data-portal="fd"]',
  ]) {
    assert.ok(shellStyles.includes(token), `missing base scope ${token}`);
  }
  assert.match(
    shellStyles,
    /:is\(\.ap, \.fd, \[data-portal="ap"\], \[data-portal="fd"\]\)/,
  );
});

test("utility scopes target named classes in both ap and fd scopes", () => {
  assert.doesNotMatch(utilities, /\[class\*="ap-"\]/);
  assert.doesNotMatch(shellStyles, /\[class\*="ap-"\]/);
  for (const selector of [
    ".ap .ap-btn",
    ".ap.ap-btn",
    ".fd .ap-btn",
    '[data-portal="ap"] .ap-btn',
    '[data-portal="ap"].ap-btn',
    '[data-portal="fd"] .ap-btn',
  ]) {
    assert.ok(
      utilities.includes(selector),
      `missing utility selector ${selector}`,
    );
  }
});

test("dark scopes cascade for both portal scopes", () => {
  for (const selector of [
    ".dark,",
    ".ap.dark,",
    ".fd.dark,",
    '[data-portal="ap"].dark,',
    '[data-portal="fd"].dark,',
    '.dark [data-portal="ap"],',
    '.dark [data-portal="fd"]',
  ]) {
    assert.ok(foundation.includes(selector), `missing dark scope ${selector}`);
  }
});

test("shell theme splits canonical fd and legacy ap override paths", () => {
  const canonical = shellTheme.slice(shellTheme.indexOf(".fd-shell.fd"));
  const legacy = shellTheme.slice(
    shellTheme.indexOf(".fd-shell.ap"),
    shellTheme.indexOf(".fd-shell.fd"),
  );
  assert.match(canonical, /\[data-fd-shell\]\[data-portal="fd"\]/);
  assert.match(canonical, /--fd-shell-surface:\s*var\(--fd-bg-chrome/);
  assert.doesNotMatch(canonical, /var\(--ap-/);
  assert.match(legacy, /--fd-shell-surface:\s*var\(--ap-bg-chrome/);
});

test("dark scopes recompute derived semantic aliases", () => {
  const dark = foundation.slice(foundation.indexOf(".fd.dark,"));
  for (const token of [
    "--fd-canvas",
    "--fd-foreground",
    "--fd-foreground-soft",
    "--fd-accent-soft",
  ]) {
    assert.match(
      dark,
      new RegExp(`${token}:[^;]*var\\(--fd-`),
      `missing ${token}`,
    );
  }
});
