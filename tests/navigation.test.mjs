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

test("a folder index becomes the group landing link without a duplicate child", () => {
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
    0,
  );
  assert.equal(group.children[0].href, "/docs/button");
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
    "primitives",
  ]);
  assert.equal(isNavItemActive("/docs/button", "/docs/button-extra"), false);
  assert.equal(isNavItemActive("/docs", "/docs/button"), false);
  assert.equal(isNavItemActive("/docs", "/docs/button", false, false), true);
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

test("original $id values are preserved as stable node identities", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "ds-folder-id", [
        page("Button", "/docs/button", { $id: "button-id" }),
      ]),
    ]),
  );
  assert.equal(model.sections[0].id, "ds-folder-id");
  assert.equal(model.sections[0].items[0].id, "button-id");
  assert.equal(model.sections[0].items[0].value, "ds-folder-id/button-id");
});

test("exclusion filters remove folder index pages", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        folder("Primitives", "primitives", [page("Button", "/docs/button")], {
          index: page("Primitives Home", "/docs/primitives"),
        }),
      ]),
    ]),
    { exclude: ["/docs/primitives"] },
  );
  const item = model.sections[0].items[0];
  assert.equal(item.type, "link");
  assert.equal(item.href, "/docs/button");
});

test("unlabelled separators are preserved", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        separator("", "plain-rule"),
        page("Button", "/docs/button"),
      ]),
    ]),
  );
  assert.deepEqual(
    model.sections[0].items.map((node) => node.type),
    ["separator", "link"],
  );
  assert.equal(model.sections[0].items[0].label, undefined);
  assert.equal(model.sections[0].items[0].id, "plain-rule");
});

test("navigation metadata, values and external URLs reach the model", () => {
  const model = buildShellNavigation(
    root([
      page("Reference", "https://example.com/docs", {
        $id: "reference-id",
        external: true,
        icon: "doc",
        description: "External reference",
      }),
    ]),
  );
  const node = model.quickLinks[0];
  assert.equal(node.id, "reference-id");
  assert.equal(node.value, "reference-id");
  assert.equal(node.icon, "doc");
  assert.equal(node.ariaLabel, "External reference");
  assert.equal(node.external, true);
  assert.equal(
    isNavItemActive(node.href, "https://example.com/docs", node.external),
    false,
  );
});

test("defaultOpenLevel marks nested groups for expansion", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        folder("Primitives", "primitives", [
          page("Button", "/docs/button"),
          page("Card", "/docs/card"),
        ]),
      ]),
    ]),
    { defaultOpenLevel: 2 },
  );
  const group = model.sections[0].items[0];
  assert.equal(group.defaultOpen, true);
});

test("resolve config exposes features and dimensions defaults", async () => {
  const { resolveShellConfig } = await import(
    "../components/fumadocs-shell/config.ts"
  );
  const resolved = resolveShellConfig({
    logo: "/brand.svg",
    brandHref: "/docs",
    brandAriaLabel: "Docs",
    scopeClass: "other",
  });
  assert.deepEqual(resolved.features, {
    search: true,
    theme: true,
    actions: true,
    footer: true,
    toc: true,
  });
  assert.deepEqual(resolved.dimensions, {
    headerHeight: 84,
    sidebarWidth: 308,
  });
  assert.equal(resolved.logoAlt, "");
  assert.equal(resolved.portalAttribute, "other");
});

test("deployment icon overrides match page paths and retain metadata fallback", () => {
  const model = buildShellNavigation(
    root([
      page("Home", "/docs", { icon: "doc" }),
      page("Reference", "/docs/reference", { icon: "list" }),
      page("Unconfigured", "/docs/new"),
    ]),
    { icons: { "/docs": "home" } },
  );
  assert.deepEqual(
    model.quickLinks.map((node) => node.icon),
    ["home", "list", undefined],
  );
});

test("duplicate explicit $id values receive deterministic distinct identities", () => {
  const model = buildShellNavigation(
    root([
      page("First", "/docs/a", { $id: "shared-id" }),
      page("Second", "/docs/b", { $id: "shared-id" }),
    ]),
  );
  assert.deepEqual(
    model.quickLinks.map((node) => node.id),
    ["shared-id", "shared-id-2"],
  );
  assert.notEqual(model.quickLinks[0].value, model.quickLinks[1].value);
});

test("folders containing only separators are omitted", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        folder("Empty rules", "rules", [
          separator("", "rule-a"),
          separator("More", "rule-b"),
        ]),
        page("Button", "/docs/button"),
      ]),
    ]),
  );
  assert.deepEqual(
    model.sections[0].items.map((node) => node.type),
    ["link"],
  );
});

test("separators do not count as navigable children", () => {
  const model = buildShellNavigation(
    root([
      folder("Design System", "design-system", [
        folder("Primitives", "primitives", [
          separator("Group", "group-rule"),
          page("Button", "/docs/button"),
        ]),
      ]),
    ]),
  );
  const item = model.sections[0].items[0];
  assert.equal(item.type, "link");
  assert.equal(item.href, "/docs/button");
});

test("top-level folder landing pages remain accessible without duplication", () => {
  const model = buildShellNavigation(
    root([
      folder("Guides", "guides", [], {
        index: page("Guides home", "/guides-home"),
      }),
    ]),
  );
  const section = model.sections[0];
  assert.equal(section.href, "/guides-home");
  assert.deepEqual(
    section.items.map((node) => node.href),
    ["/guides-home"],
  );
});

test("icon overrides resolve by $id, URL, folder path and label in order", () => {
  const model = buildShellNavigation(
    root([
      page("Foundations", "/docs/foundations", {
        $id: "foundations-id",
        icon: "grid",
      }),
    ]),
    {
      icons: {
        "/docs/foundations": "palette",
        "foundations-id": "layers",
        Foundations: "home",
      },
    },
  );
  assert.equal(model.quickLinks[0].icon, "layers");
  const byUrl = buildShellNavigation(
    root([page("Foundations", "/docs/foundations")]),
    { icons: { "/docs/foundations": "palette" } },
  );
  assert.equal(byUrl.quickLinks[0].icon, "palette");
  const unknown = buildShellNavigation(
    root([page("Foundations", "/docs/foundations")]),
    { icons: { Foundations: "unknown-icon" } },
  );
  assert.equal(unknown.quickLinks[0].icon, "unknown-icon");
});

test("disabled quick links retain their state and destination", () => {
  const model = buildShellNavigation(root([]), {
    extraQuickLinks: [
      {
        id: "support",
        label: "Support",
        href: "/support",
        disabled: true,
      },
    ],
  });
  assert.equal(model.quickLinks[0].disabled, true);
  assert.equal(model.quickLinks[0].href, "/support");
});

test("sections preserve landing-page metadata", () => {
  const model = buildShellNavigation(
    root([
      folder("Components", "components", [page("Button", "/docs/button")], {
        index: page("Components home", "/docs/components"),
      }),
    ]),
  );
  assert.equal(model.sections[0].href, "/docs/components");
  assert.equal(model.sections[0].external, false);
});
