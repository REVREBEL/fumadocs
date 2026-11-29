import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import {
  SidebarCollapseTrigger,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "fumadocs-ui/layouts/notebook/slots/sidebar";
import {
  MuxDocsContainer,
  MuxDocsHeader,
  MuxDocsSidebar,
} from "@/components/MuxDocsChrome";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";

export default function Layout({ children }: LayoutProps<"/docs">) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      {...baseOptions()}
      nav={{ ...baseOptions().nav, mode: "top" }}
      slots={{
        container: MuxDocsContainer,
        header: MuxDocsHeader,
        sidebar: {
          provider: SidebarProvider,
          root: MuxDocsSidebar,
          trigger: SidebarTrigger,
          collapseTrigger: SidebarCollapseTrigger,
          useSidebar,
        },
      }}
      searchToggle={{ enabled: true, full: { className: "md:!max-w-2xl" } }}
      tabMode="sidebar"
      sidebar={{ collapsible: true, defaultOpenLevel: 2 }}
      containerProps={{ className: "mux-docs-container" }}
    >
      {children}
    </DocsLayout>
  );
}
