"use client";

import type { SidebarProps as FumadocsSidebarProps } from "fumadocs-ui/layouts/notebook/slots/sidebar";
import type { ComponentProps } from "react";
import {
  ShellContainer,
  ShellHeader,
  ShellSidebar,
} from "@/components/fumadocs-shell/shell-primitives";

export function DocsShellContainer(props: ComponentProps<"div">) {
  return <ShellContainer {...props} />;
}

export function DocsShellHeader(props: ComponentProps<"header">) {
  return <ShellHeader {...props} />;
}

export function DocsShellSidebar(props: FumadocsSidebarProps) {
  return <ShellSidebar {...props} />;
}
