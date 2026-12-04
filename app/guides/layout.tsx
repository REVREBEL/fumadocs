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
import { guidesShellConfig } from "./shell.config";
import {
  DocsShellContainer,
  DocsShellHeader,
  DocsShellSidebar,
} from "./shell-instance";

export default function Layout({ children }: LayoutProps<"/guides">) {
  return (
    <FumadocsShellProvider config={guidesShellConfig}>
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
        searchToggle={{ enabled: false }}
        sidebar={{ collapsible: true, defaultOpenLevel: 1 }}
        containerProps={{ className: "fd-shell-container" }}
      >
        {children}
      </DocsLayout>
    </FumadocsShellProvider>
  );
}
