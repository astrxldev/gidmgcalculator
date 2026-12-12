import { Select, type SelectProps, type SelectValueType } from "./Select";
export type VersatileSelectProps<
  TValue extends SelectValueType = SelectValueType,
  TData extends Record<string, unknown> = Record<string, unknown>,
> = SelectProps<TValue, TData>;
export function VersatileSelect<
  TValue extends SelectValueType = SelectValueType,
  TData extends Record<string, unknown> = Record<string, unknown>,
>(props: VersatileSelectProps<TValue, TData>) {
  return <Select {...props} />;
}
