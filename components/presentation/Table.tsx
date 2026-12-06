import React, { type ReactNode } from "react";
import { resolveShellIcon } from "@/components/navbars/icons";

export type TableProps = React.TableHTMLAttributes<HTMLTableElement> & {
  caption?: string;
  className?: string;
};

export const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ caption, className = "", children, ...props }, ref) => {
    return (
      <div className="fd-p-table-wrapper">
        <table
          ref={ref}
          className={["fd-p-table", className].filter(Boolean).join(" ")}
          {...props}
        >
          {caption ? <caption>{caption}</caption> : null}
          {children}
        </table>
      </div>
    );
  },
);

Table.displayName = "Table";

export type ComparisonFeature = {
  name: string;
  description?: string;
  values: readonly (boolean | string | ReactNode)[];
};

export type ComparisonTableProps = {
  columns: readonly string[];
  features: readonly ComparisonFeature[];
  highlightColumn?: number;
  className?: string;
};

export function ComparisonTable({
  columns,
  features,
  highlightColumn,
  className = "",
}: ComparisonTableProps) {
  return (
    <div
      className={["fd-p-table-wrapper", className].filter(Boolean).join(" ")}
    >
      <table className="fd-p-table fd-p-table--comparison">
        <thead>
          <tr>
            <th scope="col" className="fd-p-table__th">
              Feature
            </th>
            {columns.map((col, index) => (
              <th
                key={col}
                scope="col"
                className={[
                  "fd-p-table__th",
                  highlightColumn === index ? "is-highlighted" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {features.map((feature) => (
            <tr key={feature.name} className="fd-p-table__tr">
              <td className="fd-p-table__td fd-p-table__td--feature">
                <span className="font-semibold">{feature.name}</span>
                {feature.description ? (
                  <span className="block text-xs text-fd-muted mt-0.5">
                    {feature.description}
                  </span>
                ) : null}
              </td>
              {columns.map((col, colIndex) => {
                const val = feature.values[colIndex];
                let renderedValue: ReactNode;
                if (typeof val === "boolean") {
                  renderedValue = val ? (
                    <span className="text-emerald-500">
                      <span aria-hidden="true">
                        {resolveShellIcon("check", 16) ?? "✓"}
                      </span>
                      <span className="sr-only">Supported</span>
                    </span>
                  ) : (
                    <span className="text-fd-muted">
                      <span aria-hidden="true">—</span>
                      <span className="sr-only">Not supported</span>
                    </span>
                  );
                } else if (val === undefined || val === null) {
                  renderedValue = (
                    <span className="text-fd-muted" aria-hidden="true">
                      —
                    </span>
                  );
                } else {
                  renderedValue = val;
                }
                const key = `${feature.name}-${col}-${colIndex}`;
                return (
                  <td
                    key={key}
                    className={[
                      "fd-p-table__td",
                      "text-center",
                      highlightColumn === colIndex ? "is-highlighted" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {renderedValue}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
