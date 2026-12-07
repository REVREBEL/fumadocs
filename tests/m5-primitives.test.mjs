import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { transformSync } from "esbuild";
import React, { createElement } from "react";
import ReactDOM from "react-dom";
import { renderToStaticMarkup } from "react-dom/server";

const loadedModules = new Map();

function loadPrimitiveModule(filePath) {
  if (loadedModules.has(filePath)) {
    return loadedModules.get(filePath);
  }
  const code = readFileSync(filePath, "utf8");

  const transformed = transformSync(code, {
    loader: "tsx",
    format: "cjs",
    target: "es2022",
    jsx: "transform",
  }).code;

  const moduleObj = { exports: {} };
  const fn = new Function("exports", "require", "module", "React", transformed);
  fn(
    moduleObj.exports,
    (id) => {
      if (id === "react") return React;
      if (id === "react-dom") return ReactDOM;
      if (id === "react/jsx-runtime" || id === "react/jsx-dev-runtime") {
        return {
          jsx: (type, props, key) =>
            React.createElement(type, { ...props, key }),
          jsxs: (type, props, key) =>
            React.createElement(type, { ...props, key }),
          Fragment: React.Fragment,
        };
      }
      if (id.includes("./forms")) {
        return loadPrimitiveModule("components/primitives/forms.tsx");
      }
      if (id.includes("../playground/FdDemoFrame")) {
        return { usePlaygroundOverlayTarget: () => null };
      }
      return {};
    },
    moduleObj,
    React,
  );

  loadedModules.set(filePath, moduleObj.exports);
  return moduleObj.exports;
}

const ActionsMod = loadPrimitiveModule("components/primitives/actions.tsx");
const DataTableMod = loadPrimitiveModule(
  "components/primitives/data-table.tsx",
);
const FormFieldsMod = loadPrimitiveModule(
  "components/primitives/FormFields.tsx",
);
const FormsMod = loadPrimitiveModule("components/primitives/forms.tsx");
const OverlaysMod = loadPrimitiveModule("components/primitives/overlays.tsx");
const SegmentsMod = loadPrimitiveModule("components/primitives/segments.tsx");
const StatusMod = loadPrimitiveModule("components/primitives/status.tsx");

const { Button, IconButton } = ActionsMod;
const { DataTable } = DataTableMod;
const { DropdownFormField, NormalFormField, TermsAcceptance } = FormFieldsMod;
const {
  Checkbox,
  FieldDescription,
  FieldError,
  FieldGroup,
  Form,
  FormField,
  FormLabel,
  Input,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Textarea,
} = FormsMod;
const { Drawer, Modal } = OverlaysMod;
const { SegmentedControl } = SegmentsMod;
const { Avatar, Badge, Skeleton, Spinner } = StatusMod;

/* -------------------------------------------------------------------------
 * Family 1: Button & IconButton
 * ------------------------------------------------------------------------- */
test("Button renders 7 model variants, legacy variants, sizes, and states", () => {
  const variants = [
    "primary",
    "secondary",
    "outline",
    "ghost",
    "danger",
    "subtle",
    "link",
    "emphasis",
    "destructive",
    "ember",
    "amber",
  ];

  for (const variant of variants) {
    const markup = renderToStaticMarkup(
      createElement(Button, { variant }, `Button ${variant}`),
    );
    assert.ok(
      markup.includes("ap-btn"),
      `Button ${variant} should include ap-btn base class`,
    );
    if (variant === "danger" || variant === "destructive") {
      assert.ok(
        markup.includes("ap-btn--destructive") ||
          markup.includes("ap-btn--danger"),
        `Button ${variant} should have destructive/danger class`,
      );
    } else if (variant === "subtle") {
      assert.ok(
        markup.includes("ap-btn--subtle"),
        "Button subtle should have subtle class",
      );
    } else if (variant === "emphasis" || variant === "ember") {
      assert.ok(
        markup.includes("ap-btn--emphasis"),
        `Button ${variant} should have emphasis class`,
      );
    } else {
      assert.ok(
        markup.includes(`ap-btn--${variant}`),
        `Button ${variant} should have ap-btn--${variant} class`,
      );
    }
  }

  // Sizes
  for (const size of ["sm", "md", "lg"]) {
    const markup = renderToStaticMarkup(
      createElement(Button, { size }, `Size ${size}`),
    );
    assert.ok(
      markup.includes(`ap-btn--${size}`),
      `Button size ${size} should include ap-btn--${size}`,
    );
  }

  // Loading state
  const loadingMarkup = renderToStaticMarkup(
    createElement(Button, { loading: true }, "Submit"),
  );
  assert.ok(
    loadingMarkup.includes('aria-busy="true"'),
    "Loading button must have aria-busy=true",
  );
  assert.ok(
    loadingMarkup.includes("disabled"),
    "Loading button must be disabled",
  );
  assert.ok(
    loadingMarkup.includes("ap-btn--loading"),
    "Loading button must have loading class",
  );

  // Disabled state
  const disabledMarkup = renderToStaticMarkup(
    createElement(Button, { disabled: true }, "Disabled"),
  );
  assert.ok(
    disabledMarkup.includes("disabled"),
    "Disabled button must have disabled attribute",
  );

  // IconButton
  const iconSquare = renderToStaticMarkup(
    createElement(
      IconButton,
      { "aria-label": "Add item", shape: "square" },
      "+",
    ),
  );
  assert.ok(
    iconSquare.includes('aria-label="Add item"'),
    "IconButton must render aria-label",
  );
  assert.ok(
    iconSquare.includes("rounded-fd-md"),
    "Square IconButton should have rounded-fd-md",
  );

  const iconCircle = renderToStaticMarkup(
    createElement(IconButton, { "aria-label": "Close", shape: "circle" }, "×"),
  );
  assert.ok(
    iconCircle.includes("rounded-fd-full"),
    "Circle IconButton should have rounded-fd-full",
  );

  // Button & IconButton form submit type defaults
  const defaultBtnMarkup = renderToStaticMarkup(
    createElement(Button, null, "Save"),
  );
  assert.ok(
    !defaultBtnMarkup.includes('type="button"'),
    "Button without explicit type should not have type=button default",
  );

  const explicitTypeMarkup = renderToStaticMarkup(
    createElement(Button, { type: "button" }, "Cancel"),
  );
  assert.ok(
    explicitTypeMarkup.includes('type="button"'),
    "Button with explicit type=button should preserve it",
  );

  const defaultIconBtnMarkup = renderToStaticMarkup(
    createElement(IconButton, { "aria-label": "Submit" }, "+"),
  );
  assert.ok(
    !defaultIconBtnMarkup.includes('type="button"'),
    "IconButton without explicit type should not have type=button default",
  );
});

/* -------------------------------------------------------------------------
 * Family 2: DataTable
 * ------------------------------------------------------------------------- */
test("DataTable handles sorting, filtering, row expansion, empty state, and density", () => {
  const columns = [
    { key: "id", label: "ID", sortable: true },
    { key: "name", label: "Name", sortable: true },
    { key: "status", label: "Status" },
    { key: "amount", label: "Amount", align: "end" },
  ];
  const rows = [
    { id: "101", name: "Alpha", status: "Active", amount: "$100" },
    { id: "102", name: "Beta", status: "Pending", amount: "$250" },
    { id: "103", name: "Gamma", status: "Inactive", amount: "$50" },
  ];

  // Standard render
  const markup = renderToStaticMarkup(
    createElement(DataTable, {
      columns,
      rows,
      getKey: (r) => r.id,
      caption: "Orders table",
      density: "spacious",
    }),
  );
  assert.ok(
    markup.includes("ap-data-table--spacious"),
    "Should apply spacious density class",
  );
  assert.ok(
    markup.includes("Orders table"),
    "Should include accessible caption",
  );
  assert.ok(markup.includes("Alpha"), "Should render Alpha row");
  assert.ok(
    markup.includes("ap-data-table__cell--end"),
    "Should align end for amount column",
  );

  // Sorting attributes
  const sortAscMarkup = renderToStaticMarkup(
    createElement(DataTable, {
      columns,
      rows,
      getKey: (r) => r.id,
      sortKey: "name",
      sortDir: "asc",
    }),
  );
  assert.ok(
    sortAscMarkup.includes('aria-sort="ascending"'),
    "Active sorted column must have aria-sort=ascending",
  );
  assert.ok(
    sortAscMarkup.includes('aria-sort="none"'),
    "Inactive sortable column must have aria-sort=none",
  );

  const sortDescMarkup = renderToStaticMarkup(
    createElement(DataTable, {
      columns,
      rows,
      getKey: (r) => r.id,
      sortKey: "name",
      sortDir: "desc",
    }),
  );
  assert.ok(
    sortDescMarkup.includes('aria-sort="descending"'),
    "Active sorted desc column must have aria-sort=descending",
  );

  // Filtering
  const filteredMarkup = renderToStaticMarkup(
    createElement(DataTable, {
      columns,
      rows,
      getKey: (r) => r.id,
      filterable: true,
      filterValue: "Beta",
    }),
  );
  assert.ok(
    filteredMarkup.includes("Beta"),
    "Filtered markup should contain Beta",
  );
  assert.ok(
    !filteredMarkup.includes("Alpha"),
    "Filtered markup should exclude Alpha",
  );

  // Empty state
  const emptyMarkup = renderToStaticMarkup(
    createElement(DataTable, {
      columns,
      rows: [],
      getKey: (r) => r.id,
      emptyMessage: "No orders found.",
    }),
  );
  assert.ok(
    emptyMarkup.includes("No orders found."),
    "Empty table should display custom emptyMessage",
  );
  assert.ok(
    emptyMarkup.toLowerCase().includes('colspan="4"'),
    "Empty row should span all 4 columns",
  );

  // Expandable rows
  const expandMarkup = renderToStaticMarkup(
    createElement(DataTable, {
      columns,
      rows,
      getKey: (r) => r.id,
      expandedRows: ["101"],
      renderExpandedRow: (r) =>
        createElement(
          "div",
          { className: "detail-view" },
          `Details for ${r.name}`,
        ),
    }),
  );
  assert.ok(
    expandMarkup.includes('aria-expanded="true"'),
    "Expanded row must have aria-expanded=true",
  );
  assert.ok(
    expandMarkup.includes('aria-expanded="false"'),
    "Collapsed row must have aria-expanded=false",
  );
  assert.ok(
    expandMarkup.includes("Details for Alpha"),
    "Should render detail content for expanded row",
  );
  assert.ok(
    !expandMarkup.includes("Details for Beta"),
    "Should not render detail content for collapsed row",
  );

  // Controlled sort with sortDir: null (unsorted)
  const sortNullMarkup = renderToStaticMarkup(
    createElement(DataTable, {
      columns,
      rows,
      getKey: (r) => r.id,
      sortKey: "name",
      sortDir: null,
    }),
  );
  assert.ok(
    sortNullMarkup.includes('aria-sort="none"'),
    "Controlled sort with sortDir=null should set aria-sort=none",
  );

  // Verify immediate placement: Alpha row -> Details for Alpha -> Beta row
  const alphaIndex = expandMarkup.indexOf("Alpha");
  const detailsIndex = expandMarkup.indexOf("Details for Alpha");
  const betaIndex = expandMarkup.indexOf("Beta");
  assert.ok(
    alphaIndex < detailsIndex && detailsIndex < betaIndex,
    "Expanded row must be placed immediately after its parent row and before subsequent rows",
  );
});

/* -------------------------------------------------------------------------
 * Family 3: Badge & Status
 * ------------------------------------------------------------------------- */
test("Badge renders categories, status variants, text-not-color contrast, and status components", () => {
  // Categories
  const categories = ["status", "label", "version", "required", "deprecated"];
  for (const cat of categories) {
    const markup = renderToStaticMarkup(
      createElement(Badge, { category: cat }, `Badge ${cat}`),
    );
    assert.ok(
      markup.includes(`data-category="${cat}"`),
      `Badge should include data-category=${cat}`,
    );
    assert.ok(
      markup.includes(`ap-badge--${cat}`),
      `Badge should have ap-badge--${cat} class`,
    );
  }

  // Deprecated styling
  const depMarkup = renderToStaticMarkup(
    createElement(Badge, { variant: "deprecated" }, "Legacy API"),
  );
  assert.ok(
    depMarkup.includes("line-through"),
    "Deprecated badge should have line-through",
  );

  // Version styling
  const verMarkup = renderToStaticMarkup(
    createElement(Badge, { variant: "version" }, "v2.4.0"),
  );
  assert.ok(
    verMarkup.includes("font-mono"),
    "Version badge should have font-mono",
  );

  // Status aliases
  const warnMarkup = renderToStaticMarkup(
    createElement(Badge, { variant: "warn" }, "Warning"),
  );
  assert.ok(
    warnMarkup.includes("ap-badge--warning"),
    "warn should alias to ap-badge--warning",
  );

  const dangerMarkup = renderToStaticMarkup(
    createElement(Badge, { variant: "danger" }, "Danger"),
  );
  assert.ok(
    dangerMarkup.includes("ap-badge--error"),
    "danger should alias to ap-badge--error",
  );

  // Avatar, Skeleton, Spinner
  const avatarMarkup = renderToStaticMarkup(
    createElement(Avatar, { initials: "JD", alt: "John Doe" }),
  );
  assert.ok(avatarMarkup.includes("JD"), "Avatar should render initials");

  const skeletonMarkup = renderToStaticMarkup(
    createElement(Skeleton, { className: "h-4 w-32" }),
  );
  assert.ok(
    skeletonMarkup.includes("animate-pulse"),
    "Skeleton should include animate-pulse",
  );

  const spinnerMarkup = renderToStaticMarkup(createElement(Spinner));
  assert.ok(
    spinnerMarkup.includes('role="status"'),
    "Spinner should include role=status",
  );
  assert.ok(
    spinnerMarkup.includes('aria-label="Loading"'),
    "Spinner should include aria-label=Loading",
  );
});

/* -------------------------------------------------------------------------
 * Family 4 & 5: Input, Form, and FormField compositions
 * ------------------------------------------------------------------------- */
test("Input, Form, and FormField provide complete accessible error and description linkage", () => {
  // Standalone Input with prefix and suffix
  const inputMarkup = renderToStaticMarkup(
    createElement(Input, {
      type: "password",
      placeholder: "Enter password",
      prefix: "$",
      suffix: "USD",
      disabled: true,
    }),
  );
  assert.ok(
    inputMarkup.includes('type="password"'),
    "Input should pass native type",
  );
  assert.ok(inputMarkup.includes("$"), "Input should render prefix");
  assert.ok(inputMarkup.includes("USD"), "Input should render suffix");
  assert.ok(
    inputMarkup.includes("disabled"),
    "Disabled input should have disabled attribute",
  );

  // FormField composition with label, helperText, and error
  const formFieldMarkup = renderToStaticMarkup(
    createElement(
      FormField,
      {
        id: "email-field",
        label: "Work Email",
        helperText: "We will never share your email.",
        error: "Please enter a valid work email address.",
        required: true,
      },
      createElement(Input, { type: "email", placeholder: "you@company.com" }),
    ),
  );
  assert.ok(
    formFieldMarkup.includes('for="email-field"'),
    "FormLabel should have htmlFor=email-field",
  );
  assert.ok(
    formFieldMarkup.includes("(required)"),
    "Required FormLabel should include screen-reader (required)",
  );
  assert.ok(
    formFieldMarkup.includes('id="email-field-helper"'),
    "FieldDescription should have helper ID",
  );
  assert.ok(
    formFieldMarkup.includes('id="email-field-error"'),
    "FieldError should have error ID",
  );
  assert.ok(
    formFieldMarkup.includes('role="alert"'),
    "FieldError must have role=alert",
  );
  assert.ok(
    formFieldMarkup.includes(
      'aria-describedby="email-field-helper email-field-error"',
    ),
    "Input must be linked via aria-describedby to helper and error",
  );
  assert.ok(
    formFieldMarkup.includes('aria-invalid="true"'),
    "Input in error state must have aria-invalid=true",
  );

  // FormField preserving caller-supplied aria-describedby
  const customDescribedByMarkup = renderToStaticMarkup(
    createElement(
      FormField,
      {
        id: "desc-field",
        label: "Username",
        helperText: "Choose a handle.",
      },
      createElement(Input, { "aria-describedby": "custom-tooltip" }),
    ),
  );
  assert.ok(
    customDescribedByMarkup.includes(
      'aria-describedby="desc-field-helper custom-tooltip"',
    ),
    "FormField must merge caller aria-describedby with helper/error ids",
  );

  // Standalone FormField with RadioGroup
  const formFieldRadioMarkup = renderToStaticMarkup(
    createElement(
      FormField,
      {
        id: "radio-group-field",
        label: "Billing Plan",
        helperText: "Select your monthly tier.",
        error: "Please pick a plan.",
        required: true,
      },
      createElement(
        RadioGroup,
        { name: "tier" },
        createElement(Radio, { value: "hobby", label: "Hobby" }),
        createElement(Radio, { value: "pro", label: "Pro" }),
      ),
    ),
  );
  assert.ok(
    formFieldRadioMarkup.includes('aria-labelledby="radio-group-field-label"'),
    "RadioGroup must consume FormFieldContext labelId for aria-labelledby",
  );
  assert.ok(
    formFieldRadioMarkup.includes(
      'aria-describedby="radio-group-field-helper radio-group-field-error"',
    ),
    "RadioGroup must consume FormFieldContext helperId and errorId for aria-describedby",
  );
  assert.ok(
    formFieldRadioMarkup.includes('aria-invalid="true"'),
    "RadioGroup must consume FormFieldContext hasError for aria-invalid",
  );

  // Standalone Form, FormLabel, FieldDescription, FieldError
  const standaloneFormMarkup = renderToStaticMarkup(
    createElement(
      Form,
      { className: "custom-form" },
      createElement(
        FormLabel,
        { htmlFor: "test-inp", required: true },
        "Test Label",
      ),
      createElement(Input, { id: "test-inp" }),
      createElement(
        FieldDescription,
        { id: "test-inp-helper" },
        "Helper information",
      ),
      createElement(FieldError, { id: "test-inp-error" }, "Validation failure"),
    ),
  );
  assert.ok(
    standaloneFormMarkup.includes("<form"),
    "Form should render <form>",
  );
  assert.ok(
    standaloneFormMarkup.includes("Test Label"),
    "FormLabel should render text",
  );
  assert.ok(
    standaloneFormMarkup.includes('role="alert"'),
    "FieldError should have role=alert",
  );
  assert.ok(
    standaloneFormMarkup.includes("Helper information"),
    "FieldDescription should render text",
  );

  // FieldGroup with legend
  const groupMarkup = renderToStaticMarkup(
    createElement(
      FieldGroup,
      { label: "Account Settings" },
      createElement("div", null, "Field content"),
    ),
  );
  assert.ok(
    groupMarkup.includes("<fieldset"),
    "FieldGroup should render <fieldset>",
  );
  assert.ok(
    groupMarkup.includes("<legend"),
    "FieldGroup should render <legend>",
  );
  assert.ok(
    groupMarkup.includes("Account Settings"),
    "FieldGroup should render legend text",
  );

  // Legacy NormalFormField and DropdownFormField
  const normalMarkup = renderToStaticMarkup(
    createElement(NormalFormField, {
      id: "legacy-name",
      label: "Full Name",
      required: true,
      error: "Name is required",
    }),
  );
  assert.ok(
    normalMarkup.includes('id="legacy-name"'),
    "NormalFormField renders input with id",
  );
  assert.ok(
    normalMarkup.includes('aria-invalid="true"'),
    "NormalFormField sets aria-invalid on error",
  );

  const dropdownMarkup = renderToStaticMarkup(
    createElement(DropdownFormField, {
      id: "legacy-country",
      label: "Country",
      options: [
        { value: "us", label: "United States" },
        { value: "ca", label: "Canada" },
      ],
      placeholder: "Select country...",
    }),
  );
  assert.ok(
    dropdownMarkup.includes('id="legacy-country"'),
    "DropdownFormField renders select with id",
  );
  assert.ok(
    dropdownMarkup.includes("United States"),
    "DropdownFormField renders options",
  );

  const termsMarkup = renderToStaticMarkup(
    createElement(TermsAcceptance, {
      id: "terms",
      termsHref: "/terms",
      privacyHref: "/privacy",
    }),
  );
  assert.ok(
    termsMarkup.includes('type="checkbox"'),
    "TermsAcceptance renders checkbox",
  );
  assert.ok(
    termsMarkup.includes('href="/terms"'),
    "TermsAcceptance renders terms link",
  );
});

/* -------------------------------------------------------------------------
 * Family 6: Textarea
 * ------------------------------------------------------------------------- */
test("Textarea supports multiline rows, resize modes, disabled, and readOnly", () => {
  const resizeModes = ["none", "vertical", "horizontal", "both"];
  for (const resize of resizeModes) {
    const markup = renderToStaticMarkup(
      createElement(Textarea, {
        resize,
        rows: 5,
        placeholder: "Write here...",
        readOnly: true,
      }),
    );
    assert.ok(markup.includes("<textarea"), "Should render <textarea> element");
    assert.ok(markup.includes('rows="5"'), "Should set rows attribute");
    assert.ok(
      markup.toLowerCase().includes("readonly"),
      "Should set readonly attribute",
    );
    if (resize === "none") {
      assert.ok(markup.includes("resize-none"), "Should set resize-none");
    } else if (resize === "horizontal") {
      assert.ok(markup.includes("resize-x"), "Should set resize-x");
    } else if (resize === "both") {
      assert.ok(markup.includes("resize"), "Should set resize");
    } else {
      assert.ok(markup.includes("resize-y"), "Should set resize-y");
    }
  }
});

/* -------------------------------------------------------------------------
 * Family 7: Select
 * ------------------------------------------------------------------------- */
test("Select supports single/multiple selection, options array, and optgroups", () => {
  // Direct options with optgroup
  const groupedMarkup = renderToStaticMarkup(
    createElement(Select, {
      options: [
        { value: "ny", label: "New York", group: "East Coast" },
        { value: "bos", label: "Boston", group: "East Coast" },
        { value: "sf", label: "San Francisco", group: "West Coast" },
      ],
      defaultValue: "ny",
    }),
  );
  assert.ok(
    groupedMarkup.includes('<optgroup label="East Coast">'),
    "Should render East Coast optgroup",
  );
  assert.ok(
    groupedMarkup.includes('<optgroup label="West Coast">'),
    "Should render West Coast optgroup",
  );
  assert.ok(
    groupedMarkup.includes('value="ny"'),
    "Should render option value ny",
  );

  // Contiguous option order preservation across groups
  const interleavedMarkup = renderToStaticMarkup(
    createElement(Select, {
      options: [
        { value: "a1", label: "A1", group: "Group A" },
        { value: "b1", label: "B1", group: "Group B" },
        { value: "a2", label: "A2", group: "Group A" },
      ],
    }),
  );
  const a1Pos = interleavedMarkup.indexOf("A1");
  const b1Pos = interleavedMarkup.indexOf("B1");
  const a2Pos = interleavedMarkup.indexOf("A2");
  assert.ok(
    a1Pos < b1Pos && b1Pos < a2Pos,
    "Select must preserve caller-supplied option order",
  );

  // Multiple select
  const multiMarkup = renderToStaticMarkup(
    createElement(
      Select,
      { multiple: true },
      createElement("option", { key: "1", value: "1" }, "Option 1"),
      createElement("option", { key: "2", value: "2" }, "Option 2"),
    ),
  );
  assert.ok(
    multiMarkup.includes("multiple"),
    "Multiple select should have multiple attribute",
  );
});

/* -------------------------------------------------------------------------
 * Family 8: Checkbox
 * ------------------------------------------------------------------------- */
test("Checkbox handles definite and indeterminate (mixed) states", () => {
  // Definite checked
  const checkedMarkup = renderToStaticMarkup(
    createElement(Checkbox, { checked: true, label: "Accept terms" }),
  );
  assert.ok(
    checkedMarkup.includes('aria-checked="true"'),
    "Checked checkbox should have aria-checked=true",
  );
  assert.ok(
    checkedMarkup.includes("Accept terms"),
    "Checkbox should render label",
  );

  // Indeterminate mixed
  const mixedMarkup = renderToStaticMarkup(
    createElement(Checkbox, { indeterminate: true, label: "Select all" }),
  );
  assert.ok(
    mixedMarkup.includes('aria-checked="mixed"'),
    "Indeterminate checkbox must have aria-checked=mixed",
  );
});

/* -------------------------------------------------------------------------
 * Family 9: Radio & RadioGroup
 * ------------------------------------------------------------------------- */
test("RadioGroup enforces role=radiogroup, mutual exclusion, and orientation", () => {
  const radioMarkup = renderToStaticMarkup(
    createElement(
      RadioGroup,
      {
        name: "delivery",
        value: "express",
        label: "Delivery Option",
        orientation: "horizontal",
      },
      createElement(Radio, { value: "standard", label: "Standard (3-5 days)" }),
      createElement(Radio, { value: "express", label: "Express (1 day)" }),
      createElement(Radio, {
        value: "pickup",
        label: "Local Pickup",
        disabled: true,
      }),
    ),
  );
  assert.ok(
    radioMarkup.includes('role="radiogroup"'),
    "RadioGroup must have role=radiogroup",
  );
  assert.ok(
    radioMarkup.includes("Delivery Option"),
    "RadioGroup should render legend",
  );
  assert.ok(
    radioMarkup.includes('value="standard"'),
    "Should render standard radio",
  );
  assert.ok(
    radioMarkup.includes('value="express"'),
    "Should render express radio",
  );
  assert.ok(radioMarkup.includes("checked"), "Express radio should be checked");
  assert.ok(
    radioMarkup.includes("disabled"),
    "Pickup radio should be disabled",
  );

  // Disabled RadioGroup disables all child radios and associates label
  const disabledGroupMarkup = renderToStaticMarkup(
    createElement(
      RadioGroup,
      {
        name: "plan",
        label: "Subscription Plan",
        disabled: true,
      },
      createElement(Radio, { value: "free", label: "Free" }),
      createElement(Radio, { value: "pro", label: "Pro" }),
    ),
  );
  assert.ok(
    disabledGroupMarkup.includes("aria-labelledby="),
    "RadioGroup with label should have aria-labelledby",
  );
  assert.equal(
    (disabledGroupMarkup.match(/disabled/g) || []).length,
    2,
    "Disabled RadioGroup must disable all child radios",
  );
});

/* -------------------------------------------------------------------------
 * Family 10: Switch
 * ------------------------------------------------------------------------- */
test("Switch renders role=switch, aria-checked, on/off and disabled states", () => {
  const onMarkup = renderToStaticMarkup(
    createElement(Switch, {
      checked: true,
      label: "Dark Mode",
      onCheckedChange: () => {},
      onChange: (e) => {
        // Standard ChangeEvent handler contract
        const _target = e.target.checked;
      },
    }),
  );
  assert.ok(onMarkup.includes('role="switch"'), "Switch must have role=switch");
  assert.ok(
    onMarkup.includes('aria-checked="true"'),
    "Active switch must have aria-checked=true",
  );
  assert.ok(onMarkup.includes("Dark Mode"), "Switch should render label");

  const offMarkup = renderToStaticMarkup(
    createElement(Switch, { checked: false, label: "Notifications" }),
  );
  assert.ok(
    offMarkup.includes('aria-checked="false"'),
    "Inactive switch must have aria-checked=false",
  );

  const disabledMarkup = renderToStaticMarkup(
    createElement(Switch, { disabled: true, label: "Locked" }),
  );
  assert.ok(
    disabledMarkup.includes("disabled"),
    "Disabled switch must have disabled attribute",
  );
});

/* -------------------------------------------------------------------------
 * Family 11: SegmentedControl
 * ------------------------------------------------------------------------- */
test("SegmentedControl renders fieldset with legend, radio items, and sizes", () => {
  const options = [
    { value: "list", label: "List view" },
    { value: "grid", label: "Grid view" },
    { value: "table", label: "Table view", disabled: true },
  ];

  const markup = renderToStaticMarkup(
    createElement(SegmentedControl, {
      options,
      value: "grid",
      ariaLabel: "Display Mode",
      size: "lg",
      onChange: () => {},
    }),
  );
  assert.ok(
    markup.includes("<fieldset"),
    "SegmentedControl must render a <fieldset>",
  );
  assert.ok(
    markup.includes("Display Mode"),
    "SegmentedControl must render accessible legend",
  );
  assert.ok(
    markup.includes("ap-segmented--lg"),
    "SegmentedControl should apply lg size class",
  );
  assert.ok(
    markup.includes("Grid view"),
    "SegmentedControl should render option labels",
  );
});

/* -------------------------------------------------------------------------
 * Family 12 & 13: Modal & Drawer Overlays
 * ------------------------------------------------------------------------- */
test("Modal and Drawer render dialogs with accessibility contracts, titles, and side variants", () => {
  // Modal open
  const modalMarkup = renderToStaticMarkup(
    createElement(
      Modal,
      {
        open: true,
        title: "Confirm Action",
        description: "Are you sure you want to proceed?",
        onClose: () => {},
        onConfirm: () => {},
        onCancel: () => {},
      },
      createElement("p", null, "Modal body content"),
    ),
  );
  assert.ok(
    modalMarkup.includes('role="dialog"'),
    "Modal must have role=dialog",
  );
  assert.ok(
    modalMarkup.includes('aria-modal="true"'),
    "Modal must have aria-modal=true",
  );
  assert.ok(
    modalMarkup.includes('aria-label="Confirm Action"'),
    "Modal must have aria-label with title",
  );
  assert.ok(
    modalMarkup.includes("aria-describedby="),
    "Modal must link description with aria-describedby",
  );
  assert.ok(
    modalMarkup.includes("Modal body content"),
    "Modal must render body",
  );
  assert.ok(
    modalMarkup.includes("Confirm"),
    "Modal must render Confirm action",
  );
  assert.ok(modalMarkup.includes("Cancel"), "Modal must render Cancel action");

  // Modal closed returns null
  const closedModalMarkup = renderToStaticMarkup(
    createElement(
      Modal,
      { open: false, title: "Closed", onClose: () => {} },
      "Body",
    ),
  );
  assert.equal(closedModalMarkup, "", "Closed modal should render nothing");

  // Drawer open with side variants
  const sides = ["left", "right", "top", "bottom", "mobile"];
  for (const side of sides) {
    const drawerMarkup = renderToStaticMarkup(
      createElement(
        Drawer,
        {
          open: true,
          side,
          title: `Drawer ${side}`,
          onClose: () => {},
        },
        createElement("p", null, `Content for ${side}`),
      ),
    );
    assert.ok(
      drawerMarkup.includes(`ap-drawer--${side}`),
      `Drawer should have ap-drawer--${side} class`,
    );
    assert.ok(
      drawerMarkup.includes(`ap-drawer-overlay--${side}`),
      `Drawer overlay should have ap-drawer-overlay--${side} class`,
    );
    assert.ok(
      drawerMarkup.includes('role="dialog"'),
      "Drawer must have role=dialog",
    );
  }
});
