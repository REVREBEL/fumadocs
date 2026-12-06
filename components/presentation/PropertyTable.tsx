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

export type PropertyTableProps = {
  properties: readonly PropertyItem[];
  title?: string;
  caption?: string;
  allowExpandAll?: boolean;
  className?: string;
};

export function PropertyRow({
  item,
  depth = 0,
}: {
  item: PropertyItem;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const rowId = useId();
  const hasChildren = Boolean(item.properties && item.properties.length > 0);

  return (
    <>
      <tr className="fd-p-prop-table__row" data-depth={depth}>
        <td className="fd-p-prop-table__cell fd-p-prop-table__cell--name">
          <div
            className="fd-p-prop-table__name-wrapper"
            style={{ paddingLeft: `${depth * 20}px` }}
          >
            {hasChildren ? (
              <button
                type="button"
                className="fd-p-prop-table__expander"
                aria-expanded={expanded}
                aria-controls={`${rowId}-nested`}
                aria-label={`Toggle nested properties for ${item.name}`}
                onClick={() => setExpanded(!expanded)}
              >
                <ChevronIcon
                  className={[
                    "fd-p-prop-table__chevron",
                    expanded ? "is-expanded" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                />
              </button>
            ) : (
              <span className="fd-p-prop-table__spacer" />
            )}
            <code className="fd-p-prop-table__name">{item.name}</code>
            {item.required ? (
              <span className="fd-p-prop-table__badge fd-p-prop-table__badge--required">
                required
              </span>
            ) : null}
            {item.deprecated ? (
              <span className="fd-p-prop-table__badge fd-p-prop-table__badge--deprecated">
                deprecated
              </span>
            ) : null}
          </div>
        </td>
        <td className="fd-p-prop-table__cell fd-p-prop-table__cell--type">
          <code className="fd-p-prop-table__type">{item.type}</code>
        </td>
        <td className="fd-p-prop-table__cell fd-p-prop-table__cell--default">
          {item.default ? (
            <code className="fd-p-prop-table__default">{item.default}</code>
          ) : (
            <span className="fd-p-prop-table__empty">—</span>
          )}
        </td>
        <td className="fd-p-prop-table__cell fd-p-prop-table__cell--desc">
          {item.description}
        </td>
      </tr>
      {hasChildren && expanded
        ? item.properties?.map((child) => (
            <PropertyRow key={child.name} item={child} depth={depth + 1} />
          ))
        : null}
    </>
  );
}

export function PropertyTable({
  properties,
  title,
  caption,
  className = "",
}: PropertyTableProps) {
  return (
    <div
      className={["fd-p-prop-table-wrapper", className]
        .filter(Boolean)
        .join(" ")}
    >
      {title ? <h4 className="fd-p-prop-table__title">{title}</h4> : null}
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
            {properties.map((prop) => (
              <PropertyRow key={prop.name} item={prop} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
