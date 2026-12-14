import { ResultNumbers } from "./ResultNumbers";
import type { CalcResult } from "@/logic/calculator";

import { useTranslation } from "@/hooks";
import { attackCalcItemSubtitleParts, reactionCalcItemSubtitleParts } from "@/utils/ui.utils";
import { displayParts, resultParts, RESULT_ASPECTS } from "./utils";

import { FinalResultLayout, type FinalResultLayoutProps } from "./FinalResultLayout";

type FinalResultViewProps = Pick<
  FinalResultLayoutProps,
  "character" | "talentMutable" | "onTalentLevelChange" | "extraKeys"
> & {
  calcResult: CalcResult;
};

export function FinalResultView({ calcResult, ...props }: FinalResultViewProps) {
  const { t } = useTranslation();

  return (
    <FinalResultLayout
      {...props}
      results={[calcResult]}
      showWeaponCalc
      headerConfigs={RESULT_ASPECTS.map(({ label, value }) => ({
        content: t(value === "average" ? "result.shortAverage" : label),
        className: value === "average" ? "text-primary" : undefined,
      }))}
      getRowConfig={(mainKey, subKey) => {
        const result = calcResult[mainKey].get(subKey);
        let title: string | undefined;

        switch (result?.type) {
          case "attack":
            title = attackCalcItemSubtitleParts(result)
              .map((part) => t(part))
              .join(" / ");
            break;
          case "reaction":
            title = reactionCalcItemSubtitleParts(result)
              .map((part) => t(part))
              .join(" / ");
            break;
          case "healing":
          case "shield":
          case "other":
            // No title for healing, shield, and other
            break;
          default: {
            result satisfies undefined;
          }
        }

        return {
          title,
          cells: RESULT_ASPECTS.map(({ value: aspect }) => ({
            value: result && (
              <ResultNumbers
                group={mainKey}
                keyName={subKey}
                aspect={aspect}
                values={displayParts(resultParts(result, aspect))}
              />
            ),
            className: aspect === "average" ? "text-right text-primary" : "text-right",
          })),
        };
      }}
    />
  );
}
