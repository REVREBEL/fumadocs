import type { ReactNode } from "react";

type TokenRow = {
  name: string;
  token: string;
  detail?: string;
};

const PRIMITIVES: TokenRow[] = [
  { name: "Olive Drafting", token: "--ap-color-canvas" },
  { name: "Snow Card", token: "--ap-color-surface" },
  { name: "Inkstone", token: "--ap-color-foreground" },
  { name: "Forge Dark", token: "--ap-color-charcoal" },
  { name: "Mist Surface", token: "--ap-color-mist" },
  { name: "Linen Border", token: "--ap-color-linen" },
  { name: "Steel", token: "--ap-color-steel" },
  { name: "Pewter", token: "--ap-color-pewter" },
  { name: "Graphite", token: "--ap-color-graphite" },
  { name: "Ember Orange", token: "--ap-color-ember" },
  { name: "Amber Signal", token: "--ap-color-amber" },
  { name: "Marigold Deep", token: "--ap-color-marigold" },
  { name: "Signal Blue", token: "--ap-color-signal-blue" },
  { name: "Link Blue", token: "--ap-color-link-blue" },
  { name: "Sprout Green", token: "--ap-color-sprout" },
  { name: "Blue Highlight", token: "--ap-color-blue-highlight" },
];

const SEMANTIC: TokenRow[] = [
  { name: "Application background", token: "--ap-bg-canvas" },
  { name: "Primary surface", token: "--ap-bg-surface" },
  { name: "Secondary surface", token: "--ap-bg-surface-subtle" },
  { name: "Dark surface", token: "--ap-bg-surface-dark" },
  { name: "Selected surface", token: "--ap-bg-selected" },
  { name: "Disabled surface", token: "--ap-bg-disabled" },
  { name: "Primary text", token: "--ap-text-primary" },
  { name: "Secondary text", token: "--ap-text-secondary" },
  { name: "Muted text", token: "--ap-text-muted" },
  { name: "Inverse text", token: "--ap-text-inverse" },
  { name: "Link text", token: "--ap-text-link" },
  { name: "Subtle border", token: "--ap-border-subtle" },
  { name: "Strong border", token: "--ap-border-strong" },
  { name: "Primary action", token: "--ap-action-primary" },
  { name: "Primary action text", token: "--ap-action-primary-text" },
  { name: "Emphasis action", token: "--ap-action-emphasis" },
  { name: "Emphasis action text", token: "--ap-action-emphasis-text" },
  { name: "Focus indicator", token: "--ap-focus" },
];

const STATUSES = [
  "success",
  "warning",
  "error",
  "info",
  "pending",
  "active",
  "inactive",
  "draft",
  "published",
  "archived",
  "processing",
  "disabled",
] as const;

const TYPE_ROLES: TokenRow[] = [
  { name: "Caption", token: "--ap-text-xs", detail: "12px" },
  { name: "Small body", token: "--ap-text-sm", detail: "14px" },
  { name: "Body", token: "--ap-text-base", detail: "16px" },
  { name: "Subheading", token: "--ap-text-md", detail: "18px" },
  { name: "Small heading", token: "--ap-text-lg", detail: "21px" },
  { name: "Heading", token: "--ap-text-xl", detail: "24px" },
  { name: "Large heading", token: "--ap-text-2xl", detail: "50px" },
  { name: "Display", token: "--ap-text-3xl", detail: "66px" },
];

const FONT_ROLES: TokenRow[] = [
  { name: "Interface", token: "--ap-font-sans" },
  { name: "Display", token: "--ap-font-display" },
  { name: "Monospaced", token: "--ap-font-mono" },
];

const SPACING = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const GRID_SPACING = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const RADII: TokenRow[] = [
  { name: "Small indicator", token: "--ap-radius-xs" },
  { name: "Compact utility", token: "--ap-radius-sm" },
  { name: "Small control", token: "--ap-radius-md" },
  { name: "Secondary card", token: "--ap-radius-lg" },
  { name: "Major card", token: "--ap-radius-card" },
  { name: "Pill", token: "--ap-radius-pill" },
  { name: "Full pill", token: "--ap-radius-full" },
];
const ELEVATION: TokenRow[] = [
  { name: "None", token: "--ap-shadow-none" },
  { name: "Subtle", token: "--ap-shadow-subtle" },
  { name: "XS", token: "--ap-shadow-xs" },
  { name: "SM", token: "--ap-shadow-sm" },
  { name: "MD", token: "--ap-shadow-md" },
  { name: "LG", token: "--ap-shadow-lg" },
];
const MOTION: TokenRow[] = [
  { name: "Fast", token: "--ap-duration-fast" },
  { name: "Base", token: "--ap-duration-base" },
  { name: "Slow", token: "--ap-duration-slow" },
  { name: "Ease out", token: "--ap-ease-out" },
  { name: "Ease in-out", token: "--ap-motion-ease-in-out" },
];
const LAYERS: TokenRow[] = [
  { name: "Content", token: "--ap-z-content" },
  { name: "Sticky", token: "--ap-z-sticky" },
  { name: "Header", token: "--ap-z-header" },
  { name: "Dropdown", token: "--ap-z-dropdown" },
  { name: "Popover", token: "--ap-z-popover" },
  { name: "Drawer", token: "--ap-z-drawer" },
  { name: "Modal", token: "--ap-z-modal" },
  { name: "Toast", token: "--ap-z-toast" },
  { name: "Tooltip", token: "--ap-z-tooltip" },
];
const DENSITY: TokenRow[] = [
  { name: "Compact control", token: "--ap-density-compact-control" },
  { name: "Standard control", token: "--ap-density-standard-control" },
  { name: "Spacious control", token: "--ap-density-spacious-control" },
  { name: "Compact row", token: "--ap-density-compact-row" },
  { name: "Standard row", token: "--ap-density-standard-row" },
  { name: "Spacious row", token: "--ap-density-spacious-row" },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="ap-foundation-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function ColorList({ rows }: { rows: TokenRow[] }) {
  return (
    <ul className="ap-foundation-list">
      {rows.map((row) => (
        <li key={row.token} className="ap-foundation-row">
          <span
            aria-hidden="true"
            className="ap-foundation-swatch"
            style={{ backgroundColor: `var(${row.token})` }}
          />
          <span className="ap-foundation-name">{row.name}</span>
          <code className="ap-foundation-code">{row.token}</code>
        </li>
      ))}
    </ul>
  );
}

function ValueList({ rows }: { rows: TokenRow[] }) {
  return (
    <ul className="ap-foundation-list">
      {rows.map((row) => (
        <li key={row.token} className="ap-foundation-row">
          <span className="ap-foundation-name">{row.name}</span>
          <code className="ap-foundation-code">{row.token}</code>
        </li>
      ))}
    </ul>
  );
}

function ThemePanel({ mode }: { mode: "light" | "dark" }) {
  return (
    <div
      className={
        mode === "dark"
          ? "ap dark ap-foundation-panel"
          : "ap ap-foundation-panel"
      }
    >
      <h4>{mode === "dark" ? "Dark mapping" : "Light mapping"}</h4>
      <Section title="Semantic colors">
        <ColorList rows={SEMANTIC} />
      </Section>
      <Section title="Status palette">
        <ul className="ap-foundation-status-list">
          {STATUSES.map((status) => (
            <li
              key={status}
              className="ap-foundation-status"
              style={{
                backgroundColor: `var(--ap-status-${status}-bg)`,
                color: `var(--ap-status-${status}-text)`,
                borderColor: `var(--ap-status-${status}-border)`,
              }}
            >
              {status}
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Actions">
        <div className="ap-foundation-actions">
          <button
            type="button"
            className="ap-foundation-action ap-foundation-action-primary"
          >
            Primary action
          </button>
          <button
            type="button"
            className="ap-foundation-action ap-foundation-action-emphasis"
          >
            Emphasis action
          </button>
        </div>
      </Section>
    </div>
  );
}

export function FoundationsGallery() {
  return (
    <div className="ap ap-foundation" data-portal="ap">
      <Section title="Primitive palette">
        <ColorList rows={PRIMITIVES} />
      </Section>
      <Section title="Type scale">
        <ul className="ap-foundation-list">
          {TYPE_ROLES.map((row) => (
            <li key={row.token} className="ap-foundation-row">
              <span className="ap-foundation-name">{row.name}</span>
              <span style={{ fontSize: `var(${row.token})` }}>Aa</span>
              <code className="ap-foundation-code">{row.detail}</code>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Font roles">
        <ul className="ap-foundation-list">
          {FONT_ROLES.map((row) => (
            <li key={row.token} className="ap-foundation-row">
              <span
                className="ap-foundation-name"
                style={{ fontFamily: `var(${row.token})` }}
              >
                {row.name}
              </span>
              <code className="ap-foundation-code">{row.token}</code>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Spacing — reference scale">
        <ul className="ap-foundation-list">
          {SPACING.map((step) => (
            <li key={`ref-${step}`} className="ap-foundation-row">
              <span className="ap-foundation-name">step {step}</span>
              <span
                aria-hidden="true"
                className="ap-foundation-space"
                style={{ width: `var(--ap-space-${step})` }}
              />
              <code className="ap-foundation-code">--ap-space-{step}</code>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Spacing — administrative 4px grid">
        <ul className="ap-foundation-list">
          {GRID_SPACING.map((step) => (
            <li key={`grid-${step}`} className="ap-foundation-row">
              <span className="ap-foundation-name">step {step}</span>
              <span
                aria-hidden="true"
                className="ap-foundation-space"
                style={{ width: `var(--ap-space-grid-${step})` }}
              />
              <code className="ap-foundation-code">--ap-space-grid-{step}</code>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Radii">
        <ul className="ap-foundation-list">
          {RADII.map((row) => (
            <li key={row.token} className="ap-foundation-row">
              <span
                aria-hidden="true"
                className="ap-foundation-radius"
                style={{ borderRadius: `var(${row.token})` }}
              />
              <span className="ap-foundation-name">{row.name}</span>
              <code className="ap-foundation-code">{row.token}</code>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Elevation">
        <ValueList rows={ELEVATION} />
      </Section>
      <Section title="Motion">
        <ValueList rows={MOTION} />
      </Section>
      <Section title="Stacking layers">
        <ValueList rows={LAYERS} />
      </Section>
      <Section title="Density">
        <ValueList rows={DENSITY} />
      </Section>
      <div className="ap-foundation-panels">
        <ThemePanel mode="light" />
        <ThemePanel mode="dark" />
      </div>
    </div>
  );
}
