import type { ReactNode } from "react";

export type DataTableColumn<T> = {
  key: string;
  label: string;
  align?: "start" | "end";
  render?: (row: T) => ReactNode;
};

export type DataTableProps<T> = {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  getKey: (row: T, index: number) => string;
  caption?: string;
  emptyMessage?: string;
  density?: "compact" | "standard" | "spacious";
};

export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  getKey,
  caption = "Data table",
  emptyMessage = "No records to display.",
  density = "standard",
}: DataTableProps<T>) {
  return (
    <div className={`ap-data-table ap-data-table--${density}`}>
      <table className="ap-data-table__table">
        <caption className="ap-sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={
                  column.align === "end"
                    ? "ap-data-table__cell--end"
                    : undefined
                }
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>{emptyMessage}</td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={getKey(row, index)}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={
                      column.align === "end"
                        ? "ap-data-table__cell--end"
                        : undefined
                    }
                  >
                    {column.render
                      ? column.render(row)
                      : String(row[column.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
