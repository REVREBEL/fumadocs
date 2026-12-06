import { Link } from "fumadocs-core/framework";
import { GithubInfo } from "fumadocs-ui/components/github-info";
import { InlineTOC } from "fumadocs-ui/components/inline-toc";
import type { ComponentProps, ReactNode } from "react";
import { resolveShellIcon } from "@/components/navbars/icons";

export type { GithubInfoProps } from "fumadocs-ui/components/github-info";
export type { InlineTocProps } from "fumadocs-ui/components/inline-toc";
export { GithubInfo, InlineTOC };

export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "OPTIONS"
  | "HEAD";

export type EndpointLabelProps = {
  method: HttpMethod;
  path: string;
  badge?: string;
  description?: string;
  className?: string;
};

const methodColors: Record<HttpMethod, string> = {
  GET: "var(--fd-shell-status-info, #3b82f6)",
  POST: "var(--fd-shell-status-success, #22c55e)",
  PUT: "var(--fd-shell-status-warning, #eab308)",
  PATCH: "#a855f7",
  DELETE: "var(--fd-shell-status-error, #ef4444)",
  OPTIONS: "var(--fd-shell-muted, #6b7280)",
  HEAD: "var(--fd-shell-muted, #6b7280)",
};

export function EndpointLabel({
  method,
  path,
  badge,
  description,
  className = "",
}: EndpointLabelProps) {
  const color = methodColors[method] ?? "var(--fd-shell-muted)";
  return (
    <div className={["fd-p-endpoint", className].filter(Boolean).join(" ")}>
      <span
        className="fd-p-endpoint__method"
        style={{
          color,
          borderColor: color,
          backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
        }}
      >
        {method}
      </span>
      <code className="fd-p-endpoint__path">{path}</code>
      {badge ? <span className="fd-p-endpoint__badge">{badge}</span> : null}
      {description ? (
        <span className="fd-p-endpoint__desc">{description}</span>
      ) : null}
    </div>
  );
}

export type AnchorLinkProps = ComponentProps<typeof Link> & {
  children: ReactNode;
  className?: string;
};

export function AnchorLink({
  children,
  className = "",
  href,
  ...props
}: AnchorLinkProps) {
  return (
    <Link
      href={href}
      className={["fd-p-anchor-link", className].filter(Boolean).join(" ")}
      {...props}
    >
      <span className="fd-p-anchor-link__text">{children}</span>
      <span className="fd-p-anchor-link__icon" aria-hidden="true">
        {resolveShellIcon("link", 14) ?? "#"}
      </span>
    </Link>
  );
}
