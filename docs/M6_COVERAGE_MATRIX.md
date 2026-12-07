# Fumadocs M6 — Complete Documentation Model, Templates & Navigation Coverage Matrix

## Executive Summary

Linear Issue: **FUM-6** (`1e4070dd-e850-469d-8b10-19bdb842f5af`)  
Branch: `feature/fum-6`  
Commit: Verified on head of `feature/fum-6`  

Fumadocs M6 delivers the complete documentation experience specified by the master blueprint (§4.1, §4.2, §7, §8). It reconciles all **30 component families** (17 Native Presentation + 13 Shared UI Primitives), establishes **3 model page templates** (Landing, Guide, API Reference), provides the comprehensive documentation hub and inventories, guarantees accessible keyboard navigation and token architecture, and enforces strict one-way downstream distribution.

---

## 1. 30 Component Families Coverage Matrix

### 1.1 Native Documentation Presentation Families (17 Families)

| Family | Documentation Route | Barrel Exports (`@/components/presentation`) | Registry Playground ID | Key Accessibility & Behaviors |
| :--- | :--- | :--- | :--- | :--- |
| **Shell** | `/docs/design-system/presentation/shell` | `FumadocsShellProvider`, `ShellContainer`, `ShellHeader`, `ShellSidebar` | *Native composition* | Responsive collapse, focus trap on mobile drawer, theme cycle (`system` → `light` → `dark`), `--fd-shell-*` variables. |
| **Navigation** | `/docs/design-system/presentation/navigation` | `Breadcrumb`, `PageNavigation`, `@/components/navbars/*` | *Native composition* | `aria-current="page"`, active ancestor trail, roving tabindex in menus, collapsible sections. |
| **Search** | `/docs/design-system/presentation/search` | Search Dialog via RootProvider, `SearchBar` | *Native composition* | `Cmd+K` / `Ctrl+K` global hotkey, `Escape` closure, live query filtering, empty results states. |
| **Typography** | `/docs/design-system/presentation/typography` | `Heading`, `Text`, `Link`, `Code`, `Kbd`, `Divider` | *Native composition* | WCAG 2.2 contrast standards, semantic heading hierarchy (`h1`–`h6`), inline keyboard badges. |
| **Layout & Grid** | `/docs/design-system/presentation/layout` | `Grid`, `Container`, `Stack`, `Divider`, `Surface` | *Native composition* | Container queries `@container (max-width: 760px / 420px)`, responsive reflow (4/3 → 2 → 1 cols). |
| **Card & CardGrid** | `/docs/design-system/presentation/card-grid` | `CardGrid`, `GridCard`, `Cards`, `FeatureCard`, `FeatureCardGrid` | `card-grid`, `feature-cards` | Arrow key focus, hover elevation, high-contrast border tokens (`--fd-border`). |
| **Lists & Collections**| `/docs/design-system/presentation/lists` | `DescriptionList`, `LinkedList`, `IconList` | *Native composition* | Semantic `<dl>`, `<dt>`, `<dd>`, keyboard focusable list links, accessible icon bullets. |
| **Tables & Properties**| `/docs/design-system/presentation/tables` | `Table`, `PropertyTable`, `PropertyRow`, `PropertyExpander`, `ComparisonTable` | *Native composition* | Recursive property expansion, horizontal table scroll, `aria-expanded` state synchronization. |
| **Code & Terminal** | `/docs/design-system/presentation/code` | `CodeBlock`, `Pre`, `CodeTabs`, `TerminalBlock`, `CopyButton` | *Native composition* | Syntax highlighting, tabbed switchers (`items` / `tabs`), clipboard feedback with error fallback. |
| **Banners & Alerts** | `/docs/design-system/presentation/banner` | `Banner`, `AnnouncementBanner` | *Native composition* | Dismissible localStorage persistence with ID tracking, accessible alert roles. |
| **Callouts** | `/docs/design-system/presentation/callout` | `Callout` | `callout` | 5 semantic intents (`info`, `note`, `warning`, `error`, `success`), high-contrast icons and borders. |
| **Tabs** | `/docs/design-system/presentation/tabs` | `Tabs`, `Tab`, `TabsContent`, `TabsList`, `TabsTrigger` | `tabs` | Roving arrow key navigation (`Left`/`Right`/`Home`/`End`), controlled/uncontrolled state, auto-sync. |
| **Accordions** | `/docs/design-system/presentation/accordion` | `Accordion`, `Accordions`, `AccordionGroup` | `accordion` | Compound coordination, single/multiple expansion modes, `aria-expanded`, keyboard enter/space. |
| **Steps** | `/docs/design-system/presentation/steps` | `Steps`, `Step` | `steps` | Ordered workflow steps, sequential numbering, connector lines, semantic headings. |
| **Media & Lightbox** | `/docs/design-system/presentation/media` | `ImageZoom`, `Lightbox`, `Figure`, `MediaEmbed` | *Native composition* | Dialog portal overlay, keyboard `Escape` dismiss, focus restoration to thumbnail, aspect ratios. |
| **Files & Trees** | `/docs/design-system/presentation/files` | `Files`, `Folder`, `File` | *Native composition* | Recursive folder disclosure, `data-state="open|closed"`, keyboard arrow navigation, icon tags. |
| **Reference & Links** | `/docs/design-system/presentation/reference` | `InlineTOC`, `GithubInfo`, `EndpointLabel`, `AnchorLink` | *Native composition* | REST method color badges (`GET`, `POST`, `PUT`, `DELETE`), smooth heading scroll anchors. |

---

### 1.2 Shared UI Primitive Families (13 Families)

| Family | Documentation Route | Barrel Exports (`@/components/primitives`) | Registry Playground ID | Key Accessibility & Behaviors |
| :--- | :--- | :--- | :--- | :--- |
| **Button** | `/docs/design-system/primitives/button` | `Button`, `IconButton` | `button` | 7 model variants (`primary`, `secondary`, `outline`, `ghost`, `danger`, `subtle`, `link`), `loading`, `aria-busy`. |
| **DataTable** | `/docs/design-system/primitives/data-table` | `DataTable` | `data-table` | Multi-column sorting (`aria-sort`), client filtering, recursive row expansion, stable row identity. |
| **Status & Badges** | `/docs/design-system/primitives/status` | `Badge`, `Avatar`, `Skeleton`, `Spinner` | `badge` | 5 categories (`status`, `label`, `version`, `required`, `deprecated`), text contrast, pulse animation. |
| **Inputs & Fields** | `/docs/design-system/primitives/inputs` | `Input` | `input` | Semantic `<input>`, prefix/suffix adornments, clearable search, password toggle, error states. |
| **Form Field & Layout**| `/docs/design-system/primitives/forms` | `FormField`, `FormLabel`, `FieldDescription`, `FieldError`, `Form`, `FieldGroup` | `form-field` | Automated ID derivation, `aria-describedby`, `aria-invalid` sync, required field indicators. |
| **Textarea** | `/docs/design-system/primitives/textarea` | `Textarea` | `textarea` | Multi-line text capture, configurable rows, vertical resize handle, read-only/disabled states. |
| **Select & Dropdowns**| `/docs/design-system/primitives/select` | `Select` | `select` | Dropdown picker with grouped options (`optgroup`), native `<select>` fallback, keyboard navigation. |
| **Checkbox** | `/docs/design-system/primitives/checkbox` | `Checkbox` | `checkbox` | Binary checked/unchecked states, indeterminate `aria-checked="mixed"`, label click binding. |
| **Radio Group** | `/docs/design-system/primitives/radio` | `RadioGroup`, `Radio` | `radio-group` | `role="radiogroup"`, roving tabindex, `ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight` selection. |
| **Switch & Toggle** | `/docs/design-system/primitives/switch` | `Switch` | `switch` | `role="switch"`, `aria-checked`, instant toggle state, form reset synchronization. |
| **Segmented Control**| `/docs/design-system/primitives/segmented-control`| `SegmentedControl` | `segmented-control` | Mutually exclusive horizontal segment pill, roving arrow key navigation, sliding active indicator. |
| **Modal & Dialog** | `/docs/design-system/primitives/modal` | `Modal` | `modal` | Modal dialog overlay, focus trap, Escape key dismiss, backdrop blur, stacked dialog support. |
| **Drawer & Sheet** | `/docs/design-system/primitives/drawer` | `Drawer` | `drawer` | Multi-edge slide-out panel (`right`, `left`, `top`, `bottom`), focus containment, backdrop overlay. |
| **Overlays Architecture**| `/docs/design-system/primitives/overlays` | `Modal`, `Drawer` | *Architecture overview* | Stacked overlay context, coordinated escape manager, portal targeting. |

---

## 2. Model Page Templates

| Template | Path | Description & Highlights |
| :--- | :--- | :--- |
| **Landing Page** | `content/docs/templates/landing.mdx` | Full marketing / product overview template with Hero section, Feature Card Grid, 3-column benefit cards, and CTA actions. |
| **Guide Page** | `content/docs/templates/guide.mdx` | Step-by-step developer tutorial layout with sequential `<Steps>`, prerequisites callout, tabbed code snippets, and troubleshooting FAQs. |
| **API Reference Page** | `content/docs/templates/api-reference.mdx` | Structured API reference documentation with `<EndpointLabel>`, parameter tables, multi-language code tabs (`cURL`, `TypeScript`, `Python`), and HTTP response codes. |

---

## 3. Core Architecture, Foundations & Inventory Pages

| Page / Route | Path | Description & Highlights |
| :--- | :--- | :--- |
| **Home Portal** | `app/(home)/page.tsx` | M6 release landing page with fast navigation links to documentation, 30-family matrix, and component catalogs. |
| **Documentation Hub** | `content/docs/index.mdx` | Central documentation entry point with quick links to Presentation, Primitives, Templates, Foundations, and Upstream Distribution. |
| **30-Family Matrix** | `content/docs/inventories/families.mdx` | Complete 30-family matrix detailing status, route, exports, playground support, and accessibility patterns. |
| **Foundations** | `content/docs/design-system/foundations.mdx` | Canonical `--fd-*` design tokens, color palette, typography scales, contrast guarantees (WCAG 2.2 AA/AAA), and `--ap-*` alias mappings. |
| **Distribution** | `content/docs/design-system/distribution.mdx` | One-way distribution architecture, Admin Portal / Urban Cowboy integration guidelines, and M8 migration workflows. |
| **Interactive Playground** | `content/docs/design-system/playground.mdx` | Full-screen interactive component playground for live testing, props editing, and code generation. |

---

## 4. Verification & Test Evidence

### 4.1 Automated Test Execution Results

All automated test suites pass completely (149/149 tests):

```text
✔ all 15 original entries remain registered in the canonical registry
✔ every registry entry points to a real exported component
✔ required implementation callbacks are declared in the schema
✔ accordion examples open real items and expose the disabled state
✔ every entry belongs to exactly one canonical inventory
✔ metadata and demo definitions are fully serializable
✔ compatibility fields consumed by ComponentPlayground are present
✔ typed select options keep their real value types
✔ prop defaults match their control kind
✔ variants, sizes, modes and states are distinct metadata concepts
✔ Modal and Drawer carry real named examples
✔ overlay examples are not auto-rendered in the example gallery
✔ value coercers preserve typed values and reject wrong types
✔ defineComponent keeps typed runtime without erasing props
✔ renderer merges serializable config with live overrides through an injected binding
✔ both render paths attach stable React keys to multi-instance examples
✔ every demo-editable prop is declared in the prop schema
✔ structured collection controls describe editable Steps and CardGrid values
✔ Input declares its accessible name and editable prefix and suffix
✔ single-layout demos render a bare instance and example preview overrides apply
✔ utility rules style only their named class in .ap and [data-portal=ap] scopes
✔ standalone .ap and [data-portal=ap] elements style their own ap-btn
✔ derived semantic tokens recompute in root dark and nested .fd.dark scopes
✔ canonical fd shell ignores --ap-* overrides while legacy ap shell honors them
✔ M6 — 30 Family Documentation Pages Structure & Completeness
✔ M6 — Model Page Templates
✔ M6 — Core Overview & Inventory Pages
✔ M6 — Navigation Hierarchy & meta.json Consistency
✔ M6 — Component Registry & Live Playground Integration
✔ M6 — Public Barrel Exports & MDX Re-exports Parity
✔ root pages become quick links with real hrefs
✔ unmatched top-level folders are kept, not silently omitted
✔ section labels can be overridden by stable id without renaming pages
✔ a nested folder with multiple entries becomes a recursive group
✔ a single-page folder without index is flattened
✔ a folder index becomes the group landing link without a duplicate child
✔ empty folders are omitted and separators keep their label
✔ external links are marked and excluded from active matching
✔ duplicate display labels get distinct stable ids
✔ active ids include ancestors without false prefix matches
✔ section order matches stable ids and summary counts pages
✔ config defaults allow a second deployment scope
✔ config rejects missing required branding
✔ original $id values are preserved as stable node identities
✔ exclusion filters remove folder index pages
✔ unlabelled separators are preserved
✔ navigation metadata, values and external URLs reach the model
✔ defaultOpenLevel marks nested groups for expansion
✔ resolve config exposes features and dimensions defaults
✔ deployment icon overrides match page paths and retain metadata fallback
✔ duplicate explicit $id values receive deterministic distinct identities
✔ folders containing only separators are omitted
✔ separators do not count as navigable children
✔ top-level folder landing pages remain accessible without duplication
✔ icon overrides resolve by $id, URL, folder path and label in order
✔ disabled quick links retain their state and destination
✔ sections preserve landing-page metadata
✔ playground state seeds typed serializable defaults for every entry
✔ selecting an example seeds its props and stable collection keys
✔ state updates are immutable and preserve the selected example
✔ SourceView source reflects the selected example
✔ SourceView source reflects live prop edits and marks them edited
✔ collection source uses registry-declared child elements
✔ every entry generates source with its real export name
✔ SerializableValue contracts enforce serializable data and reject callbacks
✔ FdDemoFrame is exported through the playground barrel with typed contract
✔ ComponentPlayground unknown component key fallback contract
✔ Overlay components implement portal targeting, PlaygroundOverlayContext and coordinated escape manager
✔ SourceView implements timer management and copy error feedback
✔ canonical token values live only under --fd-*
✔ --ap-* aliases point to canonical tokens, never the reverse
✔ base scope selectors cover both canonical fd and downstream ap
✔ utility scopes target named classes in both ap and fd scopes
✔ dark scopes cascade for both portal scopes
✔ shell theme splits canonical fd and legacy ap override paths
✔ dark scopes recompute derived semantic aliases

ℹ tests 149
ℹ suites 0
ℹ pass 149
ℹ fail 0
```

### 4.2 Static Typing & Lint Verification

- **TypeScript Typecheck (`npm run types:check`)**: Clean pass with 0 errors.
- **Biome Lint (`npm run lint:summary`)**: Clean pass with 0 errors.
- **Next.js Production Build (`npm run build`)**: Successfully prerendered **193/193 static pages**.
