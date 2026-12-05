"use client";

import { useCallback, useState } from "react";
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
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(source.code);
      }
    } catch {
      // Ignore clipboard write permission errors in headless environments
    } finally {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [source.code]);

  return (
    <section
      className="ap-playground-source"
      aria-label={`${entry.name} source`}
      data-od-id="playground-source"
      data-example={source.exampleId ?? "live"}
      data-edited={String(source.edited)}
    >
      <div className="ap-playground-source__header">
        <span className="ap-playground-source__title">
          {source.exampleId
            ? `Example: ${source.exampleId}`
            : "Live configuration"}
          {source.edited ? " (edited)" : ""}
        </span>
        <button
          type="button"
          className="ap-playground-source__copy"
          onClick={handleCopy}
          aria-label={copied ? "Copied source code" : "Copy source code"}
          data-od-id="playground-source-copy"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre>
        <code>{source.code}</code>
      </pre>
    </section>
  );
}
