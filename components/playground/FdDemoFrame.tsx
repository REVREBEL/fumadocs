"use client";

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type FdDemoFrameTheme = "system" | "light" | "dark";
export type FdDemoFrameWidth =
  | "full"
  | "wide"
  | "768px"
  | "440px"
  | "375px"
  | string
  | number;

export interface FdDemoFrameProps extends HTMLAttributes<HTMLDivElement> {
  theme?: FdDemoFrameTheme;
  scope?: string;
  width?: FdDemoFrameWidth;
  children?: ReactNode;
}

export const FdDemoFrame = forwardRef<HTMLDivElement, FdDemoFrameProps>(
  function FdDemoFrame(
    {
      theme = "system",
      scope = "fd",
      width = "full",
      className,
      style,
      children,
      ...props
    },
    ref,
  ) {
    const widthStyle: React.CSSProperties =
      width === "full" || width === "wide"
        ? { width: "100%", maxWidth: "100%" }
        : width === "768px" || width === 768
          ? { width: "100%", maxWidth: "768px" }
          : width === "440px" || width === 440
            ? { width: "100%", maxWidth: "440px" }
            : width === "375px" || width === 375
              ? { width: "100%", maxWidth: "375px" }
              : typeof width === "number"
                ? { width: "100%", maxWidth: `${width}px` }
                : typeof width === "string" && width !== "auto"
                  ? { width: "100%", maxWidth: width }
                  : {};

    return (
      <div
        ref={ref}
        className={cn("fd-demo-frame", "ap-playground-preview", className)}
        data-fd-demo="true"
        data-scope={scope}
        data-theme={theme !== "system" ? theme : undefined}
        data-width={typeof width === "string" ? width : `${width}px`}
        style={{ ...widthStyle, ...style }}
        {...props}
      >
        {children}
      </div>
    );
  },
);
