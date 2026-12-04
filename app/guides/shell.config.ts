import fullLogo from "@/app/assets/brand/logos/brand-full.svg";
import { defineFumadocsShellConfig } from "@/components/fumadocs-shell";

export const guidesShellConfig = defineFumadocsShellConfig({
  logo: fullLogo,
  logoAlt: "Guides home",
  brandLabel: "Guides",
  brandHref: "/guides",
  brandAriaLabel: "Guides home",
  themeLabel: "AUTO",
  actions: [
    {
      id: "reference",
      label: "Reference",
      href: "/docs",
      icon: "doc",
      variant: "primary",
    },
  ],
  footerLinks: [
    { id: "docs", label: "Documentation", href: "/docs", icon: "list" },
  ],
  labels: { quickLinks: "Start here", navigation: "Guides navigation" },
  features: { search: false, toc: false },
  dimensions: { headerHeight: 84, sidebarWidth: 260 },
  scopeClass: "guides-scope",
  portalAttribute: "guides-scope",
});
