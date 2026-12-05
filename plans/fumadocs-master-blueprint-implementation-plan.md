# Fumadocs Master Blueprint — Implementation Plan (Revision 1)

**Status:** REVIEW ARTIFACT. M0 executed and verified; **no production source modified, nothing committed**. M1 is blocked pending owner sign-off on the revisions recorded here and the M0 baseline finding in §3.4.
**Spec of record:** `plans/fumadocs-master-blueprint-expanded.html` (read in full, 205 lines) — functional specification for layout, behavior, responsive states and component boundaries. Its CSS and `source()` strings are illustrative, not production code.
**Repo:** `REVREBEL/fumadocs`, worktree branch `fumadoc-components`.
**Review outcome:** M0 approved; M1 approval withheld until the architectural revisions below are accepted.

---

## 1. Review decisions — resolved

| Decision | Resolution (binding for implementation) |
|---|---|
| Canonical token strategy | **Rename canonical tokens to `--fd-*`**. `--ap-*` names survive only as temporary compatibility aliases during migration and are removed before M8. No canonical component may depend on `--ap-*` even indirectly once M1 closes. |
| Urban Cowboy components | **Relocate to the downstream application library.** Do not retain them as research fixtures in the canonical foundation. A preservation inventory (§3.5) gates removal. |
| Layout / list components | **Build reusable components where they establish consistent layout, styling or behavior** (e.g. `Grid`, linked/icon/description lists). **Use native MDX** for ordinary document elements (ordered/unordered/nested lists, blockquote, headings, inline code). |
| Upstream Fumadocs components | **Thin local adapters** in `components/presentation/` + `components/mdx.tsx` to establish consistent styling and one public component contract. Direct upstream imports remain an implementation detail of the adapter. |
| Generated source (D8) | **Approved.** `lib/component-registry.source.ts` is authoritative; blueprint `source()` strings are examples only. |
| Markdown generation (D9) | **Approved.** Native Fumadocs `.md`/llms routes and `MarkdownCopyButton`/`ViewOptionsPopover`; no DOM scraping. |

**Governing principle:** Fumadocs is the reusable foundation, not another application-specific component library. Dependencies flow downstream; the canonical foundation never imports application-specific components.

---

## 2. Target architecture

```
Fumadocs Foundation  (canonical, application-independent)
├── Design tokens          --fd-* semantic layer over verified Mux primitives
├── Shell & navigation     FumadocsShellProvider / Shell* / navbars
├── Documentation components  presentation/* + thin upstream adapters
├── Shared UI primitives   token-neutral actions/forms/data/overlays/status/layout
├── Component registry     families → components → variants → typed entries
└── Playground infra       gallery / demo frame / controls / source view

        │ inherits (versioned, one-way)
        ├──────────────► Admin Portal     inherited foundation + application components + application theme
        └──────────────► Urban Cowboy     inherited foundation + booking components + property theme
```

- Canonical source has **no** import of `components/urban-cowboy/*`, `AdminNav`, `AdminResourcePanel`, `DashboardPanelHost`, `PricingCard`, `SignOutButton`, or `--ap-*`/`--uc-*` application tokens.
- Downstream apps consume a **versioned foundation release** (§8); they add their own libraries locally and keep the native library selectable.
- Theme providers, portals and responsive behavior must be verified to respect the preview container (§6).

---

## 3. M0 — verified baseline findings

### 3.1 Environment
`npm ci` succeeded: 350 packages, 5 low-severity advisories (not introduced by this work). `node_modules` is gitignored. Installed versions resolve as declared: `fumadocs-core 16.19.7`, `fumadocs-ui` → **`@fumadocs/base-ui` 16.19.7**, `fumadocs-mdx 15.6.4`, `next 16.4.6`, `react 19.3.1`.

### 3.2 Installed upstream exports (verified against the installed package, not the historical snapshot)
The `fumadocs-ui` package has **no top-level `components/` directory**; modules are resolved through its `exports` map to `dist/components/*`. Verified exports:

| Module | Exports | Blueprint mapping |
|---|---|---|
| `components/banner` | `Banner` | banners |
| `components/callout` | `Callout`, `CalloutContainer`, `CalloutTitle`, `CalloutDescription`, `CalloutType` | **callouts — upstream module exists although the snapshot omitted it** |
| `components/type-table` | `TypeTable`, `TypeNode`, `ParameterNode` | tables (no `AutoTypeTable` in installed package — snapshot was historical) |
| `components/files` | `Files`, `Folder`, `File` | files |
| `components/github-info` | **`GithubInfo`**, `fetchRepositoryInfo`, `GithubInfoProps` | reference (blueprint's `GitHubInfo` spelling is wrong) |
| `components/image-zoom` | `ImageZoom`, `Lightbox`, `ImageZoomProps` | media |
| `components/inline-toc` | `InlineTOC`, `InlineTocProps` | reference |
| `components/codeblock` | `CodeBlock`, `Pre`, `CodeBlockTabs`, `CodeBlockTabsList`, `CodeBlockTabsTrigger`, `CodeBlockTab` | code |
| `components/dynamic-codeblock` | `DynamicCodeBlock` | code |
| `components/steps` | `Steps`, `Step` | steps |
| `components/tabs` | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `Tab` | tabs |
| `components/accordion` | `Accordions`, `Accordion` | accordion |
| `layouts/notebook/page` | `DocsPage`, `DocsBody`, `DocsTitle`, `DocsDescription`, `MarkdownCopyButton`, `ViewOptionsPopover`, **`PageBreadcrumb`**, `PageFooter`, `useDocsPage` | navigation (breadcrumbs), page templates |
| `mdx` | default `defaultMdxComponents`, `createRelativeLink` | typography/lists/code defaults |
| `provider/base`, `provider/next` | `RootProvider`, `useTheme` | theme/search dialog |

Consequences: drop `AutoTypeTable` from the plan; use `GithubInfo`; `PageBreadcrumb` supplies the Breadcrumbs family; TOC remains a `DocsPage`/`components/toc` slot rather than a new component.

### 3.3 Test baseline
`npm test`: **55 tests, 55 pass, 0 fail** (297 ms). Existing invariants for registry integrity, inventory split, state/source generation and navigation are green and must stay green through M2's migration.

### 3.4 Baseline defect (blocker to first production edit)
`npm run types:check` fails on one **pre-existing** error:

```
components/InventoryGallery.tsx(22,11): error TS2339:
Property 'push' does not exist on type 'readonly ComponentMetadata<unknown>[]'.
```

This is not caused by M0 (install-only). It must be fixed at the start of M1 and is the first permitted production edit, subject to owner approval.

### 3.5 Application-component preservation inventory (gate before any removal)
SHA-256 prefixes recorded at M0; verify again at M2 before relocation.

| File | Lines | SHA-256 (16) | Reference sites |
|---|---|---|---|
| `components/urban-cowboy/button.tsx` | 43 | `7ca54e06feb934a9` | `ComponentGallery.tsx:33,81–82,98–102`; `component-playground.tsx:57`; registry `component-registry.ts:48–50,314,399–402`; `content/docs/components/urban-cowboy.mdx:6` |
| `components/urban-cowboy/card.tsx` | 12 | `106601924981d9ea` | `ComponentGallery.tsx:34,174`; `component-playground.tsx:5,65` |
| `components/urban-cowboy/pill.tsx` | 24 | `8c91a8d728495cb9` | `ComponentGallery.tsx:35,107–109`; `component-playground.tsx:5,60–63` |
| `components/urban-cowboy/component-playground.tsx` | 83 | `bde353a10920255e` | standalone downstream demo |
| `components/PricingCard.tsx` | 34 | `1fa75cf313c4ca7d` | `ComponentGallery.tsx:12,268` |
| `components/AdminNav.tsx` | 104 | `d5be11b8ae7c0948` | application navigation data |
| `components/AdminResourcePanel.tsx` | 133 | `d228648b9f43de9f` | `DashboardPanelHost.tsx:4,26` |
| `components/DashboardPanelHost.tsx` | 39 | `6a3bb1aa3b1bff5d` | application dashboard host |
| `components/SignOutButton.tsx` | 12 | `f9bd574c4df37193` | application auth action |
| `components/navbars/TopNavbar.tsx` | 117 | `f48db6d5efb9171a` | duplicate preserved in `research/research_admin-portal_components_TopNavbar.tsx` (same hash) |
| `components/ComponentGallery.tsx` | 286 | `21a73092d4159ed7` | Urban Cowboy-branded canonical gallery |
| `lib/component-registry.data.ts` | 1648 | `ba79ae7a498c60a4` | `bookingButtonMetadata` at 1530–1609; three inventories at 102–128 |
| `research/research_admin-portal_components_Sidebar.tsx` | 123 | `5804ab00ba4d1f0e` | research fixture only |
| `content/docs/components/urban-cowboy.mdx` | 39 | `80139493159c5868` | canonical docs page for a downstream component |
| `content/docs/admin-portal/index.mdx` | 10 | `125ffa2f6cf2e2eb` | canonical docs page for downstream app |

**Preservation gate:** before relocation, copy each file byte-for-byte into the corresponding downstream application tree, re-point its imports, and record the destination path + new hash in a migration manifest. Only then remove/reclassify it in the canonical tree. No content is deleted without a recorded destination.

---

## 4. Blueprint scope and reconciliation

### 4.1 Terminology correction (review P1)
The blueprint defines **30 families**, not 30 registry entries. The plan no longer equates them:

| Concept | Definition | Count expectation |
|---|---|---|
| **Family** | Documentation grouping with shared examples, variants, API contract, source references and composition patterns. A family may contain several components. | 30 families (17 native docs + 13 primitives) |
| **Component** | An exported React component with a real `sourcePath` (e.g. Forms: `Form`, `FormField`, `FormLabel`, `FieldGroup`, `FieldDescription`, `FieldError`). | More than 30; determined per family |
| **Variant** | A facet value of a component (`facets.variants` / `sizes` / `modes` / `states`). | Many per component |
| **Registry entry** | Typed `ComponentDefinition` (metadata + `prepare` + runtime binding) backing a live demo. | One per *registered component*, not per family; composite family examples may be documented without their own entry |

Acceptance changes: replace "30 registry entries" with a **family→component→entry map** in docs; assert every registered entry's export exists and every family has a documentation page; do not force entries for pure MDX composition patterns.

### 4.2 Coverage matrix

Legend: **E** Existing (reuse as-is) · **R** Reuse existing source with new wiring · **X** Extend existing source · **B** Build new · **U** Verified upstream adapter · **D** Downstream-only — never in canonical.

#### Native documentation families

| Family | Disp. | Actual source / verified upstream | Gap & required action | Acceptance |
|---|---|---|---|---|
| shell | **X** | `components/fumadocs-shell/shell-primitives.tsx`, `config.ts`, `navigation.ts`, `types.ts`; `navbars/{TopNavbar,Sidebar,LogoPill}.tsx` | Provider/header/sidebar/mobile focus trap/collapse exist. Add `variant` (Full/Compact/Header only). Remove `ap` default scope and Urban Cowboy branding. Deployment/library pill stays wireframe/downstream-only. | 3 layout modes render; theme cycle; mobile focus trap; no downstream strings in canonical config |
| navigation | **X / R** | `navbars/*`; `fumadocs-ui/layouts/notebook/page` → `PageBreadcrumb`; `components/toc` slot | Menu/NavButton/GridButtons/Sidebar exist. `Breadcrumbs` via `PageBreadcrumb`; `TableOfContents` via layout slot; `ThemeSwitcher` via shell; `PageNavigation` = thin wrapper; `LibrarySwitcher` downstream-only. | aria-current/active ancestors; roving focus; nav model tests green |
| search | **U / B** | `navbars/SearchBar.tsx`, `app/api/search/route.ts`, `RootProvider`, `components/dialog/search-*` | Dialog + `⌘K` from installed provider (verify in browser). Add local `CopyButton`, `KeyboardShortcut`. | `⌘/Ctrl+K` open/Escape close, filter, no-result, copy feedback |
| typography | **X / R** | `primitives/typography.tsx`, `primitives/layout.tsx` (`Divider`), `components/mdx.tsx` default MDX | Heading/Text/Link/Code/Kbd exist; Blockquote stays native MDX. Rename `ap-*` styling to `fd-*`; fix `app/global.css` `--font-mono: var(--font-mono)` self-reference → `--font-jetbrains-mono`. | H1–H4 + inline + blockquote in MDX; computed Aeonik/JetBrains Mono |
| layout | **B / X** | `primitives/layout.tsx`, `components/FoundationsGallery.tsx`, `foundations.mdx` | `Container/Stack/Divider/Card/Surface` exist. **Build `Grid`** (consistent layout behavior); canonicalize gap tokens; keep 2/3-column collapse. | Stack/2/3 render; collapse at 760/420; tokens canonical |
| cards | **X** | `presentation/CardGrid.tsx`, `primitives/layout.tsx`, `primitives/FeatureCards.tsx` | `GridCard` is the titled/linked card (blueprint `Card.title` mismatch with local `Card` surface). Genericize `FeatureCards`; remove Urban Cowboy copy. | Static/linked semantics, hover/focus, 2/3 reflow, no app strings |
| lists | **B / R** | native MDX lists via `components/mdx.tsx` | Native `<ol>/<ul>/<dl>` for ordinary elements; **build** `LinkedList`, `IconList`, `DescriptionList` wrappers where linked-row/icon/description behavior is consistent. | Six variants with correct semantics; nested hierarchy; keyboard reachable |
| tables | **B / U** | none local; `components/type-table` verified (`TypeTable`, no `AutoTypeTable`) | Build recursive `PropertyTable`/`PropertyRow`/`PropertyExpander`; adapt `TypeTable`; `Table`/`ComparisonTable` from canonical layout primitives. | Recursion, expand-all, aria, defaults, required, horizontal scroll |
| code | **U / B** | `components/codeblock` (`CodeBlock`, `Pre`, `CodeBlockTabs*`), `components/dynamic-codeblock` | Add adapters in `mdx.tsx`; add `CodeTabs`; verify `createMDX()` rehype-code; copy exact active snippet. | Single/tabbed/terminal/highlighted/copied/long-line |
| banners | **U / X** | `components/banner` (`Banner`) | Adapter + `AnnouncementBanner`; upstream `id` persistence; portal-wide via shell config, page banners in content. | Dismiss/restore/linked/persisted |
| callouts | **X / U** | `presentation/Callout.tsx` + upstream `components/callout` | Choose one canonical implementation (recommend local wrapper over upstream primitives `CalloutContainer/Title/Description`); map Note/Tip/Information/Warning/Error onto 5 semantic intents; keep `variant` as canonical prop, accept MDX `type`. Avoid name collision in MDX. | Five variants, meaning without color |
| tabs | **E / U** | `presentation/Tabs.tsx`, upstream `components/tabs` | Local already has roving focus + Arrow/Home/End; keep local as canonical adapter. Code/platform tabs are compositions. | Keyboard + single panel |
| accordion | **E / U** | `presentation/Accordion.tsx`, upstream `components/accordion` | Keep local; `multiple`/`defaultOpen`/disabled tested. | Single/multiple/disabled/focus |
| steps | **E / U** | `presentation/Steps.tsx`, upstream `components/steps` | Keep local; nested content via children. | Ordered numbering + nested code |
| media | **U / B** | `components/image-zoom` (`ImageZoom`, `Lightbox`) | Adapter for MDX `img`; build `Figure`/`MediaEmbed`; zoom keyboard-dismissable and scoped. | Zoom/Escape/focus return/caption/responsive |
| files | **U / R** | `components/files` | Adapter into MDX/docs; `remarkMdxFiles` documented as optional. | Project/compact tree, folder disclosure |
| reference | **U / B** | `components/inline-toc`, `components/github-info` (`GithubInfo`) | Build `EndpointLabel`, `AnchorLink`; use verified `GithubInfo` spelling. | TOC links, repo link, method not color-only |

#### Shared UI primitives (token-neutral canonical foundation)

| Family | Disp. | Source | Gap & action | Acceptance |
|---|---|---|---|---|
| button | **X** | `primitives/actions.tsx` | Real variants exceed blueprint; alias sizes `sm/md/lg`; `ap-btn-*` → `fd-*`. | 7 variants + icon/disabled/loading, `aria-busy`, accessible name |
| data-table | **X** | `primitives/data-table.tsx` | Add sort/sortDir, filter, expandedRows/renderExpandedRow, `aria-sort`; keep `getKey`. | Sortable/filterable/expandable/combined + empty |
| badge | **X** | `primitives/status.tsx` | Add category variants (Status/Label/Version/Required/Deprecated); canonical tokens; keep aliases. | Text-not-color; deprecated style |
| input | **E** | `primitives/forms.tsx` | Native type passthrough covers blueprint variants; add demos/contract. | Empty/filled/focus/disabled/readonly/password |
| forms | **X** | `primitives/forms.tsx`, `FormFields.tsx` | Family has 6 components (§4.1); add `Form`/`FormLabel`/`FieldGroup`/`FieldDescription`/`FieldError` composition, `aria-describedby` wiring, validation + reset. | Required/email validation, focus, role=alert |
| textarea | **E** | `primitives/forms.tsx` | rows/resize/disabled via native + CSS. | Multiline, resize, disabled/readonly |
| select | **E** | `primitives/forms.tsx` | native `multiple`; add demo + group label. | Single/multiple, keyboard |
| checkbox | **X** | `primitives/forms.tsx` | Add `indeterminate` via ref effect. | Mixed state resolves definite |
| radio | **X** | `primitives/forms.tsx` | Add `RadioGroup` wrapper. | Mutual exclusion, arrow keys |
| switch | **E** | `primitives/forms.tsx` | `role=switch`/`aria-checked` present. | On/off/disabled |
| segmented-control | **E** | `primitives/segments.tsx` | Fieldset/legend + radios. | One active, arrow keys, disabled |
| modal | **X** | `primitives/overlays.tsx` | Add focus trap, Escape, focus return, optional scoped `container`; keep registry `render:false`. | Open/cancel/confirm/Escape; no body-level overlay in demo |
| drawer | **X** | `primitives/overlays.tsx` | Add `side` (left/right/mobile), focus trap/Escape. | All three placements, scoped |

#### Infrastructure, templates and downstream boundary

| Item | Disp. | Source / action | Acceptance |
|---|---|---|---|
| ComponentGallery | **X** | `components/ComponentGallery.tsx` → registry-driven, canonical-only; remove Booking/Pricing/Urban Cowboy hero/footer and `ap mux-gallery-content`. | No downstream import; all families discoverable |
| ComponentPlayground / Demo / PropControls / SourceView / state | **X** | `components/ComponentPlayground.tsx`, `components/playground/*`, registry `.state/.source/.render` | Family tabs, variants, preview width, source disclosure, reset, no-result; generator authoritative |
| FoundationsGallery | **R** | `components/FoundationsGallery.tsx`, `foundations.mdx` | Canonical tokens only |
| `overview` / `architecture` / `inventory` / `playground` / 3 templates | **X/B** | `app/(home)/page.tsx` (stub), `content/docs/index.mdx`, `distribution.mdx`, `content/docs/inventories/*`, `app/guides/*` | Rewrite architecture to canonical/downstream + versioned distribution; complete navigation and source coverage |
| Urban Cowboy / Admin Portal components | **D** | §3.5 inventory → relocate to downstream | Canonical tree contains none; preservation manifest recorded |

### 4.3 Discrepancy register (updated)

| # | Blueprint vs source | Resolution |
|---|---|---|
| D1 | Canonical primitives use `--ap-*` | Rename to `--fd-*`; temporary `--ap-*` aliases only during migration, then removed. No canonical dependency on app tokens. |
| D2 | Downstream components embedded in canonical | Relocate with preservation gate (§3.5); no fixtures retained. |
| D3 | `GitHubInfo` | Installed export is `GithubInfo`; blueprint typo documented. |
| D4 | Callout `type` + 5 intents vs local `variant` + 4 | Extend local to 5 semantic intents; `variant` canonical, `type` accepted in MDX. Installed upstream *does* have a callout module. |
| D5 | `Card.title` vs local `Card` surface | `GridCard`/`CardGrid` are the titled cards; `Card` semantics unchanged. |
| D6 | Size/category/table capabilities differ | Alias sizes; add Badge categories; extend DataTable per §4.2. |
| D7 | Modal/Drawer Escape/focus/`side` | Implement in `overlays.tsx`; keep `render:false` gallery examples. |
| D8 | Illustrative `source()` strings | **Approved:** registry generator authoritative. |
| D9 | DOM-scraping `pageMarkdown()` | **Approved:** native Fumadocs markdown routes. |
| D10 | Deployment/library switcher | Wireframe/downstream demo only; never in canonical shell config. |
| D11 | Wireframe CSS | Canonical Mux-derived tokens only. |
| D12 | "30 registry entries" | **Revised:** 30 families; entries are per registered component (§4.1). |
| D13 | Upstream availability | M0 verified installed exports (§3.2); `AutoTypeTable` absent; adapters required. |
| D14 | `Breadcrumbs`/`TableOfContents` components | `PageBreadcrumb` + `DocsPage` toc slot; wrappers only where composition needs them. |
| D15 | Shell Compact/Header-only variants | Add layout modes to shell primitives. |
| D16 | Container queries | Add scoped `@container` demo frame with provider/overlay verification. |
| D17 | Baseline typecheck | Pre-existing `InventoryGallery.tsx:22` error; fix at start of M1. |
| D18 | Family/component conflation | Explicit family→component→variant→entry map and public exports (§7). |

---

## 5. Versioned downstream distribution (replaces "copy the foundation")

The prior `distribution.mdx` "Stage 3 / Stage 6 controlled copy" model is superseded. Required mechanism:

1. **Versioned artifact:** publish the canonical foundation as a versioned package or generated release artifact with `CHANGELOG`, pinned peer dependencies and integrity hashes. Semantic versioning; breaking token/component changes bump major/minor.
2. **One-way consumption:** `/admin-app` and `/docs-app` depend on `fumadocs-foundation@<version>`; they never edit canonical source. Application libraries and themes live in those repos.
3. **Controlled upgrades:** upgrades arrive via a generated PR per downstream app; a drift-check script compares installed hashes to the release manifest; manual edits are flagged.
4. **Native library stays selectable** in each downstream deployment (§2).
5. **Exit criteria for M8:** release tag + changelog + integrity manifest; upgrade dry-run succeeds in both downstream apps with zero drift; rollback path documented.

---

## 6. Demo isolation — strengthened

CSS containment alone is not sufficient. M3 must verify each of these in a browser:

1. **Frame:** `FdDemoFrame` with `data-fd-demo`, `data-scope`, `container-type: inline-size`, `contain: layout paint style`; all demo CSS and tokens keyed to the frame.
2. **Tokens:** `--fd-demo-*` map to canonical `--fd-*`; downstream `--ap-*`/`--uc-*` only under `[data-scope="ap"|"guest"]`.
3. **Theme:** demo theme writes `data-theme` on the frame; `RootProvider`/shell theme untouched. Verify no flash or global class mutation.
4. **Portals/overlays:** verify upstream `Lightbox`, dialogs, popovers, tooltips and search dialogs either render inside the frame or are explicitly excluded from demos. If any portal targets `document.body`, add an optional container/portal-target prop in the adapter; do not rely on CSS to contain a body portal.
5. **Providers:** confirm demos needing `useTheme`, tree/page-tree or search context either inherit the real providers safely or receive local stub providers; no demo may throw outside its frame.
6. **Responsive:** container queries at 768/440/375 reflow only the frame; portal media queries remain independent.
7. **State:** one selected component + one example; immutable `PlaygroundState`; reset restores seeds; no module-level mutable demo state.
8. **Full-width galleries:** reuse `DocsPage full` / `fd-shell-gallery-page` to suppress TOC/breadcrumb/footer without removing the global shell.

---

## 7. Public exports and generated-source validation

### 7.1 Public surface (new at M2)
- **Public barrels:** `components/fumadocs-shell/index.ts` (add explicit exports for `FumadocsShellProvider`, `ShellContainer`, `ShellHeader`, `ShellSidebar`, `defineFumadocsShellConfig`, config types), `components/navbars/index.ts`, `components/presentation/index.ts`, `components/primitives/index.ts`, `components/playground/index.ts`, `lib/component-registry.ts`, `styles/index.css`.
- **Internal:** implementation files that must not be imported by downstream apps (`shell-primitives.tsx` internals, registry `.data/.define/.render/.state/.source/.bindings`, gallery composition components, per-component CSS partials). Mark with a `_internal` segment or document in the barrel header; enforce with a lint rule/grep gate.
- **Family page** documents which components are public and which are MDX patterns.

### 7.2 Generated source validation (extends D8)
Beyond syntax, the generator/tests must validate:
- **Imports:** every generated usage example resolves its import path to the public barrel; no deep internal import.
- **Exported names:** `<ExportName>` matches a real export in `sourcePath` (already covered by registry test; extend to adapters).
- **Prop types:** values conform to `propSchema` control kinds and typed option values; no function values; required props present.
- **Providers:** examples requiring `FumadocsShellProvider`, theme or tree context declare that dependency in metadata so the docs page can wrap them; the generator emits the provider import/usage or a documented note.
- **Round-trip:** serialization stable, no `[object Object]`, stable keys, `(edited)` correctness, parseable JSX.

---

## 8. Revised milestones with acceptance gates

Browser-level checks are attached to every implementation milestone; they are manual checklists until a browser runner is approved (adding Playwright is a dependency decision, not assumed).

| M | Scope | Additional acceptance gate |
|---|---|---|
| **M0** ✅ | Baseline verification: install, installed exports, test baseline, preservation inventory | **Complete:** 55/55 tests pass; exports verified (§3.2); inventory hashed (§3.5); one pre-existing typecheck error recorded (§3.4) |
| **M1** | Canonical tokens (`--fd-*` rename + temporary aliases) and scope; fix baseline typecheck error | No canonical dependency on application tokens (alias removal plan dated); browser check light/dark/system + both deployment scopes; typecheck green |
| **M2** | Registry & inventory: family/component distinction, public exports, downstream relocation with preservation manifest | Family→component→entry map published; every registered export exists; no downstream component/import in canonical; browser check gallery grouping and navigation |
| **M3** | Playground infrastructure & demo isolation | Browser-verified preview widths 768/375; portals/overlays/theme/providers respect frame; source view copy/reset; no global state leaks |
| **M4** | Native documentation components & upstream adapters | Component-level browser + accessibility tests (keyboard, aria, focus) for each family; adapter exports verified at runtime |
| **M5** | Shared UI primitives | Component-level browser + accessibility tests; DataTable sort/filter/expand, overlay focus containment, indeterminate, RadioGroup |
| **M6** | Templates and documentation | Complete navigation (all 30 families + templates) and source coverage; browser walkthrough of every page and generated snippet |
| **M7** | Integrated verification | Regression (55+ tests), accessibility sweep, responsive 1250/1000/760/420, distribution readiness review |
| **M8** | Downstream distribution | Versioned releases + controlled upgrades; drift check and upgrade dry-run in both downstream apps (§5) |

**Critical path:** `M0 → M1 → M2 → M3 → {M4 ∥ M5} → M6 → M7 → M8`. M4 and M5 are parallelizable after M3. M2 gates M6; M1 gates M2; M7 gates M8.

---

## 9. Acceptance test plan (updated)
- **Terminology:** family/component/variant/entry map exists; 30 family pages; entries per registered component, no forced entries for MDX patterns.
- **Exports:** public barrels resolve; internal files not imported downstream; grep gate on canonical tree.
- **Tokens:** no `--ap-*`/`--uc-*` in canonical components after migration window; browser computed-style audit.
- **Upstream adapters:** each adapter re-exports a verified installed export; `GithubInfo`, no `AutoTypeTable`.
- **Registry/inventory:** serializable metadata, real source paths/exports, no downstream inventory; baseline 55 tests plus new family/isolation tests.
- **Source integrity:** syntax + imports + exported names + prop types + provider requirements (§7.2).
- **Isolation:** browser verification of frame, theme, portals, overlays, providers, container queries.
- **Behavior/a11y:** all blueprint interaction states, keyboard maps, focus containment, reduced motion.
- **Distribution:** versioned release, changelog, integrity manifest, drift check, upgrade dry-run.
- **Build:** `npm run types:check && npm test && npm run lint && npm run build`.

---

## 10. Approval status

| Item | Decision |
|---|---|
| Blueprint as specification of record | Approved |
| Reuse-first implementation strategy | Approved |
| Existing source generator (D8) | Approved |
| Native Markdown routes (D9) | Approved |
| Canonical/downstream separation | Approved |
| Milestone structure | Approved with revisions (§8) |
| M0 execution | **Approved — executed; findings in §3** |
| M1 implementation | **Pending** owner sign-off on §1 revisions, §3.4 defect fix, and §5 distribution model |

---

## Appendix — Evidence
- Spec: `plans/fumadocs-master-blueprint-expanded.html` (lines 1–205, read in full).
- M0 commands: `npm ci`; `npm test` (55/55); `npm run types:check` (1 pre-existing failure); package export-map and `dist/components/*.d.ts` inspection; `shasum -a 256` + `grep` preservation inventory.
- Source: `lib/component-registry*.ts`, `components/fumadocs-shell/*`, `components/navbars/*`, `components/presentation/*`, `components/primitives/*`, `components/playground/*`, `components/{ComponentGallery,ComponentPlayground,FoundationsGallery,InventoryGallery}.tsx`.
- App/styles: `app/layout.tsx`, `app/global.css`, `app/docs/*`, `app/guides/*`, `app/api/search/route.ts`, `app/(home)/page.tsx`, `next.config.mjs`, `styles/*`, `styles/DESIGN.md`.
- Tests: `tests/{component-registry,playground,navigation}.test.mjs`.
- Upstream snapshot: `/Users/garystringham/.agents/skills/fumadocs/references/upstream-documentation/` (commit `7a777226…`), used only after installed-export verification in §3.2.
