import type { ReactNode } from "react";

export type TopNavItem = {
  value: string;
  label: string;
  icon?: ReactNode;
};

export type TopNavAction = {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
};

export type SidebarLink = {
  label: string;
  href: string;
  sourceHref?: string;
  icon?: ReactNode;
};

export type SidebarGroup = {
  type: "group";
  label: string;
  items: SidebarLink[];
  icon?: ReactNode;
};

export type SidebarDirectLink = SidebarLink & {
  type?: "link";
};

export type SidebarSection = {
  title: string;
  items: Array<SidebarGroup | SidebarDirectLink>;
};
