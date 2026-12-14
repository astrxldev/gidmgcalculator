import { create } from "zustand";
import { createContext, useContext } from "react";
import { produce, type Draft } from "immer";
import { useShallow } from "zustand/shallow";

import type { CalculatorState } from "./types";

import { Target } from "@/models";

export const initialState: CalculatorState = {
  activeId: 0,
  standardId: 0,
  comparedIds: [],
  setupManagers: [],
  setupsById: {},
  target: Target.default(),
};

export type Calculator = {
  id: number;
  name: string;
  collapsed: boolean;
  state: CalculatorState;
};

export const CalculatorId = createContext<number | null>(null);
export const useWorkspace = create(() => ({
  active: 1,
  nextId: 2,
  calculators: [
    { id: 1, name: "Calculator 1", collapsed: false, state: initialState },
  ] as Calculator[],
}));

export function calculatorById(id = useWorkspace.getState().active) {
  return useWorkspace.getState().calculators.find((calc) => calc.id === id);
}

export function activate(id: number) {
  if (useWorkspace.getState().active !== id && calculatorById(id))
    useWorkspace.setState({ active: id });
}

export function patchCalculator(id: number, patch: Partial<Omit<Calculator, "id">>) {
  useWorkspace.setState(({ calculators }) => ({
    calculators: calculators.map((calc) => (calc.id === id ? { ...calc, ...patch } : calc)),
  }));
}

// Components in a row subscribe to their own calculator. App-level dialogs follow focus.
export function useCalcStore<T>(selector: (state: CalculatorState) => T) {
  const id = useContext(CalculatorId);
  return useWorkspace(({ calculators, active }) =>
    selector(calculators.find((calc) => calc.id === (id ?? active))?.state ?? initialState),
  );
}

useCalcStore.getState = () => calculatorById()!.state;
useCalcStore.setState = (
  update: Partial<CalculatorState> | ((draft: Draft<CalculatorState>) => void),
) => {
  const { id, state } = calculatorById()!;
  const next = typeof update === "function" ? produce(state, update) : { ...state, ...update };
  if (next !== state) patchCalculator(id, { state: next });
};

export const useShallowCalcStore = <T>(selector: (state: CalculatorState) => T) => {
  return useCalcStore(useShallow(selector));
};
