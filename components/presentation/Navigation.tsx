import { Link } from "fumadocs-core/framework";
import { ChevronIcon } from "@/components/navbars/icons";

export type PageNavigationItem = {
  title: string;
  href: string;
  description?: string;
};

export type PageNavigationProps = {
  previous?: PageNavigationItem;
  next?: PageNavigationItem;
  className?: string;
};

export function PageNavigation({
  previous,
  next,
  className = "",
}: PageNavigationProps) {
  if (!previous && !next) return null;

  return (
    <nav
      className={["fd-p-page-nav", className].filter(Boolean).join(" ")}
      aria-label="Pagination"
    >
      {previous ? (
        <Link
          href={previous.href}
          className="fd-p-page-nav__link fd-p-page-nav__link--prev"
          rel="prev"
        >
          <ChevronIcon className="fd-p-page-nav__chevron fd-p-page-nav__chevron--prev" />
          <div className="fd-p-page-nav__text">
            <span className="fd-p-page-nav__hint">Previous</span>
            <span className="fd-p-page-nav__title">{previous.title}</span>
            {previous.description ? (
              <span className="fd-p-page-nav__desc">
                {previous.description}
              </span>
            ) : null}
          </div>
        </Link>
      ) : (
        <div className="fd-p-page-nav__spacer" />
      )}

      {next ? (
        <Link
          href={next.href}
          className="fd-p-page-nav__link fd-p-page-nav__link--next"
          rel="next"
        >
          <div className="fd-p-page-nav__text text-right">
            <span className="fd-p-page-nav__hint">Next</span>
            <span className="fd-p-page-nav__title">{next.title}</span>
            {next.description ? (
              <span className="fd-p-page-nav__desc">{next.description}</span>
            ) : null}
          </div>
          <ChevronIcon className="fd-p-page-nav__chevron fd-p-page-nav__chevron--next" />
        </Link>
      ) : null}
    </nav>
  );
}

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export type BreadcrumbProps = {
  items: readonly BreadcrumbItem[];
  className?: string;
};

export function Breadcrumb({ items, className = "" }: BreadcrumbProps) {
  return (
    <nav
      className={["fd-p-breadcrumb", className].filter(Boolean).join(" ")}
      aria-label="Breadcrumbs"
    >
      <ol className="fd-p-breadcrumb__list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const key = item.href
            ? `${item.href}-${index}`
            : `${item.label}-${index}`;
          return (
            <li key={key} className="fd-p-breadcrumb__item">
              {item.href && !isLast ? (
                <Link href={item.href} className="fd-p-breadcrumb__link">
                  {item.label}
                </Link>
              ) : (
                <span
                  className="fd-p-breadcrumb__current"
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <span className="fd-p-breadcrumb__separator" aria-hidden="true">
                  /
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
