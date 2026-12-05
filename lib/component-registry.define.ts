import { type ComponentType, createElement } from "react";
import {
  type ComponentResolver,
  type RuntimeBinding,
  renderComponentDemo,
} from "./component-registry.render.ts";
import type {
  ComponentDefinition,
  ComponentRuntime,
  DemoDefinition,
  SerializableValue,
  TypedComponent,
} from "./component-registry.types";

export function asString(
  value: SerializableValue | undefined,
  fallback = "",
): string {
  return typeof value === "string" ? value : fallback;
}

export function asBoolean(
  value: SerializableValue | undefined,
  fallback = false,
): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function asNumber(
  value: SerializableValue | undefined,
  fallback = 0,
): number {
  return typeof value === "number" ? value : fallback;
}

export function asArray(
  value: SerializableValue | undefined,
): readonly SerializableValue[] {
  return Array.isArray(value) ? value : [];
}

export function asRecord(
  value: SerializableValue | undefined,
): Record<string, SerializableValue> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, SerializableValue>)
    : {};
}

export function oneOf<T extends string | number>(
  value: SerializableValue | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.some((entry) => entry === value) ? (value as T) : fallback;
}

export function createRuntime<TProps extends object>(
  component: ComponentType<TProps>,
  prepare: (values: Record<string, SerializableValue>) => TProps,
  demo: DemoDefinition,
): ComponentRuntime<TProps> {
  const binding: RuntimeBinding = {
    render: (values, key) =>
      createElement(
        component,
        key ? { ...prepare(values), key } : prepare(values),
      ),
  };
  const resolver: ComponentResolver = (componentId) =>
    componentId === demo.componentId ? binding : undefined;

  return {
    component,
    prepare,
    render: (props, key) =>
      createElement(component, key ? { ...props, key } : props),
    renderValues: binding.render,
    renderExample: (exampleId) =>
      demo.examples.some((item) => item.id === exampleId)
        ? renderComponentDemo(demo, resolver, { exampleId, bare: true })
        : undefined,
  };
}

export function defineComponent<TProps extends object>(
  definition: ComponentDefinition<TProps>,
): TypedComponent<TProps> {
  const { metadata } = definition;
  return {
    ...metadata,
    variants: metadata.facets.variants,
    sizes: metadata.facets.sizes,
    runtime: createRuntime(
      definition.component,
      definition.prepare,
      metadata.demo,
    ),
    related: metadata.docs.related,
  };
}
