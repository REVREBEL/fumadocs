"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/navbars/icons";

export type CopyButtonProps = {
  text: string;
  label?: string;
  copiedLabel?: string;
  timeout?: number;
  className?: string;
};

export function CopyButton({
  text,
  label = "Copy to clipboard",
  copiedLabel = "Copied!",
  timeout = 2000,
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), timeout);
    return () => clearTimeout(timer);
  }, [copied, timeout]);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Fallback for older browsers or permission denials
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setCopied(true);
      } catch {
        // Copy failed
      }
    }
  };

  return (
    <button
      type="button"
      className={["fd-p-copy-btn", copied ? "is-copied" : "", className]
        .filter(Boolean)
        .join(" ")}
      aria-label={copied ? copiedLabel : label}
      title={copied ? copiedLabel : label}
      onClick={onCopy}
    >
      {copied ? (
        <CheckIcon className="fd-p-copy-btn__icon text-emerald-500" />
      ) : (
        <CopyIcon className="fd-p-copy-btn__icon" />
      )}
      <span className="sr-only">{copied ? copiedLabel : label}</span>
    </button>
  );
}

export type KeyboardShortcutProps = {
  keys: readonly string[];
  ariaLabel?: string;
  className?: string;
};

export function KeyboardShortcut({
  keys,
  ariaLabel,
  className = "",
}: KeyboardShortcutProps) {
  const accessibleName = ariaLabel ?? keys.join(" + ");
  return (
    <span
      className={["fd-p-kbd-shortcut", className].filter(Boolean).join(" ")}
      title={accessibleName}
    >
      <span className="sr-only">{accessibleName}</span>
      {keys.map((key) => (
        <kbd key={key} className="fd-p-kbd-shortcut__key">
          {key}
        </kbd>
      ))}
    </span>
  );
}
