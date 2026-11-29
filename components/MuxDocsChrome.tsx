'use client';

import type { ComponentProps } from 'react';
import { useNotebookLayout } from 'fumadocs-ui/layouts/notebook';
import { usePathname } from 'fumadocs-core/framework';
import { Sidebar as FumadocsSidebar } from 'fumadocs-ui/layouts/notebook/slots/sidebar';
import { Sidebar } from './navbars';

const sections = [
  { title: 'GETTING STARTED', items: [{ label: 'Overview', href: '/docs' }, { label: 'Components', href: '/docs/components' }] },
  { title: 'COMPONENT REFERENCE', items: [
    { label: 'Actions', href: '/docs/components#actions' },
    { label: 'Forms', href: '/docs/components#forms' },
    { label: 'Layout', href: '/docs/components#layout' },
    { label: 'Typography', href: '/docs/components#typography' },
    { label: 'Status', href: '/docs/components#status' },
    { label: 'Navigation', href: '/docs/components#navigation' },
    { label: 'Pricing', href: '/docs/components#pricing' },
  ] },
];

export function MuxDocsHeader(_props: ComponentProps<'header'>) {
  const { slots } = useNotebookLayout();
  const Search = slots.searchTrigger && slots.searchTrigger.full;
  const ThemeSwitch = slots.themeSwitch;
  return (
    <header className="mux-docs-header">
      <a className="mux-docs-brand" href="/docs" aria-label="Urban Cowboy documentation">Urban Cowboy</a>
      <div className="mux-docs-search">{Search ? <Search hideIfDisabled className="w-full" /> : null}</div>
      <nav className="mux-docs-header-links" aria-label="Primary navigation">
        <a href="/docs">DOCS</a><a className="is-active" href="/docs/components">COMPONENTS</a>
      </nav>
      <div className="mux-docs-theme">{ThemeSwitch ? <ThemeSwitch /> : null}</div>
    </header>
  );
}

export function MuxDocsSidebar(_props: ComponentProps<typeof FumadocsSidebar>) {
  const pathname = usePathname();
  return <Sidebar sections={sections} quickLinks={[{ label: 'All documentation', href: '/docs' }]} activeHref={pathname === '/docs' ? '/docs' : pathname} className="mux-docs-sidebar" />;
}

export function MuxDocsContainer(props: ComponentProps<'div'>) {
  return <div {...props} className={`mux-docs-layout ${props.className ?? ''}`} />;
}
