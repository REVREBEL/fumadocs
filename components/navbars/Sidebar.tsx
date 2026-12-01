import { type ReactNode, useEffect, useState } from "react";
import { isNavItemActive } from "@/components/fumadocs-shell";
import {
  DocIcon,
  GridIcon,
  ListIcon,
  MinusBoxIcon,
  PlusBoxIcon,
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
  className?: string;
  defaultOpenLevel?: number;
  collapsible?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  navigationMode?: "full" | "drawer";
  banner?: ReactNode;
  footer?: ReactNode;
};

function iconFor(key?: string): ReactNode {
  if (key === "doc") return <DocIcon width={16} height={16} />;
  if (key === "grid") return <GridIcon width={16} height={16} />;
  if (key === "list") return <ListIcon width={16} height={16} />;
  return undefined;
}

export function Sidebar({
  sections = [],
  quickLinks = [],
  activeHref,
  activeIds = [],
  onNavigate,
  footerLinks = [],
  label = "Sidebar navigation",
  className = "",
  collapsible = true,
  collapsed = false,
  navigationMode = "full",
  banner,
  footer,
}: SidebarProps) {
  const classes = ["ap-sidebar", className].filter(Boolean).join(" ");

  const initialOpen = () => {
    const ids = new Set(activeIds);
    const visit = (nodes: readonly SidebarNode[]) => {
      for (const node of nodes) {
        if (node.type !== "group") continue;
        if (node.defaultOpen) ids.add(node.id);
        visit(node.children);
      }
    };
    for (const section of sections) visit(section.items);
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
            value={node.value}
            label={node.label}
            href={node.href}
            external={node.external}
            icon={iconFor(node.icon)}
            active={
              activeHref
                ? isNavItemActive(node.href, activeHref, node.external)
                : false
            }
            onClick={() => navigate(node.href)}
          />
        </MenuItem>
      );

    if (node.children.length === 0 && !node.href) return null;

    return (
      <MenuExpander
        key={node.id}
        id={node.id}
        value={node.value}
        label={node.label}
        href={node.href}
        external={node.external}
        depth={depth}
        expanded={openIds.has(node.id)}
        onExpandedChange={(expanded) => {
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
            ? isNavItemActive(node.href, activeHref, Boolean(node.external))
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
      data-collapsed={collapsed ? "true" : "false"}
      data-collapsible={collapsible ? "true" : "false"}
      data-mode={navigationMode}
    >
      <div className="ap-sidebar__inner">
        <div className="ap-sidebar__scroll ap-scroll-y">
          {banner ? <div className="ap-sidebar__banner">{banner}</div> : null}
          <Menu label={label}>
            {quickLinks.length ? (
              <section className="ap-sidebar__quick-links">
                <MenuHeader>Quick links</MenuHeader>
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
                    value={link.value}
                    label={link.label}
                    href={link.href}
                    external={link.external}
                    icon={link.icon}
                    ariaLabel={link.ariaLabel}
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
