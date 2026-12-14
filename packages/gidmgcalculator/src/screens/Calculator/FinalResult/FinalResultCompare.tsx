import { useTranslation } from "@/hooks";
import { ResultNumbers } from "@/components/FinalResultView/ResultNumbers";
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  comparisonPercent,
  displayParts,
  resultParts,
  RESULT_ASPECTS,
} from "@/components/FinalResultView/utils";
import { clsx, useScreenWatcher } from "@/components/domain";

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
  const isMobile = !useScreenWatcher().isFromSize("md");
  const [focusedAspect, setFocusedAspect] = useState<CalcAspect>("average");
  const [activeDiffCell, setActiveDiffCell] = useState({
    setupId: 0,
    subKey: "",
  });

  const { setupIds, standardId, setupsById, ...layoutProps } = useLayoutProps(comparedIds);

  useEffect(() => {
    if (isMobile) {
      const handleClickOutside = (e: MouseEvent) => {
        const { target } = e;
        const diffCellElmt =
          target instanceof Element
            ? target.closest(`[data-slot="${SLOT_NAME.resultDiffCell}"]`)
            : null;

        if (!diffCellElmt) {
          setActiveDiffCell({ setupId: 0, subKey: "" });
        }
      };

      document.addEventListener("click", handleClickOutside);

      return () => {
        document.removeEventListener("click", handleClickOutside);
      };
    }
  }, [isMobile]);

  const parseResultItem = (setupId: number, mainKey: CalcResultKey, subKey: string) => {
    const item = setupsById[setupId].result[mainKey].get(subKey);
    const values = resultParts(item, focusedAspect);
    const source = { group: mainKey, keyName: subKey, aspect: focusedAspect, setupId };
    return { values, view: <ResultNumbers {...source} values={displayParts(values)} /> };
  };

  const handleClickDiffCell = (setupId: number, subKey: string) => {
    if (isMobile) {
      setActiveDiffCell({
        setupId,
        subKey,
      });
    }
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
          <ToggleGroupItem key={value} value={value}>{t(label)}</ToggleGroupItem>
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

              const diffCls = isMobile
                ? setupId === activeDiffCell.setupId && subKey === activeDiffCell.subKey
                  ? "block"
                  : "hidden"
                : "hidden group-hover:block";

              return {
                value: record.view,
                className: "min-w-20 pr-5 text-right relative group",
                extra: (
                  <>
                    <ArrowUp
                      className={clsx(
                        "absolute size-4 top-1/2 right-1 -translate-y-1/2",
                        diff > 0 ? "text-bonus" : "text-destructive rotate-180",
                      )}
                    />
                    <span
                      className={clsx(
                        "absolute bottom-1/2 right-5 z-10 mb-2.5 rounded-md border bg-popover px-2 py-1 font-semibold shadow-sm",
                        diffCls,
                        diff > 0 ? "text-bonus" : "text-destructive",
                      )}
                    >
                      {diff > 0 ? "+" : "-"}
                      {Math.abs(diff)}%
                    </span>
                  </>
                ),
                "data-slot": SLOT_NAME.resultDiffCell,
                onClick: () => handleClickDiffCell(setupId, subKey),
              };
            });

            return { cells };
          }}
        />
      </div>
    </div>
  );
}
