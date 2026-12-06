# M4 Native Documentation Families & Upstream Adapters

This document records the architecture, component mappings, public exports, and upstream integration details for the 17 native documentation families delivered in **Milestone 4 (FUM-4)** per §4.2 of the master blueprint.

---

## 1. Architecture & Design Principles

1. **Neutral Canonical Foundations**:
   - All presentation adapters in `components/presentation/` and `components/mdx.tsx` remain strictly application-neutral.
   - Zero hardcoded downstream tokens, application brands, or library switchers in canonical documentation code.
2. **Reuse & Thin Adapters**:
   - Wrap verified `@fumadocs/base-ui` and `@fumadocs/ui` components where available.
   - Normalize public component props and types to ensure consistent compound and MDX usage.
3. **Full MDX Compatibility**:
   - `components/mdx.tsx` registers all 17 native families, enabling clean drop-in authoring in `.mdx` files with standard HTML aliases (`table -> Table`, `pre -> Pre`, `code -> Code`).
4. **Accessible Semantics & Navigation**:
   - Proper ARIA landmarks, roles (`tablist`, `tab`, `tabpanel`, `listitem`), roving focus (`ArrowLeft`/`ArrowRight`/`Home`/`End` in tabs), keyboard shortcuts, and screen-reader labels (`.sr-only`).

---

## 2. The 17 Native Families Mapping

| #   | Family               | Public Components / Adapters                                                                                                                      | Primary File Location                                                            | Upstream / Canonical Base                                 | Key Capabilities & Facets                                                                                                   |
| --- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Shell**            | `FumadocsShellProvider`, `ShellContainer`, `Header`, `Sidebar`                                                                                    | `components/fumadocs-shell/`, `components/navbars/`                              | Local neutral shell config                                | Full, Compact, Header-only shell layouts; theme cycle; responsive collapse.                                                 |
| 2   | **Navigation**       | `PageNavigation`, `Breadcrumb`, `Menu`, `NavButton`, `GridButtons`, `Sidebar`                                                                     | `components/presentation/Navigation.tsx`, `components/navbars/`                  | Fumadocs TOC slot & custom navigation                     | Prev/Next pagination links, breadcrumb trail, roving focus, responsive mobile drawer.                                       |
| 3   | **Search & Utility** | `CopyButton`, `KeyboardShortcut`                                                                                                                  | `components/presentation/Utility.tsx`                                            | Fumadocs `SearchDialog` / RootProvider                    | Clipboard copy feedback with timeout, accessible keyboard shortcut hints (`<kbd>`).                                         |
| 4   | **Typography**       | `Heading`, `Text`, `Link`, `Code`, `Kbd`, `Divider`                                                                                               | `components/primitives/typography.tsx`, `components/mdx.tsx`                     | Native MDX + Fumadocs typography                          | Neutral headings (h1–h6), JetBrains Mono font mapping (`--font-mono`), inline code, blockquotes.                            |
| 5   | **Layout**           | `Grid`, `Container`, `Stack`, `Divider`, `Card`, `Surface`                                                                                        | `components/presentation/Grid.tsx`, `components/primitives/layout.tsx`           | Canonical CSS layout primitives                           | Flexible grid with 1–4 columns, canonical gap tokens (1..28), responsive collapse at 760px / 420px.                         |
| 6   | **Cards**            | `GridCard`, `CardGrid`, `Card`, `FeatureCards`, `FeatureCardGrid`                                                                                 | `components/presentation/CardGrid.tsx`, `components/primitives/FeatureCards.tsx` | Canonical card primitives                                 | Static & linked card semantics, hover elevation, responsive card grids.                                                     |
| 7   | **Lists**            | `LinkedList`, `IconList`, `DescriptionList`                                                                                                       | `components/presentation/Lists.tsx`                                              | Semantic HTML lists                                       | Linked lists, icon-bulleted lists, key-value description lists with accessible markup.                                      |
| 8   | **Tables**           | `PropertyTable`, `PropertyRow`, `PropertyExpander`, `Table`, `ComparisonTable`, `TypeTable`                                                       | `components/presentation/PropertyTable.tsx`, `components/presentation/Table.tsx` | `@fumadocs/base-ui/components/type-table` & native tables | Nested recursive property inspection, expand-all toggle, required/default/type tags, comparison matrices.                   |
| 9   | **Code**             | `CodeBlock`, `Pre`, `CodeBlockTab`, `CodeBlockTabs`, `CodeBlockTabsList`, `CodeBlockTabsTrigger`, `DynamicCodeBlock`, `CodeTabs`, `TerminalBlock` | `components/presentation/Code.tsx`                                               | `@fumadocs/base-ui/components/codeblock`                  | Rehype code-highlighted pre/code blocks, tabbed code snippets, interactive terminal command view.                           |
| 10  | **Banners**          | `Banner`, `AnnouncementBanner`                                                                                                                    | `components/presentation/Banner.tsx`                                             | `@fumadocs/base-ui/components/banner`                     | Shell and page placement, persistent localStorage dismissal by ID, link action support.                                     |
| 11  | **Callouts**         | `Callout`                                                                                                                                         | `components/presentation/Callout.tsx`                                            | `@fumadocs/base-ui/components/callout`                    | 5 semantic intents (`note`, `tip`, `info`/`information`, `warning`, `error`/`danger`), supports `variant` and `type` props. |
| 12  | **Tabs**             | `Tabs`, `Tab`, `TabsContent`, `TabsList`, `TabsTrigger`                                                                                           | `components/presentation/Tabs.tsx`                                               | `@fumadocs/base-ui/components/tabs`                       | Roving keyboard focus (Left/Right/Home/End), dual support for structured `items` array or compound children.                |
| 13  | **Accordions**       | `Accordion`, `Accordions`, `AccordionGroup`                                                                                                       | `components/presentation/Accordion.tsx`                                          | `@fumadocs/base-ui/components/accordion`                  | Collapsible disclosure items, single or multiple expansion, `defaultOpen`, compound or structured `items`.                  |
| 14  | **Steps**            | `Steps`, `Step`                                                                                                                                   | `components/presentation/Steps.tsx`                                              | `@fumadocs/base-ui/components/steps`                      | Ordered workflow steps with numbered badges and nested content blocks.                                                      |
| 15  | **Media**            | `ImageZoom`, `Lightbox`, `Figure`, `MediaEmbed`                                                                                                   | `components/presentation/Media.tsx`                                              | `@fumadocs/base-ui/components/image-zoom`                 | Medium-style click-to-zoom images, modal lightboxes, captioned figures, responsive iframe embeds.                           |
| 16  | **Files**            | `Files`, `Folder`, `File`                                                                                                                         | `components/presentation/Files.tsx`                                              | `@fumadocs/base-ui/components/files`                      | File system tree explorer, expandable folders, file extension icons.                                                        |
| 17  | **Reference**        | `InlineTOC`, `GithubInfo`, `EndpointLabel`, `AnchorLink`                                                                                          | `components/presentation/Reference.tsx`                                          | `@fumadocs/base-ui/components/inline-toc`, `github-info`  | In-page table of contents, verified `GithubInfo` widget, HTTP method badges (GET/POST/PUT/DELETE), anchor links.            |

---

## 3. Public Barrel & MDX Registry Integration

All presentation components are exported through two primary entry points:

1. `components/presentation/index.ts`: TypeScript/React components and types for programmatic consumption and playground rendering.
2. `components/mdx.tsx`: Integrated MDX component mapping via `getMDXComponents()`, providing all 17 family components directly in MDX documentation pages.

---

## 4. Verification & Testing

The M4 family implementations are validated through unit, integration, and typecheck suites:

- Type safety: `npm run types:check` (zero TypeScript errors)
- Lint & Style: `npm run lint:summary` (zero Biome errors)
- Test suite: `tests/m4-families.test.mjs` (covers all 17 families, prop variations, keyboard interactions, persistence, and accessibility)
