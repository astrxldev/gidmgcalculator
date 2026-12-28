import type { CustomBuffCtrl } from "@/types";

import { useTranslation } from "@/hooks";
import { suffixOf, toCustomBuffLabel } from "@/utils/ui.utils";
import { useCalcStore } from "@Store/calculator";
import { updateSetup } from "@Store/calculator/actions";
import { selectSetup } from "@Store/calculator/selectors";

import { CopySelect, CustomModLayout, ModItemRenderConfig } from "../CustomModLayout";
import { BuffCtrlForm } from "./BuffCtrlForm";

export function BuffCustom() {
  const { t } = useTranslation();

  const customBuffCtrls = useCalcStore((state) => selectSetup(state).customBuffCtrls);

  const items = customBuffCtrls.map<ModItemRenderConfig>((ctrl) => {
    const sign = suffixOf(ctrl.subType || ctrl.type);
    const name = toCustomBuffLabel(ctrl.category, ctrl.type, t);
    const label = ctrl.subType ? `${name} ${t(ctrl.subType)}` : name;

    return {
      label: sign && !label.endsWith(sign) ? `${label} (${sign})` : label,
      value: ctrl.value,
      min: sign ? -99 : -9999,
      max: sign ? 999 : 99_999,
    };
  });

  const handleUpdateCtrls = (newCtrls: CustomBuffCtrl[]) => {
    updateSetup((setup) => {
      setup.customBuffCtrls = newCtrls;
    });
  };

  return (
    <CustomModLayout
      items={items}
      copySelect={items.length === 0 && <CopySelect type="customBuffCtrls" />}
      createModalProps={{
        title: "Add custom buffs",
        style: { minWidth: "min(26rem, calc(100vw - 2rem))" },
      }}
      renderCreateForm={(props) => (
        <BuffCtrlForm
          {...props}
          onSubmit={(config) => {
            handleUpdateCtrls(customBuffCtrls.concat(config));
            props.onSubmit();
          }}
        />
      )}
      onValueChange={(value, index) => {
        handleUpdateCtrls(
          customBuffCtrls.map((ctrl, i) => (i === index ? { ...ctrl, value } : ctrl)),
        );
      }}
      onRemoveItem={(ctrlIndex) => {
        handleUpdateCtrls(customBuffCtrls.filter((_, index) => index !== ctrlIndex));
      }}
      onRemoveAll={() => {
        handleUpdateCtrls([]);
      }}
    />
  );
}

export default BuffCustom;
