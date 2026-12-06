"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/navbars/icons";

export type CopyButtonProps = {
  text: string;
  label?: string;
  copiedLabel?: string;
  timeout?: number;
  onError?: (error: unknown) => void;
  className?: string;
};

export function CopyButton({
  text,
  label = "Copy to clipboard",
  copiedLabel = "Copied!",
  timeout = 2000,
  onError,
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerSuccess = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setCopied(true);
    timerRef.current = setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, timeout);
  };

  const onCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        triggerSuccess();
        return;
      }
      throw new Error("Clipboard API not available");
    } catch (primaryError) {
      // Fallback for non-secure contexts or permission denials
      let textarea: HTMLTextAreaElement | null = null;
      try {
        if (typeof document === "undefined") throw primaryError;
        textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.pointerEvents = "none";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        const success = document.execCommand("copy");
        if (success) {
          triggerSuccess();
        } else {
          onError?.(primaryError);
        }
      } catch (fallbackError) {
        onError?.(fallbackError);
      } finally {
        if (textarea?.parentNode) {
          textarea.parentNode.removeChild(textarea);
        }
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
