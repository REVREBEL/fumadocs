import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { baseOptions } from '@/lib/layout.shared';
import { MuxDocsContainer, MuxDocsHeader, MuxDocsSidebar } from '@/components/MuxDocsChrome';
import { SidebarProvider, SidebarTrigger, SidebarCollapseTrigger, useSidebar } from 'fumadocs-ui/layouts/notebook/slots/sidebar';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      {...baseOptions()}
      nav={{ ...baseOptions().nav, mode: 'top' }}
      slots={{ container: MuxDocsContainer, header: MuxDocsHeader, sidebar: { provider: SidebarProvider, root: MuxDocsSidebar, trigger: SidebarTrigger, collapseTrigger: SidebarCollapseTrigger, useSidebar } }}
      searchToggle={{ enabled: true, full: { className: 'md:!max-w-2xl' } }}
      tabMode="sidebar"
      sidebar={{ collapsible: false, defaultOpenLevel: 1 }}
      containerProps={{ className: 'mux-docs-container' }}
    >
      {children}
    </DocsLayout>
  );
}
