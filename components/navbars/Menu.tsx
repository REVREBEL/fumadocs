import { type HTMLAttributes, type ReactNode, useId, useState } from "react";
import { ChevronIcon } from "./icons";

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

export type MenuHeaderProps = HTMLAttributes<HTMLHeadingElement>;

export function MenuHeader({
  className = "",
  children,
  ...props
}: MenuHeaderProps) {
  const classes = ["ap-menu__header", className].filter(Boolean).join(" ");
  return (
    <h2 className={classes} {...props}>
      {children}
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

export type MenuExpanderProps = {
  label: string;
  children: ReactNode;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  icon?: ReactNode;
  className?: string;
};

export function MenuExpander({
  label,
  children,
  defaultExpanded = false,
  expanded,
  onExpandedChange,
  icon,
  className = "",
}: MenuExpanderProps) {
  const contentId = useId();
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isExpanded = expanded ?? internalExpanded;
  const classes = ["ap-menu__item", className].filter(Boolean).join(" ");

  const toggle = () => {
    const nextExpanded = !isExpanded;
    if (expanded === undefined) {
      setInternalExpanded(nextExpanded);
    }
    onExpandedChange?.(nextExpanded);
  };

  return (
    <li className={classes}>
      <button
        className="ap-menu__expander"
        type="button"
        aria-expanded={isExpanded}
        aria-controls={contentId}
        onClick={toggle}
      >
        <span className="ap-menu__expander-label">
          {icon ? (
            <span className="ap-nav-button__icon" aria-hidden="true">
              {icon}
            </span>
          ) : null}
          {label}
        </span>
        <ChevronIcon className="ap-menu__expander-icon" />
      </button>
      <div id={contentId} className="ap-menu__submenu" hidden={!isExpanded}>
        {children}
      </div>
    </li>
  );
}
