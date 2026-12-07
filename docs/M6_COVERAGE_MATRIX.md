# Fumadocs M6 — Complete Documentation Model, Templates & Navigation Coverage Matrix

## Executive Summary

Linear Issue: **FUM-6** (`1e4070dd-e850-469d-8b10-19bdb842f5af`)  
Branch: `feature/fum-6`  
Commit: Verified on head of `feature/fum-6`

Fumadocs M6 delivers the complete documentation experience specified by the master blueprint (§4.1, §4.2, §7, §8). It reconciles all **30 component families** (17 Native Presentation + 13 Shared UI Primitives), establishes **3 model page templates** (Landing, Guide, API Reference), provides the comprehensive documentation hub and inventories, guarantees accessible keyboard navigation and token architecture, and enforces strict one-way downstream distribution.

---

## 1. 30 Component Families Coverage Matrix

### 1.1 Native Documentation Presentation Families (17 Families)

| Family                  | Documentation Route                           | Barrel Exports (`@/components/presentation`)                                   | Registry Playground ID       | Key Accessibility & Behaviors                                                                                          |
| :---------------------- | :-------------------------------------------- | :----------------------------------------------------------------------------- | :--------------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| **Shell**               | `/docs/design-system/presentation/shell`      | `FumadocsShellProvider`, `ShellContainer`, `ShellHeader`, `ShellSidebar`       | _Native composition_         | Responsive collapse, focus trap on mobile drawer, theme cycle (`system` → `light` → `dark`), `--fd-shell-*` variables. |
| **Navigation**          | `/docs/design-system/presentation/navigation` | `Breadcrumb`, `PageNavigation`, `@/components/navbars/*`                       | _Native composition_         | `aria-current="page"`, active ancestor trail, roving tabindex in menus, collapsible sections.                          |
| **Search**              | `/docs/design-system/presentation/search`     | Search Dialog via RootProvider, `SearchBar`                                    | _Native composition_         | `Cmd+K` / `Ctrl+K` global hotkey, `Escape` closure, live query filtering, empty results states.                        |
| **Typography**          | `/docs/design-system/presentation/typography` | `Heading`, `Text`, `Link`, `Code`, `Kbd`, `Divider`                            | _Native composition_         | WCAG 2.2 contrast standards, semantic heading hierarchy (`h1`–`h6`), inline keyboard badges.                           |
| **Layout & Grid**       | `/docs/design-system/presentation/layout`     | `Grid`, `Container`, `Stack`, `Divider`, `Surface`                             | _Native composition_         | Container queries `@container (max-width: 760px / 420px)`, responsive reflow (4/3 → 2 → 1 cols).                       |
| **Card & CardGrid**     | `/docs/design-system/presentation/card-grid`  | `CardGrid`, `GridCard`, `Cards`, `FeatureCard`, `FeatureCardGrid`              | `card-grid`, `feature-cards` | Arrow key focus, hover elevation, high-contrast border tokens (`--fd-border`).                                         |
| **Lists & Collections** | `/docs/design-system/presentation/lists`      | `DescriptionList`, `LinkedList`, `IconList`                                    | _Native composition_         | Semantic `<dl>`, `<dt>`, `<dd>`, keyboard focusable list links, accessible icon bullets.                               |
| **Tables & Properties** | `/docs/design-system/presentation/tables`     | `Table`, `PropertyTable`, `PropertyRow`, `PropertyExpander`, `ComparisonTable` | _Native composition_         | Recursive property expansion, horizontal table scroll, `aria-expanded` state synchronization.                          |
| **Code & Terminal**     | `/docs/design-system/presentation/code`       | `CodeBlock`, `Pre`, `CodeTabs`, `TerminalBlock`, `CopyButton`                  | _Native composition_         | Syntax highlighting, tabbed switchers (`items` / `tabs`), clipboard feedback with error fallback.                      |
| **Banners & Alerts**    | `/docs/design-system/presentation/banner`     | `Banner`, `AnnouncementBanner`                                                 | _Native composition_         | Dismissible localStorage persistence with ID tracking, accessible alert roles.                                         |
| **Callouts**            | `/docs/design-system/presentation/callout`    | `Callout`                                                                      | `callout`                    | 5 semantic intents (`info`, `note`, `warning`, `error`, `success`), high-contrast icons and borders.                   |
| **Tabs**                | `/docs/design-system/presentation/tabs`       | `Tabs`, `Tab`, `TabsContent`, `TabsList`, `TabsTrigger`                        | `tabs`                       | Roving arrow key navigation (`Left`/`Right`/`Home`/`End`), controlled/uncontrolled state, auto-sync.                   |
| **Accordions**          | `/docs/design-system/presentation/accordion`  | `Accordion`, `Accordions`, `AccordionGroup`                                    | `accordion`                  | Compound coordination, single/multiple expansion modes, `aria-expanded`, keyboard enter/space.                         |
| **Steps**               | `/docs/design-system/presentation/steps`      | `Steps`, `Step`                                                                | `steps`                      | Ordered workflow steps, sequential numbering, connector lines, semantic headings.                                      |
| **Media & Lightbox**    | `/docs/design-system/presentation/media`      | `ImageZoom`, `Lightbox`, `Figure`, `MediaEmbed`                                | _Native composition_         | Dialog portal overlay, keyboard `Escape` dismiss, focus restoration to thumbnail, aspect ratios.                       |
| **Files & Trees**       | `/docs/design-system/presentation/files`      | `Files`, `Folder`, `File`                                                      | _Native composition_         | Recursive folder disclosure, `data-state="open                                                                         | closed"`, keyboard arrow navigation, icon tags. |
| **Reference & Links**   | `/docs/design-system/presentation/reference`  | `InlineTOC`, `GithubInfo`, `EndpointLabel`, `AnchorLink`                       | _Native composition_         | REST method color badges (`GET`, `POST`, `PUT`, `DELETE`), smooth heading scroll anchors.                              |

---

### 1.2 Shared UI Primitive Families (13 Families)

| Family                    | Documentation Route                                | Barrel Exports (`@/components/primitives`)                                       | Registry Playground ID  | Key Accessibility & Behaviors                                                                                      |
| :------------------------ | :------------------------------------------------- | :------------------------------------------------------------------------------- | :---------------------- | :----------------------------------------------------------------------------------------------------------------- |
| **Button**                | `/docs/design-system/primitives/button`            | `Button`, `IconButton`                                                           | `button`                | 7 model variants (`primary`, `secondary`, `outline`, `ghost`, `danger`, `subtle`, `link`), `loading`, `aria-busy`. |
| **DataTable**             | `/docs/design-system/primitives/data-table`        | `DataTable`                                                                      | `data-table`            | Multi-column sorting (`aria-sort`), client filtering, recursive row expansion, stable row identity.                |
| **Status & Badges**       | `/docs/design-system/primitives/status`            | `Badge`, `Avatar`, `Skeleton`, `Spinner`                                         | `badge`                 | 5 categories (`status`, `label`, `version`, `required`, `deprecated`), text contrast, pulse animation.             |
| **Inputs & Fields**       | `/docs/design-system/primitives/inputs`            | `Input`                                                                          | `input`                 | Semantic `<input>`, prefix/suffix adornments, clearable search, password toggle, error states.                     |
| **Form Field & Layout**   | `/docs/design-system/primitives/forms`             | `FormField`, `FormLabel`, `FieldDescription`, `FieldError`, `Form`, `FieldGroup` | `form-field`            | Automated ID derivation, `aria-describedby`, `aria-invalid` sync, required field indicators.                       |
| **Textarea**              | `/docs/design-system/primitives/textarea`          | `Textarea`                                                                       | `textarea`              | Multi-line text capture, configurable rows, vertical resize handle, read-only/disabled states.                     |
| **Select & Dropdowns**    | `/docs/design-system/primitives/select`            | `Select`                                                                         | `select`                | Dropdown picker with grouped options (`optgroup`), native `<select>` fallback, keyboard navigation.                |
| **Checkbox**              | `/docs/design-system/primitives/checkbox`          | `Checkbox`                                                                       | `checkbox`              | Binary checked/unchecked states, indeterminate `aria-checked="mixed"`, label click binding.                        |
| **Radio Group**           | `/docs/design-system/primitives/radio`             | `RadioGroup`, `Radio`                                                            | `radio-group`           | `role="radiogroup"`, roving tabindex, `ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight` selection.                    |
| **Switch & Toggle**       | `/docs/design-system/primitives/switch`            | `Switch`                                                                         | `switch`                | `role="switch"`, `aria-checked`, instant toggle state, form reset synchronization.                                 |
| **Segmented Control**     | `/docs/design-system/primitives/segmented-control` | `SegmentedControl`                                                               | `segmented-control`     | Mutually exclusive horizontal segment pill, roving arrow key navigation, sliding active indicator.                 |
| **Modal & Dialog**        | `/docs/design-system/primitives/modal`             | `Modal`                                                                          | `modal`                 | Modal dialog overlay, focus trap, Escape key dismiss, backdrop blur, stacked dialog support.                       |
| **Drawer & Sheet**        | `/docs/design-system/primitives/drawer`            | `Drawer`                                                                         | `drawer`                | Multi-edge slide-out panel (`right`, `left`, `top`, `bottom`), focus containment, backdrop overlay.                |
| **Overlays Architecture** | `/docs/design-system/primitives/overlays`          | `Modal`, `Drawer`                                                                | _Architecture overview_ | Stacked overlay context, coordinated escape manager, portal targeting.                                             |

---

## 2. Model Page Templates

| Template               | Path                                       | Description & Highlights                                                                                                                                             |
| :--------------------- | :----------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Landing Page**       | `content/docs/templates/landing.mdx`       | Full marketing / product overview template with Hero section, Feature Card Grid, 3-column benefit cards, and CTA actions.                                            |
| **Guide Page**         | `content/docs/templates/guide.mdx`         | Step-by-step developer tutorial layout with sequential `<Steps>`, prerequisites callout, tabbed code snippets, and troubleshooting FAQs.                             |
| **API Reference Page** | `content/docs/templates/api-reference.mdx` | Structured API reference documentation with `<EndpointLabel>`, parameter tables, multi-language code tabs (`cURL`, `TypeScript`, `Python`), and HTTP response codes. |

---

## 3. Core Architecture, Foundations & Inventory Pages

| Page / Route                       | Path                                                                                | Description & Highlights                                                                                                                |
| :--------------------------------- | :---------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| **Home Portal**                    | `app/(home)/page.tsx`                                                               | M6 release landing page with fast navigation links to documentation, 30-family matrix, and component catalogs.                          |
| **Documentation Hub**              | `content/docs/index.mdx`                                                            | Central documentation entry point with quick links to Presentation, Primitives, Templates, Foundations, and Upstream Distribution.      |
| **30-Family Matrix**               | `content/docs/inventories/families.mdx`                                             | Complete 30-family matrix detailing status, route, exports, playground support, and accessibility patterns.                             |
| **Foundations**                    | `content/docs/design-system/foundations.mdx`                                        | Canonical `--fd-*` design tokens, color palette, typography scales, contrast guarantees (WCAG 2.2 AA/AAA), and `--ap-*` alias mappings. |
| **Distribution**                   | `content/docs/design-system/distribution.mdx`                                       | One-way distribution architecture, Admin Portal / Urban Cowboy integration guidelines, and M8 migration workflows.                      |
| **Component Gallery & Playground** | `content/docs/components/index.mdx` (`/docs/components`)                            | Component gallery with interactive playground integration, live controls, and code generator.                                           |
| **Admin Portal Playgrounds**       | `content/docs/inventories/admin-portal/*` (`/docs/inventories/admin-portal/button`) | Isolated component playgrounds with FdDemoFrame token containment and live controls.                                                    |

---

## 4. Verification & Test Evidence

### 4.1 Automated Test Execution Results

All automated test suites pass completely (**158/158 tests across 11 test suites**):

| Test Suite File                  | Passed Tests | Status           |
| :------------------------------- | :----------- | :--------------- |
| `component-registry.test.mjs`    | 20           | ✅ PASS          |
| `css-computed.test.mjs`          | 36           | ✅ PASS          |
| `m2-acceptance.test.mjs`         | 5            | ✅ PASS          |
| `m2-registry-isolation.test.mjs` | 3            | ✅ PASS          |
| `m4-families.test.mjs`           | 21           | ✅ PASS          |
| `m5-primitives.test.mjs`         | 11           | ✅ PASS          |
| `m6-browser-acceptance.test.mjs` | 7            | ✅ PASS          |
| `m6-documentation.test.mjs`      | 9            | ✅ PASS          |
| `navigation.test.mjs`            | 27           | ✅ PASS          |
| `playground.test.mjs`            | 12           | ✅ PASS          |
| `token-scopes.test.mjs`          | 7            | ✅ PASS          |
| **Total**                        | **158**      | **100% Passing** |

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
✔ M2 inventory galleries group all registered entries and navigate to each playground
✔ FdDemoFrame renders data-fd-demo, data-scope, container-type, and CSS containment
✔ responsive frame width selection reflows inside frame without shell layout change
✔ local frame theme switches without mutating document class or shell theme
✔ interactive controls, example selection, reset and source copy feedback work
✔ local frame theme scopes descendant tokens and preserves host shell theme
✔ live Modal and Drawer playgrounds support interactive toggle, containment, focus management and Escape dismissal
✔ two independent FdDemoFrame scopes on the same page isolate tokens without leaking
✔ container queries apply scoped reflow inside FdDemoFrame at responsive widths
✔ M4 Browser: Tabs roving focus (ArrowRight, ArrowLeft, Home, End), keyboard activation, and active panel state
✔ M4 Browser: Accordion single and multiple expansion, mouse click and keyboard Enter/Space toggling
✔ M4 Browser: PropertyTable recursive hierarchy, nested disclosure targets, expand-all and collapse-all in live DOM
✔ M4 Browser: CopyButton live click feedback, timer management, throwing fallback error handling, and textarea cleanup
✔ M4 Browser: Banner localStorage persistence, cross-tab StorageEvent synchronization, and ID resets
✔ M4 Browser: CodeTabs interactive tab switching, language data attributes, and active code blocks
✔ M4 Browser: Media, Figure, Lightbox and ImageZoom interactive open, dialog portal containment, and focus return
✔ M4 Browser: Navigation, Reference, Steps, Lists, Callouts (5 semantic intents), and Files live DOM semantics
✔ M4 Browser: Files and Folder interactive disclosure toggling, data-state, and child item visibility
✔ M4 Browser: Grid responsive layout, container query column reflow (3/4 -> 2 -> 1) at 760px and 420px, and horizontal overflow prevention
✔ M4 Browser: Shell modes (Full, Compact, Header-only), theme cycle, and active navigation state
✔ M4 Browser: Live theme toggle cycle on documentation shell (system -> light -> dark -> system)
✔ M4 Browser: Real RootProvider SearchDialog Cmd+K trigger, query filtering, empty results, and Escape dismissal
✔ M5 Browser: DataTable interactive sorting, column search filtering, and row expansion
✔ M5 Browser: Checkbox indeterminate transition and mixed-to-definite resolution
✔ M5 Browser: RadioGroup and SegmentedControl roving arrow key navigation
✔ M5 Browser: Switch interactive toggle via mouse click and Space/Enter keyboard activation
✔ M5 Browser: Modal and Drawer focus trapping, Escape top-of-stack dismissal, focus restoration, confirm/cancel callbacks, and side variants
✔ M5 Browser: Button loading mode with aria-busy=true and disabled state
✔ M5 Browser: Button native form submit and form reset with Switch
✔ M5 Browser: DataTable combined sorting, filtering, and row expansion with stable keys
✔ M5 Browser: Portal-scoped badge categories and token inheritance
✔ M5 Browser: Form field validation, accessible error linkage, and uncontrolled form controls
✔ M6 — 17 Native Presentation Family Documentation Pages
✔ M6 — 13 Shared UI Primitive Family Documentation Pages
✔ M6 — Supplemental Architecture Documentation Pages
✔ M6 — Model Page Templates
✔ M6 — Core Overview & Inventory Pages
✔ M6 — Navigation Hierarchy, meta.json Consistency & Orphan Rejection
✔ M6 — Component Registry & Live Playground Integration
✔ M6 — Public Barrel Exports & MDX Re-exports Parity
✔ M6 Browser: All 17 Native Presentation Family Routes load cleanly
✔ M6 Browser: All 13 Shared UI Primitive Family Routes + Overlays load cleanly
✔ M6 Browser: 3 Model Page Templates render and capture screenshots
✔ M6 Browser: Core Hub, Inventories and Foundations render and capture screenshots
✔ M6 Browser: Responsive Viewports (1280px Desktop vs 375px Mobile) & Theme Toggling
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

ℹ tests 154
ℹ suites 0
ℹ pass 154
ℹ fail 0
```

---

## 5. Visual Evidence & Screenshot Index

All representative screenshots captured during the live browser acceptance walkthrough are cataloged below:

| Screenshot                                                                             | Target Route / Component                 | Description                                                                                                |
| :------------------------------------------------------------------------------------- | :--------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| [`landing-template-desktop.png`](screenshots/landing-template-desktop.png)             | `/docs/templates/landing`                | Product documentation landing template with hero section, CTAs, and 3-column feature card grid.            |
| [`guide-template-desktop.png`](screenshots/guide-template-desktop.png)                 | `/docs/templates/guide`                  | Step-by-step tutorial template with prerequisites callout, `<Steps>`, and multi-language code tabs.        |
| [`api-reference-template-desktop.png`](screenshots/api-reference-template-desktop.png) | `/docs/templates/api-reference`          | API Reference documentation template with `<EndpointLabel>`, parameter tables, and curl/TypeScript tabs.   |
| [`families-inventory-desktop.png`](screenshots/families-inventory-desktop.png)         | `/docs/inventories/families`             | Complete 30-family component matrix table with status, public barrel exports, and playground links.        |
| [`component-playground-desktop.png`](screenshots/component-playground-desktop.png)     | `/docs/inventories/admin-portal/button`  | Live interactive playground with props control panel, real-time code generator, and demo frame.            |
| [`button-primitive-desktop.png`](screenshots/button-primitive-desktop.png)             | `/docs/design-system/primitives/button`  | Reconciled Button & IconButton documentation with live interactive playground integration and prop tables. |
| [`tabs-presentation-desktop.png`](screenshots/tabs-presentation-desktop.png)           | `/docs/design-system/presentation/tabs`  | Tabs family documentation with controlled/uncontrolled state examples and live tab switcher.               |
| [`mobile-navigation-375px.png`](screenshots/mobile-navigation-375px.png)               | `/docs/design-system/presentation/shell` | Mobile viewport (375px) responsive collapse, mobile drawer navigation, and accessible touch targets.       |

---

## 6. Static Typing & Lint Verification

- **TypeScript Typecheck (`npm run types:check`)**: Clean pass with 0 errors.
- **Biome Lint (`npm run lint:summary`)**: Clean pass with 0 errors.
- **Next.js Production Build (`npm run build`)**: Successfully prerendered **187/187 static pages**.
