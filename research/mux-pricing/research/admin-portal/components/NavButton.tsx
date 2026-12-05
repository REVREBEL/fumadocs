import type { ReactNode } from "react";

export type NavButtonProps = {
  label: string;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  className?: string;
};

export function NavButton({
  label,
  href,
  onClick,
  active = false,
  disabled = false,
  icon,
  className = "",
}: NavButtonProps) {
  const classes = ["ap-nav-button", className].filter(Boolean).join(" ");
  const content = (
    <>
      {icon ? (
        <span className="ap-nav-button__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="ap-nav-button__label">{label}</span>
    </>
  );

  if (href && !disabled) {
    return (
      <a
        className={classes}
        href={href}
        onClick={onClick}
        aria-current={active ? "page" : undefined}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      className={classes}
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
    >
      {content}
    </button>
  );
}
