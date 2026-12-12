import {storage} from "@/cloud/client";
import { toast } from "sonner";
import { createTarget, createWeapon } from "@/logic/entity.logic";
import { restoreCalcSetup, toDbSetup } from "@/logic/setup.logic";
import { parseDbArtifacts } from "@/logic/userdb.logic";
import { useCalcStore } from "./calculatorStore";
import type { CalculatorState } from "./types";

const key = "calculator-workspace-v1";

function snapshot({ setupsById, target, ...state }: CalculatorState) {
  return {
    ...state,
    target: target.serialize(),
    builds: state.setupManagers.map(({ ID }) => {
      const setup = setupsById[ID];
      return {
        data: toDbSetup(setup),
        weapon: setup.main.weapon.serialize(),
        artifacts: setup.main.atfGear.list().map((piece) => piece.serialize()),
      };
    }),
  };
}

export function startWorkspaceAutosave() {
  try {
    const saved = storage.getItem(key);
    if (saved && !useCalcStore.getState().setupManagers.length) {
      const { builds, target, ...state }: ReturnType<typeof snapshot> = JSON.parse(saved);
      const setupsById: CalculatorState["setupsById"] = {};
      for (const { data, weapon, artifacts } of builds) {
        const gear = parseDbArtifacts(data.main.artifactIDs, artifacts);
        const setup = restoreCalcSetup(data, createWeapon(weapon), gear);
        setup.customBuffCtrls = data.customBuffCtrls;
        setup.customDebuffCtrls = data.customDebuffCtrls;
        setupsById[data.ID] = setup.calculate();
      }
      if (setupsById[state.activeId] && state.setupManagers.every(({ ID }) => setupsById[ID])) {
        useCalcStore.setState({ ...state, target: createTarget(target), setupsById });
      }
    }
  } catch (error) {
    console.error(error);
    toast.error("Could not restore your calculator builds.");
  }

  return useCalcStore.subscribe((state) => {
    try {
      if (state.setupManagers.length) {
        storage.setItem(key, JSON.stringify(snapshot(state)));
      } else {
        storage.removeItem(key);
      }
    } catch {
      toast.error("Could not save your builds in this browser.", { id: key });
    }
  });
}
