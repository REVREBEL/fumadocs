import React from "react";

export type BadgeVariant =
  | "default"
  | "success"
  | "warn"
  | "danger"
  | "info"
  | "warning"
  | "error"
  | "pending"
  | "active"
  | "inactive"
  | "draft"
  | "published"
  | "archived"
  | "processing"
  | "disabled";

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const STATUS_ALIASES: Partial<Record<BadgeVariant, string>> = {
  warn: "warning",
  danger: "error",
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = "default", className = "", children, style, ...props }, ref) => {
    const status = STATUS_ALIASES[variant] ?? variant;
    const themed =
      status !== "default"
        ? {
            backgroundColor: `var(--fd-status-${status}-bg)`,
            color: `var(--fd-status-${status}-text)`,
            borderColor: `var(--fd-status-${status}-border)`,
          }
        : undefined;
    return (
      <span
        ref={ref}
        className={`ap-badge ${className}`.trim()}
        style={{ ...themed, ...style }}
        {...props}
      >
        {children}
      </span>
    );
  },
);
Badge.displayName = "Badge";

type AvatarProps = React.HTMLAttributes<HTMLDivElement> & {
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
