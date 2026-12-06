"use client";

import { Accordions as BaseAccordions } from "fumadocs-ui/components/accordion";
import {
  createContext,
  type ReactNode,
  useContext,
  useId,
  useState,
} from "react";
import { ChevronIcon } from "@/components/navbars/icons";

export { BaseAccordions as Accordions };

export type AccordionItemData = {
  value: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
};

export type AccordionItem = AccordionItemData;

type AccordionGroupContextValue = {
  type: "single" | "multiple";
  value: readonly string[];
  toggle: (itemValue: string) => void;
};

const AccordionGroupContext = createContext<AccordionGroupContextValue | null>(
  null,
);

export type AccordionGroupProps = {
  type?: "single" | "multiple";
  value?: string | readonly string[];
  defaultValue?: string | readonly string[];
  onValueChange?: (value: string | readonly string[]) => void;
  className?: string;
  children?: ReactNode;
};

export function AccordionGroup({
  type = "multiple",
  value: controlledValue,
  defaultValue = [],
  onValueChange,
  className = "",
  children,
}: AccordionGroupProps) {
  const normalize = (
    v: string | readonly string[] | undefined,
  ): readonly string[] => {
    if (v === undefined) return [];
    if (typeof v === "string") return [v];
    return v;
  };

  const [internalValue, setInternalValue] = useState<readonly string[]>(
    normalize(defaultValue),
  );
  const activeValue =
    controlledValue !== undefined ? normalize(controlledValue) : internalValue;

  const toggle = (itemValue: string) => {
    let next: readonly string[];
    if (type === "single") {
      next = activeValue.includes(itemValue) ? [] : [itemValue];
    } else {
      next = activeValue.includes(itemValue)
        ? activeValue.filter((entry) => entry !== itemValue)
        : [...activeValue, itemValue];
    }
    if (controlledValue === undefined) {
      setInternalValue(next);
    }
    onValueChange?.(type === "single" ? (next[0] ?? "") : next);
  };

  return (
    <AccordionGroupContext.Provider
      value={{ type, value: activeValue, toggle }}
    >
      <div
        className={["fd-p-accordions", className].filter(Boolean).join(" ")}
        data-accordion-type={type}
      >
        {children}
      </div>
    </AccordionGroupContext.Provider>
  );
}

export type AccordionProps = {
  items?: readonly AccordionItemData[];
  title?: string;
  value?: string;
  defaultOpen?: boolean | readonly string[];
  multiple?: boolean;
  disabled?: boolean;
  label?: string;
  children?: ReactNode;
  className?: string;
};

export function Accordion({
  items,
  title,
  value,
  defaultOpen = false,
  multiple = false,
  disabled = false,
  label = "Accordion",
  children,
  className = "",
}: AccordionProps) {
  const instanceId = useId();
  const group = useContext(AccordionGroupContext);

  // Standalone items array mode
  const initialOpen = Array.isArray(defaultOpen)
    ? defaultOpen
    : defaultOpen && value
      ? [value]
      : [];
  const [openItems, setOpenItems] = useState<readonly string[]>(initialOpen);
  const [standaloneOpen, setStandaloneOpen] = useState(Boolean(defaultOpen));

  // 1. Standalone single item with title & children (or inside AccordionGroup)
  if (!items && title) {
    const itemValue = value ?? title;
    const buttonId = `${instanceId}-button`;
    const panelId = `${instanceId}-panel`;

    const isOpen = group ? group.value.includes(itemValue) : standaloneOpen;

    const handleToggle = () => {
      if (disabled) return;
      if (group) {
        group.toggle(itemValue);
      } else {
        setStandaloneOpen(!standaloneOpen);
      }
    };

    return (
      <div
        className={["fd-p-accordion fd-p-accordion--single", className]
          .filter(Boolean)
          .join(" ")}
      >
        <div
          className="fd-p-accordion__item"
          data-state={isOpen ? "open" : "closed"}
        >
          <h3 className="fd-p-accordion__heading">
            <button
              id={buttonId}
              type="button"
              className="fd-p-accordion__trigger"
              aria-expanded={isOpen}
              aria-controls={panelId}
              disabled={disabled}
              onClick={handleToggle}
            >
              <span>{title}</span>
              <ChevronIcon
                className={[
                  "fd-p-accordion__chevron",
                  isOpen ? "is-expanded" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              />
            </button>
          </h3>
          <section
            id={panelId}
            className="fd-p-accordion__panel"
            aria-labelledby={buttonId}
            hidden={!isOpen}
          >
            {children}
          </section>
        </div>
      </div>
    );
  }

  // 2. Structured items list
  const itemsList = items ?? [];

  const toggleItem = (itemValue: string) => {
    setOpenItems((current) => {
      if (current.includes(itemValue))
        return current.filter((entry) => entry !== itemValue);
      return multiple ? [...current, itemValue] : [itemValue];
    });
  };

  return (
    <section
      className={["fd-p-accordion", className].filter(Boolean).join(" ")}
      data-multiple={multiple ? "true" : "false"}
      aria-label={label}
    >
      {itemsList.map((item, index) => {
        const buttonId = `${instanceId}-button-${index}`;
        const panelId = `${instanceId}-panel-${index}`;
        const isOpen = openItems.includes(item.value);
        return (
          <div
            className="fd-p-accordion__item"
            key={item.value}
            data-state={isOpen ? "open" : "closed"}
          >
            <h3 className="fd-p-accordion__heading">
              <button
                id={buttonId}
                type="button"
                className="fd-p-accordion__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggleItem(item.value)}
              >
                <span>{item.title}</span>
                <ChevronIcon
                  className={[
                    "fd-p-accordion__chevron",
                    isOpen ? "is-expanded" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                />
              </button>
            </h3>
            <section
              id={panelId}
              className="fd-p-accordion__panel"
              aria-labelledby={buttonId}
              hidden={!isOpen}
            >
              {item.content}
            </section>
          </div>
        );
      })}
    </section>
  );
}
