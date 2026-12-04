import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import {
  Accordion,
  Callout,
  CardGrid,
  GridCard,
  Step,
  Steps,
  Tabs,
} from "./presentation";

const presentationComponents = {
  Accordion,
  Callout,
  CardGrid,
  GridCard,
  Step,
  Steps,
  Tabs,
};

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ...presentationComponents,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
