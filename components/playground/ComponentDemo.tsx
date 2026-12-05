"use client";

import { getComponentEntry } from "@/lib/component-registry";
import { renderRegisteredComponent } from "@/lib/component-registry.bindings";
import type { SerializableValue } from "@/lib/component-registry.types";

export function ComponentDemo({
  componentId,
  values,
  exampleId,
  bare = false,
  odId,
}: {
  componentId: string;
  values?: Record<string, SerializableValue | unknown>;
  exampleId?: string;
  bare?: boolean;
  odId?: string;
}) {
  const entry = getComponentEntry(componentId);
  const example = exampleId
    ? entry?.demo.examples.find((item) => item.id === exampleId)
    : undefined;
  const suppressed = example?.preview?.render === false;

  return (
    <div
      className={bare ? "ap-playground-demo-content" : "ap-playground-preview"}
      data-od-id={odId ?? `playground-demo-${exampleId ?? componentId}`}
      data-scope={entry?.styleScope}
    >
      {suppressed ? (
        <span className="ap-text-muted">
          Interactive preview — use the controls below.
        </span>
      ) : (
        renderRegisteredComponent(componentId, { values, exampleId, bare })
      )}
    </div>
  );
}
