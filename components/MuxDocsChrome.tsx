"use client";

import { usePathname } from "fumadocs-core/framework";
import { useTreeContext } from "fumadocs-ui/contexts/tree";
import { useNotebookLayout } from "fumadocs-ui/layouts/notebook";
import type { Sidebar as FumadocsSidebar } from "fumadocs-ui/layouts/notebook/slots/sidebar";
import type { ComponentProps } from "react";
import {
  treeToNavContexts,
  treeToQuickLinks,
  treeToSections,
} from "@/lib/navigation";
import { MenuIcon, Sidebar } from "./navbars";

export function MuxDocsHeader(_props: ComponentProps<"header">) {
  const { slots } = useNotebookLayout();
  const { full } = useTreeContext();
  const pathname = usePathname();
  const Search = slots.searchTrigger && slots.searchTrigger.full;
  const ThemeSwitch = slots.themeSwitch;
  const contexts = treeToNavContexts(full);

  return (
    <header className="mux-docs-header">
      <div className="mux-docs-mobile-trigger">
        <button
          type="button"
          className="mux-docs-nav-toggle"
          aria-label="Toggle navigation"
          aria-controls="ap-sidebar-slot"
          onClick={() => document.getElementById("ap-nav-toggle")?.click()}
        >
          <MenuIcon width="20" height="20" />
        </button>
      </div>
      <a
        className="mux-docs-brand"
        href="/docs"
        aria-label="Urban Cowboy documentation"
      >
        Urban Cowboy
      </a>
      <div className="mux-docs-search">
        {Search ? <Search hideIfDisabled className="w-full" /> : null}
      </div>
      <nav className="mux-docs-header-links" aria-label="Primary navigation">
        <a
          href="/docs"
          aria-current={pathname === "/docs" ? "page" : undefined}
        >
          DOCS
        </a>
        {contexts.map((context) => {
          const active =
            pathname === context.href ||
            pathname.startsWith(`${context.href}/`);
          return (
            <a
              key={context.href}
              href={context.href}
              className={active ? "is-active" : undefined}
              aria-current={active ? "page" : undefined}
            >
              {context.label.toUpperCase()}
            </a>
          );
        })}
      </nav>
      <div className="mux-docs-theme">
        {ThemeSwitch ? <ThemeSwitch /> : null}
      </div>
    </header>
  );
}

export function MuxDocsSidebar(_props: ComponentProps<typeof FumadocsSidebar>) {
  const pathname = usePathname();
  const { full } = useTreeContext();
  const sections = treeToSections(full).filter(
    (section) => section.items.length > 0,
  );
  const quickLinks = treeToQuickLinks(full);

  return (
    <div id="ap-sidebar-slot" className="mux-docs-sidebar-slot">
      <Sidebar
        sections={sections}
        quickLinks={quickLinks}
        activeHref={pathname}
        className="mux-docs-sidebar"
      />
    </div>
  );
}

export function MuxDocsContainer(props: ComponentProps<"div">) {
  const { children, ...rest } = props;
  return (
    <div
      {...rest}
      className={`ap mux-docs-layout ${props.className ?? ""}`}
      data-portal="ap"
    >
      <input
        type="checkbox"
        id="ap-nav-toggle"
        className="ap-nav-checkbox"
        aria-label="Show navigation"
      />
      {children}
    </div>
  );
}
