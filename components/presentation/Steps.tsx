import type { ReactNode } from "react";

export type StepsProps = {
  children: ReactNode;
  className?: string;
};

export type StepProps = {
  title: string;
  children?: ReactNode;
};

export function Steps({ children, className = "" }: StepsProps) {
  return (
    <ol className={["fd-p-steps", className].filter(Boolean).join(" ")}>
      {children}
    </ol>
  );
}

export function Step({ title, children }: StepProps) {
  return (
    <li className="fd-p-step">
      <p className="fd-p-step__title">{title}</p>
      {children ? <div className="fd-p-step__content">{children}</div> : null}
    </li>
  );
}
