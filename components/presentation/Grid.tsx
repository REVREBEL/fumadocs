import React from "react";

export type GridColumns = 1 | 2 | 3 | 4;
export type GridGap =
  | "1"
  | "2"
  | "3"
  | "4"
  | "6"
  | "7"
  | "8"
  | "14"
  | "16"
  | "21"
  | "28";

export type GridProps = React.HTMLAttributes<HTMLDivElement> & {
  columns?: GridColumns;
  gap?: GridGap;
  children: React.ReactNode;
  className?: string;
};

export const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  ({ columns = 3, gap = "4", className = "", children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={["fd-p-grid", className].filter(Boolean).join(" ")}
        data-columns={columns}
        data-gap={gap}
        {...props}
      >
        {children}
      </div>
    );
  },
);

Grid.displayName = "Grid";
