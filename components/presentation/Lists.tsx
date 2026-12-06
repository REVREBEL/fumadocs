import { Link } from "fumadocs-core/framework";
import type React from "react";
import type { ReactNode } from "react";
import { ChevronIcon, resolveShellIcon } from "@/components/navbars/icons";

export type LinkedListItem = {
  title: string;
  description?: string;
  href: string;
  icon?: string | ReactNode;
  external?: boolean;
};

export type LinkedListProps = React.HTMLAttributes<HTMLUListElement> & {
  items: readonly LinkedListItem[];
  className?: string;
};

export function LinkedList({
  items,
  className = "",
  ...props
}: LinkedListProps) {
  return (
    <ul
      className={["fd-p-linked-list", className].filter(Boolean).join(" ")}
      {...props}
    >
      {items.map((item) => {
        const iconNode =
          typeof item.icon === "string"
            ? resolveShellIcon(item.icon, 18)
            : item.icon;
        return (
          <li key={item.href} className="fd-p-linked-list__item">
            <Link
              href={item.href}
              className="fd-p-linked-list__link"
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
            >
              {iconNode ? (
                <span className="fd-p-linked-list__icon" aria-hidden="true">
                  {iconNode}
                </span>
              ) : null}
              <div className="fd-p-linked-list__content">
                <span className="fd-p-linked-list__title">{item.title}</span>
                {item.description ? (
                  <span className="fd-p-linked-list__description">
                    {item.description}
                  </span>
                ) : null}
              </div>
              <ChevronIcon className="fd-p-linked-list__chevron" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export type IconListItem = {
  id?: string;
  text: ReactNode;
  icon?: string | ReactNode;
  iconColor?: string;
};

export type IconListProps = React.HTMLAttributes<HTMLUListElement> & {
  items?: readonly IconListItem[];
  children?: ReactNode;
  className?: string;
};

export function IconList({
  items,
  children,
  className = "",
  ...props
}: IconListProps) {
  return (
    <ul
      className={["fd-p-icon-list", className].filter(Boolean).join(" ")}
      {...props}
    >
      {items
        ? items.map((item, index) => {
            const iconNode =
              typeof item.icon === "string"
                ? resolveShellIcon(item.icon, 16)
                : (item.icon ?? resolveShellIcon("check", 16));
            const key = item.id ?? `icon-item-${index}`;
            return (
              <li key={key} className="fd-p-icon-list__item">
                <span
                  className="fd-p-icon-list__icon"
                  style={{ color: item.iconColor }}
                  aria-hidden="true"
                >
                  {iconNode}
                </span>
                <span className="fd-p-icon-list__text">{item.text}</span>
              </li>
            );
          })
        : children}
    </ul>
  );
}

export type DescriptionItem = {
  id?: string;
  term: ReactNode;
  description: ReactNode;
};

export type DescriptionListProps = React.HTMLAttributes<HTMLDListElement> & {
  items?: readonly DescriptionItem[];
  children?: ReactNode;
  className?: string;
  horizontal?: boolean;
};

export function DescriptionList({
  items,
  children,
  className = "",
  horizontal = false,
  ...props
}: DescriptionListProps) {
  return (
    <dl
      className={[
        "fd-p-desc-list",
        horizontal ? "fd-p-desc-list--horizontal" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {items
        ? items.map((item, index) => {
            const key = item.id ?? `desc-item-${index}`;
            return (
              <div key={key} className="fd-p-desc-list__row">
                <dt className="fd-p-desc-list__term">{item.term}</dt>
                <dd className="fd-p-desc-list__desc">{item.description}</dd>
              </div>
            );
          })
        : children}
    </dl>
  );
}
