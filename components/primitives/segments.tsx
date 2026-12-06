"use client";

import { type ReactNode, useId, useRef } from "react";

export type SegmentOption<T extends string> = {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
};

export type SegmentedControlProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
  disabled = false,
  className = "",
}: SegmentedControlProps<T>) {
  const name = useId();
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFieldSetElement>) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      return;
    }

    const enabledOptions = options.filter((opt) => !disabled && !opt.disabled);
    if (enabledOptions.length === 0) return;

    e.preventDefault();
    const activeEl = document.activeElement;
    const focusedIndex = enabledOptions.findIndex(
      (opt) =>
        activeEl instanceof HTMLInputElement && activeEl.value === opt.value,
    );
    const currentIndex =
      focusedIndex >= 0
        ? focusedIndex
        : enabledOptions.findIndex((opt) => opt.value === value);

    let nextIndex = 0;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex =
        currentIndex >= 0 && currentIndex < enabledOptions.length - 1
          ? currentIndex + 1
          : 0;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex =
        currentIndex > 0 ? currentIndex - 1 : enabledOptions.length - 1;
    }

    const nextOption = enabledOptions[nextIndex];
    if (nextOption) {
      const inputs = fieldsetRef.current?.querySelectorAll<HTMLInputElement>(
        'input[type="radio"]:not([disabled])',
      );
      const targetInput = inputs
        ? Array.from(inputs).find((input) => input.value === nextOption.value)
        : null;

      if (targetInput) {
        targetInput.focus();
        targetInput.click();
      } else {
        onChange(nextOption.value);
      }
    }
  };

  return (
    <fieldset
      ref={fieldsetRef}
      disabled={disabled}
      onKeyDown={handleKeyDown}
      className={`ap-segmented ap-segmented--${size} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`.trim()}
    >
      <legend className="ap-sr-only">{ariaLabel}</legend>
      {options.map((option) => {
        const isChecked = option.value === value;
        const isOptionDisabled = disabled || Boolean(option.disabled);
        return (
          <label
            key={option.value}
            className={`ap-segmented__item ${isChecked ? "ap-segmented__item--active" : ""} ${isOptionDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={isChecked}
              disabled={isOptionDisabled}
              className="ap-sr-only"
              onChange={() => {
                if (!isOptionDisabled) {
                  onChange(option.value);
                }
              }}
            />
            {option.icon}
            <span>{option.label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
