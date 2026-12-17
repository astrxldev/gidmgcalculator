import type {
  BonusAttributeScalingSpec,
  InputStackSpec,
  TalentLevelIncrementBaseSpec,
} from "@/types";

import { AbstractBonusCalc } from "./AbstractBonusCalc";

export class AllyBonusCalc extends AbstractBonusCalc {
  private readInput(stateId?: number, index = 0) {
    return stateId === undefined
      ? this.getInput(index)
      : (this.performer.stateInputs?.(stateId)[index] ?? 0);
  }
  protected getBasedOn(config: BonusAttributeScalingSpec) {
    const {
      field,
      stateId,
      altIndex,
      baseline = 0,
      isDynamic = true,
      max,
    } = this.parseBasedOn(config);
    let basedOnValue = this.readInput(stateId, altIndex);

    if (max) {
      basedOnValue = Math.min(basedOnValue, max);
    }

    return {
      field,
      value: Math.max(basedOnValue - baseline, 0),
      isDynamic,
    };
  }

  protected getTalentLevel(config: TalentLevelIncrementBaseSpec) {
    return this.readInput(config.stateId, config.altIndex);
  }

  protected getInputIndex(stack: InputStackSpec) {
    return stack.altIndex ?? stack.index ?? 0;
  }
}
