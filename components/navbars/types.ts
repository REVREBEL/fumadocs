import type { ReactNode } from "react";
export type TopNavItem = { value: string; label: string; icon?: ReactNode };
export type TopNavAction = {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
};
export type SidebarLink = { label: string; href: string; icon?: ReactNode };
export type SidebarGroup = {
  type: "group";
  label: string;
  icon?: ReactNode;
  items: readonly SidebarLink[];
};
export type SidebarSection = {
  title: string;
  items: readonly (SidebarGroup | SidebarLink)[];
};
