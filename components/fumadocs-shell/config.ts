import type { FumadocsShellConfig, ResolvedFumadocsShellConfig } from "./types";

export const defaultShellLabels = {
  navigation: "Navigation",
  quickLinks: "Quick links",
  toggleNavigation: "Toggle navigation",
  theme: "Theme",
} as const;

export const defaultShellFeatures = {
  search: true,
  theme: true,
  actions: true,
  footer: true,
  toc: true,
} as const;

export const defaultShellDimensions = {
  headerHeight: 84,
  sidebarWidth: 308,
} as const;

export function resolveShellConfig(
  config: FumadocsShellConfig,
): ResolvedFumadocsShellConfig {
  if (!config.logo) throw new Error("A Fumadocs shell logo is required");
  if (!config.brandHref)
    throw new Error("A Fumadocs shell brandHref is required");

  return {
    ...config,
    logoAlt: config.logoAlt ?? "",
    logoWidth: config.logoWidth ?? 160,
    logoHeight: config.logoHeight ?? 18,
    themeLabel: config.themeLabel ?? defaultShellLabels.theme,
    actions: config.actions ?? [],
    footerLinks: config.footerLinks ?? [],
    navigation: config.navigation ?? {},
    labels: { ...defaultShellLabels, ...config.labels },
    features: { ...defaultShellFeatures, ...config.features },
    dimensions: { ...defaultShellDimensions, ...config.dimensions },
    scopeClass: config.scopeClass ?? "ap",
    portalAttribute: config.portalAttribute ?? config.scopeClass ?? "ap",
  };
}

export function defineFumadocsShellConfig(
  config: FumadocsShellConfig,
): FumadocsShellConfig {
  resolveShellConfig(config);
  return config;
}
