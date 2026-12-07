import { Link } from "fumadocs-core/framework";
import { Cards } from "fumadocs-ui/components/card";
import type { ReactNode } from "react";
import { resolveShellIcon } from "@/components/navbars/icons";

export { Cards };

export type CardGridProps = {
  columns?: 2 | 3;
  children: ReactNode;
  className?: string;
};

export type GridCardProps = {
  title: string;
  description?: string;
  href?: string;
  icon?: string;
  children?: ReactNode;
  className?: string;
};

export function CardGrid({
  columns = 2,
  children,
  className = "",
}: CardGridProps) {
  return (
    <div
      className={["fd-p-card-grid", className].filter(Boolean).join(" ")}
      data-columns={columns}
    >
      {children}
    </div>
  );
}

export function GridCard({
  title,
  description,
  href,
  icon,
  children,
  className = "",
}: GridCardProps) {
  const content = (
    <>
      {icon ? (
        <span className="fd-p-card__icon" aria-hidden="true">
          {resolveShellIcon(icon, 18)}
        </span>
      ) : null}
      <span className="fd-p-card__title">{title}</span>
      {description ? (
        <span className="fd-p-card__description">{description}</span>
      ) : null}
      {children ? <span className="fd-p-card__extra">{children}</span> : null}
    </>
  );
  const classes = ["fd-p-card", className].filter(Boolean).join(" ");
  return href ? (
    <Link className={classes} href={href}>
      {content}
    </Link>
  ) : (
    <div className={classes}>{content}</div>
  );
}
