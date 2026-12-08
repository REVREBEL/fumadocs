"use client";

import {
  Tab as BaseTab,
  Tabs as BaseTabs,
  TabsContent as BaseTabsContent,
  TabsList as BaseTabsList,
  TabsTrigger as BaseTabsTrigger,
} from "fumadocs-ui/components/tabs";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from "react";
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
  content?: ReactNode;
  icon?: string;
};

export type TabsProps = {
  items?: readonly (string | TabItem)[];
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

  const normalizedItems: readonly TabItem[] = (items ?? []).map((item) =>
    typeof item === "string"
      ? { value: item, label: item, content: null }
      : item,
  );

  const initialVal = defaultValue ?? normalizedItems[0]?.value ?? "";
  const [internal, setInternal] = useState(initialVal);
  const selected = value !== undefined ? value : internal;
  const tabRefs: Array<HTMLButtonElement | null> = [];

  // When items change, ensure selected value remains valid if possible
  useEffect(() => {
    if (value === undefined && normalizedItems.length > 0) {
      const exists = normalizedItems.some((item) => item.value === internal);
      if (!exists && normalizedItems[0]?.value) {
        setInternal(normalizedItems[0].value);
      }
    }
  }, [value, internal, normalizedItems]);

  // If children is provided (e.g. compound or MDX <Tab> elements), render BaseTabs to provide Tab context
  if (children) {
    const compoundProps: Record<string, unknown> = {
      defaultValue,
      className: ["fd-p-tabs--compound", className].filter(Boolean).join(" "),
      items:
        normalizedItems.length > 0
          ? normalizedItems.map((i) => i.value)
          : undefined,
    };
    if (value !== undefined) compoundProps.value = value;
    if (onValueChange) compoundProps.onValueChange = onValueChange;
    return (
      <BaseTabs
        {...(compoundProps as unknown as ComponentProps<typeof BaseTabs>)}
      >
        {children}
      </BaseTabs>
    );
  }

  const select = (itemValue: string) => {
    if (value === undefined) setInternal(itemValue);
    onValueChange?.(itemValue);
  };

  const onKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const last = normalizedItems.length - 1;
    let next = index;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    const nextItem = normalizedItems[next];
    if (nextItem) {
      select(nextItem.value);
      tabRefs[next]?.focus();
    }
  };

  return (
    <div className={["fd-p-tabs", className].filter(Boolean).join(" ")}>
      <div className="fd-p-tabs__list" role="tablist" aria-label={label}>
        {normalizedItems.map((item, index) => {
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
              className={["fd-p-tabs__tab", isSelected ? "is-selected" : ""]
                .filter(Boolean)
                .join(" ")}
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
      {children ? (
        <div className="fd-p-tabs__content">{children}</div>
      ) : (
        normalizedItems.map((item, index) => {
          if (!item.content) return null;
          return (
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
          );
        })
      )}
    </div>
  );
}
