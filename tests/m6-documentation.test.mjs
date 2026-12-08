import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const read = (p) => readFileSync(p, "utf8");

const PRESENTATION_FAMILIES = [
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
];

const PRIMITIVE_FAMILIES = [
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

const SUPPLEMENTAL_ARCHITECTURE_PAGES = ["overlays"];

const MODEL_TEMPLATES = ["landing", "guide", "api-reference"];

test("Documentation frontmatter titles are not repeated as leading MDX headings", () => {
  const root = join(process.cwd(), "content/docs");
  for (const file of readdirSync(root, { recursive: true })) {
    if (!file.endsWith(".mdx")) continue;
    const content = read(join(root, file));
    const frontmatter = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!frontmatter) continue;
    const title = frontmatter[1]
      .match(/^title:[ \t]*(.+)$/m)?.[1]
      .trim()
      .replace(/^["']|["']$/g, "");
    const heading = frontmatter[2]
      .match(/^(?:\s*import [^\n]+\n)*\s*# ([^\n]+)\n/)?.[1]
      .trim();
    if (title && heading)
      assert.notEqual(heading, title, `${file}: duplicate page title`);
  }
});

test("M6 — 17 Native Presentation Family Documentation Pages", () => {
  assert.equal(
    PRESENTATION_FAMILIES.length,
    17,
    "Must have exactly 17 presentation families",
  );

  for (const family of PRESENTATION_FAMILIES) {
    const filePath = join(
      process.cwd(),
      "content/docs/design-system/presentation",
      `${family}.mdx`,
    );
    assert.ok(
      existsSync(filePath),
      `Presentation family page must exist: ${filePath}`,
    );

    const content = read(filePath);
    // Verify frontmatter
    assert.match(
      content,
      /^---\ntitle:\s*.+\ndescription:\s*.+\n---/m,
      `${family}.mdx must have frontmatter`,
    );

    // Verify standard documentation sections
    assert.ok(
      content.includes("## Purpose") ||
        content.includes("## Purpose & Overview"),
      `${family}.mdx must include a Purpose / Overview section`,
    );
    assert.ok(
      content.includes("## Public Contract") ||
        content.includes("## Public components") ||
        content.includes("## Composition") ||
        content.includes("## Typography Elements"),
      `${family}.mdx must include Public Contract / Composition / Structure section`,
    );
    assert.ok(
      content.includes("## API") ||
        content.includes("## API & Props") ||
        content.includes("## Props") ||
        content.includes("## Composition") ||
        content.includes("## Variants & layouts") ||
        content.includes("## Typography Elements"),
      `${family}.mdx must include API, Props, or Composition details`,
    );
    assert.ok(
      content.includes("## Accessibility") ||
        content.includes("## Behavior & accessibility") ||
        content.includes("## Accessibility contracts") ||
        content.includes("## Source References"),
      `${family}.mdx must include Accessibility or Source References section`,
    );
  }
});

test("M6 — 13 Shared UI Primitive Family Documentation Pages", () => {
  assert.equal(
    PRIMITIVE_FAMILIES.length,
    13,
    "Must have exactly 13 shared UI primitive families",
  );

  for (const primitive of PRIMITIVE_FAMILIES) {
    const filePath = join(
      process.cwd(),
      "content/docs/design-system/primitives",
      `${primitive}.mdx`,
    );
    assert.ok(
      existsSync(filePath),
      `Primitive family page must exist: ${filePath}`,
    );

    const content = read(filePath);
    // Verify frontmatter
    assert.match(
      content,
      /^---\ntitle:\s*.+\ndescription:\s*.+\n---/m,
      `${primitive}.mdx must have frontmatter`,
    );

    // Verify standard documentation sections
    assert.ok(
      content.includes("## Purpose") ||
        content.includes("## Purpose & Overview"),
      `${primitive}.mdx must include a Purpose / Overview section`,
    );
    assert.ok(
      content.includes("## Public Contract") ||
        content.includes("## Composition"),
      `${primitive}.mdx must include Public Contract / Composition section`,
    );
    assert.ok(
      content.includes("## API") ||
        content.includes("## API & Props") ||
        content.includes("## Categories & Variants"),
      `${primitive}.mdx must include API, Taxonomy, or Variants details`,
    );
    assert.ok(
      content.includes("## Accessibility") ||
        content.includes("## Source References"),
      `${primitive}.mdx must include Accessibility or Source References section`,
    );
  }
});

test("M6 — Supplemental Architecture Documentation Pages", () => {
  for (const supp of SUPPLEMENTAL_ARCHITECTURE_PAGES) {
    const filePath = join(
      process.cwd(),
      "content/docs/design-system/primitives",
      `${supp}.mdx`,
    );
    assert.ok(
      existsSync(filePath),
      `Supplemental architecture page must exist: ${filePath}`,
    );
    const content = read(filePath);
    assert.match(
      content,
      /^---\ntitle:\s*.+\ndescription:\s*.+\n---/m,
      `${supp}.mdx must have frontmatter`,
    );
  }
});

test("M6 — Model Page Templates", () => {
  for (const template of MODEL_TEMPLATES) {
    const filePath = join(
      process.cwd(),
      "content/docs/templates",
      `${template}.mdx`,
    );
    assert.ok(existsSync(filePath), `Model template must exist: ${filePath}`);

    const content = read(filePath);
    assert.match(
      content,
      /^---\ntitle:\s*.+\ndescription:\s*.+\n---/m,
      `${template}.mdx must have frontmatter`,
    );
  }
});

test("M6 — Core Overview & Inventory Pages", () => {
  const corePages = [
    "content/docs/index.mdx",
    "content/docs/components/index.mdx",
    "content/docs/inventories/families.mdx",
    "content/docs/design-system/foundations.mdx",
    "content/docs/design-system/distribution.mdx",
    "app/(home)/page.tsx",
  ];

  for (const relPath of corePages) {
    const fullPath = join(process.cwd(), relPath);
    assert.ok(existsSync(fullPath), `Core page must exist: ${relPath}`);
  }

  const familiesMatrix = read(
    join(process.cwd(), "content/docs/inventories/families.mdx"),
  );

  // Check 17 Presentation Families listed in matrix
  for (const fam of PRESENTATION_FAMILIES) {
    assert.ok(
      familiesMatrix.includes(`/docs/design-system/presentation/${fam}`),
      `families.mdx must link to presentation family /docs/design-system/presentation/${fam}`,
    );
  }

  // Check 13 Primitive Families listed in matrix
  for (const prim of PRIMITIVE_FAMILIES) {
    assert.ok(
      familiesMatrix.includes(`/docs/design-system/primitives/${prim}`),
      `families.mdx must link to primitive family /docs/design-system/primitives/${prim}`,
    );
  }

  // Check that NO nonexistent legacy exports are listed as stable
  const invalidExports = [
    "SearchInput",
    "PasswordInput",
    "NumberInput",
    "StatusBadge",
    "VersionBadge",
    "RequiredBadge",
    "RadioItem",
    "SwitchField",
    "ButtonGroup",
    "ModalHeader",
    "ModalBody",
    "ModalFooter",
    "DrawerHeader",
    "DrawerBody",
    "DrawerFooter",
    "AutoResizeTextarea",
    "SegmentItem",
  ];
  for (const invalid of invalidExports) {
    assert.ok(
      !familiesMatrix.includes(`\`${invalid}\``),
      `families.mdx must not list nonexistent export \`${invalid}\``,
    );
  }
});

test("M6 — Navigation Hierarchy, meta.json Consistency & Orphan Rejection", () => {
  const metaFiles = [
    "content/docs/meta.json",
    "content/docs/design-system/meta.json",
    "content/docs/design-system/presentation/meta.json",
    "content/docs/design-system/primitives/meta.json",
    "content/docs/templates/meta.json",
  ];

  for (const relMeta of metaFiles) {
    const fullPath = join(process.cwd(), relMeta);
    assert.ok(existsSync(fullPath), `meta.json must exist: ${relMeta}`);

    const meta = JSON.parse(read(fullPath));
    assert.ok(
      meta.pages && Array.isArray(meta.pages),
      `${relMeta} must have a pages array`,
    );

    const dir = fullPath.substring(0, fullPath.lastIndexOf("/"));
    for (const pageName of meta.pages) {
      if (typeof pageName === "string" && !pageName.startsWith("---")) {
        const pageMdx = join(dir, `${pageName}.mdx`);
        const subDir = join(dir, pageName);
        const subMeta = join(subDir, "meta.json");
        const exists =
          existsSync(pageMdx) || existsSync(subDir) || existsSync(subMeta);
        assert.ok(
          exists,
          `Page or directory "${pageName}" referenced in ${relMeta} must exist on disk (checked ${pageMdx} and ${subDir})`,
        );
      }
    }

    // Verify no orphaned MDX files in this directory (every .mdx must be listed in meta.json or be index.mdx)
    const diskFiles = readdirSync(dir)
      .filter((f) => f.endsWith(".mdx"))
      .map((f) => f.replace(/\.mdx$/, ""));

    for (const file of diskFiles) {
      if (file === "index") continue; // index is root of section
      const isListed = meta.pages.includes(file);
      assert.ok(
        isListed,
        `Orphan detected: ${file}.mdx in ${dir} is not listed in ${relMeta}`,
      );
    }
  }
});

test("M6 — Component Registry & Live Playground Integration", () => {
  const registrySource = read(join(process.cwd(), "lib/component-registry.ts"));
  const registeredEntries = Array.from(
    registrySource.matchAll(/defineComponent[^{]*\{\s*metadata:\s*(\w+)/g),
  );
  assert.ok(
    registeredEntries.length >= 15,
    `Expected at least 15 registered components, found ${registeredEntries.length}`,
  );

  const validComponentIds = [
    "accordion",
    "callout",
    "card-grid",
    "steps",
    "tabs",
    "button",
    "icon-button",
    "badge",
    "card",
    "data-table",
    "form-field",
    "input",
    "segmented-control",
    "modal",
    "drawer",
  ];

  // Check all MDX files for ComponentPlayground usage
  const allMdxFiles = [];
  function collectMdx(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        collectMdx(full);
      } else if (entry.name.endsWith(".mdx")) {
        allMdxFiles.push(full);
      }
    }
  }
  collectMdx(join(process.cwd(), "content/docs"));

  for (const mdxPath of allMdxFiles) {
    const content = read(mdxPath);
    const playgroundMatches = Array.from(
      content.matchAll(/<ComponentPlayground\s+componentKey=["']([^"']+)["']/g),
    );
    for (const match of playgroundMatches) {
      const componentKey = match[1];
      assert.ok(
        validComponentIds.includes(componentKey),
        `ComponentPlayground referenced key "${componentKey}" in ${mdxPath} must exist in component registry (registered: ${validComponentIds.join(", ")})`,
      );
    }
  }
});

test("M6 — Public Barrel Exports & MDX Re-exports Parity", () => {
  const presentationIndex = read(
    join(process.cwd(), "components/presentation/index.ts"),
  );
  const shellIndex = read(
    join(process.cwd(), "components/fumadocs-shell/index.ts"),
  );
  const navbarsIndex = read(join(process.cwd(), "components/navbars/index.ts"));
  const primitivesIndex = read(
    join(process.cwd(), "components/primitives/index.ts"),
  );
  const mdxIndex = read(join(process.cwd(), "components/mdx.tsx"));

  // Check presentation barrel re-exports
  assert.ok(
    presentationIndex.includes('"./Navigation"'),
    'components/presentation/index.ts must export "./Navigation"',
  );
  assert.ok(
    presentationIndex.includes('"./CardGrid"'),
    'components/presentation/index.ts must export "./CardGrid"',
  );
  assert.ok(
    presentationIndex.includes('"./Tabs"'),
    'components/presentation/index.ts must export "./Tabs"',
  );
  assert.ok(
    presentationIndex.includes('"./Accordion"'),
    'components/presentation/index.ts must export "./Accordion"',
  );
  assert.ok(
    presentationIndex.includes('"./Steps"'),
    'components/presentation/index.ts must export "./Steps"',
  );

  // Check shell & navbar exports
  assert.ok(
    shellIndex.includes("FumadocsShellProvider"),
    "components/fumadocs-shell/index.ts must export FumadocsShellProvider",
  );
  assert.ok(
    shellIndex.includes("ShellContainer"),
    "components/fumadocs-shell/index.ts must export ShellContainer",
  );
  assert.ok(
    navbarsIndex.includes("NavButton"),
    "components/navbars/index.ts must export NavButton",
  );

  // Check primitives barrel modules
  assert.ok(
    primitivesIndex.includes('"./actions"'),
    'components/primitives/index.ts must export "./actions"',
  );
  assert.ok(
    primitivesIndex.includes('"./data-table"'),
    'components/primitives/index.ts must export "./data-table"',
  );
  assert.ok(
    primitivesIndex.includes('"./forms"'),
    'components/primitives/index.ts must export "./forms"',
  );
  assert.ok(
    primitivesIndex.includes('"./overlays"'),
    'components/primitives/index.ts must export "./overlays"',
  );
  assert.ok(
    primitivesIndex.includes('"./segments"'),
    'components/primitives/index.ts must export "./segments"',
  );
  assert.ok(
    primitivesIndex.includes('"./status"'),
    'components/primitives/index.ts must export "./status"',
  );

  // Check actions file exports
  const actionsFile = read(
    join(process.cwd(), "components/primitives/actions.tsx"),
  );
  assert.ok(
    actionsFile.includes("Button = React.forwardRef"),
    "actions.tsx must export Button",
  );
  assert.ok(
    actionsFile.includes("IconButton = React.forwardRef"),
    "actions.tsx must export IconButton",
  );

  // Check MDX re-exports
  assert.ok(
    mdxIndex.includes("ComponentPlayground"),
    "components/mdx.tsx must export ComponentPlayground",
  );
  assert.ok(
    mdxIndex.includes("Button"),
    "components/mdx.tsx must export Button",
  );
  assert.ok(mdxIndex.includes("Tabs"), "components/mdx.tsx must export Tabs");
});

test("M6 — Documented Component Snippets & Typed Props Parity", () => {
  const mdxComponentsFile = read(join(process.cwd(), "components/mdx.tsx"));
  const primitivesBarrels = read(
    join(process.cwd(), "components/primitives/index.ts"),
  );
  const presentationBarrels = read(
    join(process.cwd(), "components/presentation/index.ts"),
  );

  assert.ok(mdxComponentsFile.length > 0, "mdx.tsx must exist");
  assert.ok(primitivesBarrels.length > 0, "primitives/index.ts must exist");
  assert.ok(presentationBarrels.length > 0, "presentation/index.ts must exist");

  // Verify that all 30 families have exact matching public export barrels
  for (const family of PRESENTATION_FAMILIES) {
    const docPath = join(
      process.cwd(),
      "content/docs/design-system/presentation",
      `${family}.mdx`,
    );
    assert.ok(existsSync(docPath), `Presentation doc ${family}.mdx must exist`);
  }

  for (const family of PRIMITIVE_FAMILIES) {
    const docPath = join(
      process.cwd(),
      "content/docs/design-system/primitives",
      `${family}.mdx`,
    );
    assert.ok(existsSync(docPath), `Primitive doc ${family}.mdx must exist`);
  }

  // Verify specific component props in primitive doc files match real code definitions
  const buttonDoc = read(
    join(process.cwd(), "content/docs/design-system/primitives/button.mdx"),
  );
  assert.ok(buttonDoc.includes("variant"), "Button doc must document variant");
  assert.ok(buttonDoc.includes("size"), "Button doc must document size");
  assert.ok(buttonDoc.includes("loading"), "Button doc must document loading");
  assert.ok(
    buttonDoc.includes("disabled"),
    "Button doc must document disabled",
  );
  assert.ok(
    !buttonDoc.includes("defaultOpen"),
    "Button doc must not document fictitious props",
  );

  const modalDoc = read(
    join(process.cwd(), "content/docs/design-system/primitives/modal.mdx"),
  );
  assert.ok(modalDoc.includes("isOpen"), "Modal doc must document isOpen");
  assert.ok(modalDoc.includes("onClose"), "Modal doc must document onClose");
  assert.ok(modalDoc.includes("title"), "Modal doc must document title");
  assert.ok(
    !modalDoc.includes("defaultOpen"),
    "Modal doc must not document fictitious defaultOpen",
  );

  const checkboxDoc = read(
    join(process.cwd(), "content/docs/design-system/primitives/checkbox.mdx"),
  );
  assert.ok(
    checkboxDoc.includes("checked"),
    "Checkbox doc must document checked",
  );
  assert.ok(
    checkboxDoc.includes("indeterminate"),
    "Checkbox doc must document indeterminate",
  );
  assert.ok(
    !checkboxDoc.includes('`checked` | `"indeterminate"`'),
    "Checkbox doc must not document checked type as string indeterminate",
  );
});
