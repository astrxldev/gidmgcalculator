import { CalculatorTabs } from "./CalculatorTabs";
import { ResultTransferProvider } from "@/components/FinalResultView/ResultNumbers";
import { useState } from "react";

import { TOUR_STEP_ID } from "@/constants/ui";
import { useCalcStore } from "@Store/calculator";
import { useSettingsStore } from "@Store/settings";
import { updateUI } from "@Store/ui";

// Components
import { SetupURLImporter } from "../SetupURLImporter";
import { TargetConfig } from "../TargetConfig";
import { BottomNavSmall, BottomNavSmallProps } from "./BottomNavSmall";
import {
  ModifiersCard,
  OverviewCard,
  ResultsCard,
  SetupCard,
  SpreadsheetCard,
} from "./CardComponents";

type CalculatorPanelType = "OVERVIEW" | "MODIFIERS" | "SETUP" | "RESULTS" | "SPREADSHEET";

export function CalculatorSmall() {
  const touched = useCalcStore((state) => state.setupManagers.length !== 0);
  const isTabLayout = useSettingsStore((state) => state.isTabLayout);

  const [activePanel, setActivePanel] = useState<CalculatorPanelType>("OVERVIEW");

  const handleSelectPanel = (type: CalculatorPanelType) => {
    setActivePanel(type);
    updateUI({ setupDirectorActive: false });
  };

  const panelOptions: BottomNavSmallProps<CalculatorPanelType>["options"] = [
    {
      id: TOUR_STEP_ID.overviewPanel,
      label: "Overview",
      value: "OVERVIEW",
    },
    {
      id: TOUR_STEP_ID.modifiersPanel,
      label: "Modifiers",
      value: "MODIFIERS",
    },
    {
      id: TOUR_STEP_ID.setupPanel,
      label: "Setup",
      value: "SETUP",
    },
    { label: "Results", value: "RESULTS" },
    { label: "Sheet", value: "SPREADSHEET" },
  ];

  const activeIndex = panelOptions.findIndex((option) => option.value === activePanel) ?? 0;

  return (
    <ResultTransferProvider>
      <div className="flex h-full min-h-0 flex-col">
        <div className="min-h-0 flex-1">
          {isTabLayout ? (
            <div className="h-full flex flex-col border-t border-border [&_[data-slot=tabs-trigger]]:px-0.5 [&_[data-slot=tabs-trigger]]:text-xs">
              <div className="grow overflow-hidden relative">
                <div
                  className="h-full flex absolute inset-0"
                  style={{ transform: `translateX(-${activeIndex * 100}%)` }}
                >
                  <OverviewCard touched={touched} />
                  <ModifiersCard touched={touched} />
                  <SetupCard touched={touched} />
                  <ResultsCard touched={touched} />
                  <SpreadsheetCard touched={touched} />
                </div>
              </div>

              {touched && (
                <BottomNavSmall
                  value={activePanel}
                  options={panelOptions}
                  onSelect={(option) => handleSelectPanel(option.value)}
                />
              )}
            </div>
          ) : (
            <div
              id={TOUR_STEP_ID.scrollCalculator}
              className="h-full flex hide-scrollbar border-t border-border relative snap-x snap-mandatory"
            >
              <OverviewCard touched={touched} />
              <ModifiersCard touched={touched} />
              <SetupCard touched={touched} />
              <ResultsCard touched={touched} />
              <SpreadsheetCard touched={touched} />
            </div>
          )}
        </div>
        <CalculatorTabs />
      </div>
      <TargetConfig />
      <SetupURLImporter />
    </ResultTransferProvider>
  );
}
