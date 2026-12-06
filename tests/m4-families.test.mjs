import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { transformSync } from "esbuild";

const read = (path) => readFileSync(path, "utf8");

test("global.css has valid font mappings without self-referential variables", () => {
  const css = read("app/global.css");
  assert.ok(
    !css.includes("--font-mono: var(--font-mono)"),
    "global.css must not have self-referencing --font-mono",
  );
  assert.ok(
    css.includes("--font-mono: var(--font-jetbrains-mono)"),
    "global.css must map --font-mono to --font-jetbrains-mono",
  );
});

test("presentation index exports all presentation modules and compiles cleanly", () => {
  const indexSource = read("components/presentation/index.ts");
  assert.doesNotThrow(() =>
    transformSync(indexSource, { loader: "ts", target: "es2022" }),
  );

  const presentationFiles = [
    "Accordion.tsx",
    "Banner.tsx",
    "Callout.tsx",
    "CardGrid.tsx",
    "Code.tsx",
    "Files.tsx",
    "Grid.tsx",
    "Lists.tsx",
    "Media.tsx",
    "Navigation.tsx",
    "PropertyTable.tsx",
    "Reference.tsx",
    "Steps.tsx",
    "Table.tsx",
    "Tabs.tsx",
    "Utility.tsx",
  ];

  for (const file of presentationFiles) {
    const filePath = `components/presentation/${file}`;
    assert.ok(existsSync(filePath), `${filePath} must exist`);
    const code = read(filePath);
    assert.doesNotThrow(
      () => transformSync(code, { loader: "tsx", target: "es2022" }),
      `${filePath} must compile as valid TSX`,
    );
  }
});

test("Callout adapter handles 5 semantic intents and MDX type compatibility", () => {
  const calloutSource = read("components/presentation/Callout.tsx");
  assert.ok(
    calloutSource.includes('"note"') &&
      calloutSource.includes('"tip"') &&
      calloutSource.includes('"info"') &&
      calloutSource.includes('"warning"') &&
      calloutSource.includes('"error"'),
    "Callout must support note, tip, info, warning, and error intents",
  );
  assert.ok(
    calloutSource.includes("variant?: CalloutVariant") &&
      calloutSource.includes("type?: CalloutIntent"),
    "Callout must accept both variant and type props for MDX compatibility",
  );
});

test("Banner adapter supports persistence and dismissal", () => {
  const bannerSource = read("components/presentation/Banner.tsx");
  assert.ok(
    bannerSource.includes("localStorage"),
    "Banner must support persistent dismissal",
  );
  assert.ok(
    bannerSource.includes("AnnouncementBanner"),
    "Banner module must export AnnouncementBanner",
  );
});

test("Grid component supports 1-4 columns and canonical gap tokens", () => {
  const gridSource = read("components/presentation/Grid.tsx");
  assert.ok(
    gridSource.includes("data-columns={columns}"),
    "Grid must accept columns attribute",
  );
  assert.ok(
    gridSource.includes("data-gap={gap}"),
    "Grid must accept gap attribute",
  );
});

test("Lists module exports LinkedList, IconList, and DescriptionList", () => {
  const listSource = read("components/presentation/Lists.tsx");
  assert.ok(
    listSource.includes("export function LinkedList"),
    "Lists must export LinkedList",
  );
  assert.ok(
    listSource.includes("export function IconList"),
    "Lists must export IconList",
  );
  assert.ok(
    listSource.includes("export function DescriptionList"),
    "Lists must export DescriptionList",
  );
});

test("Tables module exports PropertyTable, PropertyRow, Table, ComparisonTable, and TypeTable", () => {
  const propTableSource = read("components/presentation/PropertyTable.tsx");
  const tableSource = read("components/presentation/Table.tsx");

  assert.ok(
    propTableSource.includes("export function PropertyTable"),
    "PropertyTable must be exported",
  );
  assert.ok(
    propTableSource.includes("export function PropertyRow"),
    "PropertyRow must be exported",
  );
  assert.ok(
    propTableSource.includes("TypeTable"),
    "TypeTable must be re-exported",
  );

  assert.ok(
    tableSource.includes("export const Table") ||
      tableSource.includes("export function Table"),
    "Table must be exported",
  );
  assert.ok(
    tableSource.includes("export function ComparisonTable"),
    "ComparisonTable must be exported",
  );
});

test("Code module exports CodeBlock, Pre, CodeTabs, TerminalBlock, DynamicCodeBlock", () => {
  const codeSource = read("components/presentation/Code.tsx");
  assert.ok(codeSource.includes("Pre"));
  assert.ok(codeSource.includes("CodeBlock"));
  assert.ok(codeSource.includes("export function CodeTabs"));
  assert.ok(codeSource.includes("export function TerminalBlock"));
  assert.ok(codeSource.includes("DynamicCodeBlock"));
});

test("Media module exports ImageZoom, Lightbox, Figure, and MediaEmbed", () => {
  const mediaSource = read("components/presentation/Media.tsx");
  assert.ok(mediaSource.includes("ImageZoom"));
  assert.ok(mediaSource.includes("Lightbox"));
  assert.ok(mediaSource.includes("export function Figure"));
  assert.ok(mediaSource.includes("export function MediaEmbed"));
});

test("Reference module exports InlineTOC, GithubInfo, EndpointLabel, and AnchorLink", () => {
  const refSource = read("components/presentation/Reference.tsx");
  assert.ok(refSource.includes("InlineTOC"));
  assert.ok(
    refSource.includes("GithubInfo"),
    "Must export GithubInfo with verified spelling",
  );
  assert.ok(refSource.includes("export function EndpointLabel"));
  assert.ok(refSource.includes("export function AnchorLink"));
});

test("Utility module exports CopyButton and KeyboardShortcut", () => {
  const utilSource = read("components/presentation/Utility.tsx");
  assert.ok(utilSource.includes("export function CopyButton"));
  assert.ok(utilSource.includes("export function KeyboardShortcut"));
});

test("Navigation module exports PageNavigation and Breadcrumb", () => {
  const navSource = read("components/presentation/Navigation.tsx");
  assert.ok(navSource.includes("export function PageNavigation"));
  assert.ok(navSource.includes("export function Breadcrumb"));
});

test("Tabs and Accordion support both compound and items array patterns", () => {
  const tabsSource = read("components/presentation/Tabs.tsx");
  const accSource = read("components/presentation/Accordion.tsx");

  assert.ok(tabsSource.includes("items?: readonly TabItem[]"));
  assert.ok(tabsSource.includes("Tab"));
  assert.ok(tabsSource.includes("TabsContent"));

  assert.ok(accSource.includes("items?: readonly AccordionItem[]"));
  assert.ok(accSource.includes("export function Accordion"));
  assert.ok(accSource.includes("Accordions"));
});

test("components/mdx.tsx registers canonical native adapters and HTML aliases", () => {
  const mdxSource = read("components/mdx.tsx");

  const requiredAliases = [
    "Callout",
    "Banner",
    "AnnouncementBanner",
    "Tabs",
    "Tab",
    "Accordion",
    "Accordions",
    "Steps",
    "Step",
    "Files",
    "Folder",
    "File",
    "ImageZoom",
    "Lightbox",
    "Figure",
    "MediaEmbed",
    "InlineTOC",
    "GithubInfo",
    "EndpointLabel",
    "AnchorLink",
    "Grid",
    "GridCard",
    "CardGrid",
    "LinkedList",
    "IconList",
    "DescriptionList",
    "PropertyTable",
    "PropertyRow",
    "TypeTable",
    "ComparisonTable",
    "CodeBlock",
    "DynamicCodeBlock",
    "CodeTabs",
    "TerminalBlock",
    "CopyButton",
    "KeyboardShortcut",
    "PageNavigation",
    "Breadcrumb",
  ];

  for (const name of requiredAliases) {
    assert.ok(
      mdxSource.includes(name),
      `mdx.tsx should register or import component ${name}`,
    );
  }
});

test("presentation CSS contains scoped class declarations for all M4 presentation components", () => {
  const css = read("styles/presentation.css");

  const expectedSelectors = [
    ".fd-p-banner",
    ".fd-p-grid",
    ".fd-p-linked-list",
    ".fd-p-icon-list",
    ".fd-p-desc-list",
    ".fd-p-prop-table",
    ".fd-p-table",
    ".fd-p-terminal-block",
    ".fd-p-figure",
    ".fd-p-media-embed",
    ".fd-p-endpoint",
    ".fd-p-anchor-link",
    ".fd-p-copy-btn",
    ".fd-p-kbd-shortcut",
    ".fd-p-page-nav",
    ".fd-p-breadcrumb",
  ];

  for (const selector of expectedSelectors) {
    assert.ok(
      css.includes(selector),
      `styles/presentation.css must define ${selector}`,
    );
  }
});
