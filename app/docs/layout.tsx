import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import {
  SidebarCollapseTrigger,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "fumadocs-ui/layouts/notebook/slots/sidebar";
import { FumadocsShellProvider } from "@/components/fumadocs-shell/shell-primitives";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";
import { docsShellConfig } from "./shell.config";
import {
  DocsShellContainer,
  DocsShellHeader,
  DocsShellSidebar,
} from "./shell-instance";

export default function Layout({ children }: LayoutProps<"/docs">) {
  return (
    <FumadocsShellProvider config={docsShellConfig}>
      <DocsLayout
        tree={source.getPageTree()}
        {...baseOptions()}
        nav={{ ...baseOptions().nav, mode: "top" }}
        slots={{
          container: DocsShellContainer,
          header: DocsShellHeader,
          sidebar: {
            provider: SidebarProvider,
            root: DocsShellSidebar,
            trigger: SidebarTrigger,
            collapseTrigger: SidebarCollapseTrigger,
            useSidebar,
          },
        }}
        searchToggle={{ enabled: true, full: { className: "md:!max-w-2xl" } }}
        tabMode="sidebar"
        sidebar={{ collapsible: true, defaultOpenLevel: 2 }}
        containerProps={{ className: "fd-shell-container" }}
      >
        {children}
      </DocsLayout>
    </FumadocsShellProvider>
  );
}
