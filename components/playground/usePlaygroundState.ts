"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createPlaygroundState,
  type PlaygroundState,
  selectExampleState,
  setItemKeys,
  setValue,
} from "@/lib/component-registry.state";
import type {
  RegisteredComponent,
  SerializableValue,
} from "@/lib/component-registry.types";

export function usePlaygroundState(entry: RegisteredComponent | undefined) {
  const [state, setState] = useState<PlaygroundState>(() =>
    entry
      ? createPlaygroundState(entry)
      : { exampleId: null, values: {}, itemKeys: {} },
  );

  const reset = useCallback(() => {
    if (entry) setState(createPlaygroundState(entry));
  }, [entry]);

  useEffect(() => {
    reset();
  }, [reset]);

  const selectExample = useCallback(
    (exampleId: string) => {
      if (entry) setState(selectExampleState(entry, exampleId));
    },
    [entry],
  );

  const changeValue = useCallback(
    (name: string, value: SerializableValue) =>
      setState((current) => setValue(current, name, value)),
    [],
  );

  const changeKeys = useCallback(
    (name: string, keys: string[]) =>
      setState((current) => setItemKeys(current, name, keys)),
    [],
  );

  return { state, selectExample, changeValue, changeKeys, reset };
}
