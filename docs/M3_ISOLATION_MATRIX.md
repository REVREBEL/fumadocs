# Fumadocs M3 — Playground Infrastructure & Scoped Demo Isolation Matrix

**Milestone:** FUM-3 (M3)  
**Pull Request:** [REVREBEL/fumadocs#22](https://github.com/REVREBEL/fumadocs/pull/22)  
**Branch:** `feature/fum-3`  
**Reviews Addressed:** GitHub Review `#6205541743` and Review `#6205809349`

---

## 1. Executive Summary & Verification Suite

All review criteria from `#6205809349` have been implemented and verified with 86 automated browser/runtime tests, zero TypeScript errors, zero Biome lint errors, and 124/124 statically generated pages.

| Check                        | Target / Contract                                                      | Status   | Evidence                                       |
| ---------------------------- | ---------------------------------------------------------------------- | -------- | ---------------------------------------------- |
| **TypeScript / Type Safety** | `SerializableValue` contracts on all registry definitions & bindings   | **PASS** | `next typegen && tsc --noEmit` exits 0         |
| **Test Runner**              | 86 automated unit, registry, CSS, and Puppeteer browser tests          | **PASS** | 86/86 passed in `node --test tests/*.test.mjs` |
| **Lint / Formatting**        | Biome check & formatting on all files                                  | **PASS** | `npm run lint:summary` 0 errors                |
| **Production Build**         | Static generation of 124 routes including all 30 component playgrounds | **PASS** | `npm run build` exits 0                        |

---

## 2. Detailed M3 Isolation Matrix

```
┌────────────────────────────────────────────────────────────────────────┐
│                        Global Documentation Shell                      │
│ [data-theme="light|dark|system"] (RootProvider / documentElement)      │
│                                                                        │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │              FdDemoFrame [data-fd-demo="true"]                 │   │
│   │  container-type: inline-size; contain: layout paint style;     │   │
│   │  [data-theme="light|dark|system"] [data-scope="ap|fd"]         │   │
│   │                                                                │   │
│   │    • Scoped theme tokens (--fd-bg-*, --fd-text-*, --ap-*)      │   │
│   │    • Isolated Playback / Preview DOM & Overlays                │   │
│   │    • Container Query Reflow (768px, 440px, 375px)              │   │
│   │    • PlaygroundOverlayContext (portalTarget, onClose)          │   │
│   │    • Coordinated Tab Focus Trap & Multi-Frame Escape Stack     │   │
│   └────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Registry Type Safety & Contracts

- **Serializable Values Enforced**: `SerializableValue = string | number | boolean | null | undefined | SerializableValue[] | { [key: string]: SerializableValue }`.
- **Runtime Interfaces**: `ComponentDefinition`, `ComponentRuntime`, `RuntimeBinding`, `prepareComponentState`, `prepareOverlay`, `prepareSteps`, `prepareCardGrid`, and `prepareDataTable` strictly enforce `Record<string, SerializableValue>`.
- **Callback Separation**: Interactive handlers (`onClose`, `portalTarget`) are passed via `PlaygroundOverlayContext` rather than polluting serialized registry state. Any attempt to pass function values into `values` is rejected at compile time and validated by `tests/playground.test.mjs`.

### 2.2 Overlay Isolation, Focus Management & Escape Dispatching

- **Portal Targeting**: `Modal` and `Drawer` consume `PlaygroundOverlayContext.portalTarget` as default container, rendering portal DOM directly inside the active `FdDemoFrame` (`frame.contains(overlay) === true`) without leaking into `document.body`.
- **Focus Management**:
  - Automatically captures previous active element (`previousActiveElement = document.activeElement`).
  - Sets initial focus to the overlay container (`tabIndex={-1}`) upon opening.
  - Tab / Shift+Tab keyboard navigation wraps cyclically within the overlay focusable elements (`button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])`), excluding nested overlay focusables.
  - Restores focus to the triggering element upon dismissal.
- **Coordinated Escape Dispatching**:
  - Global capture-phase keydown listener inspects `document.activeElement` for the closest `.ap-overlay` and `[data-fd-demo]` scope.
  - Escape closes only the topmost overlay within the active frame, preventing cross-frame or stacked overlay cascade dismissals.

### 2.3 Scoped Theme & Token Isolation

- **Frame-level Theme Switching**: Toggling demo theme modifies `data-theme` on `[data-fd-demo]` only. `RootProvider`, `localStorage`, and `document.documentElement.classList` are never mutated.
- **Two Independent Frames**: Multiple `FdDemoFrame` instances on the same page can have contrasting themes (e.g., Frame 1 `light`, Frame 2 `dark`) with zero CSS variable cross-talk.
- **Negative Controls**: Computed style checks confirm host shell background and foreground tokens remain unchanged when preview theme toggles.

### 2.4 Responsive Layout & Container Queries

- **Inline Size Containment**: `container-type: inline-size` on `.fd-demo-frame` and `[data-fd-demo]`.
- **Container Query Rules**:
  - `768px`: 3-column `CardGrid` reflows to 2 columns (`repeat(2, minmax(0, 1fr))`); `Tabs` list wraps.
  - `440px`: `CardGrid` collapses to 1 column (`minmax(0, 1fr)`); `ButtonGroup` switches to column layout; `Modal` / `Drawer` width adapts with padding.
  - `375px`: Frame padding reduces to `var(--fd-space-2)`; modal footers stack vertically; data tables enable smooth horizontal scroll containment.
- **Zero Page Overflow**: Live width switching (`440px`, `375px`) updates frame container width while page-level `scrollWidth === clientWidth`.

### 2.5 Authoritative Source Generation

- **Real Export Names & Public Barrels**: Generated snippets import from `@/components/primitives`, `@/components/presentation`, or `@/components/patterns`.
- **No Functions or `[object Object]`**: Collections generate valid JSX children with stable keys.
- **Clipboard Error Handling**: `SourceView` catches clipboard exceptions, displaying "Failed to copy" feedback with proper timer teardown (`clearTimeout`).

---

## 3. Provider & Portal Upstream Audit

| Component / Utility   | Upstream Portal Strategy                  | M3 Handling / Scope                                 | M4/M5 Status |
| --------------------- | ----------------------------------------- | --------------------------------------------------- | ------------ |
| `Modal`               | `PlaygroundOverlayContext.portalTarget`   | Directly portaled into `FdDemoFrame` container      | Complete     |
| `Drawer`              | `PlaygroundOverlayContext.portalTarget`   | Directly portaled into `FdDemoFrame` container      | Complete     |
| `Popover` / `Tooltip` | Absolute within container / scoped anchor | Contained within inline frame                       | Supported    |
| `Lightbox`            | Upstream body portal                      | Excluded from inline auto-render; documented        | Gated on M4  |
| `SearchDialog`        | Fumadocs global search                    | Documented global host requirement; stubbed in demo | Gated on M5  |

---

## 4. Test Execution Summary

```
✔ all 15 original entries remain registered in the canonical registry (4.18ms)
✔ every registry entry points to a real exported component (2.87ms)
✔ required implementation callbacks are declared in the schema (0.50ms)
✔ accordion examples open real items and expose the disabled state (0.42ms)
✔ every entry belongs to exactly one canonical inventory (0.92ms)
✔ metadata and demo definitions are fully serializable (2.33ms)
✔ compatibility fields consumed by ComponentPlayground are present (0.51ms)
✔ typed select options keep their real value types (0.54ms)
✔ prop defaults match their control kind (0.63ms)
✔ variants, sizes, modes and states are distinct metadata concepts (1.11ms)
✔ Modal and Drawer carry real named examples (0.38ms)
✔ overlay examples are not auto-rendered in the example gallery (0.31ms)
✔ value coercers preserve typed values and reject wrong types (0.56ms)
✔ defineComponent keeps typed runtime without erasing props (2.24ms)
✔ renderer merges serializable config with live overrides through an injected binding (0.92ms)
✔ both render paths attach stable React keys to multi-instance examples (1.30ms)
✔ every demo-editable prop is declared in the prop schema (0.78ms)
✔ structured collection controls describe editable Steps and CardGrid values (0.40ms)
✔ Input declares its accessible name and editable prefix and suffix (0.24ms)
✔ single-layout demos render a bare instance and example preview overrides apply (0.51ms)
✔ utility rules style only their named class in .ap and [data-portal=ap] scopes (9.6s)
✔ standalone .ap and [data-portal=ap] elements style their own ap-btn (3.44ms)
✔ derived semantic tokens recompute in root dark and nested .fd.dark scopes (26.7ms)
✔ canonical fd shell ignores --ap-* overrides while legacy ap shell honors them (17.1ms)
✔ M2 inventory galleries group all registered entries and navigate to each playground (37.2s)
✔ FdDemoFrame renders data-fd-demo, data-scope, container-type, and CSS containment (1.19s)
✔ responsive frame width selection reflows inside frame without shell layout change (1.25s)
✔ local frame theme switches without mutating document class or shell theme (1.22s)
✔ interactive controls, example selection, reset and source copy feedback work (1.47s)
✔ local frame theme scopes descendant tokens and preserves host shell theme (1.26s)
✔ live Modal and Drawer playgrounds support interactive toggle, containment, focus management and Escape dismissal (2.35s)
✔ two independent FdDemoFrame scopes on the same page isolate tokens without leaking (3.06ms)
✔ container queries apply scoped reflow inside FdDemoFrame at responsive widths (1.21s)
✔ SerializableValue contracts enforce serializable data and reject callbacks (0.74ms)
✔ FdDemoFrame is exported through the playground barrel with typed contract (0.79ms)
✔ Overlay components implement portal targeting, PlaygroundOverlayContext and LIFO escape stack (0.50ms)
✔ SourceView implements timer management and copy error feedback (0.31ms)
✔ canonical token values live only under --fd-* (2.17ms)
✔ --ap-* aliases point to canonical tokens, never the reverse (1.71ms)
✔ base scope selectors cover both canonical fd and downstream ap (0.37ms)
✔ utility scopes target named classes in both ap and fd scopes (0.39ms)
✔ dark scopes cascade for both portal scopes (0.34ms)
✔ shell theme splits canonical fd and legacy ap override paths (0.45ms)
✔ dark scopes recompute derived semantic aliases (0.86ms)

Total: 86 passed, 0 failed, 0 skipped.
```
