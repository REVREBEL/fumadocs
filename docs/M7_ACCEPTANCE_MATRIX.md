# Fumadocs M7 — Integrated Regression, Accessibility & Distribution Readiness Acceptance Matrix

## Executive Summary

Linear Issue: **FUM-7** (`c22fb0be-683a-4933-9fd9-317189c44565`)  
Branch: `feature/fum-7`  
Baseline Head SHA: `b0e5be0336435736ae42b469623756b3990665df`

Fumadocs M7 independently audits and verifies the integrated M1–M6 implementation against the approved master blueprint (§§6–9). It executes a comprehensive regression suite, validates responsive multi-viewport shell reflow and demo container containment, conducts a full accessibility sweep across keyboard, focus, and ARIA interaction contracts, audits all 30 component families for strict token isolation and barrel export integrity, and establishes the release readiness posture for downstream distribution (M8).

---

## 1. Exact-Head Verification & Diagnostic Logs

All quality gates pass cleanly on the exact checkout:

| Verification Gate    | Command                | Result                                 | Notes / Details                                                                               |
| :------------------- | :--------------------- | :------------------------------------- | :-------------------------------------------------------------------------------------------- |
| **Typecheck**        | `npm run types:check`  | ✅ **0 Errors**                        | Strict TypeScript 5 verification across all app, component, library, and test files.          |
| **Linting**          | `npm run lint:summary` | ✅ **0 Errors** (28 Warnings)          | Clean Biome static analysis; 28 legacy baseline warnings preserved without regression.        |
| **Full Test Suite**  | `npm test`             | ✅ **168/168 Tests Passed** (12 files) | 158 baseline/M2–M6 tests + 10 M7 integrated regression tests; 0 failures, 0 skips.            |
| **Production Build** | `npm run build`        | ✅ **187/187 Static Pages**            | Clean Next.js 16.5 Turbopack production build with all SSG MDX documentation routes compiled. |

### Test File Execution Breakdown (12 Test Files, 168 Passing Tests)

```text
✔ component-registry.test.mjs (20 tests)
✔ css-computed.test.mjs (36 tests)
✔ m2-acceptance.test.mjs (5 tests)
✔ m2-registry-isolation.test.mjs (3 tests)
✔ m4-families.test.mjs (21 tests)
✔ m5-primitives.test.mjs (11 tests)
✔ m6-browser-acceptance.test.mjs (7 tests)
✔ m6-documentation.test.mjs (9 tests)
✔ m7-integrated-regression.test.mjs (10 tests)
✔ navigation.test.mjs (27 tests)
✔ playground.test.mjs (12 tests)
✔ token-scopes.test.mjs (7 tests)

Total: 168 passed, 0 failed, 0 skipped across 12 test files (100% pass rate)
```

---

## 2. 30 Component Families Comprehensive Audit

All 30 component families (17 native presentation + 13 shared UI primitives) have been audited for public barrel exports, source file integrity, token independence, and accessibility invariants.

### 2.1 Native Documentation Presentation Families (17 Families)

| Family                  | Public Import                                                                                                | Source Path                                                                        | Canonical Tokens Used                      | Key Accessibility & Behavior Invariants                                                              |
| :---------------------- | :----------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- | :----------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| **Shell**               | `FumadocsShellProvider`, `ShellContainer`, `ShellHeader`, `ShellSidebar` (`@/components/fumadocs-shell`)     | `components/fumadocs-shell/shell-primitives.tsx`                                   | `--fd-shell-*`, `--fd-background`          | Responsive mobile drawer, focus trap, theme cycle (`system` → `light` → `dark`).                     |
| **Navigation**          | `Breadcrumb`, `PageNavigation` (`@/components/presentation`)                                                 | `components/presentation/Navigation.tsx`                                           | `--fd-muted-foreground`, `--fd-primary`    | `aria-current="page"`, active ancestor trail, roving tabindex in sidebar trees.                      |
| **Search**              | Search Dialog via `RootProvider` / `SearchBar` (`@/components/fumadocs-shell`)                               | `components/fumadocs-shell/` & `components/presentation/Utility.tsx`               | `--fd-popover`, `--fd-border`              | Global `Cmd+K` / `Ctrl+K` hotkey, live query filtering, Escape dismissal, empty state.               |
| **Typography**          | `Heading`, `Text`, `Link`, `Code`, `Kbd`, `Divider` (`@/components/primitives/typography` & MDX)             | `components/primitives/typography.tsx` & MDX runtime                               | `--fd-foreground`, `--fd-muted-foreground` | WCAG 2.2 AA contrast compliance, semantic `h1`–`h6` hierarchy, inline kbd styling.                   |
| **Layout & Grid**       | `Grid`, `Container`, `Stack`, `Divider`, `Surface` (`@/components/presentation`)                             | `components/presentation/Grid.tsx`                                                 | `--fd-border`, `--fd-card`                 | Container queries (`@container (max-width: 760px / 420px)`), responsive reflow (4/3 → 2 → 1 cols).   |
| **Card & CardGrid**     | `CardGrid`, `GridCard`, `Cards`, `FeatureCard`, `FeatureCardGrid` (`@/components/presentation`)              | `components/presentation/CardGrid.tsx` & `components/primitives/FeatureCards.tsx`  | `--fd-card`, `--fd-card-foreground`        | High-contrast borders, focusable interactive card links, responsive columns.                         |
| **Lists & Collections** | `DescriptionList`, `LinkedList`, `IconList` (`@/components/presentation`)                                    | `components/presentation/Lists.tsx`                                                | `--fd-border`, `--fd-muted`                | Semantic `<dl>`, `<dt>`, `<dd>` markup, keyboard focusable list items.                               |
| **Tables & Properties** | `Table`, `PropertyTable`, `PropertyRow`, `PropertyExpander`, `ComparisonTable` (`@/components/presentation`) | `components/presentation/Table.tsx`<br>`components/presentation/PropertyTable.tsx` | `--fd-table-*`, `--fd-border`              | Recursive property expansion, horizontal table scroll containment, `aria-expanded` sync.             |
| **Code & Terminal**     | `CodeBlock`, `Pre`, `CodeTabs`, `TerminalBlock`, `CopyButton` (`@/components/presentation`)                  | `components/presentation/Code.tsx`                                                 | `--fd-code-*`, `--fd-muted`                | Syntax highlighting, tabbed language switchers, error-resilient clipboard fallback with DOM cleanup. |
| **Banners & Alerts**    | `Banner`, `AnnouncementBanner` (`@/components/presentation`)                                                 | `components/presentation/Banner.tsx`                                               | `--fd-banner-*`, `--fd-primary`            | Dismissible localStorage state by ID, accessible alert roles.                                        |
| **Callouts**            | `Callout` (`@/components/presentation`)                                                                      | `components/presentation/Callout.tsx`                                              | `--fd-callout-*`, `--fd-border`            | 6 semantic intents (`info`, `note`, `warning`, `error`, `success`, `tip`), high-contrast icons.      |
| **Tabs**                | `Tabs`, `Tab`, `TabsContent`, `TabsList`, `TabsTrigger` (`@/components/presentation`)                        | `components/presentation/Tabs.tsx`                                                 | `--fd-tabs-*`, `--fd-primary`              | Roving arrow key navigation (`Left`/`Right`/`Home`/`End`), controlled/uncontrolled state.            |
| **Accordions**          | `Accordion`, `Accordions`, `AccordionGroup` (`@/components/presentation`)                                    | `components/presentation/Accordion.tsx`                                            | `--fd-accordion-*`, `--fd-border`          | Compound coordination, single/multiple expansion, `aria-expanded`, Enter/Space activation.           |
| **Steps**               | `Steps`, `Step` (`@/components/presentation`)                                                                | `components/presentation/Steps.tsx`                                                | `--fd-steps-*`, `--fd-primary`             | Sequential numbering, vertical connector lines, semantic heading structure.                          |
| **Media & Lightbox**    | `ImageZoom`, `Lightbox`, `Figure`, `MediaEmbed` (`@/components/presentation`)                                | `components/presentation/Media.tsx`                                                | `--fd-overlay-*`, `--fd-background`        | Dialog portal overlay, Escape key dismiss, focus return to thumbnail activator.                      |
| **Files & Trees**       | `Files`, `Folder`, `File` (`@/components/presentation`)                                                      | `components/presentation/Files.tsx`                                                | `--fd-file-*`, `--fd-muted`                | Recursive folder disclosure, `data-state="open\|closed"`, arrow key navigation.                      |
| **Reference & Links**   | `InlineTOC`, `GithubInfo`, `EndpointLabel`, `AnchorLink` (`@/components/presentation`)                       | `components/presentation/Reference.tsx`                                            | `--fd-reference-*`, `--fd-primary`         | REST method badges (`GET`, `POST`, `PUT`, `DELETE`), smooth heading scroll anchors.                  |

---

### 2.2 Shared UI Primitive Families (13 Families)

| Family                  | Public Import (`@/components/primitives`)                                        | Source Path                            | Canonical Tokens Used                             | Key Accessibility & Behavior Invariants                                                                        |
| :---------------------- | :------------------------------------------------------------------------------- | :------------------------------------- | :------------------------------------------------ | :------------------------------------------------------------------------------------------------------------- |
| **Button**              | `Button`, `IconButton`                                                           | `components/primitives/actions.tsx`    | `--fd-primary`, `--fd-destructive`, `--fd-border` | 7 model variants, `loading` indicator with `aria-busy="true"`, native form submission/reset support.           |
| **DataTable**           | `DataTable`                                                                      | `components/primitives/data-table.tsx` | `--fd-table-*`, `--fd-border`, `--fd-muted`       | Multi-column sorting (`aria-sort`), client filtering, recursive row expansion, stable row identity (`getKey`). |
| **Status & Badges**     | `Badge`, `Avatar`, `Skeleton`, `Spinner`                                         | `components/primitives/status.tsx`     | `--fd-badge-*`, `--fd-primary`                    | 5 categories (`status`, `label`, `version`, `required`, `deprecated`), text contrast, pulse animation.         |
| **Inputs & Fields**     | `Input`                                                                          | `components/primitives/forms.tsx`      | `--fd-input`, `--fd-ring`, `--fd-border`          | Semantic `<input>`, prefix/suffix adornments, clearable search, password toggle, error states.                 |
| **Form Field & Layout** | `FormField`, `FormLabel`, `FieldDescription`, `FieldError`, `Form`, `FieldGroup` | `components/primitives/FormFields.tsx` | `--fd-destructive`, `--fd-muted-foreground`       | Automated ID derivation, `aria-describedby` / `aria-invalid` sync, required field indicators.                  |
| **Textarea**            | `Textarea`                                                                       | `components/primitives/forms.tsx`      | `--fd-input`, `--fd-ring`, `--fd-border`          | Multi-line text capture, configurable rows, vertical resize handle, read-only/disabled states.                 |
| **Select & Dropdowns**  | `Select`                                                                         | `components/primitives/forms.tsx`      | `--fd-input`, `--fd-ring`, `--fd-border`          | Dropdown picker with grouped options (`optgroup`), native `<select>` fallback, keyboard navigation.            |
| **Checkbox**            | `Checkbox`                                                                       | `components/primitives/forms.tsx`      | `--fd-primary`, `--fd-border`                     | Binary checked/unchecked states, indeterminate `aria-checked="mixed"`, label click binding.                    |
| **Radio Group**         | `RadioGroup`, `Radio`                                                            | `components/primitives/forms.tsx`      | `--fd-primary`, `--fd-border`                     | `role="radiogroup"`, roving tabindex, `ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight` selection.                |
| **Switch & Toggle**     | `Switch`                                                                         | `components/primitives/forms.tsx`      | `--fd-primary`, `--fd-muted`                      | `role="switch"`, `aria-checked`, instant toggle state, form reset synchronization.                             |
| **Segmented Control**   | `SegmentedControl`                                                               | `components/primitives/segments.tsx`   | `--fd-muted`, `--fd-background`                   | Mutually exclusive horizontal segment pill, roving arrow key navigation, sliding active indicator.             |
| **Modal & Dialog**      | `Modal`                                                                          | `components/primitives/overlays.tsx`   | `--fd-overlay-*`, `--fd-popover`                  | Modal dialog overlay, focus trap, Escape key dismiss, backdrop blur, stacked dialog support.                   |
| **Drawer & Sheet**      | `Drawer`                                                                         | `components/primitives/overlays.tsx`   | `--fd-overlay-*`, `--fd-popover`                  | Multi-edge slide-out panel (`right`, `left`, `top`, `bottom`), focus containment, backdrop overlay.            |

---

## 3. Blueprint §§6–9 Master Model Traceability

### §6 Layout, Shell & Responsive Reflow Architecture

- **Responsive Shell Breakpoints**: Tested and validated at **1250px (Desktop Full)**, **1000px (Desktop Compact)**, **760px (Tablet Drawer)**, and **420px (Mobile)** in `tests/m7-integrated-regression.test.mjs` and `tests/m6-browser-acceptance.test.mjs`.
- **Horizontal Overflow Guarantee**: Zero horizontal scroll (`scrollWidth <= clientWidth + 2px`) verified across all viewports.
- **FdDemoFrame Containment & Isolation**: Validated in `tests/m7-integrated-regression.test.mjs` via live toolbar controls at **768px (Tablet)**, **440px (Mobile)**, and **375px (Compact Mobile)**, demonstrating strict container max-width bounding without mutating outer shell dimensions. Global isolation and container query reflow are proven in `tests/m4-families.test.mjs` and `tests/playground.test.mjs`.

### §7 Component Registry, Demo Isolation & Playground Runtime

- **Component Registry**: Audited dynamic registry in `lib/component-registry.ts` and `lib/component-registry.data.ts` via `tests/component-registry.test.mjs` (20 tests).
- **Dynamic Prop Serialization**: Clean TSX generation without internal prototype pollution or deep import leakage, verified in `tests/playground.test.mjs` (12 tests).
- **CSS Token Isolation**: Clean separation between canonical `--fd-*` tokens and backward-compatibility `--ap-*` alias mappings in `tests/token-scopes.test.mjs` (7 tests) and `tests/css-computed.test.mjs` (36 tests).

### §8 Accessibility Invariants & Interaction Contracts

- **Focus Management & Modal Trapping**: Interactive `role="dialog"` mounting, `aria-modal="true"`, `aria-labelledby`, Tab key focus trapping, and Escape key dismissal verified in `tests/m7-integrated-regression.test.mjs`. Multi-level overlay stacking, focus wrapping, and focus restoration to activator elements are independently verified in `tests/m5-primitives.test.mjs` and `tests/m4-families.test.mjs`.
- **FormField Validation Linkage**: Automated ID derivation, `aria-invalid="true"`, and `aria-describedby` linkage to error element ID (`registry-form-field-error`) verified in `tests/m7-integrated-regression.test.mjs` and `tests/m5-primitives.test.mjs`.
- **DataTable Interactive Contracts**: Multi-column `aria-sort` transitions upon header click and recursive row `aria-expanded` transitions verified in `tests/m7-integrated-regression.test.mjs`. Column search filtering and stable key preservation are independently proven in `tests/m5-primitives.test.mjs`.
- **Reduced Motion Support**: Stylesheet `@media (prefers-reduced-motion: reduce)` audit in `styles/components.css` and `styles/presentation.css` confirming `transition: none` / `animation: none`, along with live browser `window.matchMedia("(prefers-reduced-motion: reduce)")` emulation in `tests/m7-integrated-regression.test.mjs`.
- **Theme & Computed Token Verification**: Computed token values (`--fd-background`, `--fd-foreground`, `--fd-primary`) verified across light and dark modes in `tests/m7-integrated-regression.test.mjs`. Scoped host/frame token inheritance and theme toggle cycles are deeply proven in `tests/m4-families.test.mjs` and `tests/css-computed.test.mjs`.

### §9 Distribution Architecture & Downstream Readiness

#### Current Repository State (Milestone 7)

- **Application Package Status**: `private: true`, version `0.0.69` in `package.json`. No publishable `exports` map or public `peerDependencies` declarations exist yet in this repository.
- **Exact Installed Dependency & Runtime Stack** (declared in `package.json`):
  - Next.js: `16.5.1` (Next.js 16 App Router & Turbopack)
  - React & React DOM: `^19.3.1`
  - Fumadocs Core: `16.19.7`
  - Fumadocs UI: `npm:@fumadocs/base-ui@16.19.7`
  - Fumadocs MDX: `15.6.6`
  - Lucide React: `^1.71.0`
  - Tailwind CSS: `^4.3.5` (PostCSS `@tailwindcss/postcss@^4.3.5`)
  - TypeScript: `^7.0.2`, Biome: `^2.6.6`
- **Milestone Versioning & Git Tags**: Milestone headings in `CHANGELOG.md` (e.g. `[0.1.0-m7]`, `[0.1.0-m6]`) serve as internal developmental milestones and changelog tracking. No `v0.1.0-m7` or `v0.1.0-m6` release git tags have been published or pushed to the remote repository.
- **CSS Architecture & Backward Compatibility**: `styles/index.css` imports canonical theme layers and `styles/ap-aliases.css`. Canonical primitives strictly use `--fd-*` tokens, while `ap-aliases.css` maps legacy `--ap-*` variables to `--fd-*` tokens to guarantee seamless non-breaking compatibility for downstream consumers (Admin Portal, Urban Cowboy) during migration.
- **Preservation & Provenance**: Relocated downstream assets and original component implementations are preserved and tracked with verified SHA-256 hashes in `MIGRATION-PRESERVATION-MANIFEST.json` and external PR #516 in `urban-cowboy-booking-engine`.

#### Proposed Milestone 8 (M8) Distribution Plan

- **Distribution Packaging**: Formal package bundling (e.g., monorepo workspace export or publishable npm package) with explicit package `exports` entry points, TypeScript declaration files, and clean `peerDependencies` (React 19, Next.js 16).
- **Alias Deprecation Schedule**: `--ap-*` CSS variables in `styles/ap-aliases.css` will remain fully supported through M7 and M8; scheduled for formal deprecation notification in v0.2.0 and removal in v1.0.0.
- **Release Tagging & Rollback**: Official semantic git tags (`v0.1.0-m8` / `v0.1.0`) will be created upon executing M8 distribution packaging, providing a deterministic rollback baseline for downstream consumers.

---

## 4. Multi-Viewport & Accessibility Screenshot Catalog

The following 11 visual artifacts are committed in `docs/screenshots/` with exact dimensions:

| Artifact File                            | Viewport / State        | Dimensions | Description                                                                               |
| :--------------------------------------- | :---------------------- | :--------- | :---------------------------------------------------------------------------------------- |
| `m7-shell-1250px-desktop-full.png`       | 1250×900 (Desktop Full) | 1250 × 900 | Desktop shell with full sidebar, breadcrumb, TOC, and search bar.                         |
| `m7-shell-1000px-desktop-compact.png`    | 1000×800 (Compact)      | 1000 × 800 | Compact desktop layout with collapsible TOC and responsive grid reflow.                   |
| `m7-shell-760px-tablet.png`              | 760×800 (Tablet)        | 760 × 800  | Tablet view with drawer trigger, collapsed sidebar, and 2-column grid reflow.             |
| `m7-shell-420px-mobile.png`              | 420×800 (Mobile)        | 420 × 800  | Mobile viewport with 1-column stack, full-width touch targets, and 0 horizontal overflow. |
| `m7-demo-frame-768px-tablet-demo.png`    | 768px Frame             | 1280 × 900 | FdDemoFrame tablet simulation with component controls and code generator.                 |
| `m7-demo-frame-440px-mobile-demo.png`    | 440px Frame             | 1280 × 900 | FdDemoFrame mobile simulation showing vertical form and button reflow.                    |
| `m7-demo-frame-375px-compact-mobile.png` | 375px Frame             | 1280 × 900 | FdDemoFrame compact mobile simulation verifying tight boundary containment.               |
| `m7-dark-theme-presentation.png`         | 1250×900 (Dark Theme)   | 1250 × 900 | Dark mode rendering with high-contrast borders and token isolation.                       |
| `m7-a11y-modal-focus-trap.png`           | Modal Dialog            | 1250 × 900 | Modal dialog overlay demonstrating focus containment and backdrop blur.                   |
| `m7-a11y-form-validation-error.png`      | Form Field Error        | 1250 × 900 | FormField displaying live `aria-invalid` state and `aria-describedby` error linkage.      |
| `m7-a11y-datatable-interaction.png`      | DataTable A11y          | 1250 × 900 | DataTable showing sort headers (`aria-sort`), filter input, and expanded row details.     |

> **Note on Test Harness Artifact Isolation**: In `tests/m7-integrated-regression.test.mjs`, test-generated screenshot captures during automated regression verification are written to `.test-output` by default (unless `FD_UPDATE_SCREENSHOTS=true` is explicitly set). This ensures standard `npm test` runs never mutate or overwrite checked-in repository evidence.

---

## 5. Residual Risk & Downstream Handoff Summary

- **Zero Breaking Regressions**: All 158 baseline and M2–M6 tests continue to pass alongside the 10 new M7 regression tests (168 total across 12 test files).
- **Public API Stability**: The public barrels `@/components/presentation`, `@/components/primitives`, and `@/components/fumadocs-shell` provide the stable, application-neutral contract required for downstream consumption.
- **Readiness for Milestone 8**: The Fumadocs design system is fully audited, verified, documented, accessible, and ready for versioned distribution packaging in M8.
