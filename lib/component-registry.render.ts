import { createElement, type ReactNode } from "react";
import type {
  DemoDefinition,
  DemoExampleDefinition,
  PreviewConfig,
  SerializableValue,
} from "./component-registry.types";

export function exampleInstances(
  example: DemoExampleDefinition,
): readonly Record<string, SerializableValue>[] {
  return example.instances ?? (example.props ? [example.props] : []);
}

export type RuntimeBinding = {
  render: (
    props: Record<string, SerializableValue | unknown>,
    key?: string,
  ) => ReactNode;
};

export type ComponentResolver = (
  componentId: string,
) => RuntimeBinding | undefined;

export type RenderOptions = {
  values?: Record<string, SerializableValue | unknown>;
  exampleId?: string;
  bare?: boolean;
};

function resolvePreview(
  definition: DemoDefinition,
  exampleId?: string,
): PreviewConfig {
  const example = exampleId
    ? definition.examples.find((item) => item.id === exampleId)
    : undefined;
  return { ...definition.preview, ...example?.preview };
}

export function renderComponentDemo(
  definition: DemoDefinition,
  resolver: ComponentResolver,
  options: RenderOptions = {},
): ReactNode {
  const binding = resolver(definition.componentId);
  if (!binding) return null;

  const example = options.exampleId
    ? definition.examples.find((item) => item.id === options.exampleId)
    : undefined;
  const instances = example
    ? exampleInstances(example)
    : [definition.initialProps];
  const preview = resolvePreview(definition, options.exampleId);

  const rendered = instances.map((instance, index) =>
    binding.render(
      {
        ...definition.initialProps,
        ...instance,
        ...(options.values ?? {}),
      },
      `registry-${definition.componentId}-${index}`,
    ),
  );

  if (rendered.length === 1 && (preview.layout === "single" || options.bare)) {
    return rendered[0];
  }

  return createElement(
    "div",
    {
      className: "ap-playground-examples",
      "data-layout": preview.layout,
      "data-viewport": preview.viewport,
      "data-background": preview.background,
      "data-padded": String(preview.padded ?? false),
      "data-scope": preview.scope,
    },
    ...rendered,
  );
}

export function renderExample(
  definition: DemoDefinition,
  resolver: ComponentResolver,
  exampleId: string,
): ReactNode {
  return renderComponentDemo(definition, resolver, { exampleId });
}
