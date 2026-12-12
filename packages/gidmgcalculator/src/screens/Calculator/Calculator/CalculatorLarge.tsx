import { CalculatorTabs } from "./CalculatorTabs";
import { ResultTransferProvider } from "@/components/FinalResultView/ResultNumbers";
import { memo } from "react";
import { TOUR_STEP_ID } from "@/constants/ui";
import { useCalcStore } from "@Store/calculator";
import { SetupURLImporter } from "../SetupURLImporter";
import { TargetConfig } from "../TargetConfig";
import {
  ModifiersCard,
  OverviewCard,
  ResultsCard,
  SetupCard,
  SpreadsheetCard,
} from "./CardComponents";
function LargeCalculator() {
  const touched = useCalcStore((state) => state.setupManagers.length !== 0);
  return (
    <ResultTransferProvider>
      <div className="flex h-full min-h-0 flex-col">
        <div className="min-h-0 flex-1">
          <div id={TOUR_STEP_ID.scrollCalculator} className="@container h-full overflow-auto">
            <div
              data-testid="calculator-panels"
              className="grid h-full min-w-[48rem] grid-cols-3 auto-rows-[minmax(30rem,1fr)] gap-3 p-3 @min-[98rem]:grid-cols-[repeat(4,minmax(0,1fr))_1.7fr]"
            >
              <OverviewCard touched={touched} />
              <ModifiersCard touched={touched} />
              <SetupCard touched={touched} />
              <ResultsCard touched={touched} />
              <SpreadsheetCard touched={touched} className="col-span-2 @min-[98rem]:col-span-1" />
            </div>
          </div>
        </div>
        <CalculatorTabs />
      </div>
      <TargetConfig />
      <SetupURLImporter />
    </ResultTransferProvider>
  );
}
export const CalculatorLarge = memo(LargeCalculator);
