import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: "Fumadocs",
      url: "/docs",
    },
    links: [],
    themeSwitch: { enabled: true },
    searchToggle: { enabled: true },
  };
}
