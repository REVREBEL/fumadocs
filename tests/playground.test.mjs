import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { findMetadata, listMetadata } from "../lib/component-registry.data.ts";
import {
  sourceFromExample,
  sourceFromState,
  sourceFromValues,
} from "../lib/component-registry.source.ts";
import {
  createPlaygroundState,
  seedValues,
  selectExampleState,
  setItemKeys,
  setValue,
} from "../lib/component-registry.state.ts";

test("playground state seeds typed serializable defaults for every entry", () => {
  for (const entry of listMetadata()) {
    const state = createPlaygroundState(entry);
    assert.equal(state.exampleId, null);
    assert.deepEqual(state.values, seedValues(entry));
    for (const value of Object.values(state.values)) {
      assert.equal(typeof value === "function", false, entry.id);
    }
    for (const prop of entry.propSchema) {
      if (prop.control.kind !== "collection") continue;
      const items = state.values[prop.name];
      assert.equal(
        state.itemKeys[prop.name].length,
        Array.isArray(items) ? items.length : 0,
        `${entry.id}.${prop.name}`,
      );
      assert.ok(
        state.itemKeys[prop.name].every((key) => typeof key === "string"),
      );
    }
  }
});

test("selecting an example seeds its props and stable collection keys", () => {
  const button = findMetadata("button");
  const selected = selectExampleState(button, "loading");
  assert.equal(selected.exampleId, "loading");
  assert.equal(selected.values.loading, true);
  assert.equal(selected.values.children, "Saving…");
  assert.equal(selected.values.size, "md");

  const steps = findMetadata("steps");
  const withSteps = selectExampleState(steps, "three-steps");
  assert.equal(withSteps.exampleId, "three-steps");
  assert.deepEqual(withSteps.itemKeys.steps, [
    "steps-seed-0",
    "steps-seed-1",
    "steps-seed-2",
  ]);
  assert.equal(withSteps.values.steps[0].title, "Select");
});

test("state updates are immutable and preserve the selected example", () => {
  const button = findMetadata("button");
  const selected = selectExampleState(button, "loading");
  const edited = setValue(selected, "children", "Done");
  assert.equal(edited.exampleId, "loading");
  assert.equal(edited.values.children, "Done");
  assert.equal(selected.values.children, "Saving…");

  const steps = findMetadata("steps");
  const selectedSteps = selectExampleState(steps, "three-steps");
  const rekeyed = setItemKeys(selectedSteps, "steps", ["a", "b", "c"]);
  assert.deepEqual(rekeyed.itemKeys.steps, ["a", "b", "c"]);
  assert.deepEqual(selectedSteps.itemKeys.steps, [
    "steps-seed-0",
    "steps-seed-1",
    "steps-seed-2",
  ]);
});

test("SourceView source reflects the selected example", () => {
  const button = findMetadata("button");
  const source = sourceFromState(button, selectExampleState(button, "loading"));
  assert.equal(source.exampleId, "loading");
  assert.equal(source.edited, false);
  assert.match(source.code, /Example: Loading state/);
  assert.match(source.code, /<Button/);
  assert.match(source.code, /loading=\{true\}/);
  assert.match(source.code, /Saving…/);
  assert.match(source.code, /components\/primitives\/actions\.tsx/);
});

test("SourceView source reflects live prop edits and marks them edited", () => {
  const button = findMetadata("button");
  const state = setValue(
    selectExampleState(button, "loading"),
    "children",
    "Done",
  );
  const source = sourceFromState(button, state);
  assert.equal(source.edited, true);
  assert.match(source.code, /Example: Loading state \(edited\)/);
  assert.match(source.code, /Done/);
  assert.doesNotMatch(source.code, /Saving…/);

  const live = sourceFromState(button, createPlaygroundState(button));
  assert.equal(live.exampleId, null);
  assert.equal(live.edited, false);
  assert.match(live.code, /Live configuration/);
});

test("collection source uses registry-declared child elements", () => {
  const steps = findMetadata("steps");
  const stepSource = sourceFromState(
    steps,
    selectExampleState(steps, "three-steps"),
  );
  assert.match(
    stepSource.code,
    /\/\/ Steps, Step · components\/presentation\/Steps\.tsx/,
  );
  assert.match(stepSource.code, /<Steps>/);
  assert.match(
    stepSource.code,
    /<Step title="Select">Pick an option\.<\/Step>/,
  );

  const cards = findMetadata("card-grid");
  const cardSource = sourceFromState(cards, createPlaygroundState(cards));
  assert.match(
    cardSource.code,
    /\/\/ CardGrid, GridCard · components\/presentation\/CardGrid\.tsx/,
  );
  assert.match(cardSource.code, /<CardGrid/);
  assert.match(
    cardSource.code,
    /<GridCard title="Foundations" description="Colors, type and spacing\." icon="palette" href="\/docs\/design-system\/foundations" \/>/,
  );
});

test("every entry generates source with its real export name", () => {
  for (const entry of listMetadata()) {
    const source = sourceFromValues(entry, seedValues(entry));
    assert.ok(source.includes(`<${entry.exportName}`), entry.id);
    assert.equal(source.includes("[object Object]"), false, entry.id);
    assert.equal(typeof source, "string");
  }
  assert.equal(sourceFromExample(findMetadata("button"), "missing"), undefined);
  assert.ok(
    sourceFromExample(findMetadata("button"), "primary").includes(
      "Primary action",
    ),
  );
});

test("SerializableValue contracts enforce serializable data and reject callbacks", () => {
  for (const entry of listMetadata()) {
    const state = createPlaygroundState(entry);
    for (const [key, value] of Object.entries(state.values)) {
      assert.notEqual(
        typeof value,
        "function",
        `Registry state for ${entry.id}.${key} must not be a function`,
      );
      assert.notEqual(
        typeof value,
        "symbol",
        `Registry state for ${entry.id}.${key} must not be a symbol`,
      );
    }
  }
});

test("FdDemoFrame is exported through the playground barrel with typed contract", () => {
  const barrel = readFileSync("components/playground/index.ts", "utf8");
  assert.match(
    barrel,
    /export\s*\{[^}]*FdDemoFrame[^}]*\}\s*from\s*"\.\/FdDemoFrame"/,
  );
  assert.match(barrel, /type\s+FdDemoFrameProps/);
  assert.match(barrel, /type\s+FdDemoFrameTheme/);
  assert.match(barrel, /type\s+FdDemoFrameWidth/);
});

test("ComponentPlayground unknown component key fallback contract", () => {
  const file = readFileSync("components/ComponentPlayground.tsx", "utf8");
  assert.match(file, /if\s*\(!entry\)/);
  assert.match(file, /data-od-id="playground-no-result"/);
  assert.match(file, /No playground is registered for/);
});

test("Overlay components implement portal targeting, PlaygroundOverlayContext and coordinated escape manager", () => {
  const file = readFileSync("components/primitives/overlays.tsx", "utf8");
  assert.match(file, /portalTarget\?:\s*HTMLElement\s*\|\s*null/);
  assert.match(file, /PlaygroundOverlayContext/);
  assert.match(file, /createPortal/);
  assert.match(file, /activeOverlays/);
  assert.match(file, /useOverlayEscape/);
  assert.match(file, /useOverlayFocusTrap/);
  assert.match(file, /event\.stopPropagation\(\)/);
});

test("SourceView implements timer management and copy error feedback", () => {
  const file = readFileSync("components/playground/SourceView.tsx", "utf8");
  assert.match(file, /useRef/);
  assert.match(file, /timeoutRef/);
  assert.match(file, /clearTimeout/);
  assert.match(file, /navigator\.clipboard\.writeText/);
  assert.match(file, /setCopyStatus\("copied"\)/);
  assert.match(file, /setCopyStatus\("error"\)/);
  assert.match(file, /Failed to copy/);
});
