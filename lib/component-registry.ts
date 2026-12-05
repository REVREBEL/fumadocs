import { createElement, type ReactNode } from "react";
import {
  Accordion,
  type AccordionItem,
  type AccordionProps,
} from "@/components/presentation/Accordion";
import { Callout, type CalloutProps } from "@/components/presentation/Callout";
import {
  CardGrid,
  type CardGridProps,
  GridCard,
} from "@/components/presentation/CardGrid";
import { Step, Steps, type StepsProps } from "@/components/presentation/Steps";
import {
  type TabItem,
  Tabs,
  type TabsProps,
} from "@/components/presentation/Tabs";
import {
  Button,
  type ButtonProps,
  IconButton,
  type IconButtonProps,
} from "@/components/primitives/actions";
import {
  DataTable,
  type DataTableColumn,
  type DataTableProps,
} from "@/components/primitives/data-table";
import {
  NormalFormField,
  type NormalFormFieldProps,
} from "@/components/primitives/FormFields";
import { Input, type InputProps } from "@/components/primitives/forms";
import { Card, type SurfaceProps } from "@/components/primitives/layout";
import {
  Drawer,
  Modal,
  type OverlayProps,
} from "@/components/primitives/overlays";
import {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentOption,
} from "@/components/primitives/segments";
import { Badge, type BadgeProps } from "@/components/primitives/status";
import {
  accordionMetadata,
  BADGE_VARIANTS,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  badgeMetadata,
  buttonMetadata,
  calloutMetadata,
  cardGridMetadata,
  cardMetadata,
  DENSITY_OPTIONS,
  dataTableMetadata,
  drawerMetadata,
  formFieldMetadata,
  iconButtonMetadata,
  inputMetadata,
  modalMetadata,
  RADIUS_OPTIONS,
  type RoomRow,
  STATUS_VARIANTS,
  SURFACE_VARIANTS,
  segmentedControlMetadata,
  stepsMetadata,
  tabsMetadata,
} from "@/lib/component-registry.data";
import {
  asArray,
  asBoolean,
  asRecord,
  asString,
  defineComponent,
  oneOf,
} from "@/lib/component-registry.define";
import type {
  ComponentInventory,
  RegisteredComponent,
} from "@/lib/component-registry.types";

export {
  COMPONENT_INVENTORIES,
  listCategories,
  listInventoryMetadata,
} from "@/lib/component-registry.data";

function stepChildren(value: unknown): ReactNode {
  return asArray(value).map((raw, index) => {
    const item = asRecord(raw);
    return createElement(
      Step,
      {
        key: asString(item.title, `step-${index}`),
        title: asString(item.title),
      },
      asString(item.content),
    );
  });
}

function cardChildren(value: unknown): ReactNode {
  return asArray(value).map((raw, index) => {
    const item = asRecord(raw);
    return createElement(GridCard, {
      key: asString(item.title, `card-${index}`),
      title: asString(item.title),
      description: asString(item.description),
      icon: asString(item.icon),
      href: asString(item.href),
    });
  });
}

function tabItems(value: unknown): readonly TabItem[] {
  return asArray(value).map((raw) => {
    const item = asRecord(raw);
    return {
      value: asString(item.value),
      label: asString(item.label),
      content: asString(item.content),
      icon: asString(item.icon) || undefined,
    };
  });
}

function accordionItems(value: unknown): readonly AccordionItem[] {
  return asArray(value).map((raw) => {
    const item = asRecord(raw);
    return {
      value: asString(item.value),
      title: asString(item.title),
      content: asString(item.content),
      disabled: item.disabled === true,
    };
  });
}

function segmentOptions(
  value: unknown,
): readonly SegmentOption<"grid" | "list">[] {
  return asArray(value).map((raw) => {
    const item = asRecord(raw);
    return {
      value: oneOf(item.value, ["grid", "list"] as const, "grid"),
      label: asString(item.label),
    };
  });
}

function tableColumns(value: unknown): readonly DataTableColumn<RoomRow>[] {
  return asArray(value).map((raw) => {
    const column = asRecord(raw);
    return {
      key: asString(column.key),
      label: asString(column.label),
      align: column.align === "end" ? ("end" as const) : undefined,
    };
  });
}

function tableRows(value: unknown): readonly RoomRow[] {
  return asArray(value).map((raw) => {
    const row = asRecord(raw);
    return {
      room: asString(row.room),
      type: asString(row.type),
      ready: asString(row.ready),
    };
  });
}

const prepareButton = (values: Record<string, unknown>): ButtonProps => ({
  variant: oneOf(values.variant, BUTTON_VARIANTS, "primary"),
  size: oneOf(values.size, BUTTON_SIZES, "md"),
  loading: asBoolean(values.loading),
  disabled: asBoolean(values.disabled),
  children: asString(values.children, "Save changes"),
});

const prepareIconButton = (
  values: Record<string, unknown>,
): IconButtonProps => ({
  "aria-label": asString(values["aria-label"], "Add"),
  shape: oneOf(values.shape, ["square", "circle"] as const, "square"),
  size: oneOf(values.size, BUTTON_SIZES, "md"),
  children: asString(values.children, "+"),
});

const prepareInput = (values: Record<string, unknown>): InputProps => ({
  placeholder: asString(values.placeholder),
  disabled: asBoolean(values.disabled),
  "aria-label": asString(values["aria-label"], "Playground input"),
  prefix: asString(values.prefix) || undefined,
  suffix: asString(values.suffix) || undefined,
});

const prepareFormField = (
  values: Record<string, unknown>,
): NormalFormFieldProps => ({
  id: asString(values.id, "registry-form-field"),
  label: asString(values.label, "Email address"),
  placeholder: asString(values.placeholder),
  helperText: asString(values.helperText) || undefined,
  error: asString(values.error) || undefined,
  required: asBoolean(values.required),
});

const prepareSegmentedControl = (
  values: Record<string, unknown>,
): SegmentedControlProps<"grid" | "list"> => ({
  size: oneOf(values.size, BUTTON_SIZES, "md"),
  value: oneOf(values.value, ["grid", "list"] as const, "list"),
  ariaLabel: asString(values.ariaLabel, "View mode"),
  options: segmentOptions(values.options),
  onChange: () => undefined,
});

const prepareCard = (values: Record<string, unknown>): SurfaceProps => ({
  variant: oneOf(values.variant, SURFACE_VARIANTS, "light"),
  radius: oneOf(values.radius, RADIUS_OPTIONS, "lg"),
  bordered: asBoolean(values.bordered, true),
  children: asString(values.children, "Card content"),
});

const prepareDataTable = (
  values: Record<string, unknown>,
): DataTableProps<RoomRow> => ({
  density: oneOf(values.density, DENSITY_OPTIONS, "standard"),
  caption: asString(values.caption, "Room readiness"),
  emptyMessage: asString(values.emptyMessage, "No records to display."),
  columns: tableColumns(values.columns),
  rows: tableRows(values.rows),
  getKey: (row: RoomRow) => row.room,
});

const prepareBadge = (values: Record<string, unknown>): BadgeProps => ({
  variant: oneOf(values.variant, BADGE_VARIANTS, "default"),
  children: asString(values.children, "Status"),
});

const prepareOverlay = (values: Record<string, unknown>): OverlayProps => ({
  open: asBoolean(values.open),
  title: asString(values.title, "Dialog"),
  description: asString(values.description) || undefined,
  children: asString(values.children, "Dialog body."),
  footer: asString(values.footer) || undefined,
  onClose:
    typeof values.onClose === "function"
      ? (values.onClose as () => void)
      : () => undefined,
});

const prepareCallout = (values: Record<string, unknown>): CalloutProps => ({
  variant: oneOf(values.variant, STATUS_VARIANTS, "info"),
  title: asString(values.title, "Notice"),
  icon: asString(values.icon) || undefined,
  children: asString(values.children) || undefined,
});

const prepareTabs = (values: Record<string, unknown>): TabsProps => ({
  label: asString(values.label, "Content tabs"),
  items: tabItems(values.items),
  defaultValue: asString(values.defaultValue) || undefined,
});

const prepareSteps = (values: Record<string, unknown>): StepsProps => ({
  children: stepChildren(values.steps),
});

const prepareAccordion = (values: Record<string, unknown>): AccordionProps => ({
  multiple: asBoolean(values.multiple),
  label: asString(values.label, "Accordion"),
  items: accordionItems(values.items),
  defaultOpen: asArray(values.defaultOpen).map((entry) => asString(entry)),
});

const prepareCardGrid = (values: Record<string, unknown>): CardGridProps => ({
  columns: oneOf(values.columns, [2, 3] as const, 2),
  children: cardChildren(values.cards),
});

const entries = [
  defineComponent<ButtonProps>({
    metadata: buttonMetadata,
    component: Button,
    prepare: prepareButton,
  }),
  defineComponent<IconButtonProps>({
    metadata: iconButtonMetadata,
    component: IconButton,
    prepare: prepareIconButton,
  }),
  defineComponent<InputProps>({
    metadata: inputMetadata,
    component: Input,
    prepare: prepareInput,
  }),
  defineComponent<NormalFormFieldProps>({
    metadata: formFieldMetadata,
    component: NormalFormField,
    prepare: prepareFormField,
  }),
  defineComponent<SegmentedControlProps<"grid" | "list">>({
    metadata: segmentedControlMetadata,
    component: SegmentedControl,
    prepare: prepareSegmentedControl,
  }),
  defineComponent<SurfaceProps>({
    metadata: cardMetadata,
    component: Card,
    prepare: prepareCard,
  }),
  defineComponent<DataTableProps<RoomRow>>({
    metadata: dataTableMetadata,
    component: DataTable,
    prepare: prepareDataTable,
  }),
  defineComponent<BadgeProps>({
    metadata: badgeMetadata,
    component: Badge,
    prepare: prepareBadge,
  }),
  defineComponent<OverlayProps>({
    metadata: modalMetadata,
    component: Modal,
    prepare: prepareOverlay,
  }),
  defineComponent<CalloutProps>({
    metadata: calloutMetadata,
    component: Callout,
    prepare: prepareCallout,
  }),
  defineComponent<TabsProps>({
    metadata: tabsMetadata,
    component: Tabs,
    prepare: prepareTabs,
  }),
  defineComponent<StepsProps>({
    metadata: stepsMetadata,
    component: Steps,
    prepare: prepareSteps,
  }),
  defineComponent<AccordionProps>({
    metadata: accordionMetadata,
    component: Accordion,
    prepare: prepareAccordion,
  }),
  defineComponent<CardGridProps>({
    metadata: cardGridMetadata,
    component: CardGrid,
    prepare: prepareCardGrid,
  }),
  defineComponent<OverlayProps>({
    metadata: drawerMetadata,
    component: Drawer,
    prepare: prepareOverlay,
  }),
] as const;

type AnyTypedComponent = (typeof entries)[number];

const entriesById = new Map<string, AnyTypedComponent>(
  entries.map((entry) => [entry.id, entry]),
);

export const componentDefinitions: readonly AnyTypedComponent[] = entries;

export const componentRegistry: readonly RegisteredComponent[] = entries;

export function getComponentEntry(
  key: string,
): RegisteredComponent | undefined {
  return componentRegistry.find((entry) => entry.id === key);
}

export function getTypedComponentEntry(
  key: string,
): AnyTypedComponent | undefined {
  return entriesById.get(key);
}

export function listComponents(): readonly RegisteredComponent[] {
  return componentRegistry;
}

export function listInventoryComponents(
  inventory: ComponentInventory,
): readonly RegisteredComponent[] {
  return componentRegistry.filter((entry) => entry.inventory === inventory);
}

export function renderComponentExample(
  key: string,
  exampleId: string,
): ReactNode | undefined {
  return getTypedComponentEntry(key)?.runtime.renderExample(exampleId);
}

export function renderComponentWithValues(
  key: string,
  values: Record<string, unknown>,
): ReactNode {
  return getTypedComponentEntry(key)?.runtime.renderValues(values) ?? null;
}
