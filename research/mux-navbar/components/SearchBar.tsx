import { type FormEvent, useId, useState } from "react";
import { CloseIcon, SearchIcon } from "./icons";

export type SearchBarProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSearch?: (value: string) => void;
  placeholder?: string;
  shortcut?: string;
  ariaLabel?: string;
  className?: string;
};

export function SearchBar({
  value,
  defaultValue = "",
  onValueChange,
  onSearch,
  placeholder = "Search",
  shortcut = "/",
  ariaLabel = "Search",
  className = "",
}: SearchBarProps) {
  const inputId = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value ?? internalValue;
  const classes = ["ap-search", className].filter(Boolean).join(" ");

  const updateValue = (nextValue: string) => {
    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch?.(currentValue);
  };

  return (
    <form className={classes} role="search" onSubmit={handleSubmit}>
      <SearchIcon className="ap-search__icon" />
      <label className="ap-sr-only" htmlFor={inputId}>
        {ariaLabel}
      </label>
      <input
        id={inputId}
        className="ap-search__input"
        type="search"
        value={currentValue}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => updateValue(event.target.value)}
      />
      {currentValue ? (
        <button
          className="ap-search__clear"
          type="button"
          aria-label="Clear search"
          onClick={() => updateValue("")}
        >
          <CloseIcon width="14" height="14" />
        </button>
      ) : shortcut ? (
        <kbd className="ap-search__shortcut" aria-hidden="true">
          {shortcut}
        </kbd>
      ) : null}
    </form>
  );
}
