"use client";

import { Link } from "fumadocs-core/framework";
import { type ReactNode, useEffect, useState } from "react";
import { resolveShellIcon } from "@/components/navbars/icons";

export type BannerVariant =
  | "info"
  | "rainbow"
  | "warning"
  | "success"
  | "neutral";
export type BannerPlacement = "shell" | "page";

export type BannerProps = {
  id?: string;
  variant?: BannerVariant;
  placement?: BannerPlacement;
  icon?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  href?: string;
  children: ReactNode;
  className?: string;
};

export function Banner({
  id,
  variant = "info",
  placement = "page",
  icon,
  dismissible = true,
  onDismiss,
  href,
  children,
  className = "",
}: BannerProps) {
  const storageKey = id ? `fd-banner-dismissed-${id}` : null;
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!storageKey || typeof window === "undefined") {
      setDismissed(false);
      return;
    }
    const update = () => {
      try {
        setDismissed(localStorage.getItem(storageKey) === "true");
      } catch {
        setDismissed(false);
      }
    };
    update();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === storageKey) {
        setDismissed(event.newValue === "true");
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [storageKey]);

  const handleDismiss = () => {
    setDismissed(true);
    if (storageKey && typeof window !== "undefined") {
      try {
        localStorage.setItem(storageKey, "true");
      } catch {
        // Ignore storage error
      }
    }
    onDismiss?.();
  };

  if (dismissed) return null;

  const resolvedIcon =
    typeof icon === "string" ? resolveShellIcon(icon, 16) : icon;

  const content = (
    <div className="fd-p-banner__content">
      {resolvedIcon ? (
        <span className="fd-p-banner__icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      ) : null}
      <span className="fd-p-banner__text">{children}</span>
    </div>
  );

  return (
    <aside
      className={["fd-p-banner", className].filter(Boolean).join(" ")}
      data-variant={variant}
      data-placement={placement}
      data-banner-id={id}
      aria-label="Banner announcement"
    >
      {href ? (
        <Link className="fd-p-banner__link" href={href}>
          {content}
        </Link>
      ) : (
        content
      )}
      {dismissible ? (
        <button
          type="button"
          className="fd-p-banner__close"
          aria-label="Dismiss banner"
          onClick={handleDismiss}
        >
          {resolveShellIcon("cross", 14) ?? "×"}
        </button>
      ) : null}
    </aside>
  );
}

export type AnnouncementBannerProps = Omit<BannerProps, "variant"> & {
  tag?: string;
};

export function AnnouncementBanner({
  tag = "New",
  children,
  ...props
}: AnnouncementBannerProps) {
  return (
    <Banner variant="rainbow" {...props}>
      {tag ? <span className="fd-p-banner__tag">{tag}</span> : null}
      {children}
    </Banner>
  );
}
