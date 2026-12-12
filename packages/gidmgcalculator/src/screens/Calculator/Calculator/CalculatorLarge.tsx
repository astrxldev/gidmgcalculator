import { memo } from "react";
import { TOUR_STEP_ID } from "@/constants/ui";
import { useCalcStore } from "@Store/calculator";
import { SetupURLImporter } from "../SetupURLImporter";
import { TargetConfig } from "../TargetConfig";
import { ModifiersCard, OverviewCard, ResultsCard, SetupCard } from "./CardComponents";
import { ScrollArea } from "@/components/ui/scroll-area";
function LargeCalculator() {
  const touched = useCalcStore((state) => state.setupManagers.length !== 0);
  return (
    <>
      <ScrollArea id={TOUR_STEP_ID.scrollCalculator} className="h-full">
        <div
          data-testid="calculator-panels"
          className="grid min-h-full grid-cols-1 gap-3 p-3 md:grid-cols-2 xl:grid-cols-4"
        >
          <OverviewCard touched={touched} />
          <ModifiersCard touched={touched} />
          <SetupCard touched={touched} />
          <ResultsCard touched={touched} />
        </div>
      </ScrollArea>
      <TargetConfig />
      <SetupURLImporter />
    </>
  );
}
export const CalculatorLarge = memo(LargeCalculator);
