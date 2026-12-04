"use client";

import { sourceFromState } from "@/lib/component-registry.source";
import type { PlaygroundState } from "@/lib/component-registry.state";
import type { RegisteredComponent } from "@/lib/component-registry.types";

export function SourceView({
  entry,
  state,
}: {
  entry: RegisteredComponent;
  state: PlaygroundState;
}) {
  const source = sourceFromState(entry, state);
  return (
    <section
      className="ap-playground-source"
      aria-label={`${entry.name} source`}
      data-od-id="playground-source"
      data-example={source.exampleId ?? "live"}
      data-edited={String(source.edited)}
    >
      <pre>
        <code>{source.code}</code>
      </pre>
    </section>
  );
}
