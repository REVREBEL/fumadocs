"use client";

import {
  Tab as BaseTab,
  Tabs as BaseTabs,
  TabsContent as BaseTabsContent,
  TabsList as BaseTabsList,
  TabsTrigger as BaseTabsTrigger,
} from "fumadocs-ui/components/tabs";
import { type KeyboardEvent, type ReactNode, useId, useState } from "react";
import { resolveShellIcon } from "@/components/navbars/icons";

export {
  BaseTab as Tab,
  BaseTabsContent as TabsContent,
  BaseTabsList as TabsList,
  BaseTabsTrigger as TabsTrigger,
};

export type TabItem = {
  value: string;
  label: string;
  content: ReactNode;
  icon?: string;
};

export type TabsProps = {
  items?: readonly TabItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  children?: ReactNode;
  className?: string;
};

export function Tabs({
  items,
  defaultValue,
  value,
  onValueChange,
  label = "Content tabs",
  children,
  className = "",
}: TabsProps) {
  const instanceId = useId();
  const [internal, setInternal] = useState(defaultValue ?? items?.[0]?.value);
  const selected = value ?? internal;
  const tabRefs: Array<HTMLButtonElement | null> = [];

  if (!items && children) {
    return (
      <BaseTabs defaultValue={defaultValue} className={className}>
        {children}
      </BaseTabs>
    );
  }

  const itemsList = items ?? [];

  const select = (itemValue: string) => {
    if (value === undefined) setInternal(itemValue);
    onValueChange?.(itemValue);
  };

  const onKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const last = itemsList.length - 1;
    let next = index;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    select(itemsList[next].value);
    tabRefs[next]?.focus();
  };

  return (
    <div className={["fd-p-tabs", className].filter(Boolean).join(" ")}>
      <div className="fd-p-tabs__list" role="tablist" aria-label={label}>
        {itemsList.map((item, index) => {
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
      {itemsList.map((item, index) => (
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
