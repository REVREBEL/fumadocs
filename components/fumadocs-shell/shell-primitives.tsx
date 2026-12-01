"use client";

import { Link, usePathname } from "fumadocs-core/framework";
import { useTreeContext } from "fumadocs-ui/contexts/tree";
import { useNotebookLayout } from "fumadocs-ui/layouts/notebook";
import type { SidebarProps as FumadocsSidebarProps } from "fumadocs-ui/layouts/notebook/slots/sidebar";
import { useTheme } from "fumadocs-ui/provider/base";
import Image from "next/image";
import {
  type ComponentProps,
  createContext,
  createElement,
  type FC,
  type ReactNode,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AutoIcon,
  MenuIcon,
  MoonIcon,
  Sidebar as NavSidebar,
  SunIcon,
} from "@/components/navbars";
import { resolveShellConfig } from "./config";
import { buildShellNavigation, findActiveNavIds } from "./navigation";
import type {
  FumadocsShellConfig,
  FumadocsShellLogo,
  ResolvedFumadocsShellConfig,
} from "./types";

const ShellConfigContext = createContext<ResolvedFumadocsShellConfig | null>(
  null,
);
const ShellInstanceContext = createContext<{ sidebarId: string } | null>(null);

export function FumadocsShellProvider({
  config,
  children,
}: {
  config: FumadocsShellConfig;
  children: ReactNode;
}) {
  const resolved = useMemo(() => resolveShellConfig(config), [config]);
  const sidebarId = useId();

  return (
    <ShellConfigContext value={resolved}>
      <ShellInstanceContext value={{ sidebarId }}>
        {children}
      </ShellInstanceContext>
    </ShellConfigContext>
  );
}

export function useShellConfig(): ResolvedFumadocsShellConfig {
  const config = use(ShellConfigContext);
  if (!config)
    throw new Error("Fumadocs shell components require FumadocsShellProvider");
  return config;
}

function useShellInstance() {
  const instance = use(ShellInstanceContext);
  if (!instance)
    throw new Error("Fumadocs shell components require FumadocsShellProvider");
  return instance;
}

function ShellLogo({ logo, alt }: { logo: FumadocsShellLogo; alt: string }) {
  const className = "fd-shell-brand__mark";
  if (typeof logo === "string")
    return (
      <span
        className={`${className} fd-shell-brand__mark--url`}
        style={{ backgroundImage: `url("${logo}")` }}
      />
    );
  return (
    <Image
      src={logo.src}
      width={logo.width}
      height={logo.height}
      alt={alt}
      className={className}
      unoptimized
      priority
    />
  );
}

function renderSlot(slot: ReactNode | FC<ComponentProps<"div">>): ReactNode {
  return typeof slot === "function" ? createElement(slot) : slot;
}

function useIsMobile(breakpoint: number) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [breakpoint]);
  return isMobile;
}

export function ShellContainer({
  children,
  className,
  ...rest
}: ComponentProps<"div">) {
  const config = useShellConfig();
  const classes = ["fd-shell", config.scopeClass, "fd-shell-layout", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      {...rest}
      className={classes}
      data-portal={config.portalAttribute}
      data-fd-shell=""
    >
      {children}
    </div>
  );
}

export function ShellHeader(props: ComponentProps<"header">) {
  const config = useShellConfig();
  const { sidebarId } = useShellInstance();
  const { slots } = useNotebookLayout();
  const searchTrigger = slots.searchTrigger;
  const Search = searchTrigger === false ? null : searchTrigger.full;
  const MobileTrigger = slots.sidebar.trigger;
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const themeOrder = ["system", "light", "dark"] as const;
  const activeTheme = theme === "light" || theme === "dark" ? theme : "system";
  const nextTheme =
    themeOrder[(themeOrder.indexOf(activeTheme) + 1) % themeOrder.length];
  const themeLabel =
    activeTheme === "system" ? config.themeLabel : activeTheme.toUpperCase();
  const nextThemeLabel =
    nextTheme === "system" ? config.themeLabel : nextTheme.toUpperCase();
  const ThemeIcon =
    activeTheme === "system"
      ? AutoIcon
      : activeTheme === "light"
        ? SunIcon
        : MoonIcon;
  const logo =
    mounted && resolvedTheme === "dark" && config.logoDark
      ? config.logoDark
      : config.logo;

  return (
    <header
      {...props}
      className={["fd-shell-header", props.className].filter(Boolean).join(" ")}
    >
      <div className="fd-shell-mobile-trigger">
        <MobileTrigger
          className="fd-shell-nav-toggle"
          aria-controls={sidebarId}
        >
          <MenuIcon width="20" height="20" />
        </MobileTrigger>
      </div>
      <Link
        className="fd-shell-brand"
        href={config.brandHref}
        aria-label={config.brandAriaLabel}
      >
        <ShellLogo logo={logo} alt="" />
        {config.brandLabel ? (
          <span className="fd-shell-brand-label">{config.brandLabel}</span>
        ) : null}
      </Link>
      <div className="fd-shell-search">
        {Search ? <Search hideIfDisabled className="w-full" /> : null}
      </div>
      <div className="fd-shell-search-small">
        {searchTrigger === false ? null : <searchTrigger.sm />}
      </div>
      <div className="fd-shell-header-actions">
        <div className="fd-shell-header-cell">
          <button
            type="button"
            className="fd-shell-theme"
            data-theme={activeTheme}
            aria-label={`Theme: ${themeLabel}. Switch to ${nextThemeLabel}`}
            title={`Switch to ${nextThemeLabel}`}
            onClick={() => setTheme(nextTheme)}
          >
            <ThemeIcon
              className="fd-shell-theme__icon"
              width="18"
              height="18"
            />
            <span className="fd-shell-theme-label">{themeLabel}</span>
          </button>
        </div>
        {config.actions.map((action) => (
          <div className="fd-shell-header-cell" key={action.id}>
            {action.href ? (
              <Link
                className={[
                  "fd-shell-header-action",
                  action.variant === "primary"
                    ? "fd-shell-header-action--primary"
                    : "",
                  action.disabled ? "is-disabled" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                href={action.href}
                target={
                  action.target ?? (action.external ? "_blank" : undefined)
                }
                rel={
                  action.rel ??
                  ((action.target ??
                    (action.external ? "_blank" : undefined)) === "_blank"
                    ? "noopener noreferrer"
                    : undefined)
                }
                aria-label={action.ariaLabel ?? action.label}
                aria-disabled={action.disabled || undefined}
                tabIndex={action.disabled ? -1 : undefined}
              >
                {action.label}
              </Link>
            ) : null}
          </div>
        ))}
      </div>
    </header>
  );
}

export function ShellSidebar(props: FumadocsSidebarProps) {
  const config = useShellConfig();
  const { sidebarId } = useShellInstance();
  const pathname = usePathname();
  const { full } = useTreeContext();
  const { props: layoutProps, slots } = useNotebookLayout();
  const sidebarState = slots.sidebar.useSidebar();
  const isMobile = useIsMobile(900);
  const model = useMemo(
    () => buildShellNavigation(full, config.navigation),
    [full, config.navigation],
  );
  const activeIds = useMemo(
    () => findActiveNavIds(model, pathname),
    [model, pathname],
  );
  const restoreFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isMobile || !sidebarState.open) return;
    restoreFocus.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      restoreFocus.current?.focus();
    };
  }, [isMobile, sidebarState.open]);

  const onNavigate = () => {
    if (isMobile && sidebarState.open) sidebarState.setOpen(false);
  };

  return (
    <div
      id={sidebarId}
      className="fd-shell-sidebar-slot"
      data-open={sidebarState.open ? "true" : "false"}
      data-collapsed={sidebarState.collapsed ? "true" : "false"}
    >
      <NavSidebar
        sections={model.sections}
        quickLinks={model.quickLinks}
        activeHref={pathname}
        activeIds={activeIds}
        onNavigate={onNavigate}
        footerLinks={config.footerLinks}
        label={config.labels.navigation}
        className={`fd-shell-sidebar${props.className ? ` ${props.className}` : ""}`}
        collapsible={
          props.collapsible ?? layoutProps.sidebar?.collapsible ?? true
        }
        collapsed={sidebarState.collapsed}
        navigationMode={isMobile ? "drawer" : "full"}
        banner={renderSlot(props.banner)}
        footer={renderSlot(props.footer)}
      />
    </div>
  );
}
