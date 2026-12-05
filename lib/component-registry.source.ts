import {
  asItems,
  type PlaygroundState,
  seedValues,
  valuesForExample,
} from "./component-registry.state.ts";
import type {
  CollectionPropDefinition,
  RegisteredComponent,
  SerializableValue,
} from "./component-registry.types";

type SourceEntry = Pick<
  RegisteredComponent,
  "name" | "exportName" | "sourcePath" | "propSchema" | "demo"
>;

export type SourceResult = {
  code: string;
  exampleId: string | null;
  edited: boolean;
};

function stringLiteral(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`;
}

function text(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;");
}

function attribute(
  name: string,
  value: SerializableValue | undefined,
): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "string") {
    return /["\\\n\r&<>]/.test(value)
      ? `${name}={${JSON.stringify(value)}}`
      : `${name}=${stringLiteral(value)}`;
  }
  return `${name}={${JSON.stringify(value)}}`;
}

function collectionChildren(
  control: CollectionPropDefinition["control"],
  value: SerializableValue | undefined,
): { elements: string[]; lines: string[] } {
  const mapping = control.children;
  if (!mapping) return { elements: [], lines: [] };
  const elements = [mapping.element];
  const lines: string[] = [];
  for (const item of asItems(value)) {
    const attributes = (mapping.attributes ?? [])
      .map((field) => attribute(field, item[field]))
      .filter((entry): entry is string => entry !== undefined);
    const open = `<${mapping.element}${
      attributes.length ? ` ${attributes.join(" ")}` : ""
    }`;
    const content = mapping.content ? item[mapping.content] : undefined;
    if (typeof content === "string" && content.length > 0) {
      lines.push(`${open}>${text(content)}</${mapping.element}>`);
    } else {
      lines.push(`${open} />`);
    }
  }
  return { elements, lines };
}

export function sourceFromValues(
  entry: SourceEntry,
  values: Record<string, SerializableValue>,
): string {
  const attributes: string[] = [];
  const lines: string[] = [];
  const childElements: string[] = [];

  for (const prop of entry.propSchema) {
    const value = values[prop.name];
    if (prop.control.kind === "slot") {
      if (value !== undefined && value !== null) {
        if (prop.name === "children" && typeof value === "string") {
          lines.push(text(value));
        } else {
          const rendered = attribute(prop.name, value);
          if (rendered !== undefined) attributes.push(rendered);
        }
      } else if (prop.required) {
        attributes.push(`${prop.name}={${prop.name}}`);
      }
      continue;
    }
    if (prop.control.kind === "collection") {
      const children = collectionChildren(prop.control, value);
      childElements.push(...children.elements);
      lines.push(...children.lines);
      continue;
    }
    if (prop.name === "children") {
      if (typeof value === "string" && value.length > 0) {
        lines.push(text(value));
      }
      continue;
    }
    const rendered = attribute(prop.name, value);
    if (rendered !== undefined) attributes.push(rendered);
  }

  const names = childElements.length
    ? `${entry.exportName}, ${[...new Set(childElements)].join(", ")}`
    : entry.exportName;
  const publicPath = entry.sourcePath.match(
    /^components\/(primitives|presentation|navbars|fumadocs-shell|playground)\//,
  )?.[1];
  const provenance = `// ${names} · ${entry.sourcePath}`;
  const slots = entry.propSchema.filter(
    (prop) =>
      prop.control.kind === "slot" &&
      prop.required &&
      values[prop.name] == null,
  );
  const header = [
    provenance,
    ...(publicPath
      ? [`import { ${names} } from "@/components/${publicPath}";`]
      : []),
    ...slots.map(
      (prop) =>
        `// Supply required ${prop.name}: ${prop.type} in your application.`,
    ),
  ].join("\n");
  const open = `<${entry.exportName}${
    attributes.length ? `\n  ${attributes.join("\n  ")}\n` : ""
  }`;

  if (lines.length === 0) return `${header}\n${open} />`;
  const body = lines.map((line) => `  ${line}`).join("\n");
  return `${header}\n${open}>\n${body}\n</${entry.exportName}>`;
}

function sameValues(
  left: Record<string, SerializableValue>,
  right: Record<string, SerializableValue>,
): boolean {
  const leftKeys = Object.keys(left).sort();
  const rightKeys = Object.keys(right).sort();
  if (
    leftKeys.length !== rightKeys.length ||
    leftKeys.some((key, index) => key !== rightKeys[index])
  ) {
    return false;
  }
  return leftKeys.every(
    (key) => JSON.stringify(left[key]) === JSON.stringify(right[key]),
  );
}

export function sourceFromState(
  entry: SourceEntry,
  state: PlaygroundState,
): SourceResult {
  const example = state.exampleId
    ? entry.demo.examples.find((item) => item.id === state.exampleId)
    : undefined;
  const baseline = example
    ? valuesForExample(entry, example.id)
    : seedValues(entry);
  const edited = !sameValues(state.values, baseline);
  const values = example && !edited ? baseline : state.values;
  const label = example
    ? `Example: ${example.label}${edited ? " (edited)" : ""}`
    : "Live configuration";
  return {
    code: `// ${label}\n${sourceFromValues(entry, values)}`,
    exampleId: state.exampleId,
    edited,
  };
}

export function sourceFromExample(
  entry: SourceEntry,
  exampleId: string,
): string | undefined {
  if (!entry.demo.examples.some((item) => item.id === exampleId)) {
    return undefined;
  }
  return sourceFromState(entry, {
    exampleId,
    values: valuesForExample(entry, exampleId),
    itemKeys: {},
  }).code;
}
