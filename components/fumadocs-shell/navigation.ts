import type {
  Folder,
  Item,
  Node,
  Root,
  Separator,
} from "fumadocs-core/page-tree";
import type {
  FumadocsShellLink,
  FumadocsShellNavOverrides,
  ShellNavModel,
  ShellNavNode,
  ShellNavSection,
} from "./types";

type NamedNode = Folder | Item | Separator;

const isFolder = (node: Node): node is Folder => node.type === "folder";
const isPage = (node: Node): node is Item => node.type === "page";
const isSeparator = (node: Node): node is Separator =>
  node.type === "separator";

function textOf(value: unknown): string {
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  if (Array.isArray(value)) return value.map(textOf).join("");
  if (value && typeof value === "object" && "props" in value) {
    const props = (value as { props?: { children?: unknown } }).props;
    if (props) return textOf(props.children);
  }
  return "";
}

function labelOf(node: NamedNode): string {
  const label = textOf(node.name).trim();
  if (label) return label;
  if (isPage(node)) return node.url;
  if (isFolder(node)) return node.$ref?.folder ?? "Untitled";
  return "Separator";
}

function baseKey(node: NamedNode, position: number): string {
  if (node.$id) return node.$id;
  if (isFolder(node)) return node.$ref?.folder ?? labelOf(node);
  if (isPage(node)) return node.url;
  return node.$id ?? `separator-${position}`;
}

function childKey(
  node: NamedNode,
  parentPath: string,
  position: number,
): string {
  const base = baseKey(node, position);
  return parentPath ? `${parentPath}/${base}` : base;
}

function normalize(value: string): string {
  return value.replace(/\/+$/, "").replace(/^\/+/, "").toLowerCase();
}

function matchesOverride(
  overrides: readonly string[] | undefined,
  node: NamedNode,
  path: string,
): boolean {
  if (!overrides?.length) return false;
  const label = normalize(labelOf(node));
  const candidates = new Set([normalize(path), label]);
  if (node.$id) candidates.add(normalize(node.$id));
  if (isFolder(node) && node.$ref?.folder)
    candidates.add(normalize(node.$ref.folder));
  if (isPage(node)) candidates.add(normalize(node.url));
  return overrides.some((value) => candidates.has(normalize(value)));
}

function overrideLabel(
  overrides: FumadocsShellNavOverrides,
  node: NamedNode,
  path: string,
): string {
  const labels = overrides.labels;
  if (!labels) return labelOf(node);
  for (const [key, label] of Object.entries(labels)) {
    if (normalize(key) === normalize(path)) return label;
    if (node.$id && normalize(key) === normalize(node.$id)) return label;
  }
  return labelOf(node);
}

function firstPageUrl(node: Node): string | undefined {
  if (isPage(node)) return node.url;
  if (isSeparator(node)) return undefined;
  if (node.index) return node.index.url;
  for (const child of node.children) {
    const url = firstPageUrl(child);
    if (url) return url;
  }
  return undefined;
}

function linkNode(
  node: Item,
  path: string,
  overrides: FumadocsShellNavOverrides,
): ShellNavNode {
  return {
    type: "link",
    id: path,
    label: overrideLabel(overrides, node, path),
    href: node.url,
    external: Boolean(node.external),
  };
}

function resolveNode(
  node: Node,
  parentPath: string,
  position: number,
  depth: number,
  overrides: FumadocsShellNavOverrides,
  used: Map<string, number>,
): ShellNavNode | null {
  const rawKey = baseKey(node, position);
  const ownPath = parentPath ? `${parentPath}/${rawKey}` : rawKey;
  if (matchesOverride(overrides.exclude, node, ownPath)) return null;

  const seen = used.get(rawKey) ?? 0;
  used.set(rawKey, seen + 1);
  const path = childKey(
    { ...node, $id: seen ? `${rawKey}-${seen + 1}` : undefined } as NamedNode,
    parentPath,
    position,
  );

  if (isSeparator(node)) {
    if (!node.name) return null;
    return {
      type: "separator",
      id: path,
      label: textOf(node.name) || undefined,
    };
  }

  if (isPage(node)) return linkNode(node, path, overrides);

  const childUsed = new Map<string, number>();
  const children = node.children
    .map((child, index) =>
      resolveNode(child, path, index, depth + 1, overrides, childUsed),
    )
    .filter((child): child is ShellNavNode => child !== null);

  const hasIndex = Boolean(node.index);
  const indexLink: ShellNavNode | null = node.index
    ? {
        type: "link",
        id: `${path}/index`,
        label: overrideLabel(overrides, node.index, `${path}/index`),
        href: node.index.url,
        external: Boolean(node.index.external),
      }
    : null;
  const total = children.length + (indexLink ? 1 : 0);
  if (total === 0) return null;

  const label = overrideLabel(overrides, node, path);

  if (
    depth > 0 &&
    total === 1 &&
    !hasIndex &&
    !node.defaultOpen &&
    !node.collapsible &&
    children[0].type === "link"
  )
    return children[0];

  return {
    type: "group",
    id: path,
    label,
    href: indexLink && indexLink.type === "link" ? indexLink.href : undefined,
    external:
      indexLink && indexLink.type === "link" ? indexLink.external : false,
    children:
      indexLink && indexLink.type === "link"
        ? [indexLink, ...children]
        : children,
    defaultOpen:
      node.defaultOpen ??
      (overrides.defaultOpenLevel !== undefined &&
        depth < overrides.defaultOpenLevel),
  };
}

function orderSections(
  sections: readonly ShellNavSection[],
  order: readonly string[] | undefined,
): ShellNavSection[] {
  if (!order?.length) return [...sections];
  const rank = (section: ShellNavSection) => {
    const candidates = new Set([
      normalize(section.id),
      normalize(section.label),
    ]);
    const index = order.findIndex((value) => candidates.has(normalize(value)));
    return index === -1 ? order.length : index;
  };
  return [...sections].sort((a, b) => rank(a) - rank(b));
}

function quickLinkFromItem(
  link: FumadocsShellLink,
  index: number,
): ShellNavNode {
  return {
    type: "link",
    id: link.id ?? `override-quick-${index}`,
    label: link.label,
    href: link.href,
    external: Boolean(link.external),
    icon: link.icon,
  };
}

export function buildShellNavigation(
  root: Root,
  overrides: FumadocsShellNavOverrides = {},
): ShellNavModel {
  const used = new Map<string, number>();
  const rootChildren = root.children
    .map((node, index) => resolveNode(node, "", index, 0, overrides, used))
    .filter((node): node is ShellNavNode => node !== null);

  const quickLinks: ShellNavNode[] = rootChildren.filter(
    (node): node is ShellNavNode =>
      node.type === "link" || node.type === "separator",
  );
  for (const link of overrides.extraQuickLinks ?? [])
    quickLinks.push(quickLinkFromItem(link, quickLinks.length));

  const sections: ShellNavSection[] = rootChildren
    .filter(
      (node): node is Extract<ShellNavNode, { type: "group" }> =>
        node.type === "group",
    )
    .map((node) => ({
      id: node.id,
      label: node.label,
      items: node.children,
    }));

  return {
    quickLinks,
    sections: orderSections(sections, overrides.sectionOrder),
  };
}

export function isNavItemActive(
  href: string,
  pathname: string,
  external = false,
): boolean {
  if (external) return false;
  const normalizePath = (value: string) => {
    const withoutHash = value.split("#")[0].split("?")[0];
    const trimmed = withoutHash.replace(/\/+$/, "");
    return trimmed || "/";
  };
  const target = normalizePath(href);
  const current = normalizePath(pathname);
  return (
    target === current || (target !== "/" && current.startsWith(`${target}/`))
  );
}

export function findActiveNavIds(
  model: ShellNavModel,
  pathname: string,
): string[] {
  const ids: string[] = [];
  const visit = (nodes: readonly ShellNavNode[], ancestors: string[]) => {
    for (const node of nodes) {
      if (
        node.type === "link" &&
        isNavItemActive(node.href, pathname, node.external)
      )
        ids.push(...ancestors);
      if (node.type === "group") {
        const next = [...ancestors, node.id];
        if (
          node.href &&
          isNavItemActive(node.href, pathname, Boolean(node.external))
        )
          ids.push(...ancestors);
        visit(node.children, next);
      }
    }
  };
  visit(model.quickLinks, []);
  for (const section of model.sections) visit(section.items, [section.id]);
  return [...new Set(ids)];
}

export function collectDefaultOpenIds(model: ShellNavModel): string[] {
  const ids: string[] = [];
  const visit = (nodes: readonly ShellNavNode[]) => {
    for (const node of nodes) {
      if (node.type !== "group") continue;
      if (node.defaultOpen) ids.push(node.id);
      visit(node.children);
    }
  };
  for (const section of model.sections) visit(section.items);
  return ids;
}

export function groupHref(node: Extract<ShellNavNode, { type: "group" }>) {
  return node.href ?? firstPageUrlFromChildren(node);

  function firstPageUrlFromChildren(
    group: Extract<ShellNavNode, { type: "group" }>,
  ): string | undefined {
    for (const child of group.children) {
      if (child.type === "link") return child.href;
      if (child.type === "group") {
        const url = groupHref(child);
        if (url) return url;
      }
    }
    return undefined;
  }
}

export function navContexts(model: ShellNavModel) {
  return model.sections.flatMap((section) => {
    for (const item of section.items) {
      if (item.type === "link")
        return [{ label: section.label, href: item.href }];
      if (item.type === "group") {
        const href = groupHref(item);
        if (href) return [{ label: section.label, href }];
      }
    }
    return [];
  });
}

export function navigationSummary(model: ShellNavModel) {
  const countLinks = (nodes: readonly ShellNavNode[]): number =>
    nodes.reduce(
      (total, node) =>
        total +
        (node.type === "link"
          ? 1
          : node.type === "group"
            ? countLinks(node.children)
            : 0),
      0,
    );
  return {
    sections: model.sections.length,
    quickLinks: countLinks(model.quickLinks),
    sectionLinks: model.sections.reduce(
      (total, section) => total + countLinks(section.items),
      0,
    ),
  };
}

export type { ShellNavModel };
export type ShellNavContext = { label: string; href: string };
export { firstPageUrl as findFirstPageUrl };
