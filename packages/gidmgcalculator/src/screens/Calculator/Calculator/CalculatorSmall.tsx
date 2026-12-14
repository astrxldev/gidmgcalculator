import { useSettingsStore } from "@Store/settings";
import { CalculatorWorkspace, type PanelName as CalculatorPanelType } from "./CalculatorLarge";
import { useWorkspace } from "@Store/calculator/calculatorStore";
import { useState } from "react";
import { TOUR_STEP_ID } from "@/constants/ui";
import { updateUI } from "@Store/ui";
import { BottomNavSmall, BottomNavSmallProps } from "./BottomNavSmall";

export function CalculatorSmall() {
  const tabs = useSettingsStore((state) => state.isTabLayout);
  const touched = useWorkspace((state) =>
    state.calculators.some((calc) => calc.state.setupManagers.length),
  );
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

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="relative min-h-0 flex-1">
        <CalculatorWorkspace panel={tabs ? (touched ? activePanel : "OVERVIEW") : "SWIPE"} />
      </div>
      {tabs && touched && (
        <BottomNavSmall
          value={activePanel}
          options={panelOptions}
          onSelect={(option) => handleSelectPanel(option.value)}
        />
      )}
    </div>
  );
}
