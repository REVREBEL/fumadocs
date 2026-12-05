import React from "react";

type FormFieldProps = {
  label?: React.ReactNode;
  helperText?: React.ReactNode;
  error?: React.ReactNode;
  id?: string;
  children: React.ReactNode;
};

export const FormField = ({
  label,
  helperText,
  error,
  id,
  children,
}: FormFieldProps) => {
  const helperId = id ? `${id}-helper` : undefined;
  const errorId = id ? `${id}-error` : undefined;
  return (
    <div className="flex flex-col gap-fd-2">
      {label ? (
        <label
          htmlFor={id}
          className="font-fd-sans text-fd-sm text-fd-text-primary"
        >
          {label}
        </label>
      ) : null}
      {children}
      {helperText ? (
        <p id={helperId} className="font-fd-sans text-fd-xs text-fd-text-muted">
          {helperText}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="font-fd-sans text-fd-xs text-fd-status-danger-text"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
};

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ prefix, suffix, className = "", ...props }, ref) => (
    <div className="flex items-center gap-fd-2 rounded-fd-md border border-fd-border-subtle bg-fd-bg-surface px-fd-3 py-2 focus-within:outline focus-within:outline-2 focus-within:outline-fd-accent-focus">
      {prefix ? <span className="text-fd-text-muted">{prefix}</span> : null}
      <input
        ref={ref}
        className={`w-full bg-transparent font-fd-sans text-fd-base text-fd-text-primary placeholder:text-fd-text-muted focus:outline-none ${className}`.trim()}
        {...props}
      />
      {suffix ? <span className="text-fd-text-muted">{suffix}</span> : null}
    </div>
  ),
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = "", ...props }, ref) => (
  <textarea
    ref={ref}
    className={`w-full rounded-fd-md border border-fd-border-subtle bg-fd-bg-surface px-fd-3 py-2 font-fd-sans text-fd-base text-fd-text-primary placeholder:text-fd-text-muted focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-fd-accent-focus ${className}`.trim()}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className = "", children, ...props }, ref) => (
  <select
    ref={ref}
    className={`h-10 w-full rounded-fd-md border border-fd-border-subtle bg-fd-bg-surface px-fd-3 font-fd-sans text-fd-base text-fd-text-primary focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-fd-accent-focus ${className}`.trim()}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

type CheckboxProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: React.ReactNode;
};

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className = "", ...props }, ref) => (
    <label className="inline-flex items-center gap-fd-2 font-fd-sans text-fd-base text-fd-text-primary">
      <input
        ref={ref}
        type="checkbox"
        className={`size-4 rounded-fd-xs border border-fd-border-subtle accent-fd-accent-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-fd-accent-focus ${className}`.trim()}
        {...props}
      />
      {label}
    </label>
  ),
);
Checkbox.displayName = "Checkbox";

export const Radio = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className = "", ...props }, ref) => (
    <label className="inline-flex items-center gap-fd-2 font-fd-sans text-fd-base text-fd-text-primary">
      <input
        ref={ref}
        type="radio"
        className={`size-4 rounded-fd-full border border-fd-border-subtle accent-fd-accent-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-fd-accent-focus ${className}`.trim()}
        {...props}
      />
      {label}
    </label>
  ),
);
Radio.displayName = "Radio";

type SwitchProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: React.ReactNode;
};

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, className = "", checked, defaultChecked, ...props }, ref) => (
    <label className="inline-flex items-center gap-fd-2 font-fd-sans text-fd-base text-fd-text-primary">
      <input
        ref={ref}
        type="checkbox"
        role="switch"
        aria-checked={checked ?? defaultChecked ?? false}
        checked={checked}
        defaultChecked={defaultChecked}
        className={`h-5 w-9 rounded-fd-full border border-fd-border-subtle bg-fd-bg-surface-subtle accent-fd-accent-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-fd-accent-focus ${className}`.trim()}
        {...props}
      />
      {label}
    </label>
  ),
);
Switch.displayName = "Switch";
