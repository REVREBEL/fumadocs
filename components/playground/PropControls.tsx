"use client";

import { useRef } from "react";
import {
  asItems,
  fieldDefault,
  isCollectionProp,
  type PlaygroundState,
} from "@/lib/component-registry.state";
import type {
  CollectionPropDefinition,
  PropControl,
  PropFieldDefinition,
  RegisteredComponent,
  SelectOption,
  SerializableValue,
} from "@/lib/component-registry.types";

function FieldInput({
  control,
  label,
  value,
  onChange,
}: {
  control: PropControl;
  label: string;
  value: SerializableValue | undefined;
  onChange: (value: SerializableValue) => void;
}) {
  if (control.kind === "slot") {
    return <span className="ap-text-muted">Runtime slot</span>;
  }
  if (control.kind === "collection") {
    return <span className="ap-text-muted">Collection editor</span>;
  }
  if (control.kind === "select") {
    const options: readonly SelectOption[] = control.options;
    return (
      <select
        aria-label={label}
        value={
          typeof value === "string" || typeof value === "number"
            ? String(value)
            : ""
        }
        onChange={(event) => {
          const match = options.find(
            (option) => String(option.value) === event.target.value,
          );
          onChange(match ? match.value : event.target.value);
        }}
      >
        {options.map((option) => (
          <option
            key={String(option.value)}
            value={String(option.value)}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
    );
  }
  if (control.kind === "toggle") {
    return (
      <input
        type="checkbox"
        aria-label={label}
        checked={value === true}
        onChange={(event) => onChange(event.target.checked)}
      />
    );
  }
  if (control.kind === "number") {
    return (
      <input
        type="number"
        aria-label={label}
        min={control.min}
        max={control.max}
        step={control.step}
        value={typeof value === "number" ? value : 0}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    );
  }
  return (
    <input
      type="text"
      aria-label={label}
      placeholder={control.placeholder}
      value={
        typeof value === "string" || typeof value === "number"
          ? String(value)
          : ""
      }
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function CollectionField({
  prop,
  value,
  keys,
  onChange,
}: {
  prop: CollectionPropDefinition;
  value: SerializableValue | undefined;
  keys: string[];
  onChange: (items: SerializableValue[], keys: string[]) => void;
}) {
  const { fields, min = 0, max = 99, itemLabel = "Item" } = prop.control;
  const items = asItems(value);
  const counter = useRef(keys.length);

  const update = (index: number, name: string, next: SerializableValue) =>
    onChange(
      items.map((item, position) =>
        position === index ? { ...item, [name]: next } : item,
      ),
      keys,
    );
  const remove = (index: number) =>
    onChange(
      items.filter((_, position) => position !== index),
      keys.filter((_, position) => position !== index),
    );
  const add = () =>
    onChange(
      [
        ...items,
        Object.fromEntries(
          fields.map((field) => [
            field.name,
            field.default ?? fieldDefault(field.control),
          ]),
        ),
      ],
      [...keys, `${prop.name}-added-${counter.current++}`],
    );

  return (
    <div
      className="ap-playground-collection"
      data-od-id={`playground-control-${prop.name}`}
    >
      <span className="ap-playground-collection__title">{prop.name}</span>
      {items.map((item, index) => (
        <div
          className="ap-playground-collection__item"
          key={keys[index]}
          data-od-id={`playground-${prop.name}-item-${index}`}
        >
          <div className="ap-playground-collection__heading">
            <span>
              {itemLabel} {index + 1}
            </span>
            <button
              type="button"
              aria-label={`Remove ${itemLabel} ${index + 1}`}
              disabled={items.length <= min}
              onClick={() => remove(index)}
            >
              Remove
            </button>
          </div>
          <div className="ap-playground-collection__fields">
            {fields.map((field: PropFieldDefinition) => (
              <div className="ap-playground-control" key={field.name}>
                <span>{field.label}</span>
                <FieldInput
                  control={field.control}
                  label={`${itemLabel} ${index + 1} ${field.label}`}
                  value={item[field.name]}
                  onChange={(next) => update(index, field.name, next)}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
      <button
        type="button"
        aria-label={`Add ${itemLabel}`}
        disabled={items.length >= max}
        onClick={add}
      >
        Add {itemLabel}
      </button>
    </div>
  );
}

export function PropControls({
  entry,
  state,
  onChange,
  onKeysChange,
  onReset,
}: {
  entry: RegisteredComponent;
  state: PlaygroundState;
  onChange: (name: string, value: SerializableValue) => void;
  onKeysChange: (name: string, keys: string[]) => void;
  onReset: () => void;
}) {
  return (
    <fieldset
      className="ap-playground-controls"
      aria-label={`${entry.name} properties`}
    >
      {entry.propSchema.map((prop) => {
        if (prop.control.kind === "slot") return null;
        if (isCollectionProp(prop)) {
          return (
            <CollectionField
              key={prop.name}
              prop={prop}
              value={state.values[prop.name]}
              keys={state.itemKeys[prop.name] ?? []}
              onChange={(items, nextKeys) => {
                onChange(prop.name, items);
                onKeysChange(prop.name, nextKeys);
              }}
            />
          );
        }
        return (
          <div
            className="ap-playground-control"
            key={prop.name}
            data-od-id={`playground-control-${prop.name}`}
          >
            <span>{prop.name}</span>
            <FieldInput
              control={prop.control}
              label={prop.name}
              value={state.values[prop.name]}
              onChange={(next) => onChange(prop.name, next)}
            />
          </div>
        );
      })}
      <button
        type="button"
        aria-label="Reset properties"
        data-od-id="playground-reset"
        onClick={onReset}
      >
        Reset
      </button>
    </fieldset>
  );
}
