import brandMark from "@/app/assets/brand/logos/brand.svg";
import { defineFumadocsShellConfig } from "@/components/fumadocs-shell";

export const docsShellConfig = defineFumadocsShellConfig({
  logo: brandMark,
  logoAlt: "Fumadocs documentation",
  brandLabel: "Docs",
  brandHref: "/docs",
  brandAriaLabel: "Fumadocs documentation",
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
    },
  },
});
