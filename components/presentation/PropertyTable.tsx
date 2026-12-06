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
  expanded?: boolean;
  onToggle?: (name: string) => void;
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
  expanded: controlledExpanded,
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
  const [internalExpanded, setInternalExpanded] = useState(false);
  const rowId = useId();
  const childRowId = `${rowId}-nested`;
  const hasChildren = Boolean(
    rowItem.properties && rowItem.properties.length > 0,
  );

  const isExpanded =
    controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const handleToggle = () => {
    if (onToggle) {
      onToggle(rowItem.name);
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
  const hasAnyNested = safeProperties.some(
    (p) => p.properties && p.properties.length > 0,
  );
  const [allExpanded, setAllExpanded] = useState(false);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

  const toggleAll = () => {
    const next = !allExpanded;
    setAllExpanded(next);
    const newMap: Record<string, boolean> = {};
    for (const p of safeProperties) {
      if (p.properties && p.properties.length > 0) {
        newMap[p.name] = next;
      }
    }
    setExpandedMap(newMap);
  };

  const toggleOne = (name: string) => {
    setExpandedMap((current) => ({
      ...current,
      [name]: !current[name],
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
                    expanded={expandedMap[prop.name] ?? false}
                    onToggle={toggleOne}
                  />
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
