export type ComponentStatus =
  | "planned"
  | "in development"
  | "ready for visual review"
  | "approved"
  | "production integrated"
  | "deprecated";

export type ComponentEntry = {
  key: string;
  name: string;
  category: string;
  description: string;
  sourcePath: string;
  route: string;
  variants: readonly string[];
  sizes: readonly string[];
  status: ComponentStatus;
  related: readonly string[];
};

/** Central registry: one entry per canonical public component. */
export const componentRegistry: readonly ComponentEntry[] = [
  {
    key: "button",
    name: "Button",
    category: "Actions",
    description:
      "Primary, secondary, emphasis and text actions with loading and disabled states.",
    sourcePath: "components/primitives/actions.tsx",
    route: "/docs/design-system/primitives/button",
    variants: [
      "primary",
      "secondary",
      "outline",
      "ghost",
      "emphasis",
      "destructive",
      "link",
    ],
    sizes: ["sm", "md", "lg"],
    status: "ready for visual review",
    related: ["icon-button"],
  },
  {
    key: "icon-button",
    name: "Icon Button",
    category: "Actions",
    description: "Square or circular icon-only action with an accessible name.",
    sourcePath: "components/primitives/actions.tsx",
    route: "/docs/design-system/primitives/button",
    variants: ["ghost"],
    sizes: ["sm", "md", "lg"],
    status: "ready for visual review",
    related: ["button"],
  },
  {
    key: "input",
    name: "Input Controls",
    category: "Forms",
    description:
      "Text input, textarea, select, checkbox, radio and switch built on one visual foundation.",
    sourcePath: "components/primitives/forms.tsx",
    route: "/docs/design-system/primitives/inputs",
    variants: ["default", "focus", "validation", "disabled", "readOnly"],
    sizes: ["md"],
    status: "ready for visual review",
    related: ["form-field"],
  },
  {
    key: "form-field",
    name: "Form Field",
    category: "Forms",
    description:
      "Label, control, helper text and validation message composed with explicit association.",
    sourcePath: "components/primitives/FormFields.tsx",
    route: "/docs/design-system/primitives/inputs",
    variants: ["normal", "dropdown", "terms"],
    sizes: ["md"],
    status: "ready for visual review",
    related: ["input"],
  },
  {
    key: "segmented-control",
    name: "Segmented Control",
    category: "Forms",
    description:
      "Mutually exclusive option selector with a radiogroup semantic.",
    sourcePath: "components/primitives/segments.tsx",
    route: "/docs/design-system/primitives/segmented-control",
    variants: ["default"],
    sizes: ["sm", "md", "lg"],
    status: "ready for visual review",
    related: [],
  },
  {
    key: "card",
    name: "Card",
    category: "Layout",
    description:
      "Structured surface with composable regions and an interactive variant.",
    sourcePath: "components/primitives/layout.tsx",
    route: "/docs/design-system/primitives/card",
    variants: ["surface", "standard", "bordered", "interactive"],
    sizes: ["md"],
    status: "ready for visual review",
    related: ["data-table"],
  },
  {
    key: "data-table",
    name: "Data Table",
    category: "Data Display",
    description:
      "Readable tabular data with aligned columns, captions and density modes.",
    sourcePath: "components/primitives/data-table.tsx",
    route: "/docs/design-system/primitives/data-table",
    variants: ["default", "empty"],
    sizes: ["compact", "standard", "spacious"],
    status: "ready for visual review",
    related: ["badge", "card"],
  },
  {
    key: "badge",
    name: "Badge",
    category: "Feedback",
    description:
      "Status and classification label using the semantic status palette.",
    sourcePath: "components/primitives/status.tsx",
    route: "/docs/design-system/primitives/status",
    variants: [
      "default",
      "success",
      "warning",
      "error",
      "info",
      "pending",
      "active",
      "inactive",
      "draft",
      "published",
      "archived",
      "processing",
      "disabled",
    ],
    sizes: ["md"],
    status: "ready for visual review",
    related: ["data-table"],
  },
  {
    key: "modal",
    name: "Modal",
    category: "Feedback",
    description:
      "Focused dialog with title, description, body and optional footer actions.",
    sourcePath: "components/primitives/overlays.tsx",
    route: "/docs/design-system/primitives/overlays",
    variants: ["default"],
    sizes: ["md"],
    status: "ready for visual review",
    related: ["drawer"],
  },
  {
    key: "drawer",
    name: "Drawer",
    category: "Feedback",
    description: "Contextual panel that preserves the underlying workspace.",
    sourcePath: "components/primitives/overlays.tsx",
    route: "/docs/design-system/primitives/overlays",
    variants: ["default"],
    sizes: ["md"],
    status: "ready for visual review",
    related: ["modal"],
  },
];

export function getComponentEntry(key: string): ComponentEntry | undefined {
  return componentRegistry.find((entry) => entry.key === key);
}
