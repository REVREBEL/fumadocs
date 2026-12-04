import type { ReactNode } from "react";
import { resolveShellIcon } from "@/components/navbars/icons";

export type CalloutVariant = "info" | "success" | "warning" | "error";

export type CalloutProps = {
  title: string;
  variant?: CalloutVariant;
  icon?: string;
  children?: ReactNode;
  className?: string;
};

const variantIcons: Record<CalloutVariant, string> = {
  info: "info",
  success: "check",
  warning: "warning",
  error: "error",
};

export function Callout({
  title,
  variant = "info",
  icon,
  children,
  className = "",
}: CalloutProps) {
  return (
    <aside
      className={["fd-p-callout", className].filter(Boolean).join(" ")}
      data-variant={variant}
      aria-label={title}
    >
      <span className="fd-p-callout__icon" aria-hidden="true">
        {resolveShellIcon(icon ?? variantIcons[variant], 18)}
      </span>
      <div className="fd-p-callout__body">
        <p className="fd-p-callout__title">{title}</p>
        {children ? (
          <div className="fd-p-callout__content">{children}</div>
        ) : null}
      </div>
    </aside>
  );
}
