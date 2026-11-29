"use client";

import { type ReactNode, useId } from "react";

export type SegmentOption<T extends string> = {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
};

export type SegmentedControlProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
  className = "",
}: SegmentedControlProps<T>) {
  const name = useId();

  return (
    <fieldset
      className={`ap-segmented ap-segmented--${size} ${className}`.trim()}
    >
      <legend className="ap-sr-only">{ariaLabel}</legend>
      {options.map((option) => (
        <label key={option.value} className="ap-segmented__item">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            className="ap-sr-only"
            onChange={() => onChange(option.value)}
          />
          {option.icon}
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
