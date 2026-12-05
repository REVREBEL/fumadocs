"use client";

import { getComponentEntry } from "@/lib/component-registry";
import { ComponentDemo } from "./playground/ComponentDemo";
import { PropControls } from "./playground/PropControls";
import { SourceView } from "./playground/SourceView";
import { usePlaygroundState } from "./playground/usePlaygroundState";

export function ComponentPlayground({
  componentKey,
}: {
  componentKey: string;
}) {
  const entry = getComponentEntry(componentKey);
  const { state, selectExample, changeValue, changeKeys, reset } =
    usePlaygroundState(entry);

  if (!entry) {
    return (
      <p className="ap-text-muted">
        No playground is registered for “{componentKey}”.
      </p>
    );
  }

  return (
    <section className="ap-playground" aria-label={`${entry.name} playground`}>
      <h3 data-od-id="playground-examples-heading">Examples</h3>
      <div className="ap-playground-example-list">
        {entry.demo.examples.map((example) => (
          <div
            className="ap-playground-example"
            key={example.id}
            data-od-id={`playground-example-${example.id}`}
          >
            <button
              type="button"
              className="ap-playground-example__label"
              aria-pressed={state.exampleId === example.id}
              onClick={() => selectExample(example.id)}
              data-od-id={`playground-select-${example.id}`}
            >
              {example.label}
            </button>
            <ComponentDemo
              componentId={componentKey}
              exampleId={example.id}
              odId={`playground-example-preview-${example.id}`}
            />
          </div>
        ))}
      </div>
      <h3 data-od-id="playground-controls-heading">
        Interactive configuration
      </h3>
      <div className="ap-playground-grid">
        <PropControls
          entry={entry}
          state={state}
          onChange={changeValue}
          onKeysChange={changeKeys}
          onReset={reset}
        />
        <ComponentDemo
          componentId={componentKey}
          values={state.values}
          odId="playground-live-preview"
        />
      </div>
      <h3 data-od-id="playground-source-heading">Source</h3>
      <SourceView entry={entry} state={state} />
      <dl className="ap-playground-meta">
        <dt>Source</dt>
        <dd>
          <code>{entry.sourcePath}</code>
        </dd>
        <dt>Status</dt>
        <dd>{entry.status}</dd>
        <dt>Related</dt>
        <dd>{entry.related.length ? entry.related.join(", ") : "—"}</dd>
      </dl>
    </section>
  );
}
