"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      setCopyStatus("error");
      timeoutRef.current = setTimeout(() => setCopyStatus("idle"), 2000);
      return;
    }

    try {
      await navigator.clipboard.writeText(source.code);
      setCopyStatus("copied");
      timeoutRef.current = setTimeout(() => setCopyStatus("idle"), 2000);
    } catch {
      setCopyStatus("error");
      timeoutRef.current = setTimeout(() => setCopyStatus("idle"), 2000);
    }
  }, [source.code]);

  const copyLabel =
    copyStatus === "copied"
      ? "Copied!"
      : copyStatus === "error"
        ? "Failed to copy"
        : "Copy";

  const copyAriaLabel =
    copyStatus === "copied"
      ? "Copied source code"
      : copyStatus === "error"
        ? "Failed to copy source code"
        : "Copy source code";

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
          aria-label={copyAriaLabel}
          data-od-id="playground-source-copy"
        >
          {copyLabel}
        </button>
      </div>
      <pre>
        <code>{source.code}</code>
      </pre>
    </section>
  );
}
