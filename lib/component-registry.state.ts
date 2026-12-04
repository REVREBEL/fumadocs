import type {
  CollectionPropDefinition,
  PropDefinition,
  RegisteredComponent,
  SerializableValue,
  StructuredFieldControl,
} from "./component-registry.types";

export type PlaygroundEntry = Pick<RegisteredComponent, "propSchema" | "demo">;

export type PlaygroundState = {
  exampleId: string | null;
  values: Record<string, SerializableValue>;
  itemKeys: Record<string, string[]>;
};

export function isCollectionProp(
  prop: PropDefinition,
): prop is CollectionPropDefinition {
  return prop.control.kind === "collection";
}

export function asItems(
  value: SerializableValue | undefined,
): Record<string, SerializableValue>[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) =>
    item !== null && typeof item === "object" && !Array.isArray(item)
      ? item
      : {},
  );
}

export function fieldDefault(
  control: StructuredFieldControl,
): SerializableValue {
  if (control.kind === "toggle") return false;
  if (control.kind === "number") return control.min ?? 0;
  if (control.kind === "select") return control.options[0]?.value ?? "";
  return "";
}

export function seedValues(
  entry: PlaygroundEntry,
): Record<string, SerializableValue> {
  const seed: Record<string, SerializableValue> = {};
  for (const prop of entry.propSchema) {
    if ("default" in prop && prop.default !== undefined) {
      seed[prop.name] = prop.default;
    }
  }
  return { ...seed, ...entry.demo.initialProps };
}

export function seedItemKeys(
  entry: PlaygroundEntry,
  values: Record<string, SerializableValue> = seedValues(entry),
): Record<string, string[]> {
  const keys: Record<string, string[]> = {};
  for (const prop of entry.propSchema) {
    if (isCollectionProp(prop)) {
      keys[prop.name] = asItems(values[prop.name]).map(
        (_, index) => `${prop.name}-seed-${index}`,
      );
    }
  }
  return keys;
}

export function exampleProps(
  entry: PlaygroundEntry,
  exampleId: string,
): Record<string, SerializableValue> | undefined {
  const example = entry.demo.examples.find((item) => item.id === exampleId);
  if (!example) return undefined;
  const instances = example.instances ?? (example.props ? [example.props] : []);
  if (example.props) return example.props;
  return instances.length === 1 ? instances[0] : undefined;
}

export function valuesForExample(
  entry: PlaygroundEntry,
  exampleId: string,
): Record<string, SerializableValue> {
  const props = exampleProps(entry, exampleId);
  return props ? { ...seedValues(entry), ...props } : seedValues(entry);
}

export function createPlaygroundState(entry: PlaygroundEntry): PlaygroundState {
  const values = seedValues(entry);
  return { exampleId: null, values, itemKeys: seedItemKeys(entry, values) };
}

export function selectExampleState(
  entry: PlaygroundEntry,
  exampleId: string,
): PlaygroundState {
  const values = valuesForExample(entry, exampleId);
  return { exampleId, values, itemKeys: seedItemKeys(entry, values) };
}

export function setValue(
  state: PlaygroundState,
  name: string,
  value: SerializableValue,
): PlaygroundState {
  return { ...state, values: { ...state.values, [name]: value } };
}

export function setItemKeys(
  state: PlaygroundState,
  name: string,
  keys: string[],
): PlaygroundState {
  return { ...state, itemKeys: { ...state.itemKeys, [name]: keys } };
}
