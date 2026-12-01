import type { StaticImageData } from "next/image";

export type FumadocsShellLogo =
  | StaticImageData
  | string
  | {
      src: string;
      width: number;
      height: number;
      alt?: string;
    };

export type FumadocsShellAction = {
  id: string;
  label: string;
  href: string;
  icon?: string;
  variant?: "default" | "primary";
  external?: boolean;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  disabled?: boolean;
};

export type FumadocsShellLink = {
  id?: string;
  label: string;
  href: string;
  icon?: string;
  ariaLabel?: string;
  external?: boolean;
};

export type FumadocsShellNavOverrides = {
  sectionOrder?: readonly string[];
  exclude?: readonly string[];
  labels?: Readonly<Record<string, string>>;
  extraQuickLinks?: readonly FumadocsShellLink[];
  defaultOpenLevel?: number;
};

export type FumadocsShellLabels = {
  navigation?: string;
  quickLinks?: string;
  toggleNavigation?: string;
  theme?: string;
};

export type FumadocsShellConfig = {
  logo: FumadocsShellLogo;
  logoDark?: FumadocsShellLogo;
  brandLabel?: string;
  brandHref: string;
  brandAriaLabel: string;
  themeLabel?: string;
  actions?: readonly FumadocsShellAction[];
  footerLinks?: readonly FumadocsShellLink[];
  navigation?: FumadocsShellNavOverrides;
  labels?: FumadocsShellLabels;
  scopeClass?: string;
  portalAttribute?: string;
};

export type ResolvedFumadocsShellConfig = FumadocsShellConfig & {
  themeLabel: string;
  actions: readonly FumadocsShellAction[];
  footerLinks: readonly FumadocsShellLink[];
  navigation: FumadocsShellNavOverrides;
  labels: Required<FumadocsShellLabels>;
  scopeClass: string;
  portalAttribute: string;
};

export type ShellNavLink = {
  type: "link";
  id: string;
  value?: string;
  label: string;
  href: string;
  external: boolean;
  icon?: string;
};

export type ShellNavGroup = {
  type: "group";
  id: string;
  value?: string;
  label: string;
  href?: string;
  external?: boolean;
  icon?: string;
  children: readonly ShellNavNode[];
  defaultOpen: boolean;
};

export type ShellNavSeparator = {
  type: "separator";
  id: string;
  label?: string;
};

export type ShellNavNode = ShellNavLink | ShellNavGroup | ShellNavSeparator;

export type ShellNavSection = {
  id: string;
  label: string;
  items: readonly ShellNavNode[];
};

export type ShellNavModel = {
  quickLinks: readonly ShellNavNode[];
  sections: readonly ShellNavSection[];
};
