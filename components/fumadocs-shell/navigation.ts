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
  return "";
}

function baseKey(node: NamedNode, position: number): string {
  if (node.$id) return node.$id;
  if (isFolder(node)) return node.$ref?.folder ?? labelOf(node);
  if (isPage(node)) return node.url;
  return node.$id ?? `separator-${position}`;
}

function nodeId(
  node: NamedNode,
  path: string,
  usedIds: Map<string, number>,
): string {
  if (!node.$id) return path;
  const seen = usedIds.get(node.$id) ?? 0;
  usedIds.set(node.$id, seen + 1);
  return seen ? `${node.$id}-${seen + 1}` : node.$id;
}

function isNavigable(node: ShellNavNode): boolean {
  if (node.type === "separator") return false;
  if (node.type === "link") return true;
  return Boolean(node.href) || node.children.some(isNavigable);
}

function normalize(value: string): string {
  return value.replace(/\/+$/, "").replace(/^\/+/, "").toLowerCase();
}

function metadata(
  node: NamedNode,
  overrides: FumadocsShellNavOverrides,
  path: string,
) {
  const description = "description" in node ? node.description : undefined;
  const candidates = [
    path,
    node.$id,
    isPage(node) ? node.url : isFolder(node) ? node.$ref?.folder : undefined,
    labelOf(node),
  ];
  const configuredIcon = candidates
    .flatMap((key) => (key ? [overrides.icons?.[key]] : []))
    .find(Boolean);
  return {
    icon:
      configuredIcon ?? (typeof node.icon === "string" ? node.icon : undefined),
    ariaLabel:
      typeof description === "string" && description.trim()
        ? description
        : undefined,
  };
}

function matchesOverride(
  overrides: readonly string[] | undefined,
  node: NamedNode,
  path: string,
): boolean {
  if (!overrides?.length) return false;
  const candidates = new Set([normalize(path), normalize(labelOf(node))]);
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

function linkNode(
  node: Item,
  path: string,
  overrides: FumadocsShellNavOverrides,
  id: string,
): ShellNavNode {
  return {
    type: "link",
    id,
    value: path,
    label: overrideLabel(overrides, node, path),
    href: node.url,
    external: Boolean(node.external),
    ...metadata(node, overrides, path),
  };
}

function resolveNode(
  node: Node,
  parentPath: string,
  position: number,
  depth: number,
  overrides: FumadocsShellNavOverrides,
  used: Map<string, number>,
  usedIds: Map<string, number>,
): ShellNavNode | null {
  const rawKey = baseKey(node, position);
  const ownPath = parentPath ? `${parentPath}/${rawKey}` : rawKey;
  if (matchesOverride(overrides.exclude, node, ownPath)) return null;

  const seen = used.get(rawKey) ?? 0;
  used.set(rawKey, seen + 1);
  const stableBase = seen ? `${rawKey}-${seen + 1}` : rawKey;
  const path = parentPath ? `${parentPath}/${stableBase}` : stableBase;
  const id = nodeId(node, path, usedIds);

  if (isSeparator(node)) {
    return {
      type: "separator",
      id,
      value: path,
      label: textOf(node.name).trim() || undefined,
    };
  }

  if (isPage(node)) return linkNode(node, path, overrides, id);

  const childUsed = new Map<string, number>();
  const children = node.children
    .map((child, index) =>
      resolveNode(child, path, index, depth + 1, overrides, childUsed, usedIds),
    )
    .filter((child): child is ShellNavNode => child !== null);

  const folderIndex = node.index;
  const indexExcluded = folderIndex
    ? matchesOverride(overrides.exclude, folderIndex, `${path}/index`)
    : false;
  const index = folderIndex && !indexExcluded ? folderIndex : undefined;
  const hasIndex = Boolean(index);
  const navigableChildren = children.filter(isNavigable);
  const total = navigableChildren.length + (hasIndex ? 1 : 0);
  if (total === 0) return null;

  const label = overrideLabel(overrides, node, path);

  if (
    depth > 0 &&
    navigableChildren.length === 1 &&
    !hasIndex &&
    !node.defaultOpen &&
    !node.collapsible &&
    navigableChildren[0].type === "link"
  )
    return navigableChildren[0];

  if (
    depth > 0 &&
    navigableChildren.length === 0 &&
    index &&
    !node.defaultOpen &&
    !node.collapsible
  ) {
    const landing = linkNode(index, `${path}/index`, overrides, id);
    return { ...landing, label };
  }

  return {
    type: "group",
    id,
    value: path,
    label,
    href: index?.url,
    external: Boolean(index?.external),
    children,
    defaultOpen:
      node.defaultOpen ??
      (overrides.defaultOpenLevel !== undefined &&
        depth < overrides.defaultOpenLevel),
    ...metadata(node, overrides, path),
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
    value: `override/${index}`,
    label: link.label,
    href: link.href,
    external: Boolean(link.external),
    icon: link.icon,
    ariaLabel: link.ariaLabel,
    disabled: link.disabled,
  };
}

export function buildShellNavigation(
  root: Root,
  overrides: FumadocsShellNavOverrides = {},
): ShellNavModel {
  const used = new Map<string, number>();
  const usedIds = new Map<string, number>();
  const rootChildren = root.children
    .map((node, index) =>
      resolveNode(node, "", index, 0, overrides, used, usedIds),
    )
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
    .map((node) => {
      const items = node.children.length
        ? node.children
        : node.href
          ? [
              {
                type: "link" as const,
                id: `${node.id}-index`,
                value: `${node.value}/index`,
                label: node.label,
                href: node.href,
                external: Boolean(node.external),
              },
            ]
          : [];
      return {
        id: node.id,
        label: node.label,
        href: node.href,
        external: node.external,
        items,
      };
    });

  return {
    quickLinks,
    sections: orderSections(sections, overrides.sectionOrder),
  };
}

function normalizePath(value: string): string {
  const withoutHash = value.split("#")[0].split("?")[0];
  const trimmed = withoutHash.replace(/\/+$/, "");
  return trimmed || "/";
}

export function isNavItemActive(
  href: string,
  pathname: string,
  external = false,
  exact = true,
): boolean {
  if (external) return false;
  const target = normalizePath(href);
  const current = normalizePath(pathname);
  return exact
    ? target === current
    : target === current ||
        (target !== "/" && current.startsWith(`${target}/`));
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
          isNavItemActive(node.href, pathname, Boolean(node.external), false)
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
