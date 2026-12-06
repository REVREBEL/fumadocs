import React from "react";

export type BadgeCategory =
  | "status"
  | "label"
  | "version"
  | "required"
  | "deprecated";

export type BadgeVariant =
  | "default"
  | "success"
  | "warn"
  | "warning"
  | "danger"
  | "error"
  | "info"
  | "pending"
  | "active"
  | "inactive"
  | "draft"
  | "published"
  | "archived"
  | "processing"
  | "disabled"
  | "label"
  | "version"
  | "required"
  | "deprecated";

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
  category?: BadgeCategory;
};

const STATUS_ALIASES: Partial<Record<BadgeVariant, string>> = {
  warn: "warning",
  danger: "error",
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = "default",
      category,
      className = "",
      children,
      style,
      ...props
    },
    ref,
  ) => {
    const effectiveCategory: BadgeCategory =
      category ??
      (variant === "label" ||
      variant === "version" ||
      variant === "required" ||
      variant === "deprecated"
        ? (variant as BadgeCategory)
        : "status");

    const status = STATUS_ALIASES[variant] ?? variant;

    const categoryClass = `ap-badge--${effectiveCategory}`;
    const variantClass = status !== "default" ? `ap-badge--${status}` : "";
    let extraClasses = "";
    if (effectiveCategory === "version") {
      extraClasses = "font-mono";
    } else if (effectiveCategory === "required") {
      extraClasses = "font-bold";
    } else if (effectiveCategory === "deprecated") {
      extraClasses = "line-through opacity-75";
    }

    const themed =
      status !== "default" && effectiveCategory === "status"
        ? {
            backgroundColor: `var(--fd-status-${status}-bg)`,
            color: `var(--fd-status-${status}-text)`,
            borderColor: `var(--fd-status-${status}-border)`,
          }
        : undefined;

    return (
      <span
        ref={ref}
        data-category={effectiveCategory}
        className={`ap-badge ${categoryClass} ${variantClass} ${extraClasses} ${className}`.trim()}
        style={{ ...themed, ...style }}
        {...props}
      >
        {children}
      </span>
    );
  },
);
Badge.displayName = "Badge";

export type AvatarProps = React.HTMLAttributes<HTMLDivElement> & {
  src?: string;
  alt?: string;
  initials?: string;
};

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ src, alt, initials, className = "", ...props }, ref) => (
    <div
      ref={ref}
      className={`inline-flex size-10 items-center justify-center overflow-hidden rounded-fd-full border border-fd-border-subtle bg-fd-bg-surface-subtle font-fd-sans text-fd-sm text-fd-text-primary ${className}`.trim()}
      {...props}
    >
      {src ? (
        <img src={src} alt={alt ?? ""} className="h-full w-full object-cover" />
      ) : (
        (initials ?? "?")
      )}
    </div>
  ),
);
Avatar.displayName = "Avatar";

export const Skeleton = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className = "", ...props }, ref) => (
  <div
    ref={ref}
    className={`animate-pulse rounded-fd-md bg-fd-bg-surface-subtle ${className}`.trim()}
    {...props}
  />
));
Skeleton.displayName = "Skeleton";

export const Spinner = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className = "", ...props }, ref) => (
  <div
    ref={ref}
    role="status"
    aria-label="Loading"
    className={`inline-block size-5 animate-spin rounded-fd-full border-2 border-fd-border-subtle border-t-ap-accent-ember ${className}`.trim()}
    {...props}
  />
));
Spinner.displayName = "Spinner";
