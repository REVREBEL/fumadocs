"use client";

import { type ReactNode, useId, useState } from "react";
import { ChevronIcon } from "@/components/navbars/icons";

export type AccordionItem = {
  value: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
};

export type AccordionProps = {
  items: readonly AccordionItem[];
  defaultOpen?: readonly string[];
  multiple?: boolean;
  label?: string;
  className?: string;
};

export function Accordion({
  items,
  defaultOpen = [],
  multiple = false,
  label = "Accordion",
  className = "",
}: AccordionProps) {
  const instanceId = useId();
  const [open, setOpen] = useState<readonly string[]>(defaultOpen);

  const toggle = (itemValue: string) => {
    setOpen((current) => {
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
      {items.map((item, index) => {
        const buttonId = `${instanceId}-button-${index}`;
        const panelId = `${instanceId}-panel-${index}`;
        const isOpen = open.includes(item.value);
        return (
          <div className="fd-p-accordion__item" key={item.value}>
            <h3 className="fd-p-accordion__heading">
              <button
                id={buttonId}
                type="button"
                className="fd-p-accordion__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggle(item.value)}
              >
                <span>{item.title}</span>
                <ChevronIcon className="fd-p-accordion__chevron" />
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
