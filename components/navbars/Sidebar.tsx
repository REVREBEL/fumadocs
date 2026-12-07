"use client";

import { type ReactNode, useEffect, useState } from "react";
import { isNavItemActive } from "@/components/fumadocs-shell";
import {
  CloseIcon,
  MenuIcon,
  MinusBoxIcon,
  PlusBoxIcon,
  resolveShellIcon,
} from "./icons";
import {
  Menu,
  MenuExpander,
  MenuHeader,
  MenuItem,
  MenuList,
  MenuSeparator,
} from "./Menu";
import { NavButton } from "./NavButton";
import type { SidebarLink, SidebarNode, SidebarSection } from "./types";

export type SidebarProps = {
  sections?: readonly SidebarSection[];
  quickLinks?: readonly SidebarNode[];
  activeHref?: string;
  activeIds?: readonly string[];
  onNavigate?: (href: string) => void;
  footerLinks?: readonly SidebarLink[];
  label?: string;
  quickLinksLabel?: string;
  className?: string;
  defaultOpenLevel?: number;
  collapsible?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  navigationMode?: "full" | "drawer";
  onClose?: () => void;
  banner?: ReactNode;
  footer?: ReactNode;
};

export function Sidebar({
  sections = [],
  quickLinks = [],
  activeHref,
  activeIds = [],
  onNavigate,
  footerLinks = [],
  label = "Sidebar navigation",
  quickLinksLabel = "Quick links",
  className = "",
  defaultOpenLevel,
  collapsible = true,
  collapsed,
  onCollapsedChange,
  navigationMode = "full",
  onClose,
  banner,
  footer,
}: SidebarProps) {
  const classes = ["ap-sidebar", className].filter(Boolean).join(" ");
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed =
    navigationMode === "full" && (collapsed ?? internalCollapsed);

  const initialOpen = () => {
    const ids = new Set(activeIds);
    const visit = (nodes: readonly SidebarNode[], depth: number) => {
      for (const node of nodes) {
        if (node.type !== "group") continue;
        if (
          node.defaultOpen ||
          (defaultOpenLevel !== undefined && depth < defaultOpenLevel)
        )
          ids.add(node.id);
        visit(node.children, depth + 1);
      }
    };
    for (const section of sections) visit(section.items, 0);
    return ids;
  };
  const [openIds, setOpenIds] = useState<Set<string>>(initialOpen);
  useEffect(() => {
    if (!activeIds.length) return;
    setOpenIds((previous) => {
      const next = new Set(previous);
      let changed = false;
      for (const id of activeIds) {
        if (!next.has(id)) {
          next.add(id);
          changed = true;
        }
      }
      return changed ? next : previous;
    });
  }, [activeIds]);

  const navigate = (href: string) => onNavigate?.(href);

  const toggleCollapsed = () => {
    const next = !isCollapsed;
    if (collapsed === undefined) setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  const renderNode = (node: SidebarNode, depth: number): ReactNode => {
    if (node.type === "separator")
      return (
        <MenuSeparator key={node.id}>
          {node.label ? <span>{node.label}</span> : null}
        </MenuSeparator>
      );

    if (node.type === "link")
      return (
        <MenuItem key={node.id}>
          <NavButton
            id={node.id}
            value={node.value ?? node.id}
            label={node.label}
            href={node.href}
            external={node.external}
            icon={
              resolveShellIcon(node.icon, 16) ??
              (isCollapsed ? resolveShellIcon("doc", 16) : undefined)
            }
            ariaLabel={node.ariaLabel ?? node.label}
            disabled={node.disabled}
            active={
              activeHref
                ? isNavItemActive(node.href, activeHref, node.external)
                : false
            }
            onClick={() => {
              if (node.href) navigate(node.href);
            }}
          />
        </MenuItem>
      );

    if (node.children.length === 0 && !node.href) return null;

    if (isCollapsed && node.href) {
      return (
        <MenuItem key={node.id}>
          <NavButton
            label={node.label}
            href={node.href}
            external={node.external}
            icon={
              resolveShellIcon(node.icon, 16) ?? resolveShellIcon("folder", 16)
            }
            ariaLabel={node.label}
            active={Boolean(
              activeHref &&
                isNavItemActive(node.href, activeHref, node.external),
            )}
            onClick={() => {
              if (node.href) navigate(node.href);
            }}
          />
          {node.children.length ? (
            <button
              type="button"
              className="ap-menu__expander"
              aria-label={`Expand sidebar to view ${node.label}`}
              title={`View ${node.label} children`}
              onClick={() => {
                setOpenIds((previous) => new Set([...previous, node.id]));
                toggleCollapsed();
              }}
            >
              <PlusBoxIcon width={16} height={16} />
            </button>
          ) : null}
        </MenuItem>
      );
    }

    return (
      <MenuExpander
        key={node.id}
        id={node.id}
        value={node.value ?? node.id}
        label={node.label}
        href={node.href}
        external={node.external}
        depth={depth}
        expanded={openIds.has(node.id)}
        onExpandedChange={(expanded) => {
          if (isCollapsed) {
            setOpenIds((previous) => new Set([...previous, node.id]));
            toggleCollapsed();
            return;
          }
          setOpenIds((previous) => {
            const next = new Set(previous);
            if (expanded) next.add(node.id);
            else next.delete(node.id);
            return next;
          });
        }}
        onNavigate={navigate}
        active={
          node.href && activeHref
            ? isNavItemActive(
                node.href,
                activeHref,
                Boolean(node.external),
                true,
              )
            : false
        }
        icon={<PlusBoxIcon width={16} height={16} />}
        expandedIcon={<MinusBoxIcon width={16} height={16} />}
        showChevron={false}
      >
        <MenuList>
          {node.children.map((child) => renderNode(child, depth + 1))}
        </MenuList>
      </MenuExpander>
    );
  };

  return (
    <aside
      className={classes}
      aria-label={label}
      data-collapsed={isCollapsed ? "true" : "false"}
      data-collapsible={collapsible ? "true" : "false"}
      data-mode={navigationMode}
    >
      <div className="ap-sidebar__inner">
        <div className="ap-sidebar__toolbar">
          {onClose ? (
            <button
              type="button"
              className="ap-sidebar__close"
              aria-label="Close navigation"
              onClick={onClose}
            >
              <CloseIcon width={20} height={20} />
            </button>
          ) : null}
          {navigationMode === "full" && collapsible ? (
            <button
              type="button"
              className="ap-sidebar__collapse"
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={toggleCollapsed}
            >
              <MenuIcon width={18} height={18} />
              <span className="ap-sidebar__collapse-label">Collapse</span>
            </button>
          ) : null}
        </div>
        <div className="ap-sidebar__scroll ap-scroll-y">
          {banner ? <div className="ap-sidebar__banner">{banner}</div> : null}
          <Menu label={label}>
            {quickLinks.length ? (
              <section className="ap-sidebar__quick-links">
                <MenuHeader>{quickLinksLabel}</MenuHeader>
                <MenuList>
                  {quickLinks.map((node) => renderNode(node, 0))}
                </MenuList>
              </section>
            ) : null}
            {sections.map((section) => (
              <section key={section.id}>
                <MenuHeader id={section.id}>{section.label}</MenuHeader>
                <MenuList>
                  {section.items.map((node) => renderNode(node, 0))}
                </MenuList>
              </section>
            ))}
          </Menu>
        </div>
        {footerLinks.length || footer ? (
          <div className="ap-sidebar__footer">
            <MenuList>
              {footerLinks.map((link) => (
                <MenuItem key={link.id ?? link.href}>
                  <NavButton
                    id={link.id}
                    value={link.value ?? link.id}
                    label={link.label}
                    href={link.href}
                    external={link.external}
                    icon={
                      (typeof link.icon === "string"
                        ? resolveShellIcon(link.icon, 16)
                        : link.icon) ??
                      (isCollapsed
                        ? resolveShellIcon("support", 16)
                        : undefined)
                    }
                    ariaLabel={link.ariaLabel ?? link.label}
                    disabled={link.disabled}
                    active={
                      activeHref
                        ? isNavItemActive(link.href, activeHref, link.external)
                        : false
                    }
                    onClick={() => navigate(link.href)}
                  />
                </MenuItem>
              ))}
            </MenuList>
            {footer ? (
              <div className="ap-sidebar__footer-extra">{footer}</div>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
