"use client";

import {
  CodeBlock,
  CodeBlockTab,
  CodeBlockTabs,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
  Pre,
} from "fumadocs-ui/components/codeblock";
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock";
import type { ComponentProps, ReactNode } from "react";

export {
  CodeBlock,
  CodeBlockTab,
  CodeBlockTabs,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
  DynamicCodeBlock,
  Pre,
};

export type CodeTabItem = {
  title?: string;
  label?: string;
  value?: string;
  id?: string;
  code?: string;
  language?: string;
  content?: ReactNode;
};

export type CodeTabsProps = {
  items?: readonly (string | CodeTabItem)[];
  tabs?: readonly (string | CodeTabItem)[];
  defaultValue?: string;
  children?: ReactNode;
  className?: string;
};

export function CodeTabs({
  items,
  tabs,
  defaultValue,
  children,
  className = "",
}: CodeTabsProps) {
  const rawItems = items ?? tabs ?? [];
  const normalizedItems = rawItems.map((item) => {
    if (typeof item === "string") {
      return { title: item, value: item, content: null };
    }
    const val = item.value ?? item.id ?? item.title ?? item.label ?? "";
    const title = item.title ?? item.label ?? item.value ?? item.id ?? "";
    return { ...item, value: val, title };
  });
  const defaultVal =
    defaultValue ?? normalizedItems[0]?.value ?? normalizedItems[0]?.title;

  return (
    <CodeBlockTabs
      defaultValue={defaultVal}
      className={["fd-p-code-tabs", className].filter(Boolean).join(" ")}
    >
      <CodeBlockTabsList>
        {normalizedItems.map((item) => {
          const val = item.value ?? item.title;
          return (
            <CodeBlockTabsTrigger key={val} value={val}>
              {item.title}
            </CodeBlockTabsTrigger>
          );
        })}
      </CodeBlockTabsList>
      {children
        ? children
        : normalizedItems.map((item) => {
            const val = item.value ?? item.title;
            return (
              <CodeBlockTab key={val} value={val}>
                {item.content ? (
                  item.content
                ) : item.code ? (
                  <Pre
                    data-language={item.language}
                    className={
                      item.language ? `language-${item.language}` : undefined
                    }
                  >
                    {item.code}
                  </Pre>
                ) : null}
              </CodeBlockTab>
            );
          })}
    </CodeBlockTabs>
  );
}

export type TerminalBlockProps = ComponentProps<typeof CodeBlock> & {
  command?: string;
  output?: string;
  title?: string;
};

export function TerminalBlock({
  command,
  output,
  title = "Terminal",
  children,
  className = "",
  ...props
}: TerminalBlockProps) {
  return (
    <CodeBlock
      className={["fd-p-terminal-block", className].filter(Boolean).join(" ")}
      {...props}
    >
      <div className="fd-p-terminal-block__header">
        <span className="fd-p-terminal-block__dots" aria-hidden="true">
          <span className="fd-p-terminal-block__dot fd-p-terminal-block__dot--red" />
          <span className="fd-p-terminal-block__dot fd-p-terminal-block__dot--yellow" />
          <span className="fd-p-terminal-block__dot fd-p-terminal-block__dot--green" />
        </span>
        <span className="fd-p-terminal-block__title">{title}</span>
      </div>
      {children ? (
        children
      ) : (
        <Pre>
          {command ? `$ ${command}\n` : ""}
          {output ?? ""}
        </Pre>
      )}
    </CodeBlock>
  );
}
