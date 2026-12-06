"use client";

import React, {
  createContext,
  forwardRef,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
} from "react";

/* -------------------------------------------------------------------------
 * FormFieldContext
 * ------------------------------------------------------------------------- */
export type FormFieldContextValue = {
  id?: string;
  labelId?: string;
  helperId?: string;
  errorId?: string;
  required?: boolean;
  hasError?: boolean;
  disabled?: boolean;
};

export const FormFieldContext = createContext<FormFieldContextValue>({});

/* -------------------------------------------------------------------------
 * Form
 * ------------------------------------------------------------------------- */
export type FormProps = React.FormHTMLAttributes<HTMLFormElement> & {
  children?: ReactNode;
};

export const Form = forwardRef<HTMLFormElement, FormProps>(
  ({ className = "", children, ...props }, ref) => (
    <form ref={ref} className={`ap-form ${className}`.trim()} {...props}>
      {children}
    </form>
  ),
);
Form.displayName = "Form";

/* -------------------------------------------------------------------------
 * FormLabel
 * ------------------------------------------------------------------------- */
export type FormLabelProps = React.LabelHTMLAttributes<HTMLLabelElement> & {
  required?: boolean;
};

export const FormLabel = forwardRef<HTMLLabelElement, FormLabelProps>(
  (
    {
      required: propRequired,
      className = "",
      htmlFor: propHtmlFor,
      id: propId,
      children,
      ...props
    },
    ref,
  ) => {
    const ctx = useContext(FormFieldContext);
    const htmlFor = propHtmlFor ?? ctx.id;
    const id = propId ?? ctx.labelId;
    const required = propRequired ?? ctx.required;

    return (
      <label
        ref={ref}
        id={id}
        htmlFor={htmlFor}
        className={`ap-form-label font-fd-sans text-fd-sm font-medium text-fd-text-primary ${className}`.trim()}
        {...props}
      >
        {children}
        {required ? (
          <span aria-hidden="true" className="text-fd-status-danger-text">
            {" "}
            *
          </span>
        ) : null}
        {required ? <span className="ap-sr-only"> (required)</span> : null}
      </label>
    );
  },
);
FormLabel.displayName = "FormLabel";

/* -------------------------------------------------------------------------
 * FieldDescription / FormDescription
 * ------------------------------------------------------------------------- */
export type FieldDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

export const FieldDescription = forwardRef<
  HTMLParagraphElement,
  FieldDescriptionProps
>(({ id: propId, className = "", children, ...props }, ref) => {
  const ctx = useContext(FormFieldContext);
  const id = propId ?? ctx.helperId;

  return (
    <p
      ref={ref}
      id={id}
      className={`ap-form-helper font-fd-sans text-fd-xs text-fd-text-muted ${className}`.trim()}
      {...props}
    >
      {children}
    </p>
  );
});
FieldDescription.displayName = "FieldDescription";
export const FormDescription = FieldDescription;

/* -------------------------------------------------------------------------
 * FieldError / FormError
 * ------------------------------------------------------------------------- */
export type FieldErrorProps = React.HTMLAttributes<HTMLParagraphElement>;

export const FieldError = forwardRef<HTMLParagraphElement, FieldErrorProps>(
  ({ id: propId, className = "", children, ...props }, ref) => {
    const ctx = useContext(FormFieldContext);
    const id = propId ?? ctx.errorId;

    if (!children) return null;

    return (
      <p
        ref={ref}
        id={id}
        role="alert"
        className={`ap-form-error font-fd-sans text-fd-xs text-fd-status-danger-text ${className}`.trim()}
        {...props}
      >
        {children}
      </p>
    );
  },
);
FieldError.displayName = "FieldError";
export const FormError = FieldError;

/* -------------------------------------------------------------------------
 * FieldGroup
 * ------------------------------------------------------------------------- */
export type FieldGroupProps =
  React.FieldsetHTMLAttributes<HTMLFieldSetElement> & {
    label?: ReactNode;
  };

export const FieldGroup = forwardRef<HTMLFieldSetElement, FieldGroupProps>(
  ({ label, className = "", children, ...props }, ref) => (
    <fieldset
      ref={ref}
      className={`ap-field-group flex flex-col gap-fd-3 rounded-fd-md border border-fd-border-subtle p-fd-3 ${className}`.trim()}
      {...props}
    >
      {label ? (
        <legend className="ap-field-group__legend px-fd-1 font-fd-sans text-fd-sm font-semibold text-fd-text-primary">
          {label}
        </legend>
      ) : null}
      {children}
    </fieldset>
  ),
);
FieldGroup.displayName = "FieldGroup";

/* -------------------------------------------------------------------------
 * FormField
 * ------------------------------------------------------------------------- */
export type FormFieldProps = {
  id?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
};

export const FormField = ({
  id: propId,
  label,
  helperText,
  error,
  required,
  className = "",
  children,
}: FormFieldProps) => {
  const generatedId = useId();
  const id = propId ?? generatedId;
  const labelId = label ? `${id}-label` : undefined;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const hasError = Boolean(error);

  const contextValue: FormFieldContextValue = {
    id,
    labelId,
    helperId,
    errorId,
    required,
    hasError,
  };

  return (
    <FormFieldContext.Provider value={contextValue}>
      <div
        className={`ap-form-field flex flex-col gap-fd-2 ${className}`.trim()}
      >
        {label ? (
          <FormLabel id={labelId} htmlFor={id} required={required}>
            {label}
          </FormLabel>
        ) : null}
        {children}
        {helperText ? (
          <FieldDescription id={helperId}>{helperText}</FieldDescription>
        ) : null}
        {error ? <FieldError id={errorId}>{error}</FieldError> : null}
      </div>
    </FormFieldContext.Provider>
  );
};

/* -------------------------------------------------------------------------
 * Input
 * ------------------------------------------------------------------------- */
export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  prefix?: ReactNode;
  suffix?: ReactNode;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id: propId,
      type = "text",
      prefix,
      suffix,
      className = "",
      required: propRequired,
      disabled,
      readOnly,
      "aria-describedby": propDescribedBy,
      "aria-invalid": propAriaInvalid,
      ...props
    },
    ref,
  ) => {
    const ctx = useContext(FormFieldContext);
    const id = propId ?? ctx.id;
    const required = propRequired ?? ctx.required;

    const describedBy =
      [ctx.helperId, ctx.errorId, propDescribedBy].filter(Boolean).join(" ") ||
      undefined;

    const ariaInvalid = propAriaInvalid ?? (ctx.hasError ? true : undefined);

    return (
      <div className="flex items-center gap-fd-2 rounded-fd-md border border-fd-border-subtle bg-fd-bg-surface px-fd-3 py-2 focus-within:outline focus-within:outline-2 focus-within:outline-fd-accent-focus">
        {prefix ? <span className="text-fd-text-muted">{prefix}</span> : null}
        <input
          ref={ref}
          id={id}
          type={type}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={ariaInvalid}
          aria-describedby={describedBy}
          className={`w-full bg-transparent font-fd-sans text-fd-base text-fd-text-primary placeholder:text-fd-text-muted focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-fd-bg-surface-subtle ${className}`.trim()}
          {...props}
        />
        {suffix ? <span className="text-fd-text-muted">{suffix}</span> : null}
      </div>
    );
  },
);
Input.displayName = "Input";

/* -------------------------------------------------------------------------
 * Textarea
 * ------------------------------------------------------------------------- */
export type TextareaProps =
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
    resize?: "none" | "vertical" | "horizontal" | "both";
  };

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      id: propId,
      resize = "vertical",
      className = "",
      required: propRequired,
      disabled,
      readOnly,
      "aria-describedby": propDescribedBy,
      "aria-invalid": propAriaInvalid,
      ...props
    },
    ref,
  ) => {
    const ctx = useContext(FormFieldContext);
    const id = propId ?? ctx.id;
    const required = propRequired ?? ctx.required;

    const describedBy =
      [ctx.helperId, ctx.errorId, propDescribedBy].filter(Boolean).join(" ") ||
      undefined;

    const ariaInvalid = propAriaInvalid ?? (ctx.hasError ? true : undefined);

    const resizeClass =
      resize === "none"
        ? "resize-none"
        : resize === "horizontal"
          ? "resize-x"
          : resize === "both"
            ? "resize"
            : "resize-y";

    return (
      <textarea
        ref={ref}
        id={id}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-invalid={ariaInvalid}
        aria-describedby={describedBy}
        className={`w-full rounded-fd-md border border-fd-border-subtle bg-fd-bg-surface px-fd-3 py-2 font-fd-sans text-fd-base text-fd-text-primary placeholder:text-fd-text-muted focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-fd-accent-focus disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-fd-bg-surface-subtle ${resizeClass} ${className}`.trim()}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

/* -------------------------------------------------------------------------
 * Select
 * ------------------------------------------------------------------------- */
export type SelectOptionItem = {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
};

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  options?: readonly SelectOptionItem[];
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      id: propId,
      options,
      className = "",
      children,
      required: propRequired,
      disabled,
      "aria-describedby": propDescribedBy,
      "aria-invalid": propAriaInvalid,
      ...props
    },
    ref,
  ) => {
    const ctx = useContext(FormFieldContext);
    const id = propId ?? ctx.id;
    const required = propRequired ?? ctx.required;

    const describedBy =
      [ctx.helperId, ctx.errorId, propDescribedBy].filter(Boolean).join(" ") ||
      undefined;

    const ariaInvalid = propAriaInvalid ?? (ctx.hasError ? true : undefined);

    // Group options while preserving caller-supplied contiguous order
    const groupedContent = React.useMemo(() => {
      if (!options) return null;
      const segments: Array<{ group?: string; items: SelectOptionItem[] }> = [];
      for (const opt of options) {
        const lastSegment = segments[segments.length - 1];
        if (lastSegment && lastSegment.group === opt.group) {
          lastSegment.items.push(opt);
        } else {
          segments.push({ group: opt.group, items: [opt] });
        }
      }

      return segments.map((seg) => {
        if (!seg.group) {
          return seg.items.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ));
        }
        const groupKey = `${seg.group}-${seg.items[0]?.value ?? "grp"}`;
        return (
          <optgroup key={groupKey} label={seg.group}>
            {seg.items.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </optgroup>
        );
      });
    }, [options]);

    return (
      <select
        ref={ref}
        id={id}
        disabled={disabled}
        required={required}
        aria-invalid={ariaInvalid}
        aria-describedby={describedBy}
        className={`h-10 w-full rounded-fd-md border border-fd-border-subtle bg-fd-bg-surface px-fd-3 font-fd-sans text-fd-base text-fd-text-primary focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-fd-accent-focus disabled:cursor-not-allowed disabled:opacity-50 ${className}`.trim()}
        {...props}
      >
        {options ? groupedContent : children}
      </select>
    );
  },
);
Select.displayName = "Select";

/* -------------------------------------------------------------------------
 * Checkbox
 * ------------------------------------------------------------------------- */
export type CheckboxProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label?: ReactNode;
  indeterminate?: boolean;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      id: propId,
      label,
      indeterminate = false,
      checked,
      defaultChecked,
      disabled,
      className = "",
      required: propRequired,
      onChange,
      "aria-checked": propAriaChecked,
      "aria-describedby": propDescribedBy,
      "aria-invalid": propAriaInvalid,
      ...props
    },
    forwardedRef,
  ) => {
    const innerRef = useRef<HTMLInputElement>(null);
    const ctx = useContext(FormFieldContext);
    const id = propId ?? ctx.id;
    const required = propRequired ?? ctx.required;

    const [isIndeterminate, setIsIndeterminate] = React.useState(indeterminate);

    // Connect both forwardedRef and innerRef
    React.useImperativeHandle(
      forwardedRef,
      () => innerRef.current as HTMLInputElement,
    );

    useEffect(() => {
      setIsIndeterminate(indeterminate);
      if (innerRef.current) {
        innerRef.current.indeterminate = Boolean(indeterminate);
      }
    }, [indeterminate]);

    const ariaChecked = isIndeterminate
      ? "mixed"
      : propAriaChecked !== undefined
        ? propAriaChecked
        : checked !== undefined
          ? checked
            ? "true"
            : "false"
          : undefined;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setIsIndeterminate(false);
      // When indeterminate, change resolves to definite checked
      if (innerRef.current) {
        innerRef.current.indeterminate = false;
      }
      onChange?.(e);
    };

    const describedBy =
      [ctx.helperId, ctx.errorId, propDescribedBy].filter(Boolean).join(" ") ||
      undefined;

    const ariaInvalid = propAriaInvalid ?? (ctx.hasError ? true : undefined);

    return (
      <label
        htmlFor={id}
        className={`inline-flex items-center gap-fd-2 font-fd-sans text-fd-base text-fd-text-primary ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
      >
        <input
          ref={innerRef}
          id={id}
          type="checkbox"
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          required={required}
          aria-checked={ariaChecked}
          aria-invalid={ariaInvalid}
          aria-describedby={describedBy}
          onChange={handleChange}
          className={`size-4 rounded-fd-xs border border-fd-border-subtle accent-fd-accent-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-fd-accent-focus ${className}`.trim()}
          {...props}
        />
        {label ? <span>{label}</span> : null}
      </label>
    );
  },
);
Checkbox.displayName = "Checkbox";

/* -------------------------------------------------------------------------
 * Radio & RadioGroup
 * ------------------------------------------------------------------------- */
export type RadioGroupContextValue = {
  name?: string;
  value?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
};

export const RadioGroupContext = createContext<RadioGroupContextValue>({});

export type RadioGroupProps = {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: ReactNode;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
  className?: string;
  children: ReactNode;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
};

export const RadioGroup = ({
  name: propName,
  value: controlledValue,
  defaultValue,
  onChange,
  label,
  ariaLabel,
  ariaLabelledBy,
  disabled: propDisabled,
  orientation = "vertical",
  className = "",
  children,
  "aria-describedby": propDescribedBy,
  "aria-invalid": propAriaInvalid,
}: RadioGroupProps) => {
  const formCtx = useContext(FormFieldContext);
  const disabled = Boolean(propDisabled || formCtx.disabled);
  const generatedName = useId();
  const name = propName ?? generatedName;
  const labelId = useId();
  const [internalValue, setInternalValue] = React.useState<string | undefined>(
    defaultValue,
  );

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;
  const groupRef = useRef<HTMLDivElement>(null);

  const handleValueChange = (val: string) => {
    if (!isControlled) {
      setInternalValue(val);
    }
    onChange?.(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      return;
    }

    const radios = Array.from(
      groupRef.current?.querySelectorAll<HTMLInputElement>(
        'input[type="radio"]:not([disabled])',
      ) ?? [],
    );

    if (radios.length === 0) return;

    e.preventDefault();
    const activeEl = document.activeElement;
    const currentIndex = radios.findIndex(
      (r) =>
        r === activeEl ||
        (!radios.includes(activeEl as HTMLInputElement) &&
          r.value === currentValue),
    );

    let nextIndex = 0;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIndex =
        currentIndex >= 0 && currentIndex < radios.length - 1
          ? currentIndex + 1
          : 0;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIndex = currentIndex > 0 ? currentIndex - 1 : radios.length - 1;
    }

    const nextRadio = radios[nextIndex];
    if (nextRadio) {
      nextRadio.focus();
      nextRadio.click();
    }
  };

  const contextValue: RadioGroupContextValue = {
    name,
    value: currentValue,
    disabled,
    onChange: handleValueChange,
  };

  const effectiveLabelledBy =
    ariaLabelledBy ??
    formCtx.labelId ??
    (label && !ariaLabel ? labelId : undefined);

  const describedBy =
    [formCtx.helperId, formCtx.errorId, propDescribedBy]
      .filter(Boolean)
      .join(" ") || undefined;

  const ariaInvalid = propAriaInvalid ?? (formCtx.hasError ? true : undefined);

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <div
        ref={groupRef}
        role="radiogroup"
        aria-label={ariaLabel}
        aria-labelledby={effectiveLabelledBy}
        aria-describedby={describedBy}
        aria-invalid={ariaInvalid}
        aria-orientation={orientation}
        onKeyDown={handleKeyDown}
        className={`ap-radio-group flex ${orientation === "horizontal" ? "flex-row gap-fd-4" : "flex-col gap-fd-2"} ${className}`.trim()}
      >
        {label ? (
          <span
            id={labelId}
            className="font-fd-sans text-fd-sm font-semibold text-fd-text-primary"
          >
            {label}
          </span>
        ) : null}
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
};

export type RadioProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label?: ReactNode;
  value?: string;
};

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      id: propId,
      name: propName,
      value: propValue,
      checked: propChecked,
      disabled: propDisabled,
      label,
      className = "",
      onChange,
      "aria-describedby": propDescribedBy,
      "aria-invalid": propAriaInvalid,
      ...props
    },
    ref,
  ) => {
    const formCtx = useContext(FormFieldContext);
    const groupCtx = useContext(RadioGroupContext);
    const generatedId = useId();
    const id = propId ?? generatedId;
    const name = propName ?? groupCtx.name;
    const disabled = Boolean(
      groupCtx.disabled || formCtx.disabled || propDisabled,
    );
    const isChecked =
      propChecked ??
      (groupCtx.value !== undefined && propValue !== undefined
        ? groupCtx.value === propValue
        : undefined);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (propValue !== undefined) {
        groupCtx.onChange?.(propValue);
      }
      onChange?.(e);
    };

    const describedBy =
      [formCtx.helperId, formCtx.errorId, propDescribedBy]
        .filter(Boolean)
        .join(" ") || undefined;

    const ariaInvalid =
      propAriaInvalid ?? (formCtx.hasError ? true : undefined);

    return (
      <label
        htmlFor={id}
        className={`inline-flex items-center gap-fd-2 font-fd-sans text-fd-base text-fd-text-primary ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
      >
        <input
          ref={ref}
          id={id}
          type="radio"
          name={name}
          value={propValue}
          checked={isChecked}
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={ariaInvalid}
          onChange={handleChange}
          className={`size-4 rounded-fd-full border border-fd-border-subtle accent-fd-accent-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-fd-accent-focus ${className}`.trim()}
          {...props}
        />
        {label ? <span>{label}</span> : null}
      </label>
    );
  },
);
Radio.displayName = "Radio";

/* -------------------------------------------------------------------------
 * Switch
 * ------------------------------------------------------------------------- */
export type SwitchProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
};

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      id: propId,
      label,
      className = "",
      checked: controlledChecked,
      defaultChecked,
      disabled: propDisabled,
      required: propRequired,
      onChange,
      onCheckedChange,
      onKeyDown,
      "aria-describedby": propDescribedBy,
      "aria-invalid": propAriaInvalid,
      "aria-checked": propAriaChecked,
      ...props
    },
    ref,
  ) => {
    const isControlled = controlledChecked !== undefined;
    const generatedId = useId();
    const ctx = useContext(FormFieldContext);
    const id = propId ?? ctx.id ?? generatedId;
    const disabled = Boolean(propDisabled || ctx.disabled);
    const required = propRequired ?? ctx.required;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (disabled) return;
      onChange?.(e);
      onCheckedChange?.(e.target.checked);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        e.currentTarget.click();
      }
      onKeyDown?.(e);
    };

    const describedBy =
      [ctx.helperId, ctx.errorId, propDescribedBy].filter(Boolean).join(" ") ||
      undefined;

    const ariaInvalid = propAriaInvalid ?? (ctx.hasError ? true : undefined);

    const ariaChecked =
      propAriaChecked !== undefined
        ? propAriaChecked
        : isControlled
          ? controlledChecked
            ? "true"
            : "false"
          : undefined;

    return (
      <label
        htmlFor={id}
        className={`inline-flex items-center gap-fd-2 font-fd-sans text-fd-base text-fd-text-primary ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
      >
        <input
          ref={ref}
          id={id}
          type="checkbox"
          role="switch"
          aria-checked={ariaChecked}
          aria-invalid={ariaInvalid}
          aria-describedby={describedBy}
          checked={controlledChecked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          required={required}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className={`h-5 w-9 rounded-fd-full border border-fd-border-subtle bg-fd-bg-surface-subtle accent-fd-accent-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-fd-accent-focus ${className}`.trim()}
          {...props}
        />
        {label ? <span>{label}</span> : null}
      </label>
    );
  },
);
Switch.displayName = "Switch";
