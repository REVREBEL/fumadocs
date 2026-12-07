# Changelog

All notable changes to the Fumadocs Design System and Documentation Platform are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.1.0-m7] - 2026-12-07

### Milestone 7: Integrated Regression, Accessibility & Distribution Readiness (FUM-7)

#### Added

- **M7 Comprehensive Integration Suite**: Added `tests/m7-integrated-regression.test.mjs` verifying all 30 component families, barrel exports, token isolation, and accessibility invariants.
- **Multi-Viewport Shell Regression Verification**: Automated testing and screenshot evidence across responsive desktop, tablet, and mobile shell breakpoints (1250px, 1000px, 760px, 420px) with 0 horizontal overflow.
- **FdDemoFrame Containment & Isolation**: Validated demo container boundaries at standard reference widths (768px tablet, 440px mobile, 375px compact mobile).
- **Comprehensive Accessibility Sweep**:
  - Modal focus trapping, stacked overlay containment, and top-of-stack Escape dismissal.
  - FormField automated ID linkage and live `aria-describedby` / `aria-invalid` error synchronization.
  - DataTable multi-column sorting (`aria-sort`), client-side filtering, and recursive row expansion.
  - Checkbox indeterminate states (`aria-checked="mixed"`).
  - RadioGroup and SegmentedControl roving tabindex keyboard navigation (`ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight`).
  - Reduced motion styling via `@media (prefers-reduced-motion: reduce)`.
- **M7 Acceptance Matrix**: Documented full model-to-implementation mapping tracing master blueprint §§6–9 in `docs/M7_ACCEPTANCE_MATRIX.md`.
- **Visual Evidence**: Captured 11 high-resolution screenshots in `docs/screenshots/` demonstrating responsive layouts, dark theme, and interactive accessibility states.

---

## [0.1.0-m6] - 2026-12-07

### Milestone 6: Complete Documentation Model, Templates & Navigation (FUM-6)

#### Added

- **30 Documentation Family Pages**: Complete documentation for 17 presentation and 13 primitive families with usage guidelines, props tables, interactive examples, and accessibility specifications.
- **3 Model Page Templates**:
  - Landing page template (`content/docs/templates/landing.mdx`) with Hero, Feature Card Grid, and CTA components.
  - Guide page template (`content/docs/templates/guide.mdx`) with sequential `<Steps>`, prerequisites, and troubleshooting.
  - API Reference template (`content/docs/templates/api-reference.mdx`) with `<EndpointLabel>`, parameter tables, and multi-language code tabs.
- **Documentation Hub & Inventories**: Reconciled central index (`content/docs/index.mdx`), 30-family matrix (`content/docs/inventories/families.mdx`), foundations, and distribution architecture.
- **Search & Navigation**: Integrated `Cmd+K` global search dialog, roving tabindex in sidebar navigation, and `aria-current="page"` active state tracking.

---

## [0.1.0-m5] - 2026-12-07

### Milestone 5: Shared UI Primitives & Accessible Interaction Contracts (FUM-5)

#### Added

- **13 Shared UI Primitive Families**: Application-neutral primitives in `@/components/primitives`:
  - `Button`, `IconButton` with 7 model variants (`primary`, `secondary`, `outline`, `ghost`, `danger`, `subtle`, `link`), loading indicators, and form reset support.
  - `DataTable` with controlled sorting, client filtering, recursive row expansion, and stable row identity.
  - `Badge` with Status, Label, Version, Required, and Deprecated categories.
  - `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, `SegmentedControl`.
  - `FormField`, `FormLabel`, `FieldDescription`, `FieldError` with automatic ID generation and ARIA description binding.
  - `Modal`, `Drawer` overlay primitives with focus containment, stacked overlays, and coordinated Escape management.
- **M5 Primitives Verification Suite**: Added `tests/m5-primitives.test.mjs` verifying event contracts, form reset, and accessibility states.

---

## [0.1.0-m4] - 2026-12-06

### Milestone 4: Native Documentation Presentation Families (FUM-4)

#### Added

- **17 Native Presentation Families**: Complete set of documentation presentation components in `@/components/presentation`:
  - Shell, Navigation, Search, Typography, Layout & Grid, Card & CardGrid, Lists & Collections.
  - Tables & Properties (with recursive expansion and comparison tables), Code & Terminal (syntax highlighting, tabs, clipboard fallback).
  - Banners & Alerts, Callouts (5 semantic intents), Tabs (roving tabindex), Accordions (compound coordination), Steps, Media & Lightbox, Files & Trees, Reference & Links.
- **M4 Presentation Verification Suite**: Added `tests/m4-families.test.mjs` and `docs/M4_FAMILY_MAP.md`.

---

## [0.1.0-m3] - 2026-12-05

### Milestone 3: Component Playgrounds & Demo Frames (FUM-3)

#### Added

- **Component Registry**: Dynamic registry in `lib/component-registry.ts` and `lib/component-registry.data.ts` supporting prop schemas, live controls, code generation, and copy-to-clipboard.
- **FdDemoFrame Component**: CSS-isolated container supporting viewport switching (desktop, tablet 768px, mobile 440px, compact 375px) and nested theme/portal scoping.
- **Admin Portal Playgrounds**: Isolated demo pages under `/docs/inventories/admin-portal/*`.

---

## [0.1.0-m2] - 2026-12-05

### Milestone 2: Design System Token Architecture & Isolation (FUM-2)

#### Added

- **Canonical Design Tokens**: `--fd-*` CSS variables in `styles/theme.css`, `styles/colors.css`, and `styles/typography.css`.
- **Backward Compatibility Aliases**: `styles/ap-aliases.css` providing mapped fallback support for legacy `--ap-*` tokens.
- **Theme & Scope Support**: Light, dark, and system color schemes with `.fd`, `.ap`, and `[data-portal]` scoping.
- **M2 Verification Suite**: Added `tests/m2-acceptance.test.mjs` and `tests/css-computed.test.mjs`.

---

## [0.1.0-m1] - 2026-12-05

### Milestone 1: Foundation & Baseline Setup (FUM-1)

#### Added

- Initial Fumadocs Next.js project setup with App Router, Turbopack, Biome linter, and Node.js test runner.
- Baseline documentation infrastructure and TypeScript configuration.
