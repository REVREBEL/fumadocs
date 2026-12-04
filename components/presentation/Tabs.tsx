"use client";

import { type KeyboardEvent, type ReactNode, useId, useState } from "react";
import { resolveShellIcon } from "@/components/navbars/icons";

export type TabItem = {
  value: string;
  label: string;
  content: ReactNode;
  icon?: string;
};

export type TabsProps = {
  items: readonly TabItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  className?: string;
};

export function Tabs({
  items,
  defaultValue,
  value,
  onValueChange,
  label = "Content tabs",
  className = "",
}: TabsProps) {
  const instanceId = useId();
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value);
  const selected = value ?? internal;
  const tabRefs: Array<HTMLButtonElement | null> = [];

  const select = (itemValue: string) => {
    if (value === undefined) setInternal(itemValue);
    onValueChange?.(itemValue);
  };

  const onKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const last = items.length - 1;
    let next = index;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    select(items[next].value);
    tabRefs[next]?.focus();
  };

  return (
    <div className={["fd-p-tabs", className].filter(Boolean).join(" ")}>
      <div className="fd-p-tabs__list" role="tablist" aria-label={label}>
        {items.map((item, index) => {
          const tabId = `${instanceId}-tab-${index}`;
          const panelId = `${instanceId}-panel-${index}`;
          const isSelected = item.value === selected;
          return (
            <button
              key={item.value}
              ref={(element) => {
                tabRefs[index] = element;
              }}
              id={tabId}
              type="button"
              role="tab"
              className="fd-p-tabs__tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => select(item.value)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              {item.icon ? (
                <span className="fd-p-tabs__icon" aria-hidden="true">
                  {resolveShellIcon(item.icon, 16)}
                </span>
              ) : null}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
      {items.map((item, index) => (
        <div
          key={item.value}
          id={`${instanceId}-panel-${index}`}
          className="fd-p-tabs__panel"
          role="tabpanel"
          aria-labelledby={`${instanceId}-tab-${index}`}
          hidden={item.value !== selected}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
