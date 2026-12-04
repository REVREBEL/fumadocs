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
  value?: string;
  label: string;
  href: string;
  icon?: string;
  ariaLabel?: string;
  external?: boolean;
  disabled?: boolean;
};

export type FumadocsShellNavOverrides = {
  sectionOrder?: readonly string[];
  exclude?: readonly string[];
  labels?: Readonly<Record<string, string>>;
  icons?: Readonly<Record<string, string>>;
  extraQuickLinks?: readonly FumadocsShellLink[];
  defaultOpenLevel?: number;
};

export type FumadocsShellLabels = {
  navigation?: string;
  quickLinks?: string;
  toggleNavigation?: string;
  theme?: string;
};

export type FumadocsShellFeatures = {
  search?: boolean;
  theme?: boolean;
  actions?: boolean;
  footer?: boolean;
  toc?: boolean;
};

export type FumadocsShellDimensions = {
  headerHeight?: number;
  sidebarWidth?: number;
};

export type FumadocsShellConfig = {
  logo: FumadocsShellLogo;
  logoDark?: FumadocsShellLogo;
  logoAlt?: string;
  logoWidth?: number;
  logoHeight?: number;
  brandLabel?: string;
  brandHref: string;
  brandAriaLabel: string;
  themeLabel?: string;
  actions?: readonly FumadocsShellAction[];
  footerLinks?: readonly FumadocsShellLink[];
  navigation?: FumadocsShellNavOverrides;
  labels?: FumadocsShellLabels;
  features?: FumadocsShellFeatures;
  dimensions?: FumadocsShellDimensions;
  scopeClass?: string;
  portalAttribute?: string;
};

export type ResolvedFumadocsShellConfig = FumadocsShellConfig & {
  themeLabel: string;
  actions: readonly FumadocsShellAction[];
  footerLinks: readonly FumadocsShellLink[];
  navigation: FumadocsShellNavOverrides;
  labels: Required<FumadocsShellLabels>;
  features: Required<FumadocsShellFeatures>;
  dimensions: Required<FumadocsShellDimensions>;
  scopeClass: string;
  portalAttribute: string;
};

export type ShellNavLink = {
  type: "link";
  id: string;
  value: string;
  label: string;
  href: string;
  external: boolean;
  icon?: string;
  ariaLabel?: string;
  disabled?: boolean;
};

export type ShellNavGroup = {
  type: "group";
  id: string;
  value: string;
  label: string;
  href?: string;
  external?: boolean;
  icon?: string;
  ariaLabel?: string;
  children: readonly ShellNavNode[];
  defaultOpen: boolean;
};

export type ShellNavSeparator = {
  type: "separator";
  id: string;
  value: string;
  label?: string;
};

export type ShellNavNode = ShellNavLink | ShellNavGroup | ShellNavSeparator;

export type ShellNavSection = {
  id: string;
  label: string;
  href?: string;
  external?: boolean;
  items: readonly ShellNavNode[];
};

export type ShellNavModel = {
  quickLinks: readonly ShellNavNode[];
  sections: readonly ShellNavSection[];
};
