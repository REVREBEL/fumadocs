import type { ReactNode } from "react";
import {
  componentDefinitions,
  getTypedComponentEntry,
} from "@/lib/component-registry";
import {
  type ComponentResolver,
  type RenderOptions,
  renderComponentDemo,
} from "@/lib/component-registry.render";

export const registryResolver: ComponentResolver = (componentId) => {
  const entry = getTypedComponentEntry(componentId);
  return entry ? { render: entry.runtime.renderValues } : undefined;
};

export function listRegisteredIds(): readonly string[] {
  return componentDefinitions.map((entry) => entry.id);
}

export function renderRegisteredComponent(
  componentId: string,
  options: RenderOptions = {},
): ReactNode {
  const entry = getTypedComponentEntry(componentId);
  return entry
    ? renderComponentDemo(entry.demo, registryResolver, options)
    : null;
}
