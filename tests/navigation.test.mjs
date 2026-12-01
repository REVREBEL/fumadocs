import assert from "node:assert/strict";
import test from "node:test";
import {
  buildShellNavigation,
  findActiveNavIds,
  isNavItemActive,
  navigationSummary,
} from "../components/fumadocs-shell/navigation.ts";

const page = (name, url, extra = {}) => ({
  type: "page",
  name,
  url,
  $id: url,
  ...extra,
});
const folder = (name, key, children, extra = {}) => ({
  type: "folder",
  name,
  $id: key,
  $ref: { folder: key },
  children,
  ...extra,
});
const separator = (name, key) => ({
  type: "separator",
  name,
  $id: key,
});
const root = (children) => ({ name: "Docs", children });

test("root pages become quick links with real hrefs", () => {
  const model = buildShellNavigation(
    root([page("Hello World", "/docs"), page("Components", "/docs/test")]),
  );
  assert.deepEqual(
    model.quickLinks.map((node) => [node.label, node.href]),
    [
      ["Hello World", "/docs"],
      ["Components", "/docs/test"],
    ],
  );
  assert.equal(model.sections.length, 0);
});

test("unmatched top-level folders are kept, not silently omitted", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        page("Foundations", "/docs/design-system/foundations"),
      ]),
      folder("Admin Portal", "admin-portal", [
        page("Overview", "/docs/admin-portal"),
      ]),
    ]),
    { sectionOrder: ["design-system"] },
  );
  assert.deepEqual(
    model.sections.map((section) => section.id),
    ["design-system", "admin-portal"],
  );
});

test("section labels can be overridden by stable id without renaming pages", () => {
  const model = buildShellNavigation(
    root([
      page("Components", "/docs/test"),
      folder("components", "components", [page("Gallery", "/docs/components")]),
    ]),
    { labels: { components: "Component Gallery" } },
  );
  assert.equal(model.sections[0].label, "Component Gallery");
  assert.equal(model.quickLinks[0].label, "Components");
});

test("a nested folder with multiple entries becomes a recursive group", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        folder("Primitives", "primitives", [
          page("Button", "/docs/design-system/primitives/button"),
          page("Card", "/docs/design-system/primitives/card"),
        ]),
      ]),
    ]),
  );
  const group = model.sections[0].items[0];
  assert.equal(group.type, "group");
  assert.equal(group.children.length, 2);
  assert.deepEqual(
    group.children.map((child) => child.label),
    ["Button", "Card"],
  );
});

test("a single-page folder without index is flattened", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        folder("Primitives", "primitives", [page("Button", "/docs/button")]),
      ]),
    ]),
  );
  const item = model.sections[0].items[0];
  assert.equal(item.type, "link");
  assert.equal(item.href, "/docs/button");
});

test("a folder index becomes the group landing link exactly once", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        folder("Primitives", "primitives", [page("Button", "/docs/button")], {
          index: page("Primitives Home", "/docs/primitives"),
        }),
      ]),
    ]),
  );
  const group = model.sections[0].items[0];
  assert.equal(group.type, "group");
  assert.equal(group.href, "/docs/primitives");
  assert.equal(
    group.children.filter((child) => child.href === "/docs/primitives").length,
    1,
  );
});

test("empty folders are omitted and separators keep their label", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        folder("Empty", "empty", []),
        separator("More", "more"),
        page("Button", "/docs/button"),
      ]),
    ]),
  );
  assert.deepEqual(
    model.sections[0].items.map((node) => node.type),
    ["separator", "link"],
  );
  assert.equal(model.sections[0].items[0].label, "More");
});

test("external links are marked and excluded from active matching", () => {
  const model = buildShellNavigation(
    root([page("Fumadocs", "https://fumadocs.dev", { external: true })]),
  );
  assert.equal(model.quickLinks[0].external, true);
  assert.equal(isNavItemActive("https://fumadocs.dev", "/docs", true), false);
});

test("duplicate display labels get distinct stable ids", () => {
  const model = buildShellNavigation(
    root([
      folder("Design", "design-a", [page("Overview", "/docs/a/overview")]),
      folder("Design", "design-b", [page("Overview", "/docs/b/overview")]),
    ]),
  );
  assert.notEqual(model.sections[0].id, model.sections[1].id);
});

test("active ids include ancestors without false prefix matches", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        folder("Primitives", "primitives", [
          page("Button", "/docs/button"),
          page("Card", "/docs/card"),
        ]),
      ]),
    ]),
  );
  assert.deepEqual(findActiveNavIds(model, "/docs/button"), [
    "design-system",
    "design-system/primitives",
  ]);
  assert.equal(isNavItemActive("/docs/button", "/docs/button-extra"), false);
});

test("section order matches stable ids and summary counts pages", () => {
  const model = buildShellNavigation(
    root([
      folder("Components", "components", [page("Gallery", "/docs/components")]),
      folder("Design System", "design-system", [
        page("Foundations", "/docs/foundations"),
      ]),
    ]),
    { sectionOrder: ["design-system", "components"] },
  );
  assert.deepEqual(
    model.sections.map((section) => section.id),
    ["design-system", "components"],
  );
  assert.deepEqual(navigationSummary(model), {
    sections: 2,
    quickLinks: 0,
    sectionLinks: 2,
  });
});

test("config defaults allow a second deployment scope", async () => {
  const { resolveShellConfig } = await import(
    "../components/fumadocs-shell/config.ts"
  );
  const resolved = resolveShellConfig({
    logo: "/brand.svg",
    brandHref: "/guides",
    brandAriaLabel: "Guides",
    scopeClass: "guides",
  });
  assert.equal(resolved.themeLabel, "Theme");
  assert.deepEqual(resolved.actions, []);
  assert.equal(resolved.portalAttribute, "guides");
  assert.equal(resolved.labels.navigation, "Navigation");
});

test("config rejects missing required branding", async () => {
  const { defineFumadocsShellConfig } = await import(
    "../components/fumadocs-shell/config.ts"
  );
  assert.throws(() =>
    defineFumadocsShellConfig({
      logo: "",
      brandHref: "/docs",
      brandAriaLabel: "Docs",
    }),
  );
});
