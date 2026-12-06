import React from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "subtle"
  | "link"
  | "emphasis"
  | "destructive"
  | "ember"
  | "amber";

export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      className = "",
      children,
      type = "button",
      ...props
    },
    ref,
  ) => {
    const variantClass =
      variant === "primary"
        ? "ap-btn--primary"
        : variant === "secondary"
          ? "ap-btn--secondary"
          : variant === "emphasis" || variant === "ember"
            ? "ap-btn--emphasis"
            : variant === "amber"
              ? "ap-btn--amber"
              : variant === "outline"
                ? "ap-btn--outline"
                : variant === "ghost"
                  ? "ap-btn--ghost"
                  : variant === "subtle"
                    ? "ap-btn--subtle"
                    : variant === "link"
                      ? "ap-btn--link"
                      : "ap-btn--destructive"; // covers "danger" and "destructive"

    const sizeClass =
      size === "sm"
        ? "ap-btn--sm"
        : size === "lg"
          ? "ap-btn--lg"
          : "ap-btn--md";

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading ? "true" : undefined}
        className={`ap-btn ${variantClass} ${sizeClass} ${loading ? "ap-btn--loading" : ""} ${className}`.trim()}
        {...props}
      >
        {loading ? (
          <span className="ap-animate-pulse-subtle" aria-hidden="true">
            …
          </span>
        ) : null}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";

export type IconButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  "aria-label": string;
  shape?: "square" | "circle";
  size?: ButtonSize;
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      shape = "square",
      size = "md",
      className = "",
      type = "button",
      children,
      ...props
    },
    ref,
  ) => {
    const sizeClass =
      size === "sm" ? "size-8" : size === "lg" ? "size-12" : "size-10";
    const radiusClass =
      shape === "circle" ? "rounded-fd-full" : "rounded-fd-md";
    return (
      <button
        ref={ref}
        type={type}
        className={`ap-btn ap-btn--ghost ${sizeClass} ${radiusClass} p-0 ${className}`.trim()}
        {...props}
      >
        {children}
      </button>
    );
  },
);
IconButton.displayName = "IconButton";
