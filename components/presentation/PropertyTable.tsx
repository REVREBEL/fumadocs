"use client";

import { type ReactNode, useId, useState } from "react";
import { ChevronIcon } from "@/components/navbars/icons";

export { TypeTable } from "fumadocs-ui/components/type-table";

export type PropertyItem = {
  name: string;
  type: string;
  description?: ReactNode;
  default?: string;
  required?: boolean;
  deprecated?: boolean;
  properties?: readonly PropertyItem[];
};

export type PropertyExpanderProps = {
  expanded: boolean;
  onToggle: () => void;
  controlsId: string;
  label?: string;
  className?: string;
};

export function PropertyExpander({
  expanded,
  onToggle,
  controlsId,
  label = "Toggle nested properties",
  className = "",
}: PropertyExpanderProps) {
  return (
    <button
      type="button"
      className={["fd-p-prop-table__expander", className]
        .filter(Boolean)
        .join(" ")}
      aria-expanded={expanded}
      aria-controls={controlsId}
      aria-label={label}
      onClick={onToggle}
    >
      <ChevronIcon
        className={["fd-p-prop-table__chevron", expanded ? "is-expanded" : ""]
          .filter(Boolean)
          .join(" ")}
      />
    </button>
  );
}

export type PropertyRowProps = {
  item?: PropertyItem;
  name?: string;
  type?: string;
  default?: string;
  defaultValue?: string;
  required?: boolean;
  deprecated?: boolean;
  description?: ReactNode;
  depth?: number;
  pathKey?: string;
  expanded?: boolean;
  expandedMap?: Record<string, boolean>;
  onToggle?: (key: string) => void;
};

export function PropertyRow({
  item,
  name,
  type,
  default: defaultVal,
  defaultValue,
  required,
  deprecated,
  description,
  depth = 0,
  pathKey,
  expanded: controlledExpanded,
  expandedMap,
  onToggle,
}: PropertyRowProps) {
  const rowItem: PropertyItem = item ?? {
    name: name ?? "",
    type: type ?? "",
    default: defaultVal ?? defaultValue,
    required,
    deprecated,
    description,
  };
  const currentKey = pathKey ?? rowItem.name;
  const [internalExpanded, setInternalExpanded] = useState(false);
  const rowId = useId();
  const childRowId = `${rowId}-nested`;
  const hasChildren = Boolean(
    rowItem.properties && rowItem.properties.length > 0,
  );

  const isExpanded =
    controlledExpanded !== undefined
      ? controlledExpanded
      : expandedMap !== undefined
        ? (expandedMap[currentKey] ?? false)
        : internalExpanded;

  const handleToggle = () => {
    if (onToggle) {
      onToggle(currentKey);
    } else {
      setInternalExpanded(!internalExpanded);
    }
  };

  return (
    <>
      <tr className="fd-p-prop-table__row" data-depth={depth}>
        <td className="fd-p-prop-table__cell fd-p-prop-table__cell--name">
          <div
            className="fd-p-prop-table__name-wrapper"
            style={{ paddingLeft: `${depth * 20}px` }}
          >
            {hasChildren ? (
              <PropertyExpander
                expanded={isExpanded}
                controlsId={childRowId}
                label={`Toggle nested properties for ${rowItem.name}`}
                onToggle={handleToggle}
              />
            ) : (
              <span className="fd-p-prop-table__spacer" />
            )}
            <code className="fd-p-prop-table__name">{rowItem.name}</code>
            {rowItem.required ? (
              <span className="fd-p-prop-table__badge fd-p-prop-table__badge--required">
                required
              </span>
            ) : null}
            {rowItem.deprecated ? (
              <span className="fd-p-prop-table__badge fd-p-prop-table__badge--deprecated">
                deprecated
              </span>
            ) : null}
          </div>
        </td>
        <td className="fd-p-prop-table__cell fd-p-prop-table__cell--type">
          <code className="fd-p-prop-table__type">{rowItem.type}</code>
        </td>
        <td className="fd-p-prop-table__cell fd-p-prop-table__cell--default">
          {rowItem.default ? (
            <code className="fd-p-prop-table__default">{rowItem.default}</code>
          ) : (
            <span className="fd-p-prop-table__empty">—</span>
          )}
        </td>
        <td className="fd-p-prop-table__cell fd-p-prop-table__cell--desc">
          {rowItem.description}
        </td>
      </tr>
      {hasChildren && isExpanded ? (
        <tr id={childRowId} className="fd-p-prop-table__nested-row">
          <td colSpan={4} className="fd-p-prop-table__nested-cell">
            <table className="fd-p-prop-table fd-p-prop-table--nested">
              <tbody>
                {rowItem.properties?.map((child) => (
                  <PropertyRow
                    key={child.name}
                    item={child}
                    depth={depth + 1}
                    pathKey={`${currentKey}.${child.name}`}
                    expandedMap={expandedMap}
                    expanded={
                      expandedMap
                        ? (expandedMap[`${currentKey}.${child.name}`] ?? false)
                        : undefined
                    }
                    onToggle={onToggle}
                  />
                ))}
              </tbody>
            </table>
          </td>
        </tr>
      ) : null}
    </>
  );
}

function hasNestedProps(items: readonly PropertyItem[]): boolean {
  return items.some(
    (item) =>
      Boolean(item.properties && item.properties.length > 0) ||
      (item.properties ? hasNestedProps(item.properties) : false),
  );
}

function collectAllNestedKeys(
  items: readonly PropertyItem[],
  prefix = "",
): string[] {
  const keys: string[] = [];
  for (const item of items) {
    const key = prefix ? `${prefix}.${item.name}` : item.name;
    if (item.properties && item.properties.length > 0) {
      keys.push(key);
      keys.push(...collectAllNestedKeys(item.properties, key));
    }
  }
  return keys;
}

export type PropertyTableProps = {
  properties?: readonly PropertyItem[];
  title?: string;
  caption?: string;
  allowExpandAll?: boolean;
  children?: ReactNode;
  className?: string;
};

export function PropertyTable({
  properties = [],
  title,
  caption,
  allowExpandAll = true,
  children,
  className = "",
}: PropertyTableProps) {
  const safeProperties = properties ?? [];
  const hasAnyNested = hasNestedProps(safeProperties);
  const [allExpanded, setAllExpanded] = useState(false);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

  const toggleAll = () => {
    const next = !allExpanded;
    setAllExpanded(next);
    const allKeys = collectAllNestedKeys(safeProperties);
    const newMap: Record<string, boolean> = {};
    for (const key of allKeys) {
      newMap[key] = next;
    }
    setExpandedMap(newMap);
  };

  const toggleOne = (key: string) => {
    setExpandedMap((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  return (
    <div
      className={["fd-p-prop-table-wrapper", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="fd-p-prop-table__header-row">
        {title ? <h4 className="fd-p-prop-table__title">{title}</h4> : null}
        {allowExpandAll && hasAnyNested ? (
          <button
            type="button"
            className="fd-p-prop-table__expand-all-btn"
            onClick={toggleAll}
          >
            {allExpanded ? "Collapse all" : "Expand all"}
          </button>
        ) : null}
      </div>
      <div className="fd-p-prop-table__scroll">
        <table
          className="fd-p-prop-table"
          aria-label={title ?? caption ?? "Property reference table"}
        >
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead>
            <tr>
              <th scope="col" className="fd-p-prop-table__th">
                Property
              </th>
              <th scope="col" className="fd-p-prop-table__th">
                Type
              </th>
              <th scope="col" className="fd-p-prop-table__th">
                Default
              </th>
              <th scope="col" className="fd-p-prop-table__th">
                Description
              </th>
            </tr>
          </thead>
          <tbody>
            {children
              ? children
              : safeProperties.map((prop) => (
                  <PropertyRow
                    key={prop.name}
                    item={prop}
                    pathKey={prop.name}
                    expanded={expandedMap[prop.name] ?? false}
                    expandedMap={expandedMap}
                    onToggle={toggleOne}
                  />
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
