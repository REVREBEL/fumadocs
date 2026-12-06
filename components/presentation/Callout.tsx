import type { ReactNode } from "react";
import { resolveShellIcon } from "@/components/navbars/icons";

export type CalloutIntent =
  | "note"
  | "tip"
  | "info"
  | "information"
  | "warning"
  | "error"
  | "danger"
  | "success";

export type CalloutVariant =
  | "info"
  | "success"
  | "warning"
  | "error"
  | "note"
  | "tip";

export type CalloutProps = {
  title?: string;
  variant?: CalloutVariant;
  type?: CalloutIntent;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
};

const intentToVariant: Record<string, CalloutVariant> = {
  note: "note",
  tip: "tip",
  info: "info",
  information: "info",
  warning: "warning",
  error: "error",
  danger: "error",
  success: "success",
};

const variantIcons: Record<CalloutVariant, string> = {
  note: "doc",
  tip: "sparkle",
  info: "info",
  success: "check",
  warning: "warning",
  error: "error",
};

export function Callout({
  title,
  variant,
  type,
  icon,
  children,
  className = "",
}: CalloutProps) {
  const resolvedVariant: CalloutVariant =
    (type && intentToVariant[type]) ?? variant ?? "info";

  const resolvedIcon =
    typeof icon === "string"
      ? resolveShellIcon(icon, 18)
      : (icon ?? resolveShellIcon(variantIcons[resolvedVariant], 18));

  return (
    <aside
      className={["fd-p-callout", className].filter(Boolean).join(" ")}
      data-variant={resolvedVariant}
      aria-label={title ?? `${resolvedVariant} callout`}
    >
      <span className="fd-p-callout__icon" aria-hidden="true">
        {resolvedIcon}
      </span>
      <div className="fd-p-callout__body">
        {title ? <p className="fd-p-callout__title">{title}</p> : null}
        {children ? (
          <div className="fd-p-callout__content">{children}</div>
        ) : null}
      </div>
    </aside>
  );
}
