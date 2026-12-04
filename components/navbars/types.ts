import type { ReactNode } from "react";
import type {
  ShellNavGroup,
  ShellNavNode,
  ShellNavSection,
} from "@/components/fumadocs-shell";

export type TopNavItem = { value: string; label: string; icon?: ReactNode };
export type TopNavAction = {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
};
export type SidebarLink = {
  id?: string;
  value?: string;
  label: string;
  href: string;
  icon?: string | ReactNode;
  external?: boolean;
  ariaLabel?: string;
  disabled?: boolean;
};
export type SidebarNode = ShellNavNode;
export type SidebarGroup = ShellNavGroup;
export type SidebarSection = ShellNavSection;
