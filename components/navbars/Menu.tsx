"use client";

import { Link } from "fumadocs-core/framework";
import { type HTMLAttributes, type ReactNode, useId, useState } from "react";
import { ChevronIcon, MinusBoxIcon, PlusBoxIcon } from "./icons";

export type MenuProps = HTMLAttributes<HTMLElement> & {
  label?: string;
};

export function Menu({
  label = "Navigation",
  className = "",
  children,
  ...props
}: MenuProps) {
  const classes = ["ap-menu", className].filter(Boolean).join(" ");
  return (
    <nav className={classes} aria-label={label} {...props}>
      {children}
    </nav>
  );
}

export type MenuHeaderProps = HTMLAttributes<HTMLHeadingElement> & {
  id?: string;
  icon?: ReactNode;
  actions?: ReactNode;
};

export function MenuHeader({
  className = "",
  children,
  icon,
  actions,
  ...props
}: MenuHeaderProps) {
  const classes = ["ap-menu__header", className].filter(Boolean).join(" ");
  return (
    <h2 className={classes} {...props}>
      {icon ? (
        <span className="ap-menu__header-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="ap-menu__header-text">{children}</span>
      {actions ? (
        <span className="ap-menu__header-actions">{actions}</span>
      ) : null}
    </h2>
  );
}

export type MenuListProps = HTMLAttributes<HTMLUListElement>;

export function MenuList({
  className = "",
  children,
  ...props
}: MenuListProps) {
  const classes = ["ap-menu__list", className].filter(Boolean).join(" ");
  return (
    <ul className={classes} {...props}>
      {children}
    </ul>
  );
}

export type MenuItemProps = HTMLAttributes<HTMLLIElement>;

export function MenuItem({
  className = "",
  children,
  ...props
}: MenuItemProps) {
  const classes = ["ap-menu__item", className].filter(Boolean).join(" ");
  return (
    <li className={classes} {...props}>
      {children}
    </li>
  );
}

export function MenuSeparator({
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLLIElement>) {
  const classes = ["ap-menu__item", "ap-menu__item--separator"]
    .filter(Boolean)
    .join(" ");
  return (
    <li className={classes} {...props}>
      <hr
        className={
          className ? `ap-menu__separator ${className}` : "ap-menu__separator"
        }
      />
      {children}
    </li>
  );
}

export type MenuExpanderProps = {
  id?: string;
  value?: string;
  label: string;
  children: ReactNode;
  href?: string;
  external?: boolean;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  onNavigate?: (href: string) => void;
  icon?: ReactNode;
  expandedIcon?: ReactNode;
  showChevron?: boolean;
  disabled?: boolean;
  active?: boolean;
  depth?: number;
  className?: string;
};

export function MenuExpander({
  id,
  value,
  label,
  children,
  href,
  external = false,
  defaultExpanded = false,
  expanded,
  onExpandedChange,
  onNavigate,
  icon,
  expandedIcon,
  showChevron = false,
  disabled = false,
  active = false,
  depth = 0,
  className = "",
}: MenuExpanderProps) {
  const generatedId = useId();
  const contentId = `${generatedId}-content`;
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isExpanded = expanded ?? internalExpanded;
  const classes = ["ap-menu__item", "ap-menu__expander-item", className]
    .filter(Boolean)
    .join(" ");

  const toggle = () => {
    if (disabled) return;
    const nextExpanded = !isExpanded;
    if (expanded === undefined) setInternalExpanded(nextExpanded);
    onExpandedChange?.(nextExpanded);
  };

  const currentIcon =
    isExpanded && expandedIcon
      ? expandedIcon
      : (icon ?? <PlusBoxIcon width={16} height={16} />);
  const currentExpandedIcon = expandedIcon ?? (
    <MinusBoxIcon width={16} height={16} />
  );

  const iconRow = (
    <span className="ap-menu__expander-label">
      <span className="ap-nav-button__icon" aria-hidden="true">
        {isExpanded ? currentExpandedIcon : currentIcon}
      </span>
      <span className="ap-menu__expander-text">{label}</span>
    </span>
  );

  return (
    <li
      id={id}
      className={classes}
      data-value={value}
      data-depth={depth}
      data-expanded={isExpanded ? "true" : "false"}
    >
      {href ? (
        <div className="ap-menu__expander-row">
          <Link
            className="ap-menu__expander-link"
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            aria-current={active ? "page" : undefined}
            aria-disabled={disabled || undefined}
            onClick={(event) => {
              if (disabled) {
                event.preventDefault();
                return;
              }
              onNavigate?.(href);
            }}
          >
            <span className="ap-menu__expander-text">{label}</span>
          </Link>
          <button
            className="ap-menu__expander"
            type="button"
            aria-expanded={isExpanded}
            aria-controls={contentId}
            aria-label={`${isExpanded ? "Collapse" : "Expand"} ${label}`}
            disabled={disabled}
            onClick={toggle}
          >
            <span className="ap-menu__expander-label">
              <span className="ap-nav-button__icon" aria-hidden="true">
                {isExpanded ? currentExpandedIcon : currentIcon}
              </span>
            </span>
            {showChevron ? (
              <ChevronIcon className="ap-menu__expander-icon" />
            ) : null}
          </button>
        </div>
      ) : (
        <button
          className="ap-menu__expander"
          type="button"
          aria-expanded={isExpanded}
          aria-controls={contentId}
          aria-label={`${isExpanded ? "Collapse" : "Expand"} ${label}`}
          title={label}
          aria-disabled={disabled || undefined}
          disabled={disabled}
          onClick={toggle}
        >
          {iconRow}
          {showChevron ? (
            <ChevronIcon className="ap-menu__expander-icon" />
          ) : null}
        </button>
      )}
      <div id={contentId} className="ap-menu__submenu" hidden={!isExpanded}>
        {children}
      </div>
    </li>
  );
}
