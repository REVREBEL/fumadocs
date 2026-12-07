"use client";

import type { ReactNode } from "react";

export type GridButtonItem<T extends string> = {
  value: T;
  label: string;
  icon: ReactNode;
};

export type GridButtonsProps<T extends string> = {
  items: readonly GridButtonItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
};

export function GridButtons<T extends string>({
  items,
  value,
  onChange,
  ariaLabel = "Layout options",
  className = "",
}: GridButtonsProps<T>) {
  const classes = ["ap-grid-buttons", className].filter(Boolean).join(" ");

  return (
    <fieldset className={classes}>
      <legend className="ap-sr-only">{ariaLabel}</legend>
      {items.map((item) => (
        <button
          key={item.value}
          className="ap-grid-button"
          type="button"
          aria-label={item.label}
          aria-pressed={item.value === value}
          onClick={() => onChange(item.value)}
        >
          {item.icon}
        </button>
      ))}
    </fieldset>
  );
}
