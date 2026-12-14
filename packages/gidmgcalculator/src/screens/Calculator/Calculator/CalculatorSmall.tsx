import { useSettingsStore } from "@Store/settings";
import { CalculatorWorkspace, type PanelName as CalculatorPanelType } from "./CalculatorLarge";
import { useWorkspace } from "@Store/calculator/calculatorStore";
import { useState } from "react";
import { TOUR_STEP_ID } from "@/constants/ui";
import { MobileBottomNav, type MobileBottomNavProps } from "@/components/MobileBottomNav";

export function CalculatorSmall() {
  const tabs = useSettingsStore((state) => state.isTabLayout);
  const touched = useWorkspace((state) =>
    state.calculators.some((calc) => calc.state.setupManagers.length),
  );
  const [activePanel, setActivePanel] = useState<CalculatorPanelType>("OVERVIEW");

  const panelOptions: MobileBottomNavProps<CalculatorPanelType>["options"] = [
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

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="relative min-h-0 flex-1">
        <CalculatorWorkspace panel={tabs ? (touched ? activePanel : "OVERVIEW") : "SWIPE"} />
      </div>
      {tabs && touched && (
        <MobileBottomNav
          value={activePanel}
          options={panelOptions}
          onSelect={(option) => setActivePanel(option.value)}
        />
      )}
    </div>
  );
}
