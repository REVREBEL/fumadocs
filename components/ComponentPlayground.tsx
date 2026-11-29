"use client";

import { type ReactNode, useState } from "react";
import { getComponentEntry } from "@/lib/component-registry";
import {
  Badge,
  Button,
  Card,
  DataTable,
  Drawer,
  Input,
  Modal,
  SegmentedControl,
  Switch,
} from "./primitives";
import type { ButtonProps } from "./primitives/actions";

type PlaygroundValue = string | boolean | number;

type Control =
  | { kind: "select"; key: string; label: string; options: readonly string[] }
  | { kind: "toggle"; key: string; label: string }
  | { kind: "text"; key: string; label: string }
  | { kind: "number"; key: string; label: string; min?: number; max?: number };

type PlaygroundConfig = {
  defaults: Record<string, PlaygroundValue>;
  controls: readonly Control[];
  render: (props: Record<string, PlaygroundValue>) => ReactNode;
  examples: ReactNode;
};

const tableColumns = [
  { key: "room", label: "Room" },
  { key: "type", label: "Type" },
  { key: "ready", label: "Ready", align: "end" as const },
];

const tableRows = [
  { room: "Cedar", type: "Suite", ready: "Yes" },
  { room: "Aspen", type: "King", ready: "No" },
];

const configs: Record<string, PlaygroundConfig> = {
  button: {
    defaults: {
      variant: "primary",
      size: "md",
      disabled: false,
      loading: false,
      label: "Save changes",
    },
    controls: [
      {
        kind: "select",
        key: "variant",
        label: "Variant",
        options: [
          "primary",
          "secondary",
          "outline",
          "ghost",
          "emphasis",
          "destructive",
          "link",
        ],
      },
      {
        kind: "select",
        key: "size",
        label: "Size",
        options: ["sm", "md", "lg"],
      },
      { kind: "toggle", key: "disabled", label: "Disabled" },
      { kind: "toggle", key: "loading", label: "Loading" },
      { kind: "text", key: "label", label: "Label" },
    ],
    render: (props) => (
      <Button
        variant={props.variant as ButtonProps["variant"]}
        size={props.size as ButtonProps["size"]}
        disabled={Boolean(props.disabled)}
        loading={Boolean(props.loading)}
      >
        {String(props.label)}
      </Button>
    ),
    examples: (
      <div className="ap-playground-examples">
        {(
          [
            "primary",
            "secondary",
            "outline",
            "ghost",
            "emphasis",
            "destructive",
            "link",
          ] as const
        ).map((variant) => (
          <Button key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
      </div>
    ),
  },
  input: {
    defaults: { placeholder: "Search records", disabled: false },
    controls: [
      { kind: "text", key: "placeholder", label: "Placeholder" },
      { kind: "toggle", key: "disabled", label: "Disabled" },
    ],
    render: (props) => (
      <Input
        aria-label="Playground input"
        placeholder={String(props.placeholder)}
        disabled={Boolean(props.disabled)}
      />
    ),
    examples: (
      <div className="ap-playground-examples">
        <Input aria-label="Default input" placeholder="Default" />
        <Input aria-label="Disabled input" placeholder="Disabled" disabled />
        <Switch label="Switch" defaultChecked />
      </div>
    ),
  },
  "segmented-control": {
    defaults: { size: "md", selection: "list" },
    controls: [
      {
        kind: "select",
        key: "size",
        label: "Size",
        options: ["sm", "md", "lg"],
      },
      {
        kind: "select",
        key: "selection",
        label: "Selection",
        options: ["grid", "list"],
      },
    ],
    render: (props) => (
      <SegmentedControl
        ariaLabel="View mode"
        size={props.size as "sm" | "md" | "lg"}
        value={String(props.selection)}
        onChange={() => undefined}
        options={[
          { value: "grid", label: "Grid" },
          { value: "list", label: "List" },
        ]}
      />
    ),
    examples: (
      <SegmentedControl
        ariaLabel="Preview sizes"
        value="list"
        onChange={() => undefined}
        options={[
          { value: "grid", label: "Grid" },
          { value: "list", label: "List" },
        ]}
      />
    ),
  },
  card: {
    defaults: { title: "Room gallery" },
    controls: [{ kind: "text", key: "title", label: "Title" }],
    render: (props) => (
      <Card className="ap-playground-card">
        <strong>{String(props.title)}</strong>
        <p>Manage photography, ordering and visibility for this room type.</p>
      </Card>
    ),
    examples: (
      <div className="ap-playground-examples">
        <Card className="ap-playground-card">Standard</Card>
        <Card variant="subtle" className="ap-playground-card">
          Subtle
        </Card>
        <Card bordered className="ap-playground-card">
          Bordered
        </Card>
      </div>
    ),
  },
  "data-table": {
    defaults: { density: "standard" },
    controls: [
      {
        kind: "select",
        key: "density",
        label: "Density",
        options: ["compact", "standard", "spacious"],
      },
    ],
    render: (props) => (
      <DataTable
        columns={tableColumns}
        rows={tableRows}
        getKey={(row) => String(row.room)}
        caption="Room readiness"
        density={props.density as "compact" | "standard" | "spacious"}
      />
    ),
    examples: (
      <DataTable
        columns={tableColumns}
        rows={tableRows}
        getKey={(row) => String(row.room)}
        caption="Room readiness"
      />
    ),
  },
  badge: {
    defaults: { variant: "success", label: "Published" },
    controls: [
      {
        kind: "select",
        key: "variant",
        label: "Status",
        options: [
          "success",
          "warning",
          "error",
          "info",
          "pending",
          "active",
          "inactive",
          "draft",
          "published",
          "archived",
          "processing",
          "disabled",
        ],
      },
      { kind: "text", key: "label", label: "Label" },
    ],
    render: (props) => (
      <Badge variant={props.variant as "success"}>{String(props.label)}</Badge>
    ),
    examples: (
      <div className="ap-playground-examples">
        <Badge variant="success">Published</Badge>
        <Badge variant="warning">Pending</Badge>
        <Badge variant="error">Failed</Badge>
        <Badge variant="info">Synced</Badge>
      </div>
    ),
  },
  modal: {
    defaults: { open: false, title: "Publish changes" },
    controls: [
      { kind: "toggle", key: "open", label: "Open" },
      { kind: "text", key: "title", label: "Title" },
    ],
    render: (props) => (
      <Modal
        open={Boolean(props.open)}
        onClose={() => undefined}
        title={String(props.title)}
        description="Review the change before publishing."
      >
        <p>This preview uses the canonical Modal implementation.</p>
      </Modal>
    ),
    examples: <p>Use the Open control to display the modal.</p>,
  },
  drawer: {
    defaults: { open: false, title: "Resource details" },
    controls: [
      { kind: "toggle", key: "open", label: "Open" },
      { kind: "text", key: "title", label: "Title" },
    ],
    render: (props) => (
      <Drawer
        open={Boolean(props.open)}
        onClose={() => undefined}
        title={String(props.title)}
        description="Contextual editing without leaving the workspace."
      >
        <p>This preview uses the canonical Drawer implementation.</p>
      </Drawer>
    ),
    examples: <p>Use the Open control to display the drawer.</p>,
  },
};

function ControlField({
  control,
  value,
  onChange,
}: {
  control: Control;
  value: PlaygroundValue;
  onChange: (value: PlaygroundValue) => void;
}) {
  return (
    <div className="ap-playground-control">
      <span>{control.label}</span>
      {control.kind === "select" ? (
        <select
          aria-label={control.label}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
        >
          {control.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : control.kind === "toggle" ? (
        <input
          type="checkbox"
          aria-label={control.label}
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
        />
      ) : control.kind === "number" ? (
        <input
          type="number"
          aria-label={control.label}
          min={control.min}
          max={control.max}
          value={Number(value)}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      ) : (
        <input
          type="text"
          aria-label={control.label}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}

export function ComponentPlayground({
  componentKey,
}: {
  componentKey: string;
}) {
  const entry = getComponentEntry(componentKey);
  const config = configs[componentKey];
  const [values, setValues] = useState<Record<string, PlaygroundValue>>(
    config?.defaults ?? {},
  );

  if (!entry || !config) {
    return (
      <p className="ap-text-muted">
        No playground is registered for “{componentKey}”.
      </p>
    );
  }

  return (
    <section className="ap-playground" aria-label={`${entry.name} playground`}>
      <h3>{entry.name} — variants</h3>
      <div className="ap-playground-preview">{config.examples}</div>
      <h3>Interactive configuration</h3>
      <div className="ap-playground-grid">
        <div className="ap-playground-controls">
          {config.controls.map((control) => (
            <ControlField
              key={control.key}
              control={control}
              value={values[control.key] ?? ""}
              onChange={(value) =>
                setValues((current) => ({ ...current, [control.key]: value }))
              }
            />
          ))}
          <button
            type="button"
            onClick={() => setValues({ ...config.defaults })}
          >
            Reset
          </button>
        </div>
        <div className="ap-playground-preview">{config.render(values)}</div>
      </div>
      <dl className="ap-playground-meta">
        <dt>Source</dt>
        <dd>
          <code>{entry.sourcePath}</code>
        </dd>
        <dt>Status</dt>
        <dd>{entry.status}</dd>
        <dt>Related</dt>
        <dd>{entry.related.length ? entry.related.join(", ") : "—"}</dd>
      </dl>
    </section>
  );
}
