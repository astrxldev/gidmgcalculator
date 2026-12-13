import { BetaModifiers } from "./Beta74";
import { beta74 } from "@/logic/calculator/calculateSetup/beta74";

import type { AbilityBuffCtrl } from "@/types";

import { useShallowCalcStore } from "@Store/calculator";
import { updateSetup } from "@Store/calculator/actions";
import { selectSetup } from "@Store/calculator/selectors";
import { toggleModCtrl, updateModCtrlInputs } from "@Store/calculator/utils";

import { SelfBuffsView } from "@/components/ModifierLists";

export default function BuffSelf() {
  const setup = useShallowCalcStore(state => selectSetup(state));
  const { main, team, selfBuffCtrls } = setup;
  const overlay = beta74(setup);

  const handleUpdateCtrls = (newCtrls: AbilityBuffCtrl[]) => {
    updateSetup((setup) => {
      setup.selfBuffCtrls = newCtrls;
    });
  };

  return (
    <SelfBuffsView
      extra={<BetaModifiers section="self" />}
      mutable
      character={main}
      team={team}
      modCtrls={selfBuffCtrls.filter(ctrl => !overlay.replaces(main.data.name, ctrl.id))}
      getHanlders={(ctrl) => {
        const updateBuffCtrlInput = (value: number, inputIndex: number) => {
          handleUpdateCtrls(updateModCtrlInputs(selfBuffCtrls, ctrl.id, inputIndex, value));
        };

        return {
          onToggle: () => {
            handleUpdateCtrls(toggleModCtrl(selfBuffCtrls, ctrl.id));
          },
          onToggleCheck: (currentInput, inputIndex) => {
            updateBuffCtrlInput(currentInput === 1 ? 0 : 1, inputIndex);
          },
          onChangeText: updateBuffCtrlInput,
          onSelectOption: updateBuffCtrlInput,
        };
      }}
    />
  );
}
