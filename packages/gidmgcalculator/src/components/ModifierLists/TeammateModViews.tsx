import type { Teammate } from "@/models";
import type { AbilityBuffCtrl, AbilityDebuffCtrl, ModifierCtrlState } from "@/types";
import type { ModifierHanlders } from "./types";

import { Team } from "@/logic/calculator";
import { GenshinModifierView } from "../GenshinModifierView";
import { ModifierContainer } from "./ModifierContainer";

type TeamModsViewProps = {
  extra?: React.ReactNode;
  mutable?: boolean;
  replaces?: (name: string, id: number) => boolean;
  teammates: Teammate[];
  team: Team;
  getHanlders?: (teammate: Teammate, ctrl: ModifierCtrlState) => ModifierHanlders;
};

function getTeammateModifierElmts<TModCtrl extends AbilityBuffCtrl | AbilityDebuffCtrl>(
  props: TeamModsViewProps,
  teammate: Teammate,
  modCtrls: TModCtrl[],
  renderDesc: (ctrl: TModCtrl) => string,
) {
  const { vision } = teammate.data;
  const availableCtrls = modCtrls.filter(
    (ctrl) =>
      !props.replaces?.(teammate.data.name, ctrl.id) &&
      props.team.member(teammate).canPerformEffect(ctrl.data),
  );

  if (!availableCtrls.length) {
    return null;
  }

  return (
    <div key={teammate.code}>
      <p className={`text-lg text-${vision} font-bold text-center uppercase`}>
        {teammate.data.name}
      </p>
      <div className="flex flex-col gap-3 peer">
        {availableCtrls.map((ctrl) => {
          const { data } = ctrl;

          return (
            <GenshinModifierView
              key={`${teammate.code}-${ctrl.id}`}
              mutable={props.mutable}
              headingVariant={data.isDefault ? "custom" : undefined}
              heading={data.src}
              headingSuffix={
                ctrl.activated &&
                data.src === "Elemental Burst" &&
                teammate.data.name === "Danica" &&
                !teammate.stateInputs(101)[0] ? (
                  <span role="status" className="text-xs text-amber-400">
                    Enter Danica?s ATK above to apply this buff.
                  </span>
                ) : undefined
              }
              description={renderDesc(ctrl)}
              checked={ctrl.activated}
              inputs={ctrl.inputs}
              inputConfigs={data.inputConfigs}
              {...props.getHanlders?.(teammate, ctrl)}
            />
          );
        })}
      </div>
    </div>
  );
}

export function TeammateBuffsView(props: TeamModsViewProps) {
  return (
    <ModifierContainer type="buffs" mutable={props.mutable}>
      {props.extra}
      {props.teammates.map((teammate) => {
        const memberOps = props.team.member(teammate);

        return getTeammateModifierElmts(props, teammate, teammate.buffCtrls, (ctrl) =>
          memberOps.bonusCalc({ inputs: ctrl.inputs }).parseAbilityDesc(ctrl.data),
        );
      })}
    </ModifierContainer>
  );
}

export function TeammateDebuffsView(props: TeamModsViewProps) {
  return (
    <ModifierContainer type="debuffs" mutable={props.mutable}>
      {props.teammates.map((teammate) => {
        const memberOps = props.team.member(teammate);

        return getTeammateModifierElmts(props, teammate, teammate.debuffCtrls, (ctrl) =>
          memberOps.penaltyCalc(ctrl.inputs).parseAbilityDesc(ctrl.data),
        );
      })}
    </ModifierContainer>
  );
}
