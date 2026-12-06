"use client";

import { Accordions as BaseAccordions } from "fumadocs-ui/components/accordion";
import { type ReactNode, useId, useState } from "react";
import { ChevronIcon } from "@/components/navbars/icons";

export { BaseAccordions as Accordions };

export type AccordionItem = {
  value: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
};

export type AccordionProps = {
  items?: readonly AccordionItem[];
  title?: string;
  defaultOpen?: readonly string[];
  multiple?: boolean;
  label?: string;
  children?: ReactNode;
  className?: string;
};

export function Accordion({
  items,
  title,
  defaultOpen = [],
  multiple = false,
  label = "Accordion",
  children,
  className = "",
}: AccordionProps) {
  const instanceId = useId();
  const [open, setOpen] = useState<readonly string[]>(
    items ? defaultOpen : defaultOpen.length > 0 ? defaultOpen : [],
  );
  const [singleOpen, setSingleOpen] = useState(false);

  if (!items && title) {
    const buttonId = `${instanceId}-single-button`;
    const panelId = `${instanceId}-single-panel`;
    return (
      <div
        className={["fd-p-accordion fd-p-accordion--single", className]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="fd-p-accordion__item">
          <h3 className="fd-p-accordion__heading">
            <button
              id={buttonId}
              type="button"
              className="fd-p-accordion__trigger"
              aria-expanded={singleOpen}
              aria-controls={panelId}
              onClick={() => setSingleOpen(!singleOpen)}
            >
              <span>{title}</span>
              <ChevronIcon className="fd-p-accordion__chevron" />
            </button>
          </h3>
          <section
            id={panelId}
            className="fd-p-accordion__panel"
            aria-labelledby={buttonId}
            hidden={!singleOpen}
          >
            {children}
          </section>
        </div>
      </div>
    );
  }

  const itemsList = items ?? [];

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
      {itemsList.map((item, index) => {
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
