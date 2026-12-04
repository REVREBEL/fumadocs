"use client";

import { Link, usePathname } from "fumadocs-core/framework";
import { useTreeContext } from "fumadocs-ui/contexts/tree";
import { useNotebookLayout } from "fumadocs-ui/layouts/notebook";
import type { SidebarProps as FumadocsSidebarProps } from "fumadocs-ui/layouts/notebook/slots/sidebar";
import { useTheme } from "fumadocs-ui/provider/base";
import Image from "next/image";
import {
  type ComponentProps,
  type CSSProperties,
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
  resolveShellIcon,
  SunIcon,
} from "@/components/navbars";
import { resolveShellConfig } from "./config";
import { buildShellNavigation, findActiveNavIds } from "./navigation";
import type {
  FumadocsShellAction,
  FumadocsShellConfig,
  FumadocsShellLogo,
  ResolvedFumadocsShellConfig,
} from "./types";

const ShellConfigContext = createContext<ResolvedFumadocsShellConfig | null>(
  null,
);
const ShellInstanceContext = createContext<{
  sidebarId: string;
  instanceId: string;
} | null>(null);

type SidebarState = {
  open: boolean;
  collapsed: boolean;
  setOpen: (open: boolean) => void;
  setCollapsed?: (collapsed: boolean) => void;
};

export function FumadocsShellProvider({
  config,
  children,
}: {
  config: FumadocsShellConfig;
  children: ReactNode;
}) {
  const resolved = useMemo(() => resolveShellConfig(config), [config]);
  const instanceId = useId();
  const sidebarId = `${instanceId}-sidebar`;

  return (
    <ShellConfigContext value={resolved}>
      <ShellInstanceContext value={{ sidebarId, instanceId }}>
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

function ShellLogo({
  logo,
  alt,
  width,
  height,
}: {
  logo: FumadocsShellLogo;
  alt: string;
  width: number;
  height: number;
}) {
  const className = "fd-shell-brand__mark";
  if (typeof logo === "string")
    return (
      <Image
        src={logo}
        width={width}
        height={height}
        alt={alt}
        className={className}
        unoptimized
        priority
      />
    );
  return (
    <Image
      src={logo.src}
      width={"width" in logo ? logo.width : width}
      height={"height" in logo ? logo.height : height}
      alt={alt || ("alt" in logo ? (logo.alt ?? "") : "")}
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
    window.addEventListener("resize", update);
    return () => {
      query.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [breakpoint]);
  return isMobile;
}

export function ShellContainer({
  children,
  className,
  style,
  ...rest
}: ComponentProps<"div">) {
  const config = useShellConfig();
  const classes = ["fd-shell", config.scopeClass, "fd-shell-layout", className]
    .filter(Boolean)
    .join(" ");
  const dimensions = {
    "--fd-shell-config-header-height": `${config.dimensions.headerHeight}px`,
    "--fd-shell-config-sidebar-width": `${config.dimensions.sidebarWidth}px`,
    ...style,
  } as CSSProperties;

  return (
    <div
      {...rest}
      className={classes}
      style={dimensions}
      data-portal={config.portalAttribute}
      data-fd-shell=""
    >
      {children}
    </div>
  );
}

function HeaderAction({ action }: { action: FumadocsShellAction }) {
  const classes = [
    "fd-shell-header-action",
    action.variant === "primary" ? "fd-shell-header-action--primary" : "",
    action.disabled ? "is-disabled" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const icon = resolveShellIcon(action.icon, 18) ?? resolveShellIcon("doc", 18);

  if (action.disabled || !action.href) {
    return (
      <span className={classes} aria-disabled="true" data-value={action.id}>
        {icon ? (
          <span className="fd-shell-header-action__icon">{icon}</span>
        ) : null}
        <span className="fd-shell-header-action__label">{action.label}</span>
      </span>
    );
  }

  const target = action.target ?? (action.external ? "_blank" : undefined);
  return (
    <Link
      className={classes}
      data-value={action.id}
      href={action.href}
      target={target}
      rel={
        action.rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)
      }
      aria-label={action.ariaLabel ?? action.label}
    >
      {icon ? (
        <span className="fd-shell-header-action__icon">{icon}</span>
      ) : null}
      <span className="fd-shell-header-action__label">{action.label}</span>
    </Link>
  );
}

export function ShellHeader(props: ComponentProps<"header">) {
  const config = useShellConfig();
  const { sidebarId } = useShellInstance();
  const { slots } = useNotebookLayout();
  const searchTrigger = slots.searchTrigger;
  const Search =
    config.features.search && searchTrigger !== false
      ? searchTrigger.full
      : null;
  const SmallSearch =
    config.features.search && searchTrigger !== false ? searchTrigger.sm : null;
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
  const actions = config.features.actions ? config.actions : [];
  const actionColumns = actions
    .map((action) => (action.variant === "primary" ? "176px" : "109px"))
    .join(" ");
  const gridColumns =
    config.features.theme && actions.length
      ? `116px ${actionColumns}`
      : config.features.theme
        ? "116px"
        : actionColumns;

  return (
    <header
      {...props}
      className={["fd-shell-header", props.className].filter(Boolean).join(" ")}
    >
      <div className="fd-shell-mobile-trigger">
        <MobileTrigger
          className="fd-shell-nav-toggle"
          aria-controls={sidebarId}
          aria-label={config.labels.toggleNavigation}
        >
          <MenuIcon width="20" height="20" />
        </MobileTrigger>
      </div>
      <Link
        className="fd-shell-brand"
        href={config.brandHref}
        aria-label={config.brandAriaLabel}
      >
        <ShellLogo
          logo={logo}
          alt={config.logoAlt ?? ""}
          width={config.logoWidth ?? 160}
          height={config.logoHeight ?? 18}
        />
        {config.brandLabel ? (
          <span className="fd-shell-brand-label">{config.brandLabel}</span>
        ) : null}
      </Link>
      <div className="fd-shell-search">
        {Search ? <Search hideIfDisabled className="w-full" /> : null}
      </div>
      <div className="fd-shell-search-small">
        {SmallSearch ? <SmallSearch /> : null}
      </div>
      <div
        className="fd-shell-header-actions"
        style={
          { "--fd-shell-action-columns": gridColumns || "0px" } as CSSProperties
        }
        data-action-count={actions.length + (config.features.theme ? 1 : 0)}
      >
        {config.features.theme ? (
          <div className="fd-shell-header-cell">
            <button
              type="button"
              className="fd-shell-theme"
              data-theme={activeTheme}
              aria-label={`${config.labels.theme}: ${themeLabel}. Switch to ${nextThemeLabel}`}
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
        ) : null}
        {actions.map((action) => (
          <div className="fd-shell-header-cell" key={action.id}>
            <HeaderAction action={action} />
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
  const sidebarState = slots.sidebar.useSidebar() as SidebarState;
  const isMobile = useIsMobile(900);
  const drawerRef = useRef<HTMLDivElement>(null);
  const model = useMemo(
    () => buildShellNavigation(full, config.navigation),
    [full, config.navigation],
  );
  const activeIds = useMemo(
    () => findActiveNavIds(model, pathname),
    [model, pathname],
  );

  useEffect(() => {
    if (!sidebarState.open || !window.matchMedia("(max-width: 900px)").matches)
      return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () =>
      Array.from(
        drawerRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.offsetParent !== null);
    focusables()[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [sidebarState.open]);

  const onClose = () => sidebarState.setOpen(false);
  const onNavigate = () => {
    if (isMobile && sidebarState.open) onClose();
  };

  return (
    <div
      ref={drawerRef}
      id={sidebarId}
      className="fd-shell-sidebar-slot"
      data-open={sidebarState.open ? "true" : "false"}
      data-collapsed={sidebarState.collapsed ? "true" : "false"}
    >
      <button
        type="button"
        className="fd-shell-drawer-backdrop"
        aria-label="Close navigation"
        onClick={onClose}
      />
      <NavSidebar
        sections={model.sections}
        quickLinks={model.quickLinks}
        activeHref={pathname}
        activeIds={activeIds}
        onNavigate={onNavigate}
        footerLinks={config.features.footer ? config.footerLinks : []}
        label={config.labels.navigation}
        quickLinksLabel={config.labels.quickLinks}
        className={`fd-shell-sidebar${props.className ? ` ${props.className}` : ""}`}
        collapsible={
          props.collapsible ?? layoutProps.sidebar?.collapsible ?? true
        }
        collapsed={sidebarState.collapsed}
        onCollapsedChange={(collapsed) =>
          sidebarState.setCollapsed?.(collapsed)
        }
        defaultOpenLevel={config.navigation.defaultOpenLevel}
        navigationMode={isMobile ? "drawer" : "full"}
        onClose={isMobile ? onClose : undefined}
        banner={renderSlot(props.banner)}
        footer={renderSlot(props.footer)}
      />
    </div>
  );
}
