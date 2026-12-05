"use client";

import { useState } from "react";
import { getComponentEntry } from "@/lib/component-registry";
import { ComponentDemo } from "./playground/ComponentDemo";
import {
  FdDemoFrame,
  type FdDemoFrameTheme,
  type FdDemoFrameWidth,
} from "./playground/FdDemoFrame";
import { PropControls } from "./playground/PropControls";
import { SourceView } from "./playground/SourceView";
import { usePlaygroundState } from "./playground/usePlaygroundState";
import { PlaygroundOverlayContext } from "./primitives/overlays";

export function ComponentPlayground({
  componentKey,
}: {
  componentKey: string;
}) {
  const entry = getComponentEntry(componentKey);
  const { state, selectExample, changeValue, changeKeys, reset } =
    usePlaygroundState(entry);
  const [frameWidth, setFrameWidth] = useState<FdDemoFrameWidth>("full");
  const [frameTheme, setFrameTheme] = useState<FdDemoFrameTheme>("system");
  const [frameEl, setFrameEl] = useState<HTMLDivElement | null>(null);

  if (!entry) {
    return (
      <div
        className="ap-playground ap-playground--empty"
        data-od-id="playground-no-result"
      >
        <p className="ap-text-muted">
          No playground is registered for “{componentKey}”.
        </p>
      </div>
    );
  }

  const widthOptions: { id: FdDemoFrameWidth; label: string }[] = [
    { id: "full", label: "Full" },
    { id: "768px", label: "768px" },
    { id: "440px", label: "440px" },
    { id: "375px", label: "375px" },
  ];

  const themeOptions: { id: FdDemoFrameTheme; label: string }[] = [
    { id: "system", label: "System" },
    { id: "light", label: "Light" },
    { id: "dark", label: "Dark" },
  ];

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

      <div className="ap-playground-toolbar">
        <h3 data-od-id="playground-controls-heading">
          Interactive configuration
        </h3>
        <div className="ap-playground-toolbar__controls">
          <fieldset
            className="ap-playground-toolbar__group"
            aria-label="Preview width"
            data-od-id="playground-width-controls"
          >
            <span className="ap-playground-toolbar__label">Width:</span>
            {widthOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="ap-playground-toolbar__btn"
                aria-pressed={frameWidth === opt.id}
                onClick={() => setFrameWidth(opt.id)}
                data-od-id={`playground-width-${opt.id}`}
              >
                {opt.label}
              </button>
            ))}
          </fieldset>

          <fieldset
            className="ap-playground-toolbar__group"
            aria-label="Preview theme"
            data-od-id="playground-theme-controls"
          >
            <span className="ap-playground-toolbar__label">Theme:</span>
            {themeOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="ap-playground-toolbar__btn"
                aria-pressed={frameTheme === opt.id}
                onClick={() => setFrameTheme(opt.id)}
                data-od-id={`playground-theme-${opt.id}`}
              >
                {opt.label}
              </button>
            ))}
          </fieldset>
        </div>
      </div>

      <div className="ap-playground-grid">
        <PropControls
          entry={entry}
          state={state}
          onChange={changeValue}
          onKeysChange={changeKeys}
          onReset={reset}
        />
        <PlaygroundOverlayContext.Provider
          value={{
            onClose: () => changeValue("open", false),
            portalTarget: frameEl,
          }}
        >
          <FdDemoFrame
            ref={setFrameEl}
            theme={frameTheme}
            scope={entry.styleScope}
            width={frameWidth}
            data-od-id="playground-live-frame"
          >
            <ComponentDemo
              componentId={componentKey}
              values={state.values}
              odId="playground-live-preview"
              bare={true}
            />
          </FdDemoFrame>
        </PlaygroundOverlayContext.Provider>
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
