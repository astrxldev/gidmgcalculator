import { useTranslation } from "@/hooks";
import { ResultNumbers } from "@/components/FinalResultView/ResultNumbers";
import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  comparisonPercent,
  displayParts,
  resultParts,
  RESULT_ASPECTS,
} from "@/components/FinalResultView/utils";
import { clsx } from "@/components/domain";

import type { CalcAspect } from "@/logic/calculation";
import type { CalcResultKey } from "@/logic/calculator";

import { FinalResultLayout, type FinalResultLayoutProps } from "@/components/FinalResultView";
import { SLOT_NAME } from "@/constants/ui";
import { updateMain } from "@Store/calculator/actions";
import { useLayoutProps } from "./hooks/useLayoutProps";

type CellConfig = ReturnType<FinalResultLayoutProps["getRowConfig"]>["cells"][number];

type FinalResultCompareProps = {
  comparedIds: number[];
  extraKeys?: string[];
};

export function FinalResultCompare({ comparedIds, extraKeys }: FinalResultCompareProps) {
  const { t } = useTranslation();
  const [focusedAspect, setFocusedAspect] = useState<CalcAspect>("average");
  const { setupIds, standardId, setupsById, ...layoutProps } = useLayoutProps(comparedIds);

  const parseResultItem = (setupId: number, mainKey: CalcResultKey, subKey: string) => {
    const item = setupsById[setupId].result[mainKey].get(subKey);
    const values = resultParts(item, focusedAspect);
    const source = { group: mainKey, keyName: subKey, aspect: focusedAspect, setupId };
    return { values, view: <ResultNumbers {...source} values={displayParts(values)} /> };
  };

  return (
    <div className="flex h-full min-w-0 flex-col gap-3">
      <ToggleGroup
        type="single"
        aria-label={t("result.focus")}
        variant="outline"
        spacing={0}
        size="sm"
        value={focusedAspect}
        onValueChange={(value) => {
          const option = RESULT_ASPECTS.find((item) => item.value === value);
          if (option) setFocusedAspect(option.value);
        }}
      >
        {RESULT_ASPECTS.map(({ label, value }) => (
          <ToggleGroupItem key={value} value={value}>
            {t(label)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="grow hide-scrollbar">
        <FinalResultLayout
          {...layoutProps}
          results={setupIds.map((id) => setupsById[id].result)}
          talentMutable
          showTalentLv={false}
          extraKeys={extraKeys}
          onTalentLevelChange={(talentType, newLevel) => {
            updateMain(
              {
                [talentType]: newLevel,
              },
              comparedIds,
            );
          }}
          getRowConfig={(mainKey, subKey) => {
            const standardRecord = parseResultItem(standardId, mainKey, subKey);

            const cells = setupIds.map<CellConfig>((setupId, index) => {
              if (index === 0) {
                return {
                  value: standardRecord.view,
                  className: "text-right",
                };
              }

              const record = parseResultItem(setupId, mainKey, subKey);
              const diff = comparisonPercent(standardRecord.values, record.values);
              if (diff === null) {
                return {
                  value: record.view,
                  className: "text-right",
                };
              }

              return {
                value: record.view,
                className: "text-right tabular-nums",
                extra: (
                  <span
                    className={clsx(
                      "block font-semibold",
                      diff > 0 ? "text-bonus" : "text-destructive",
                    )}
                  >
                    {diff > 0 ? "+" : ""}
                    {diff}%
                  </span>
                ),
                "data-slot": SLOT_NAME.resultDiffCell,
              };
            });

            return { cells };
          }}
        />
      </div>
    </div>
  );
}
