import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 py-16 px-6 text-center max-w-4xl mx-auto">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-fd-primary/10 text-fd-primary border border-fd-primary/20 mb-6">
        <span>REVREBEL Design System</span>
        <span>•</span>
        <span>Fumadocs M6 Release</span>
      </div>

      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-fd-foreground mb-6">
        Complete Documentation Model & UI Primitives
      </h1>

      <p className="text-lg text-fd-muted-foreground mb-10 max-w-2xl">
        Explore 30 documentation and shared UI component families, canonical
        token foundations, and accessible model page templates.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
        <Link
          href="/docs"
          className="inline-flex items-center justify-center font-medium rounded-lg px-6 py-3 text-base bg-fd-primary text-fd-primary-foreground hover:bg-fd-primary/90 transition-colors shadow-sm"
        >
          Explore Documentation
        </Link>
        <Link
          href="/docs/inventories/families"
          className="inline-flex items-center justify-center font-medium rounded-lg px-6 py-3 text-base border border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-accent hover:text-fd-accent-foreground transition-colors"
        >
          30-Family Matrix
        </Link>
        <Link
          href="/docs/components"
          className="inline-flex items-center justify-center font-medium rounded-lg px-6 py-3 text-base bg-fd-secondary text-fd-secondary-foreground hover:bg-fd-secondary/80 transition-colors"
        >
          Component Catalog
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
        <div className="p-6 rounded-2xl border border-fd-border bg-fd-card/50">
          <h3 className="font-bold text-lg mb-2 text-fd-foreground">
            17 Native Families
          </h3>
          <p className="text-sm text-fd-muted-foreground mb-4">
            Shells, navigation, typography, code blocks, tables, callouts, tabs,
            and media.
          </p>
          <Link
            href="/docs/design-system/presentation/shell"
            className="text-sm font-semibold text-fd-primary hover:underline"
          >
            View Presentation →
          </Link>
        </div>

        <div className="p-6 rounded-2xl border border-fd-border bg-fd-card/50">
          <h3 className="font-bold text-lg mb-2 text-fd-foreground">
            13 UI Primitives
          </h3>
          <p className="text-sm text-fd-muted-foreground mb-4">
            Buttons, DataTables, forms, inputs, modals, drawers, switches, and
            overlays.
          </p>
          <Link
            href="/docs/design-system/primitives/button"
            className="text-sm font-semibold text-fd-primary hover:underline"
          >
            View Primitives →
          </Link>
        </div>

        <div className="p-6 rounded-2xl border border-fd-border bg-fd-card/50">
          <h3 className="font-bold text-lg mb-2 text-fd-foreground">
            Model Templates
          </h3>
          <p className="text-sm text-fd-muted-foreground mb-4">
            Standardized page templates for product landing pages, guides, and
            API specs.
          </p>
          <Link
            href="/docs/templates/landing"
            className="text-sm font-semibold text-fd-primary hover:underline"
          >
            View Templates →
          </Link>
        </div>
      </div>
    </div>
  );
}
