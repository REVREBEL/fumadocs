"use client";

import { Fragment, type ReactNode, useMemo, useState } from "react";

export type DataTableColumn<T> = {
  key: string;
  label: string;
  align?: "start" | "end";
  sortable?: boolean;
  render?: (row: T) => ReactNode;
};

export type DataTableProps<T> = {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  getKey?: (row: T, index: number) => string;
  caption?: string;
  emptyMessage?: string;
  density?: "compact" | "standard" | "spacious";
  sortKey?: string;
  sortDir?: "asc" | "desc" | null;
  defaultSortKey?: string;
  defaultSortDir?: "asc" | "desc";
  onSortChange?: (sortKey: string, sortDir: "asc" | "desc" | null) => void;
  filterable?: boolean;
  filterValue?: string;
  filterPlaceholder?: string;
  onFilterChange?: (value: string) => void;
  expandedRows?: readonly string[] | Set<string>;
  defaultExpandedRows?: readonly string[];
  onToggleRow?: (rowKey: string) => void;
  renderExpandedRow?: (row: T) => ReactNode;
};

export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  getKey,
  caption = "Data table",
  emptyMessage = "No records to display.",
  density = "standard",
  sortKey: controlledSortKey,
  sortDir: controlledSortDir,
  defaultSortKey,
  defaultSortDir,
  onSortChange,
  filterable = false,
  filterValue: controlledFilterValue,
  filterPlaceholder = "Filter records...",
  onFilterChange,
  expandedRows: controlledExpandedRows,
  defaultExpandedRows = [],
  onToggleRow,
  renderExpandedRow,
}: DataTableProps<T>) {
  // Uncontrolled sort state
  const [internalSortKey, setInternalSortKey] = useState<string | undefined>(
    defaultSortKey,
  );
  const [internalSortDir, setInternalSortDir] = useState<
    "asc" | "desc" | null | undefined
  >(defaultSortDir ?? (defaultSortKey ? "asc" : null));

  const isSortControlled = controlledSortKey !== undefined;
  const currentSortKey = isSortControlled ? controlledSortKey : internalSortKey;
  const currentSortDir = isSortControlled
    ? controlledSortDir === undefined
      ? "asc"
      : controlledSortDir
    : (internalSortDir ?? null);

  const handleSort = (columnKey: string) => {
    let nextDir: "asc" | "desc" | null = "asc";
    if (currentSortKey === columnKey) {
      if (currentSortDir === "asc") {
        nextDir = "desc";
      } else if (currentSortDir === "desc") {
        nextDir = null;
      } else {
        nextDir = "asc";
      }
    }

    if (!isSortControlled) {
      setInternalSortKey(nextDir ? columnKey : undefined);
      setInternalSortDir(nextDir);
    }
    onSortChange?.(columnKey, nextDir);
  };

  // Uncontrolled filter state
  const [internalFilterValue, setInternalFilterValue] = useState("");
  const isFilterControlled = controlledFilterValue !== undefined;
  const currentFilterValue = isFilterControlled
    ? controlledFilterValue
    : internalFilterValue;

  const handleFilterChange = (val: string) => {
    if (!isFilterControlled) {
      setInternalFilterValue(val);
    }
    onFilterChange?.(val);
  };

  // Uncontrolled expanded rows state
  const [internalExpandedRows, setInternalExpandedRows] = useState<Set<string>>(
    () => new Set(defaultExpandedRows),
  );

  const isExpandedControlled = controlledExpandedRows !== undefined;
  const currentExpandedSet = useMemo(() => {
    if (isExpandedControlled) {
      if (controlledExpandedRows instanceof Set) {
        return controlledExpandedRows;
      }
      return new Set(controlledExpandedRows || []);
    }
    return internalExpandedRows;
  }, [isExpandedControlled, controlledExpandedRows, internalExpandedRows]);

  const handleToggleRow = (rowKey: string) => {
    if (!isExpandedControlled) {
      setInternalExpandedRows((prev) => {
        const next = new Set(prev);
        if (next.has(rowKey)) {
          next.delete(rowKey);
        } else {
          next.add(rowKey);
        }
        return next;
      });
    }
    onToggleRow?.(rowKey);
  };

  // Process rows: attach source originalIndex, then filter and sort
  const processedRows = useMemo(() => {
    let result = rows.map((row, originalIndex) => ({ row, originalIndex }));

    // Filter
    if (currentFilterValue.trim()) {
      const q = currentFilterValue.toLowerCase().trim();
      result = result.filter(({ row }) =>
        columns.some((col) => {
          const val = row[col.key];
          return (
            val !== undefined &&
            val !== null &&
            String(val).toLowerCase().includes(q)
          );
        }),
      );
    }

    // Sort
    if (currentSortKey && currentSortDir) {
      result.sort(({ row: a }, { row: b }) => {
        const aVal = a[currentSortKey];
        const bVal = b[currentSortKey];
        if (aVal === bVal) return 0;
        if (aVal === undefined || aVal === null) return 1;
        if (bVal === undefined || bVal === null) return -1;
        const comparison = String(aVal).localeCompare(String(bVal), undefined, {
          numeric: true,
          sensitivity: "base",
        });
        return currentSortDir === "desc" ? -comparison : comparison;
      });
    }

    return result;
  }, [rows, currentFilterValue, currentSortKey, currentSortDir, columns]);

  const hasExpand = Boolean(renderExpandedRow);
  const totalColumns = columns.length + (hasExpand ? 1 : 0);

  return (
    <div className={`ap-data-table ap-data-table--${density}`}>
      {filterable || isFilterControlled ? (
        <div className="ap-data-table__filter">
          <input
            type="search"
            value={currentFilterValue}
            onChange={(e) => handleFilterChange(e.target.value)}
            placeholder={filterPlaceholder}
            aria-label="Filter data table"
            className="ap-data-table__filter-input"
          />
        </div>
      ) : null}
      <div className="overflow-x-auto w-full">
        <table className="ap-data-table__table">
          <caption className="ap-sr-only">{caption}</caption>
          <thead>
            <tr>
              {hasExpand ? (
                <th
                  scope="col"
                  className="w-10 text-center"
                  aria-label="Row expansion"
                />
              ) : null}
              {columns.map((column) => {
                const isSortable = Boolean(column.sortable);
                const isSortedThis = currentSortKey === column.key;
                const sortState = isSortable
                  ? isSortedThis
                    ? currentSortDir === "asc"
                      ? "ascending"
                      : currentSortDir === "desc"
                        ? "descending"
                        : "none"
                    : "none"
                  : undefined;

                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={sortState}
                    className={
                      column.align === "end"
                        ? "ap-data-table__cell--end"
                        : undefined
                    }
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(column.key)}
                        className="ap-data-table__sort-btn"
                        aria-label={`Sort by ${column.label}`}
                      >
                        <span>{column.label}</span>
                        <span
                          className="ap-data-table__sort-icon"
                          aria-hidden="true"
                        >
                          {isSortedThis
                            ? currentSortDir === "asc"
                              ? " ↑"
                              : currentSortDir === "desc"
                                ? " ↓"
                                : " ↕"
                            : " ↕"}
                        </span>
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {processedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={totalColumns}
                  className="ap-data-table__empty text-center"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              processedRows.map(({ row, originalIndex }) => {
                const rowKey = getKey
                  ? getKey(row, originalIndex)
                  : ((row.id ?? originalIndex) as string);
                const isExpanded = currentExpandedSet.has(rowKey);

                return (
                  <Fragment key={rowKey}>
                    <tr>
                      {hasExpand ? (
                        <td className="w-10 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleRow(rowKey)}
                            aria-expanded={isExpanded}
                            aria-label={
                              isExpanded
                                ? `Collapse row ${rowKey}`
                                : `Expand row ${rowKey}`
                            }
                            className="ap-data-table__expand-btn"
                          >
                            {isExpanded ? "▾" : "▸"}
                          </button>
                        </td>
                      ) : null}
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
                    {hasExpand && isExpanded ? (
                      <tr
                        key={`${rowKey}-expanded`}
                        className="ap-data-table__expanded-row"
                      >
                        <td colSpan={totalColumns}>
                          {renderExpandedRow ? renderExpandedRow(row) : null}
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
