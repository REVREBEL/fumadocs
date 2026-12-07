"use client";

import { Link } from "fumadocs-core/framework";
import type { MouseEvent, ReactNode } from "react";

export type NavButtonProps = {
  id?: string;
  value?: string;
  label: string;
  href?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  active?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  variant?: "default" | "primary" | "quiet";
  size?: "sm" | "md";
  external?: boolean;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  className?: string;
};

export function NavButton({
  id,
  value,
  label,
  href,
  onClick,
  active = false,
  disabled = false,
  icon,
  trailingIcon,
  variant = "default",
  size = "md",
  external = false,
  target,
  rel,
  ariaLabel,
  className = "",
}: NavButtonProps) {
  const classes = [
    "ap-nav-button",
    `ap-nav-button--${variant}`,
    `ap-nav-button--${size}`,
    active ? "is-active" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {icon ? (
        <span className="ap-nav-button__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="ap-nav-button__label">{label}</span>
      {trailingIcon ? (
        <span className="ap-nav-button__trailing" aria-hidden="true">
          {trailingIcon}
        </span>
      ) : null}
    </>
  );

  const handleClick = (
    event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  if (href) {
    const resolvedTarget = target ?? (external ? "_blank" : undefined);
    const resolvedRel =
      rel ?? (resolvedTarget === "_blank" ? "noopener noreferrer" : undefined);

    if (disabled) {
      return (
        <span
          id={id}
          className={classes}
          data-value={value}
          data-variant={variant}
          data-size={size}
          aria-disabled="true"
        >
          {content}
        </span>
      );
    }

    return (
      <Link
        id={id}
        className={classes}
        data-value={value}
        data-variant={variant}
        data-size={size}
        href={href}
        target={resolvedTarget}
        rel={resolvedRel}
        aria-current={active ? "page" : undefined}
        aria-label={ariaLabel ?? label}
        title={label}
        onClick={handleClick}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      id={id}
      className={classes}
      data-value={value}
      data-variant={variant}
      data-size={size}
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-pressed={value ? active : undefined}
      aria-label={ariaLabel ?? (label ? undefined : value)}
    >
      {content}
    </button>
  );
}
