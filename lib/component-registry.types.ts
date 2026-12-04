import type { ComponentType, ReactNode } from "react";

export type SerializableValue =
  | string
  | number
  | boolean
  | null
  | SerializableValue[]
  | { [key: string]: SerializableValue };

export type ComponentCategory =
  | "Actions"
  | "Forms"
  | "Layout"
  | "Data Display"
  | "Feedback"
  | "Presentation"
  | "Navigation"
  | "Pricing";

export type ComponentStatus =
  | "planned"
  | "in development"
  | "ready for visual review"
  | "approved"
  | "production integrated"
  | "deprecated";

export type StyleScope = "ap" | "guest" | "independent";

export type ComponentInventory =
  | "fumadocs-global"
  | "admin-portal"
  | "urban-cowboy";

export type SelectOption<TValue extends string | number = string | number> = {
  value: TValue;
  label: string;
  disabled?: boolean;
};

export type StructuredFieldControl =
  | { kind: "text"; placeholder?: string }
  | { kind: "toggle" }
  | { kind: "number"; min?: number; max?: number; step?: number }
  | { kind: "select"; options: readonly SelectOption[] };

export type PropFieldDefinition = {
  name: string;
  label: string;
  control: StructuredFieldControl;
  default?: SerializableValue;
};

export type CollectionChildSource = {
  element: string;
  attributes?: readonly string[];
  content?: string;
};

export type CollectionControl = {
  kind: "collection";
  fields: readonly PropFieldDefinition[];
  min?: number;
  max?: number;
  itemLabel?: string;
  children?: CollectionChildSource;
};

export type PropControl =
  | StructuredFieldControl
  | CollectionControl
  | { kind: "slot"; source: string };

type PropDefinitionBase = {
  name: string;
  type: string;
  required?: boolean;
  description?: string;
};

export type TextPropDefinition = PropDefinitionBase & {
  control: { kind: "text"; placeholder?: string };
  default?: string;
};

export type TogglePropDefinition = PropDefinitionBase & {
  control: { kind: "toggle" };
  default?: boolean;
};

export type NumberPropDefinition = PropDefinitionBase & {
  control: { kind: "number"; min?: number; max?: number; step?: number };
  default?: number;
};

export type SelectPropDefinition<
  TValue extends string | number = string | number,
> = PropDefinitionBase & {
  control: { kind: "select"; options: readonly SelectOption<TValue>[] };
  default?: TValue;
};

export type SlotPropDefinition = PropDefinitionBase & {
  control: { kind: "slot"; source: string };
};

export type CollectionPropDefinition = PropDefinitionBase & {
  control: CollectionControl;
  default?: SerializableValue[];
};

export type PropDefinition =
  | TextPropDefinition
  | TogglePropDefinition
  | NumberPropDefinition
  | SelectPropDefinition
  | SlotPropDefinition
  | CollectionPropDefinition;

export type ComponentFacets = {
  variants: readonly string[];
  sizes: readonly string[];
  modes: readonly string[];
  states: readonly string[];
};

export type PreviewConfig = {
  scope: StyleScope;
  layout: "single" | "row";
  viewport?: string;
  background?: string;
  padded?: boolean;
  render?: boolean;
};

export type DemoExampleDefinition = {
  id: string;
  label: string;
  props?: Record<string, SerializableValue>;
  instances?: readonly Record<string, SerializableValue>[];
  preview?: Partial<PreviewConfig>;
};

export type DemoDefinition = {
  componentId: string;
  initialProps: Record<string, SerializableValue>;
  examples: readonly DemoExampleDefinition[];
  preview: PreviewConfig;
};

export type ComponentDocs = {
  route: string;
  a11yNotes: string;
  related: readonly string[];
};

export interface ComponentMetadata<TProps> {
  id: string;
  name: string;
  inventory: ComponentInventory;
  category: ComponentCategory;
  description: string;
  sourcePath: string;
  exportName: string;
  propsType: string;
  propSchema: readonly PropDefinition[];
  facets: ComponentFacets;
  defaults: Partial<TProps>;
  demo: DemoDefinition;
  docs: ComponentDocs;
  tokens: readonly string[];
  styleScope: StyleScope;
  status: ComponentStatus;
}

export interface ComponentRuntime<TProps extends object> {
  component: ComponentType<TProps>;
  prepare: (values: Record<string, SerializableValue>) => TProps;
  render: (props: TProps, key?: string) => ReactNode;
  renderValues: (
    values: Record<string, SerializableValue>,
    key?: string,
  ) => ReactNode;
  renderExample: (exampleId: string) => ReactNode | undefined;
}

export interface ComponentDefinition<TProps extends object> {
  metadata: ComponentMetadata<TProps>;
  component: ComponentType<TProps>;
  prepare: (values: Record<string, SerializableValue>) => TProps;
}

export interface RegisteredComponent {
  readonly id: string;
  readonly name: string;
  readonly inventory: ComponentInventory;
  readonly category: ComponentCategory;
  readonly description: string;
  readonly sourcePath: string;
  readonly exportName: string;
  readonly propsType: string;
  readonly propSchema: readonly PropDefinition[];
  readonly facets: ComponentFacets;
  readonly variants: readonly string[];
  readonly sizes: readonly string[];
  readonly defaults: unknown;
  readonly demo: DemoDefinition;
  readonly docs: ComponentDocs;
  readonly tokens: readonly string[];
  readonly styleScope: StyleScope;
  readonly status: ComponentStatus;
  readonly related: readonly string[];
}

export interface TypedComponent<TProps extends object>
  extends ComponentMetadata<TProps>,
    Pick<RegisteredComponent, "variants" | "sizes" | "related"> {
  runtime: ComponentRuntime<TProps>;
}
