import type { CalcAspect } from "@/logic/calculation";
import type { CalcResultKey } from "@/logic/calculator";
import { calculatorById } from "@Store/calculator/calculatorStore";

export type ResultSource = {
  group: CalcResultKey;
  keyName: string;
  aspect: CalcAspect;
  setupId?: number;
};

export function resultReference(
  { group, keyName: key, aspect, setupId }: ResultSource,
  index: number,
  calculator = calculatorById()!,
) {
  const args = [
    '"' + group + '"',
    '"' + key.replaceAll('"', '""') + '"',
    '"' + aspect + '"',
    index + 1,
  ];
  const { activeId, setupManagers } = calculator.state;
  const id = setupId ?? activeId;
  // Keep the primary setup portable across sessions, which generate fresh IDs.
  if (calculator.id !== 1) args.push(id, calculator.id);
  else if (id !== setupManagers[0]?.ID) args.push(id);
  return "GIRESULT(" + args.join(",") + ")";
}

export function readResult(
  group: unknown,
  key: unknown,
  aspect: unknown,
  hit: unknown,
  setupId?: unknown,
  calculatorId: unknown = 1,
) {
  const calculator = calculatorById(Number(calculatorId));
  if (!calculator) return "#N/A";
  const { setupManagers, setupsById } = calculator.state;
  const setup = setupsById[typeof setupId === "number" ? setupId : setupManagers[0]?.ID];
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
