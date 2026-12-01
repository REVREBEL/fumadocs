import type { FumadocsShellConfig, ResolvedFumadocsShellConfig } from "./types";

export const defaultShellLabels = {
  navigation: "Navigation",
  quickLinks: "Quick links",
  toggleNavigation: "Toggle navigation",
  theme: "Theme",
} as const;

export function resolveShellConfig(
  config: FumadocsShellConfig,
): ResolvedFumadocsShellConfig {
  if (!config.logo) throw new Error("A Fumadocs shell logo is required");
  if (!config.brandHref)
    throw new Error("A Fumadocs shell brandHref is required");

  return {
    ...config,
    themeLabel: config.themeLabel ?? defaultShellLabels.theme,
    actions: config.actions ?? [],
    footerLinks: config.footerLinks ?? [],
    navigation: config.navigation ?? {},
    labels: { ...defaultShellLabels, ...config.labels },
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
