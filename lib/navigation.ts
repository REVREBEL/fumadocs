import type {
  Folder,
  Item,
  Node,
  Root,
  Separator,
} from "fumadocs-core/page-tree";
import type {
  SidebarGroup,
  SidebarLink,
  SidebarSection,
} from "@/components/navbars/types";

function labelOf(node: { name?: unknown; url?: string }): string {
  if (typeof node.name === "string" && node.name.length > 0) return node.name;
  if (typeof node.url === "string") return node.url;
  return "Untitled";
}

function isFolder(node: Node): node is Folder {
  return node.type === "folder";
}

function isPage(node: Node): node is Item {
  return node.type === "page";
}

function isSeparator(node: Node): node is Separator {
  return node.type === "separator";
}

function pageLink(node: Item): SidebarLink {
  return { label: labelOf(node), href: node.url };
}

function folderGroup(node: Folder): SidebarGroup {
  return {
    type: "group",
    label: labelOf(node),
    items: node.children.filter(isPage).map(pageLink),
  };
}

/** Derive sidebar sections from the Fumadocs page tree; no hardcoded list. */
export function treeToSections(root: Root): SidebarSection[] {
  const sections: { title: string; items: (SidebarGroup | SidebarLink)[] }[] =
    [];

  for (const node of root.children) {
    if (isSeparator(node)) {
      sections.push({ title: labelOf(node), items: [] });
      continue;
    }

    if (isFolder(node)) {
      const items: (SidebarGroup | SidebarLink)[] = [];
      if (node.index) items.push(pageLink(node.index));
      for (const child of node.children) {
        if (isPage(child)) items.push(pageLink(child));
        else if (isFolder(child)) items.push(folderGroup(child));
      }
      if (items.length > 0) sections.push({ title: labelOf(node), items });
      continue;
    }

    if (isPage(node)) {
      const target = sections[sections.length - 1];
      if (target) target.items.push(pageLink(node));
      else sections.push({ title: "Pages", items: [pageLink(node)] });
    }
  }

  return sections;
}

export type NavContext = {
  label: string;
  href: string;
};

/** Root folders become the two navigation contexts in the header. */
export function treeToNavContexts(root: Root): NavContext[] {
  return root.children.flatMap((node): NavContext[] => {
    if (!isFolder(node)) return [];
    const href = node.index?.url ?? node.children.find(isPage)?.url;
    if (!href) return [];
    return [{ label: labelOf(node), href }];
  });
}

/** Root-level pages become quick links in the sidebar. */
export function treeToQuickLinks(root: Root): SidebarLink[] {
  return root.children.filter(isPage).map(pageLink);
}
