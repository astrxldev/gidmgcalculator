import { ResultNumbers } from "./ResultNumbers";
import type { CalcResult } from "@/logic/calculator";

import { useTranslation } from "@/hooks";
import { attackCalcItemSubtitleParts, reactionCalcItemSubtitleParts } from "@/utils/ui.utils";
import { displayResultItem } from "./utils";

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
      showWeaponCalc
      headerConfigs={[
        {
          content: "Non-crit",
        },
        {
          content: "Crit",
        },
        {
          content: "Avg.",
          className: "text-primary",
        },
      ]}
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

        const values = result ? displayResultItem(result) : null;

        return {
          title,
          cells: [
            {
              value: values && (
                <ResultNumbers
                  group={mainKey}
                  keyName={subKey}
                  aspect="base"
                  values={values.base}
                />
              ),
              className: "text-right",
            },
            {
              value: values && (
                <ResultNumbers
                  group={mainKey}
                  keyName={subKey}
                  aspect="crit"
                  values={values.crit}
                />
              ),
              className: "text-right",
            },
            {
              value: values && (
                <ResultNumbers
                  group={mainKey}
                  keyName={subKey}
                  aspect="average"
                  values={values.average}
                />
              ),
              className: "text-right text-primary",
            },
          ],
          onDoubleClick() {
            console.info(result);
          },
        };
      }}
    />
  );
}
