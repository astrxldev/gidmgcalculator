import type { CalcAspect } from "@/logic/calculation";
import type { CalcResultKey } from "@/logic/calculator";
import { useCalcStore } from "@Store/calculator";

export type ResultSource = {
  group: CalcResultKey;
  keyName: string;
  aspect: CalcAspect;
  setupId?: number;
};

export function resultReference(
  { group, keyName: key, aspect, setupId }: ResultSource,
  index: number,
) {
  const args = [
    '"' + group + '"',
    '"' + key.replaceAll('"', '""') + '"',
    '"' + aspect + '"',
    index + 1,
  ];
  if (setupId !== undefined) args.push(setupId);
  return "GIRESULT(" + args.join(",") + ")";
}

// Single-setup references follow the active setup. Comparison columns pin their setup.
export function readResult(
  group: unknown,
  key: unknown,
  aspect: unknown,
  hit: unknown,
  setupId?: unknown,
) {
  const { activeId, setupsById } = useCalcStore.getState();
  const setup = setupsById[typeof setupId === "number" ? setupId : activeId];
  if (
    !setup ||
    typeof group !== "string" ||
    !Object.hasOwn(setup.result, group) ||
    typeof key !== "string" ||
    (aspect !== "base" && aspect !== "crit" && aspect !== "average") ||
    typeof hit !== "number" ||
    !Number.isInteger(hit) ||
    hit < 1
  )
    return "#N/A";
  const item = setup.result[group as CalcResultKey].get(key);
  if (!item) return "#N/A";
  if (item.type === "attack" || item.type === "reaction") {
    const part = item.results[hit - 1];
    return part ? Math.round(part[aspect]) : "#N/A";
  }
  return hit === 1 && aspect !== "crit" ? Math.round(item.result) : "#N/A";
}
