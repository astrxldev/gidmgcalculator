import { useScreenWatcher } from "@/components/domain";

import { AppSettingsState } from "@Store/settings";
import { SettingsGroup, SettingsGroupItem } from "./SettingsGroup";
import { OnSettingChange } from "./types";

type CalculatorSettingsProps = {
  initialValues: AppSettingsState;
  onChange?: OnSettingChange<
    "separateCharInfo" | "keepArtStatsOnSwitch" | "isTabLayout"
  >;
};

export function CalculatorSettings({ initialValues, onChange }: CalculatorSettingsProps) {
  const screenWatcher = useScreenWatcher();

  const items: SettingsGroupItem[] = [
    {
      key: "separateCharInfo",
      label: "Separate main character's info on each setup",
      type: "CHECK",
      controlProps: {
        defaultChecked: initialValues.separateCharInfo,
        onChange: (value) => onChange?.("separateCharInfo", value),
      },
    },
    {
      key: "keepArtStatsOnSwitch",
      label: "Keep artifact stats when switching to a new set",
      type: "CHECK",
      controlProps: {
        defaultChecked: initialValues.keepArtStatsOnSwitch,
        onChange: (value) => onChange?.("keepArtStatsOnSwitch", value),
      },
    },
    {
      key: "isTabLayout",
      label: "Use tab layout (mobile only)",
      type: "CHECK",
      hidden: screenWatcher.isFromSize("sm"),
      controlProps: {
        defaultChecked: initialValues.isTabLayout,
        onChange: (value) => onChange?.("isTabLayout", value),
      },
    },
  ];

  return <SettingsGroup title="Calculator" items={items} />;
}
