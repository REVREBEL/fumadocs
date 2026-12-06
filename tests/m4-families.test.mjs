import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { transformSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const read = (p) => readFileSync(p, "utf8");

// Helper to transform and evaluate TSX presentation components into a runtime module
function loadPresentationModule(filePath) {
  let code = read(filePath);

  // Replace navbar / icons imports with test-safe icon stubs
  code = code.replace(
    /import\s+[^;]*?from\s+["']@\/components\/navbars\/icons["'];?/g,
    `
    const createIcon = (name) => (props) => React.createElement("span", { "data-icon": name, ...props }, name);
    const resolveShellIcon = (name) => React.createElement("span", { "data-icon": name }, name);
    const ChevronIcon = createIcon("chevron");
    const CopyIcon = createIcon("copy");
    const CheckIcon = createIcon("check");
    const ListIcon = createIcon("list");
    const AutoIcon = createIcon("auto");
    const SunIcon = createIcon("sun");
    const MoonIcon = createIcon("moon");
    `,
  );

  // Replace framework Link
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-core\/framework["'];?/g,
    `const Link = ({ href, children, className, ...props }) => React.createElement("a", { href, className, ...props }, children);`,
  );

  // Replace fumadocs-ui components with mock presentation stubs
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/type-table["'];?/g,
    `const BaseTypeTable = ({ type }) => React.createElement("div", { "data-base-type-table": true }, JSON.stringify(type));`,
  );
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/image-zoom["'];?/g,
    `
    const BaseImageZoom = (props) => React.createElement("div", { "data-image-zoom": true }, props.children);
    const BaseLightbox = (props) => React.createElement("div", { "data-lightbox": true }, props.children);
    `,
  );
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/files["'];?/g,
    `
    const Files = ({ children }) => React.createElement("div", { className: "fd-p-files" }, children);
    const Folder = ({ name, children }) => React.createElement("div", { className: "fd-p-folder" }, React.createElement("span", null, name), children);
    const File = ({ name }) => React.createElement("div", { className: "fd-p-file" }, name);
    `,
  );
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/codeblock["'];?/g,
    `
    const Pre = (props) => React.createElement("pre", props, props.children);
    const CodeBlock = (props) => React.createElement("div", { className: props.className ?? "fd-codeblock" }, props.children);
    const CodeBlockTab = (props) => React.createElement("div", { "data-code-tab": props.value }, props.children);
    const CodeBlockTabs = (props) => React.createElement("div", { className: props.className ?? "fd-code-tabs" }, props.children);
    const CodeBlockTabsList = (props) => React.createElement("div", { className: "fd-code-tabs-list" }, props.children);
    const CodeBlockTabsTrigger = (props) => React.createElement("button", { "data-trigger": props.value }, props.children);
    `,
  );
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/dynamic-codeblock["'];?/g,
    `const DynamicCodeBlock = (props) => React.createElement("div", { "data-dynamic-code": true }, props.code);`,
  );
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/github-info["'];?/g,
    `const GithubInfo = (props) => React.createElement("div", { "data-github-info": true }, props.owner, "/", props.repo);`,
  );
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/inline-toc["'];?/g,
    `const InlineTOC = (props) => React.createElement("nav", { "data-inline-toc": true }, "TOC");`,
  );
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/tabs["'];?/g,
    `
    const BaseTabs = ({ children, className }) => React.createElement("div", { className }, children);
    const BaseTab = ({ children, value }) => React.createElement("div", { "data-tab": value }, children);
    const BaseTabsList = ({ children }) => React.createElement("div", { className: "fd-tabs-list" }, children);
    const BaseTabsTrigger = ({ children }) => React.createElement("button", { className: "fd-tabs-trigger" }, children);
    const BaseTabsContent = ({ children }) => React.createElement("div", { className: "fd-tabs-content" }, children);
    `,
  );
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/accordion["'];?/g,
    `
    const BaseAccordions = ({ children }) => React.createElement("div", { className: "fd-accordions" }, children);
    const BaseAccordion = ({ children, title }) => React.createElement("details", { className: "fd-accordion" }, React.createElement("summary", null, title), children);
    `,
  );
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/callout["'];?/g,
    `const BaseCallout = (props) => React.createElement("aside", { "data-callout": true }, props.children);`,
  );
  code = code.replace(
    /import\s+[^;]*?from\s+["']fumadocs-ui\/components\/steps["'];?/g,
    `
    const BaseSteps = ({ children }) => React.createElement("div", { className: "fd-steps" }, children);
    const BaseStep = ({ children, title }) => React.createElement("div", { className: "fd-step" }, React.createElement("h4", null, title), children);
    `,
  );

  const transformed = transformSync(code, {
    loader: "tsx",
    format: "cjs",
    target: "es2022",
    jsx: "transform",
  }).code;

  const moduleObj = { exports: {} };
  const fn = new Function("exports", "require", "module", "React", transformed);
  fn(
    moduleObj.exports,
    (id) => {
      if (id === "react") return React;
      if (id === "react/jsx-runtime" || id === "react/jsx-dev-runtime") {
        return {
          jsx: (type, props, key) =>
            React.createElement(type, { ...props, key }),
          jsxs: (type, props, key) =>
            React.createElement(type, { ...props, key }),
          Fragment: React.Fragment,
        };
      }
      return {};
    },
    moduleObj,
    React,
  );

  return moduleObj.exports;
}

// Pre-load presentation modules
const AccordionMod = loadPresentationModule(
  "components/presentation/Accordion.tsx",
);
const BannerMod = loadPresentationModule("components/presentation/Banner.tsx");
const CalloutMod = loadPresentationModule(
  "components/presentation/Callout.tsx",
);
const CardGridMod = loadPresentationModule(
  "components/presentation/CardGrid.tsx",
);
const CodeMod = loadPresentationModule("components/presentation/Code.tsx");
const FilesMod = loadPresentationModule("components/presentation/Files.tsx");
const GridMod = loadPresentationModule("components/presentation/Grid.tsx");
const ListsMod = loadPresentationModule("components/presentation/Lists.tsx");
const MediaMod = loadPresentationModule("components/presentation/Media.tsx");
const NavigationMod = loadPresentationModule(
  "components/presentation/Navigation.tsx",
);
const PropertyTableMod = loadPresentationModule(
  "components/presentation/PropertyTable.tsx",
);
const ReferenceMod = loadPresentationModule(
  "components/presentation/Reference.tsx",
);
const StepsMod = loadPresentationModule("components/presentation/Steps.tsx");
const TableMod = loadPresentationModule("components/presentation/Table.tsx");
const TabsMod = loadPresentationModule("components/presentation/Tabs.tsx");
const UtilityMod = loadPresentationModule(
  "components/presentation/Utility.tsx",
);
const PrimitivesTypographyMod = loadPresentationModule(
  "components/primitives/typography.tsx",
);
const PrimitivesLayoutMod = loadPresentationModule(
  "components/primitives/layout.tsx",
);

// --- STATIC ASSET & SYNTAX VERIFICATION ---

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

// --- RENDERED COMPONENT TESTS ACROSS ALL 17 FAMILIES ---

// Family 1: Shell
test("Family 1 (Shell): Renders neutral shell layout containers and headers", () => {
  const { Container, Stack } = PrimitivesLayoutMod;
  const markup = renderToStaticMarkup(
    React.createElement(
      Container,
      { className: "fd-shell" },
      React.createElement(
        Stack,
        { gap: "md" },
        React.createElement(
          "header",
          { className: "fd-shell__header" },
          "Header Content",
        ),
      ),
    ),
  );
  assert.ok(
    markup.includes('class="fd-shell'),
    "Shell container must have fd-shell class",
  );
  assert.ok(
    markup.includes("Header Content"),
    "Shell header must render content",
  );
});

// Family 2: Navigation
test("Family 2 (Navigation): Renders PageNavigation with prev/next links and Breadcrumb", () => {
  const { PageNavigation, Breadcrumb } = NavigationMod;

  const navMarkup = renderToStaticMarkup(
    React.createElement(PageNavigation, {
      previous: { title: "Installation", href: "/docs/install" },
      next: { title: "Quickstart", href: "/docs/quickstart" },
    }),
  );
  assert.ok(
    navMarkup.includes('href="/docs/install"'),
    "Previous link url rendered",
  );
  assert.ok(navMarkup.includes("Installation"), "Previous link label rendered");
  assert.ok(
    navMarkup.includes('href="/docs/quickstart"'),
    "Next link url rendered",
  );
  assert.ok(navMarkup.includes("Quickstart"), "Next link label rendered");

  const breadcrumbMarkup = renderToStaticMarkup(
    React.createElement(Breadcrumb, {
      items: [
        { label: "Docs", href: "/docs" },
        { label: "Components", href: "/docs/components" },
        { label: "Navigation" },
      ],
    }),
  );
  assert.ok(
    breadcrumbMarkup.includes('aria-label="Breadcrumbs"'),
    "Breadcrumb has accessible label",
  );
  assert.ok(
    breadcrumbMarkup.includes('href="/docs"'),
    "Breadcrumb links are rendered",
  );
  assert.ok(
    breadcrumbMarkup.includes("Navigation"),
    "Current page item rendered",
  );
});

// Family 3: Search & Utility
test("Family 3 (Search & Utility): Renders CopyButton with accessible label and KeyboardShortcut with kbd tags", () => {
  const { CopyButton, KeyboardShortcut } = UtilityMod;

  const copyMarkup = renderToStaticMarkup(
    React.createElement(CopyButton, {
      text: "npm install @fumadocs/ui",
      label: "Copy command",
    }),
  );
  assert.ok(
    copyMarkup.includes('aria-label="Copy command"'),
    "CopyButton renders accessible label",
  );
  assert.ok(
    copyMarkup.includes('type="button"'),
    "CopyButton is a valid button",
  );

  const kbdMarkup = renderToStaticMarkup(
    React.createElement(KeyboardShortcut, { keys: ["⌘", "K"] }),
  );
  assert.ok(
    kbdMarkup.includes("<kbd"),
    "KeyboardShortcut renders <kbd> elements",
  );
  assert.ok(kbdMarkup.includes("⌘"), "Renders modifier key");
  assert.ok(kbdMarkup.includes("K"), "Renders shortcut key");
});

// Family 4: Typography
test("Family 4 (Typography): Renders headings (h1-h6), text, inline code, and divider", () => {
  const { Heading, Text, Link, Code, Kbd } = PrimitivesTypographyMod;
  const { Divider } = PrimitivesLayoutMod;

  const h1Markup = renderToStaticMarkup(
    React.createElement(Heading, { as: "h1", id: "intro" }, "Introduction"),
  );
  assert.ok(h1Markup.includes("<h1"), "Renders h1 element");
  assert.ok(h1Markup.includes('id="intro"'), "Renders heading id");

  const textMarkup = renderToStaticMarkup(
    React.createElement(Text, { as: "p" }, "Documentation paragraph text."),
  );
  assert.ok(textMarkup.includes("<p"), "Renders p element");
  assert.ok(
    textMarkup.includes("Documentation paragraph text."),
    "Renders text content",
  );

  const linkMarkup = renderToStaticMarkup(
    React.createElement(Link, { href: "/docs" }, "Docs link"),
  );
  assert.ok(linkMarkup.includes('href="/docs"'), "Renders link with href");
  assert.ok(linkMarkup.includes("Docs link"), "Renders link text");

  const codeMarkup = renderToStaticMarkup(
    React.createElement(Code, null, "const x = 1;"),
  );
  assert.ok(codeMarkup.includes("<code"), "Renders code element");
  assert.ok(codeMarkup.includes("const x = 1;"), "Renders code text");

  const kbdMarkup = renderToStaticMarkup(
    React.createElement(Kbd, null, "Ctrl"),
  );
  assert.ok(kbdMarkup.includes("<kbd"), "Renders kbd element");
  assert.ok(kbdMarkup.includes("Ctrl"), "Renders kbd text");

  const dividerMarkup = renderToStaticMarkup(
    React.createElement(Divider, null),
  );
  assert.ok(dividerMarkup.includes("<hr"), "Renders hr divider element");
});

// Family 5: Layout
test("Family 5 (Layout): Renders Grid with data-columns, data-gap and responsive container properties", () => {
  const { Grid } = GridMod;
  const { Container, Stack } = PrimitivesLayoutMod;

  const containerMarkup = renderToStaticMarkup(
    React.createElement(
      Container,
      { size: "md" },
      React.createElement(Stack, { gap: "sm" }, "Stacked content"),
    ),
  );
  assert.ok(
    containerMarkup.includes("Stacked content"),
    "Container and Stack render children",
  );

  const gridMarkup = renderToStaticMarkup(
    React.createElement(
      Grid,
      { columns: 3, gap: 4 },
      React.createElement("div", null, "Col 1"),
      React.createElement("div", null, "Col 2"),
      React.createElement("div", null, "Col 3"),
    ),
  );
  assert.ok(
    gridMarkup.includes('data-columns="3"'),
    "Grid renders data-columns=3",
  );
  assert.ok(gridMarkup.includes('data-gap="4"'), "Grid renders data-gap=4");
  assert.ok(gridMarkup.includes("fd-p-grid"), "Grid renders fd-p-grid class");

  const stackMarkup = renderToStaticMarkup(
    React.createElement(
      Stack,
      { gap: "lg" },
      React.createElement("div", null, "Item"),
    ),
  );
  assert.ok(stackMarkup.includes("Item"), "Stack renders children");
});

// Family 6: Cards
test("Family 6 (Cards): Renders CardGrid and GridCard with link, title, and description", () => {
  const { CardGrid, GridCard } = CardGridMod;

  const cardMarkup = renderToStaticMarkup(
    React.createElement(
      CardGrid,
      { columns: 2 },
      React.createElement(GridCard, {
        title: "Components",
        description: "Browse 17 presentation families",
        href: "/docs/components",
      }),
    ),
  );
  assert.ok(
    cardMarkup.includes('href="/docs/components"'),
    "GridCard renders link",
  );
  assert.ok(cardMarkup.includes("Components"), "GridCard renders title");
  assert.ok(
    cardMarkup.includes("Browse 17 presentation families"),
    "GridCard renders description",
  );
});

// Family 7: Lists
test("Family 7 (Lists): Renders LinkedList, IconList, and DescriptionList with correct HTML semantics", () => {
  const { LinkedList, IconList, DescriptionList } = ListsMod;

  const linkedMarkup = renderToStaticMarkup(
    React.createElement(LinkedList, {
      items: [
        {
          title: "Getting Started",
          description: "Quick guide",
          href: "/docs/start",
        },
      ],
    }),
  );
  assert.ok(linkedMarkup.includes("<ul"), "LinkedList renders ul");
  assert.ok(
    linkedMarkup.includes('href="/docs/start"'),
    "LinkedList renders anchor href",
  );
  assert.ok(
    linkedMarkup.includes("Getting Started"),
    "LinkedList renders title",
  );

  const iconMarkup = renderToStaticMarkup(
    React.createElement(IconList, {
      items: [{ text: "Production Ready", icon: "check" }],
    }),
  );
  assert.ok(
    iconMarkup.includes("Production Ready"),
    "IconList renders item text",
  );

  const descMarkup = renderToStaticMarkup(
    React.createElement(DescriptionList, {
      items: [{ term: "TypeScript", description: "Strict typing enabled" }],
    }),
  );
  assert.ok(descMarkup.includes("<dl"), "DescriptionList renders dl");
  assert.ok(descMarkup.includes("<dt"), "DescriptionList renders dt term");
  assert.ok(
    descMarkup.includes("<dd"),
    "DescriptionList renders dd description",
  );
});

// Family 8: Tables
test("Family 8 (Tables): Renders PropertyTable with tags and ComparisonTable with header-aligned columns", () => {
  const { PropertyTable, PropertyRow, PropertyExpander } = PropertyTableMod;
  const { Table, ComparisonTable } = TableMod;

  const tableMarkup = renderToStaticMarkup(
    React.createElement(
      Table,
      null,
      React.createElement(
        "tbody",
        null,
        React.createElement(
          "tr",
          null,
          React.createElement("td", null, "Cell"),
        ),
      ),
    ),
  );
  assert.ok(tableMarkup.includes("Cell"), "Table renders cell");

  const propMarkup = renderToStaticMarkup(
    React.createElement(
      PropertyTable,
      { title: "Props" },
      React.createElement(PropertyRow, {
        name: "variant",
        type: "'info' | 'warning'",
        defaultValue: "'info'",
        required: true,
        description: "Visual intent variant",
      }),
    ),
  );
  assert.ok(propMarkup.includes("variant"), "PropertyRow renders prop name");
  assert.ok(
    propMarkup.includes("info") && propMarkup.includes("warning"),
    "PropertyRow renders type",
  );
  assert.ok(
    propMarkup.includes("required"),
    "PropertyRow renders required badge",
  );

  const expanderMarkup = renderToStaticMarkup(
    React.createElement(PropertyExpander, {
      expanded: true,
      onToggle: () => {},
      controlsId: "prop-details-1",
    }),
  );
  assert.ok(
    expanderMarkup.includes('aria-expanded="true"'),
    "PropertyExpander renders aria-expanded",
  );
  assert.ok(
    expanderMarkup.includes('aria-controls="prop-details-1"'),
    "PropertyExpander renders aria-controls",
  );

  // Verify ComparisonTable aligns even when a feature has fewer items than columns
  const compMarkup = renderToStaticMarkup(
    React.createElement(ComparisonTable, {
      columns: ["Community", "Pro", "Enterprise"],
      features: [
        { name: "SSO", values: [false, true, true] },
        { name: "SLA", values: ["None", "99.9%"] }, // Only 2 values for 3 columns!
      ],
    }),
  );
  assert.ok(compMarkup.includes("Community"), "Renders column 1");
  assert.ok(compMarkup.includes("Pro"), "Renders column 2");
  assert.ok(compMarkup.includes("Enterprise"), "Renders column 3");
  assert.ok(compMarkup.includes("99.9%"), "Renders pro value");
  assert.ok(
    compMarkup.includes("—"),
    "Renders placeholder for missing enterprise value without column misalignment",
  );
});

// Family 9: Code
test("Family 9 (Code): Renders Pre, CodeBlock, CodeTabs, and TerminalBlock", () => {
  const { Pre, CodeBlock, CodeTabs, TerminalBlock, DynamicCodeBlock } = CodeMod;

  const codeBlockMarkup = renderToStaticMarkup(
    React.createElement(
      CodeBlock,
      null,
      React.createElement(Pre, null, "const x = 1;"),
    ),
  );
  assert.ok(codeBlockMarkup.includes("const x = 1;"), "CodeBlock renders pre");

  const dynamicMarkup = renderToStaticMarkup(
    React.createElement(DynamicCodeBlock, {
      lang: "ts",
      code: "export const answer = 42;",
    }),
  );
  assert.ok(dynamicMarkup.includes("42"), "DynamicCodeBlock renders code");

  const terminalMarkup = renderToStaticMarkup(
    React.createElement(TerminalBlock, {
      command: "npm install",
      output: "added 42 packages",
    }),
  );
  assert.ok(
    terminalMarkup.includes("npm install"),
    "TerminalBlock renders command",
  );
  assert.ok(
    terminalMarkup.includes("added 42 packages"),
    "TerminalBlock renders output",
  );
  assert.ok(
    terminalMarkup.includes("fd-p-terminal-block"),
    "TerminalBlock renders class",
  );

  const preMarkup = renderToStaticMarkup(
    React.createElement(
      Pre,
      null,
      React.createElement("code", null, "console.log('hi');"),
    ),
  );
  assert.ok(preMarkup.includes("<pre"), "Pre renders pre tag");

  const codeTabsMarkup = renderToStaticMarkup(
    React.createElement(CodeTabs, {
      items: [
        { title: "npm", code: "npm install @fumadocs/ui" },
        { title: "pnpm", code: "pnpm add @fumadocs/ui" },
      ],
    }),
  );
  assert.ok(
    codeTabsMarkup.includes("fd-p-code-tabs"),
    "CodeTabs renders class",
  );
  assert.ok(codeTabsMarkup.includes("npm"), "CodeTabs renders tab title");
});

// Family 10: Banners
test("Family 10 (Banners): Renders Banner with variant/placement and AnnouncementBanner with tag", () => {
  const { Banner, AnnouncementBanner } = BannerMod;

  const bannerMarkup = renderToStaticMarkup(
    React.createElement(
      Banner,
      {
        variant: "warning",
        placement: "page",
        dismissible: true,
        id: "m4-banner",
      },
      "Scheduled maintenance at 02:00 UTC",
    ),
  );
  assert.ok(
    bannerMarkup.includes('data-variant="warning"'),
    "Banner renders warning variant",
  );
  assert.ok(
    bannerMarkup.includes('data-placement="page"'),
    "Banner renders page placement",
  );
  assert.ok(
    bannerMarkup.includes('aria-label="Dismiss banner"'),
    "Banner renders dismiss button",
  );
  assert.ok(
    bannerMarkup.includes("Scheduled maintenance"),
    "Banner renders announcement text",
  );

  const announcementMarkup = renderToStaticMarkup(
    React.createElement(
      AnnouncementBanner,
      { tag: "Update" },
      "Version 2.0 released!",
    ),
  );
  assert.ok(
    announcementMarkup.includes("Update"),
    "AnnouncementBanner renders tag",
  );
  assert.ok(
    announcementMarkup.includes("Version 2.0 released!"),
    "AnnouncementBanner renders text",
  );
});

// Family 11: Callouts
test("Family 11 (Callouts): Renders all 5 semantic intents (note, tip, info, warning, error)", () => {
  const { Callout } = CalloutMod;

  const intents = ["note", "tip", "info", "warning", "error"];
  for (const intent of intents) {
    const markup = renderToStaticMarkup(
      React.createElement(
        Callout,
        { variant: intent, title: `${intent.toUpperCase()} title` },
        `Content for ${intent}`,
      ),
    );
    assert.ok(
      markup.includes(`data-variant="${intent}"`),
      `Callout renders data-variant=${intent}`,
    );
    assert.ok(
      markup.includes(`${intent.toUpperCase()} title`),
      `Callout renders title for ${intent}`,
    );
    assert.ok(
      markup.includes(`Content for ${intent}`),
      `Callout renders content for ${intent}`,
    );
  }
});

// Family 12: Tabs
test("Family 12 (Tabs): Renders accessible tablist, tab, tabpanel, and handles structured items array", () => {
  const { Tabs, Tab, TabsContent, TabsList, TabsTrigger } = TabsMod;

  const compoundPrimitives = renderToStaticMarkup(
    React.createElement(
      TabsList,
      null,
      React.createElement(TabsTrigger, null, "Trigger"),
      React.createElement(TabsContent, null, "Content"),
      React.createElement(Tab, { value: "tab1" }, "Tab 1"),
    ),
  );
  assert.ok(
    compoundPrimitives.includes("Trigger"),
    "Tabs compound primitives render",
  );

  // Test structured items array pattern
  const itemsMarkup = renderToStaticMarkup(
    React.createElement(Tabs, {
      items: [
        {
          label: "npm",
          value: "npm",
          content: "npm install @revrebel/fumadocs",
        },
        {
          label: "pnpm",
          value: "pnpm",
          content: "pnpm add @revrebel/fumadocs",
        },
      ],
    }),
  );
  assert.ok(
    itemsMarkup.includes('role="tablist"'),
    "Tabs renders tablist role",
  );
  assert.ok(itemsMarkup.includes('role="tab"'), "Tabs renders tab role");
  assert.ok(
    itemsMarkup.includes('role="tabpanel"'),
    "Tabs renders tabpanel role",
  );
  assert.ok(itemsMarkup.includes("npm"), "Tabs renders npm tab label");
  assert.ok(itemsMarkup.includes("pnpm"), "Tabs renders pnpm tab label");
  assert.ok(
    itemsMarkup.includes("npm install @revrebel/fumadocs"),
    "Tabs renders active panel content",
  );

  // Test compound child fallback pattern
  const compoundMarkup = renderToStaticMarkup(
    React.createElement(
      Tabs,
      { className: "my-custom-tabs" },
      React.createElement("div", null, "Compound content"),
    ),
  );
  assert.ok(
    compoundMarkup.includes("my-custom-tabs"),
    "Compound tabs renders wrapper",
  );
  assert.ok(
    compoundMarkup.includes("Compound content"),
    "Compound tabs renders children",
  );
});

// Family 13: Accordions
test("Family 13 (Accordions): Renders collapsible triggers with aria-expanded, chevron, and panel sections", () => {
  const { Accordion, Accordions } = AccordionMod;

  const accordionsMarkup = renderToStaticMarkup(
    React.createElement(
      Accordions,
      null,
      React.createElement(Accordion, { title: "Item" }, "Body"),
    ),
  );
  assert.ok(
    accordionsMarkup.includes("Item"),
    "Accordions wrapper renders child",
  );

  const singleMarkup = renderToStaticMarkup(
    React.createElement(
      Accordion,
      { title: "Can I use custom themes?", defaultOpen: true },
      "Yes, tokens are fully configurable.",
    ),
  );
  assert.ok(
    singleMarkup.includes('aria-expanded="true"'),
    "Open accordion trigger has aria-expanded=true",
  );
  assert.ok(
    singleMarkup.includes('class="fd-p-accordion__panel"'),
    "Accordion panel has class",
  );
  assert.ok(
    singleMarkup.includes("Can I use custom themes?"),
    "Renders accordion title",
  );
  assert.ok(
    singleMarkup.includes("Yes, tokens are fully configurable."),
    "Renders accordion panel body",
  );

  const structuredMarkup = renderToStaticMarkup(
    React.createElement(Accordion, {
      items: [
        { value: "item-1", title: "Item 1", content: "Content 1" },
        { value: "item-2", title: "Item 2", content: "Content 2" },
      ],
    }),
  );
  assert.ok(structuredMarkup.includes("Item 1"), "Renders item 1 title");
  assert.ok(structuredMarkup.includes("Content 1"), "Renders item 1 content");
  assert.ok(structuredMarkup.includes("Item 2"), "Renders item 2 title");
});

// Family 14: Steps
test("Family 14 (Steps): Renders ordered workflow steps with step counter and title hierarchy", () => {
  const { Steps, Step } = StepsMod;

  const stepsMarkup = renderToStaticMarkup(
    React.createElement(
      Steps,
      null,
      React.createElement(
        Step,
        { title: "Step 1: Install" },
        "Run npm install.",
      ),
      React.createElement(
        Step,
        { title: "Step 2: Configure" },
        "Add configuration settings.",
      ),
    ),
  );
  assert.ok(
    stepsMarkup.includes("fd-p-steps"),
    "Steps renders fd-p-steps container",
  );
  assert.ok(
    stepsMarkup.includes("Step 1: Install"),
    "Renders first step title",
  );
  assert.ok(
    stepsMarkup.includes("Run npm install."),
    "Renders first step content",
  );
  assert.ok(
    stepsMarkup.includes("Step 2: Configure"),
    "Renders second step title",
  );
});

// Family 15: Media
test("Family 15 (Media): Renders Figure with caption and MediaEmbed with aspect-ratio and restricted permissions", () => {
  const { Figure, MediaEmbed } = MediaMod;

  const figMarkup = renderToStaticMarkup(
    React.createElement(
      Figure,
      { caption: "Architecture Overview Diagram" },
      React.createElement("img", { src: "/arch.png", alt: "Architecture" }),
    ),
  );
  assert.ok(figMarkup.includes("<figure"), "Figure renders figure element");
  assert.ok(
    figMarkup.includes("<figcaption"),
    "Figure renders figcaption element",
  );
  assert.ok(
    figMarkup.includes("Architecture Overview Diagram"),
    "Figure renders caption text",
  );

  const embedMarkup = renderToStaticMarkup(
    React.createElement(MediaEmbed, {
      src: "https://www.youtube.com/embed/demo",
      title: "Product Walkthrough",
      aspectRatio: "16/9",
    }),
  );
  assert.ok(embedMarkup.includes("<iframe"), "MediaEmbed renders iframe");
  assert.ok(
    embedMarkup.includes('title="Product Walkthrough"'),
    "MediaEmbed renders accessible title",
  );
  assert.ok(
    !embedMarkup.includes("clipboard-write"),
    "MediaEmbed default permissions MUST NOT contain clipboard-write",
  );
  assert.ok(
    embedMarkup.includes(
      "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture",
    ),
    "MediaEmbed retains safe playback permissions",
  );
});

// Family 16: Files
test("Family 16 (Files): Renders file system tree with folders, file items, and nested structure", () => {
  const { Files, Folder, File } = FilesMod;

  const filesMarkup = renderToStaticMarkup(
    React.createElement(
      Files,
      null,
      React.createElement(
        Folder,
        { name: "components", defaultOpen: true },
        React.createElement(File, { name: "Button.tsx" }),
        React.createElement(File, { name: "Card.tsx" }),
      ),
    ),
  );
  assert.ok(
    filesMarkup.includes("fd-p-files"),
    "Files renders fd-p-files container",
  );
  assert.ok(filesMarkup.includes("components"), "Folder renders folder name");
  assert.ok(filesMarkup.includes("Button.tsx"), "File renders file name");
  assert.ok(filesMarkup.includes("Card.tsx"), "File renders second file name");
});

// Family 17: Reference
test("Family 17 (Reference): Renders EndpointLabel with HTTP methods and AnchorLink", () => {
  const { EndpointLabel, AnchorLink } = ReferenceMod;

  const endpointMarkup = renderToStaticMarkup(
    React.createElement(EndpointLabel, {
      method: "POST",
      path: "/api/v1/auth/login",
    }),
  );
  assert.ok(endpointMarkup.includes("POST"), "EndpointLabel renders method");
  assert.ok(
    endpointMarkup.includes("/api/v1/auth/login"),
    "EndpointLabel renders path",
  );
  assert.ok(
    endpointMarkup.includes("fd-p-endpoint"),
    "EndpointLabel renders class",
  );

  const anchorMarkup = renderToStaticMarkup(
    React.createElement(
      AnchorLink,
      { href: "#installation" },
      "Link to section",
    ),
  );
  assert.ok(
    anchorMarkup.includes('href="#installation"'),
    "AnchorLink renders section href",
  );
});

// --- MDX & PRESENTATION CSS CONTRACTS ---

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
    "PropertyExpander",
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
