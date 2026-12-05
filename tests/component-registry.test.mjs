import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import {
  BADGE_VARIANTS,
  BOOKING_SIZES,
  BOOKING_TONES,
  BOOKING_VARIANTS,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  COMPONENT_INVENTORIES,
  componentMetadata,
  DENSITY_OPTIONS,
  findMetadata,
  listCategories,
  listInventoryMetadata,
  listMetadata,
  RADIUS_OPTIONS,
  STATUS_VARIANTS,
  SURFACE_VARIANTS,
} from "../lib/component-registry.data.ts";
import {
  asArray,
  asBoolean,
  asNumber,
  asRecord,
  asString,
  defineComponent,
  oneOf,
} from "../lib/component-registry.define.ts";
import {
  exampleInstances,
  renderComponentDemo,
  renderExample,
} from "../lib/component-registry.render.ts";

const ORIGINAL_IDS = [
  "button",
  "icon-button",
  "input",
  "form-field",
  "segmented-control",
  "card",
  "data-table",
  "badge",
  "modal",
  "callout",
  "tabs",
  "steps",
  "accordion",
  "card-grid",
  "drawer",
];

function containsFunctions(value) {
  if (typeof value === "function") return true;
  if (value === null || typeof value !== "object") return false;
  return Object.values(value).some(containsFunctions);
}

test("all 15 original entries remain registered alongside the guest proof", () => {
  assert.deepEqual(
    listMetadata().map((entry) => entry.id),
    [...ORIGINAL_IDS, "booking-button"],
  );
  assert.equal(componentMetadata.length, 16);
  for (const id of ORIGINAL_IDS) {
    assert.ok(findMetadata(id), `missing original entry: ${id}`);
  }
  for (const entry of listMetadata()) {
    assert.ok(entry.sourcePath.length > 0, `${entry.id} has no source path`);
    assert.ok(entry.exportName.length > 0, `${entry.id} has no export name`);
    assert.ok(
      entry.docs.route.startsWith("/"),
      `${entry.id} has no docs route`,
    );
    assert.ok(entry.docs.a11yNotes.length > 0, `${entry.id} has no a11y notes`);
  }
});

test("every registry entry points to a real exported component", () => {
  for (const entry of listMetadata()) {
    assert.ok(
      existsSync(entry.sourcePath),
      `${entry.id}: ${entry.sourcePath} does not exist`,
    );
    const source = readFileSync(entry.sourcePath, "utf8");
    const exportPattern = new RegExp(
      `export\\s+(?:function|const|class|let|var)\\s+${entry.exportName}\\b`,
    );
    assert.match(
      source,
      exportPattern,
      `${entry.id}: ${entry.sourcePath} does not export ${entry.exportName}`,
    );
  }
});

test("required implementation callbacks are declared in the schema", () => {
  const injected = {
    "segmented-control": "onChange",
    "data-table": "getKey",
    modal: "onClose",
    drawer: "onClose",
  };
  for (const [id, prop] of Object.entries(injected)) {
    const entry = findMetadata(id);
    assert.ok(
      entry.propSchema.some(
        (item) => item.name === prop && item.required === true,
      ),
      `${id} must declare required ${prop}`,
    );
  }
  const tabs = findMetadata("tabs");
  for (const prop of ["value", "onValueChange"]) {
    assert.ok(
      tabs.propSchema.some((item) => item.name === prop),
      `tabs must declare ${prop}`,
    );
  }
});

test("accordion examples open real items and expose the disabled state", () => {
  const accordion = findMetadata("accordion");
  for (const example of accordion.demo.examples) {
    const items = example.props?.items ?? accordion.demo.initialProps.items;
    for (const value of example.props?.defaultOpen ?? []) {
      assert.ok(
        items.some((item) => item.value === value),
        `${example.id}: defaultOpen ${value} is not an item`,
      );
    }
  }
  const single = accordion.demo.examples.find((entry) => entry.id === "single");
  assert.equal(
    single.props.items.some((item) => item.disabled === true),
    true,
  );
});

test("every entry belongs to exactly one canonical inventory", () => {
  const inventoryIds = COMPONENT_INVENTORIES.map((item) => item.id);
  assert.deepEqual(inventoryIds, [
    "fumadocs-global",
    "admin-portal",
    "urban-cowboy",
  ]);
  for (const entry of listMetadata()) {
    assert.ok(
      inventoryIds.includes(entry.inventory),
      `${entry.id} has an unknown inventory: ${entry.inventory}`,
    );
  }
  assert.deepEqual(
    inventoryIds.map((id) => listInventoryMetadata(id).length),
    [5, 10, 1],
  );
  assert.deepEqual(
    listInventoryMetadata("fumadocs-global").map((entry) => entry.id),
    ["callout", "tabs", "steps", "accordion", "card-grid"],
  );
  assert.deepEqual(
    listInventoryMetadata("urban-cowboy").map((entry) => entry.id),
    ["booking-button"],
  );
  for (const item of COMPONENT_INVENTORIES) {
    assert.ok(item.href.startsWith("/docs/inventories/"), item.id);
    assert.ok(item.label.length > 0 && item.description.length > 0, item.id);
  }
});

test("metadata and demo definitions are fully serializable", () => {
  const serialized = JSON.stringify(listMetadata());
  assert.ok(serialized.length > 0);
  assert.equal(containsFunctions(listMetadata()), false);
  assert.deepEqual(
    JSON.parse(serialized).map((entry) => entry.id),
    [...ORIGINAL_IDS, "booking-button"],
  );
});

test("compatibility fields consumed by ComponentPlayground are present", () => {
  for (const entry of listMetadata()) {
    assert.equal(typeof entry.id, "string");
    assert.equal(typeof entry.name, "string");
    assert.equal(typeof entry.sourcePath, "string");
    assert.equal(typeof entry.status, "string");
    assert.ok(Array.isArray(entry.docs.related));
  }
  assert.ok(listCategories().includes("Actions"));
  assert.ok(listCategories().includes("Presentation"));
});

test("typed select options keep their real value types", () => {
  const columns = findMetadata("card-grid").propSchema.find(
    (prop) => prop.name === "columns",
  );
  assert.deepEqual(
    columns.control.options.map((option) => option.value),
    [2, 3],
  );
  assert.ok(
    columns.control.options.every((option) => typeof option.value === "number"),
  );
  assert.equal(columns.default, 2);

  const badge = findMetadata("badge").propSchema.find(
    (prop) => prop.name === "variant",
  );
  assert.deepEqual(
    badge.control.options.map((option) => option.value),
    [...BADGE_VARIANTS],
  );
  assert.ok(
    badge.control.options.every((option) => typeof option.value === "string"),
  );
});

test("prop defaults match their control kind", () => {
  for (const entry of listMetadata()) {
    for (const prop of entry.propSchema) {
      const { kind } = prop.control;
      if (prop.default === undefined) continue;
      if (kind === "text" || kind === "slot") {
        assert.equal(typeof prop.default, "string", `${entry.id}.${prop.name}`);
      } else if (kind === "toggle") {
        assert.equal(
          typeof prop.default,
          "boolean",
          `${entry.id}.${prop.name}`,
        );
      } else if (kind === "number") {
        assert.equal(typeof prop.default, "number", `${entry.id}.${prop.name}`);
      } else if (kind === "select") {
        assert.ok(
          prop.control.options.some((option) => option.value === prop.default),
          `${entry.id}.${prop.name} default is not an option`,
        );
      }
    }
  }
});

test("variants, sizes, modes and states are distinct metadata concepts", () => {
  for (const entry of listMetadata()) {
    const { variants, sizes, modes, states } = entry.facets;
    assert.ok(Array.isArray(variants) && variants.length > 0, entry.id);
    assert.ok(Array.isArray(sizes) && sizes.length > 0, entry.id);
    assert.ok(Array.isArray(modes) && Array.isArray(states), entry.id);
    const overlap = variants.filter((value) => sizes.includes(value));
    assert.deepEqual(overlap, [], `${entry.id} mixes variants and sizes`);
    const modeOverlap = modes.filter((value) => states.includes(value));
    assert.deepEqual(modeOverlap, [], `${entry.id} mixes modes and states`);
  }
  assert.deepEqual(findMetadata("button").facets.variants, [
    ...BUTTON_VARIANTS,
  ]);
  assert.deepEqual(findMetadata("button").facets.sizes, [...BUTTON_SIZES]);
  assert.deepEqual(findMetadata("card").facets.variants, [...SURFACE_VARIANTS]);
  assert.deepEqual(findMetadata("card").facets.sizes, ["md"]);
  assert.deepEqual(findMetadata("data-table").facets.sizes, [
    ...DENSITY_OPTIONS,
  ]);
  assert.deepEqual(findMetadata("callout").facets.variants, [
    ...STATUS_VARIANTS,
  ]);
  assert.deepEqual(
    findMetadata("card")
      .propSchema.find((p) => p.name === "radius")
      .control.options.map((o) => o.value),
    [...RADIUS_OPTIONS],
  );
});

test("Modal and Drawer carry real named examples", () => {
  for (const id of ["modal", "drawer"]) {
    const entry = findMetadata(id);
    assert.ok(entry.demo.examples.length >= 2, `${id} has no examples`);
    for (const example of entry.demo.examples) {
      assert.ok(example.id.length > 0 && example.label.length > 0);
      assert.ok(
        exampleInstances(example).length > 0,
        `${id}/${example.id} is empty`,
      );
    }
  }
});

test("overlay examples are not auto-rendered in the example gallery", () => {
  for (const id of ["modal", "drawer"]) {
    const entry = findMetadata(id);
    assert.ok(
      entry.demo.examples.every((example) => example.preview?.render === false),
      `${id} has an example that would mount a fixed overlay`,
    );
  }
});

test("guest proof uses the real Urban Cowboy component", () => {
  const entry = findMetadata("booking-button");
  assert.equal(entry.styleScope, "guest");
  assert.equal(entry.demo.preview.scope, "guest");
  assert.equal(entry.sourcePath, "components/urban-cowboy/button.tsx");
  assert.equal(entry.exportName, "BookingButton");
  assert.equal(entry.propsType, "BookingButtonProps");
  assert.deepEqual(entry.facets.variants, [...BOOKING_VARIANTS]);
  assert.deepEqual(entry.facets.sizes, [...BOOKING_SIZES]);
  const tone = entry.propSchema.find((prop) => prop.name === "tone");
  assert.deepEqual(
    tone.control.options.map((option) => option.value),
    [...BOOKING_TONES],
  );
  assert.ok(entry.demo.examples.length >= 3);
});

test("value coercers preserve typed values and reject wrong types", () => {
  assert.equal(asString("ok"), "ok");
  assert.equal(asString(7, "fallback"), "fallback");
  assert.equal(asBoolean(true), true);
  assert.equal(asBoolean("true", true), true);
  assert.equal(asNumber(3), 3);
  assert.equal(asNumber("3", 9), 9);
  assert.deepEqual(asArray([1, 2]), [1, 2]);
  assert.deepEqual(asArray("no"), []);
  assert.deepEqual(asRecord({ a: 1 }), { a: 1 });
  assert.deepEqual(asRecord([1]), {});
  assert.equal(oneOf("b", ["a", "b"], "a"), "b");
  assert.equal(oneOf("z", ["a", "b"], "a"), "a");
  assert.equal(oneOf(2, [2, 3], 3), 2);
});

test("defineComponent keeps typed runtime without erasing props", () => {
  const definition = defineComponent({
    metadata: {
      id: "test-label",
      name: "Test Label",
      category: "Feedback",
      description: "Test entry",
      sourcePath: "test.tsx",
      exportName: "TestLabel",
      propsType: "TestProps",
      propSchema: [
        {
          name: "label",
          type: "string",
          control: { kind: "text" },
          default: "Hi",
        },
      ],
      facets: { variants: ["default"], sizes: ["md"], modes: [], states: [] },
      defaults: { label: "Hi" },
      demo: {
        componentId: "test-label",
        initialProps: { label: "Hi" },
        examples: [
          { id: "one", label: "One", props: { label: "First" } },
          {
            id: "many",
            label: "Many",
            instances: [{ label: "A" }, { label: "B" }],
          },
        ],
        preview: { scope: "guest", layout: "row" },
      },
      docs: {
        route: "/docs/test",
        a11yNotes: "Text label",
        related: ["button"],
      },
      tokens: [],
      styleScope: "guest",
      status: "in development",
    },
    component: (props) => createElement("span", null, props.label),
    prepare: (values) => ({ label: asString(values.label, "Hi") }),
  });

  assert.equal(definition.id, "test-label");
  assert.deepEqual(definition.variants, ["default"]);
  assert.deepEqual(definition.sizes, ["md"]);
  assert.deepEqual(definition.related, ["button"]);
  assert.equal(
    definition.runtime.renderValues({ label: "Live" }).props.label,
    "Live",
  );
  assert.equal(
    definition.runtime.render({ label: "Direct" }).props.label,
    "Direct",
  );
  assert.equal(definition.runtime.renderExample("one").props.label, "First");
  assert.equal(definition.runtime.renderExample("many").type, "div");
  assert.equal(definition.runtime.renderExample("missing"), undefined);
});

test("renderer merges serializable config with live overrides through an injected binding", () => {
  const definition = findMetadata("button").demo;
  const seen = [];
  const resolver = (componentId) => {
    assert.equal(componentId, "button");
    return {
      render: (props) => {
        seen.push(props);
        return createElement("span", null, props.children);
      },
    };
  };

  const live = renderComponentDemo(definition, resolver, {
    values: { children: "Live label", variant: "outline" },
  });
  assert.equal(live.type, "div");
  assert.equal(live.props["data-scope"], "ap");
  assert.equal(live.props["data-layout"], "row");
  assert.equal(seen[0].children, "Live label");
  assert.equal(seen[0].variant, "outline");
  assert.equal(seen[0].size, "md");

  const named = renderExample(definition, resolver, "loading");
  assert.equal(named.type, "div");
  assert.equal(seen.at(-1).loading, true);
  assert.equal(seen.at(-1).children, "Saving…");

  assert.equal(
    renderComponentDemo(definition, () => undefined),
    null,
  );
});

test("both render paths attach stable React keys to multi-instance examples", () => {
  const definition = {
    componentId: "pair",
    initialProps: {},
    examples: [
      {
        id: "two",
        label: "Two",
        instances: [{ label: "A" }, { label: "B" }],
      },
    ],
    preview: { scope: "guest", layout: "row" },
  };
  const resolver = () => ({
    render: (props, key) => createElement("span", { key }, props.label),
  });

  const viaResolver = renderComponentDemo(definition, resolver, {
    exampleId: "two",
  });
  assert.deepEqual(
    viaResolver.props.children.map((child) => child.key),
    ["registry-pair-0", "registry-pair-1"],
  );

  const seen = [];
  const recordingResolver = () => ({
    render: (props, key) => {
      seen.push({ props, key });
      return createElement("span", null, props.label);
    },
  });
  renderComponentDemo(definition, recordingResolver, { exampleId: "two" });
  assert.equal(Object.hasOwn(seen[0].props, "key"), false);
  assert.equal(seen[0].key, "registry-pair-0");

  const bound = defineComponent({
    metadata: {
      id: "pair",
      name: "Pair",
      category: "Actions",
      description: "Pair preview",
      sourcePath: "pair.tsx",
      exportName: "Pair",
      propsType: "PairProps",
      propSchema: [],
      facets: { variants: ["default"], sizes: ["md"], modes: [], states: [] },
      defaults: {},
      demo: definition,
      docs: { route: "/docs/pair", a11yNotes: "Pair", related: [] },
      tokens: [],
      styleScope: "guest",
      status: "in development",
    },
    component: (props) => createElement("span", null, props.label),
    prepare: (values) => ({ label: asString(values.label) }),
  });
  const viaRuntime = bound.runtime.renderExample("two");
  assert.deepEqual(
    viaRuntime.props.children.map((child) => child.key),
    ["registry-pair-0", "registry-pair-1"],
  );
});

test("every demo-editable prop is declared in the prop schema", () => {
  for (const entry of listMetadata()) {
    const declared = new Set(entry.propSchema.map((prop) => prop.name));
    const used = new Set([
      ...Object.keys(entry.demo.initialProps),
      ...entry.demo.examples.flatMap((example) => [
        ...Object.keys(example.props ?? {}),
        ...(example.instances ?? []).flatMap((instance) =>
          Object.keys(instance),
        ),
      ]),
    ]);
    const undeclared = [...used].filter((name) => !declared.has(name));
    assert.deepEqual(undeclared, [], `${entry.id} has undeclared demo props`);
  }
});

test("structured collection controls describe editable Steps and CardGrid values", () => {
  const steps = findMetadata("steps").propSchema.find(
    (prop) => prop.name === "steps",
  );
  assert.equal(steps.control.kind, "collection");
  assert.deepEqual(
    steps.control.fields.map((field) => field.name),
    ["title", "content"],
  );
  assert.equal(steps.control.min, 1);
  assert.equal(steps.default.length, 3);

  const cards = findMetadata("card-grid").propSchema.find(
    (prop) => prop.name === "cards",
  );
  assert.equal(cards.control.kind, "collection");
  assert.deepEqual(
    cards.control.fields.map((field) => field.name),
    ["title", "description", "icon", "href"],
  );
  assert.ok(
    cards.control.fields.every((field) => typeof field.default === "string"),
  );

  const columns = findMetadata("card-grid").propSchema.find(
    (prop) => prop.name === "columns",
  );
  assert.deepEqual(
    columns.control.options.map((option) => option.value),
    [2, 3],
  );
  assert.equal(columns.default, 2);
});

test("Input declares its accessible name and editable prefix and suffix", () => {
  const entry = findMetadata("input");
  const byName = Object.fromEntries(
    entry.propSchema.map((prop) => [prop.name, prop]),
  );
  assert.equal(byName["aria-label"].required, true);
  assert.equal(byName["aria-label"].default, "Playground input");
  assert.equal(byName.prefix.control.kind, "text");
  assert.equal(byName.suffix.control.kind, "text");
  assert.equal(entry.demo.initialProps["aria-label"], "Playground input");
});

test("single-layout demos render a bare instance and example preview overrides apply", () => {
  const definition = {
    componentId: "single",
    initialProps: { label: "A" },
    examples: [
      {
        id: "wide",
        label: "Wide",
        props: { label: "B" },
        preview: { layout: "row", viewport: "wide", padded: true },
      },
    ],
    preview: { scope: "independent", layout: "single" },
  };
  const seen = [];
  const resolver = () => ({
    render: (props) => {
      seen.push(props);
      return createElement("span", null, props.label);
    },
  });

  const single = renderComponentDemo(definition, resolver);
  assert.equal(single.type, "span");
  assert.equal(single.props.children, "A");

  const overridden = renderExample(definition, resolver, "wide");
  assert.equal(overridden.type, "div");
  assert.equal(overridden.props["data-viewport"], "wide");
  assert.equal(overridden.props["data-padded"], "true");
  assert.equal(overridden.props["data-scope"], "independent");
  assert.equal(seen.at(-1).label, "B");
});
