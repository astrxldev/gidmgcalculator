import { Input } from "@/components/ui/input";
import { useRef, useState } from "react";
import { cn, InputNumber, VersatileSelect } from "@/components/domain";

import { useTranslation } from "@/hooks";
import type { ArtifactSubStat, AttributeStat } from "@/types";
import { suffixOf } from "@/utils/ui.utils";

import { parseRolls, rollBase, rollCount } from "./kqms";
import { ARTIFACT_SUBSTAT_TYPES } from "@/constants/global";
import { VALID_SUBSTAT_VALUES } from "./constants";

type ArtifactSubstatsControlProps = {
  className?: string;
  mutable?: boolean;
  rarity: number;
  mainStatType: AttributeStat;
  subStats: ArtifactSubStat[];
  onChangeSubStat?: (index: number, changes: Partial<ArtifactSubStat>) => void;
};

export function ArtifactSubstatsControl({
  className,
  mutable,
  mainStatType,
  subStats,
  rarity,
  onChangeSubStat,
}: ArtifactSubstatsControlProps) {
  const { t } = useTranslation();
  const wrapper = useRef<HTMLDivElement>(null);

  const statTypeCount = { [mainStatType]: 1 };

  for (const { type } of subStats) {
    statTypeCount[type] = (statTypeCount[type] || 0) + 1;
  }

  const onKeyDownValue = (index: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && wrapper.current) {
      const inputs = wrapper.current.querySelectorAll<HTMLInputElement>(".ron-input-number");
      const nextInput = inputs[index + (e.shiftKey ? -1 : 1)];

      if (nextInput) nextInput.focus?.();
    }
  };

  return (
    <div ref={wrapper} className={cn("flex flex-col gap-2", className)}>
      {subStats.map(({ type, value }, i) => {
        const base = rollBase(rarity, type);
        const isValid = isValidSubstatValue(value, VALID_SUBSTAT_VALUES[type][rarity]);

        return mutable ? (
          <div key={i} className="h-9 flex-center bg-popover relative">
            <VersatileSelect
              title="Select Sub-stat"
              className={["min-w-0 flex-1 h-full", statTypeCount[type] !== 1 && "text-destructive"]}
              transparent
              arrowAt="start"
              options={ARTIFACT_SUBSTAT_TYPES.map((type) => ({ label: t(type), value: type }))}
              value={type}
              onChange={(value) => onChangeSubStat?.(i, { type: value })}
            />
            <span>+</span>
            <InputNumber
              transparent
              className={`w-17 h-full pt-1.5 px-0.5 ${isValid ? "" : "text-destructive"}`}
              maxDecimalDigits={2}
              value={value}
              onChange={(value) => onChangeSubStat?.(i, { value })}
              onKeyDown={onKeyDownValue(i)}
            />
            <span className="w-5 pt-2 pb-1">{suffixOf(type)}</span>
            {base && (
              <RollInput
                key={type + rarity}
                label={t(type)}
                base={base}
                value={value}
                onCommit={(value) => onChangeSubStat?.(i, { value })}
              />
            )}
          </div>
        ) : (
          <div key={i} className="mt-2 pt-2 pb-1 flex items-center bg-popover">
            <span className="mx-3">•</span>
            <p>
              <span
                className={`mr-1 ${statTypeCount[type] === 1 ? "text-foreground" : "text-destructive"}`}
              >
                {t(type)}
              </span>{" "}
              <span className={isValid ? "text-bonus" : "text-destructive"}>
                +{value}
                {suffixOf(type)}
              </span>
            </p>
          </div>
        );
      })}
      {mutable && rollBase(rarity, "hp") && (
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>KQMS rolls or 2x3.31</span>
          <span>
            ~{" "}
            {subStats.reduce(
              (sum, { type, value }) => sum + rollCount(value, rollBase(rarity, type)),
              0,
            )}{" "}
            rolls
          </span>
        </div>
      )}
    </div>
  );
}

function isValidSubstatValue(value: number, validValues: number[]) {
  if (value === 0) {
    return true;
  }

  const lastDigit = value.toString().split(/[.,]/).at(-1);

  if (lastDigit && lastDigit.length > 1) {
    return true;
  }

  return validValues.includes(value);
}

function RollInput({
  label,
  base,
  value,
  onCommit,
}: {
  label: string;
  base: number;
  value: number;
  onCommit: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && draft !== "" && parseRolls(draft, base) === undefined;
  return (
    <Input
      className="h-full w-15 shrink-0 px-1 text-center text-sm aria-invalid:text-destructive"
      aria-label={label + " KQMS rolls"}
      title={"Average roll: " + base + ". Enter a count or formula, e.g. 2x" + base}
      placeholder={String(base)}
      value={draft ?? (rollCount(value, base) || "")}
      aria-invalid={invalid}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setDraft(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
        if (event.key === "Escape") {
          event.stopPropagation();
          setDraft(null);
        }
      }}
      onBlur={() => {
        if (draft === null) return;
        const next = parseRolls(draft, base);
        if (next !== undefined) onCommit(next);
        setDraft(null);
      }}
    />
  );
}
