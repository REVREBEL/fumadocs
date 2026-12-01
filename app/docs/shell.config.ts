import brandMark from "@/app/assets/brand/logos/brand.svg";
import { defineFumadocsShellConfig } from "@/components/fumadocs-shell";

export const docsShellConfig = defineFumadocsShellConfig({
  logo: brandMark,
  brandLabel: "Docs",
  brandHref: "/docs",
  brandAriaLabel: "Urban Cowboy documentation",
  themeLabel: "Theme",
  actions: [
    { id: "login", label: "LOG IN", href: "/docs/admin-portal" },
    {
      id: "signup",
      label: "SIGN UP",
      href: "/docs/components",
      variant: "primary",
    },
  ],
  footerLinks: [{ id: "support", label: "Contact Support", href: "/docs" }],
  navigation: {
    sectionOrder: ["design-system", "primitives", "components"],
    labels: { components: "Component Gallery" },
  },
  scopeClass: "ap",
  portalAttribute: "ap",
});
