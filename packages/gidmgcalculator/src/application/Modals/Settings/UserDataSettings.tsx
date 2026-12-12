import { AppSettingsState } from "@Store/settings";
import { SettingsGroup, SettingsGroupItem } from "./SettingsGroup";
import { OnSettingChange } from "./types";

type UserDataSettingsProps = {
  initialValues: AppSettingsState;
  onChange?: OnSettingChange<"persistUserData">;
};

export function UserDataSettings({ initialValues, onChange }: UserDataSettingsProps) {
  const items: SettingsGroupItem[] = [
    {
      key: "persistUserData",
      label: "Auto save my database to browser's local storage",
      description: [
        "Keep this enabled for cloud sync. Clearing browser storage removes guest saves and unsynced changes.",
      ],
      type: "CHECK",
      controlProps: {
        defaultChecked: initialValues.persistUserData,
        onChange: (value) => onChange?.("persistUserData", value),
      },
    },
  ];

  return <SettingsGroup title="User Data" items={items} />;
}
