import brandMark from "@/app/assets/brand/logos/brand.svg";
import { defineFumadocsShellConfig } from "@/components/fumadocs-shell";

export const docsShellConfig = defineFumadocsShellConfig({
  logo: brandMark,
  logoAlt: "Urban Cowboy documentation",
  brandLabel: "Docs",
  brandHref: "/docs",
  brandAriaLabel: "Urban Cowboy documentation",
  themeLabel: "AUTO",
  navigation: {
    sectionOrder: ["design-system", "primitives", "components"],
    labels: { components: "Component Gallery" },
    defaultOpenLevel: 2,
    icons: {
      "/docs": "home",
      "/docs/test": "grid",
      "/docs/design-system/foundations": "palette",
      "/docs/design-system/distribution": "layers",
      "/docs/components": "grid",
      "/docs/components/urban-cowboy": "grid",
      "/docs/admin-portal": "settings",
    },
  },
  scopeClass: "ap",
  portalAttribute: "ap",
});
