import type { ReactNode } from "react";

export type LogoPillProps = {
  label: string;
  logo?: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
};

export function LogoPill({
  label,
  logo,
  href,
  onClick,
  className = "",
}: LogoPillProps) {
  const classes = ["ap-logo-pill", className].filter(Boolean).join(" ");
  const content = (
    <>
      {logo ? (
        <span className="ap-logo-pill__mark" aria-hidden="true">
          {logo}
        </span>
      ) : null}
      <span className="ap-logo-pill__label">{label}</span>
    </>
  );

  if (href) {
    return (
      <a className={classes} href={href} aria-label={label}>
        {content}
      </a>
    );
  }

  if (onClick) {
    return (
      <button
        className={classes}
        type="button"
        onClick={onClick}
        aria-label={label}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={classes} aria-label={label}>
      {content}
    </span>
  );
}
