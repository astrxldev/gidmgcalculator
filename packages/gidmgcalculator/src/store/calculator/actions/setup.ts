import { Array_, Object_ } from "ron-utils";

import type { ArtifactType } from "@/types";

import { useCalcStore } from "../calculatorStore";
import { getCopyName } from "../utils";

export const updateSetupAfterSave = (
  setupId: number,
  weaponId: number,
  newPieceIds: Partial<Record<ArtifactType, number>>,
) => {
  useCalcStore.setState((state) => {
    const setup = state.setupsById[setupId];

    if (!setup) {
      return;
    }

    const { main } = setup;
    const { pieces } = setup.main.atfGear;

    main.weapon = main.weapon.clone({ ID: weaponId });

    for (const [type, id] of Object_.entries(newPieceIds)) {
      const piece = pieces[type];

      if (piece === undefined || id === undefined) {
        continue;
      }

      pieces[type] = piece.clone({ ID: id });
    }
  });
};

export function renameSetup(id: number, name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;
  useCalcStore.setState((state) => {
    const manager = state.setupManagers.find((item) => item.ID === id);
    if (manager) manager.name = trimmed;
  });
}

export const duplicateSetup = (sourceId: number, activate = false, name?: string) => {
  useCalcStore.setState((state) => {
    const { comparedIds, setupManagers, setupsById } = state;

    if (setupsById[sourceId]) {
      const setupID = Date.now();
      let setupName = Array_.findById(setupManagers, sourceId)?.name;

      if (setupName) {
        setupName = getCopyName(setupName, setupManagers);
      }

      setupManagers.push({
        ID: setupID,
        name: name || setupName || "New Setup",
        type: "original",
      });
      setupsById[setupID] = setupsById[sourceId].deepClone(setupID);

      if (activate) {
        state.activeId = setupID;
        state.comparedIds = [];
      } else if (comparedIds.includes(sourceId)) {
        state.comparedIds.push(setupID);
      }
    }
  });
};

export const removeSetup = (removeId: number) => {
  useCalcStore.setState((state) => {
    if (state.setupManagers.length > 1) {
      //
      state.setupManagers = state.setupManagers.filter((manager) => manager.ID !== removeId);
      delete state.setupsById[removeId];

      if (removeId === state.activeId) {
        state.activeId = state.setupManagers[0].ID;
      }

      state.comparedIds = state.comparedIds.filter((ID) => ID !== removeId);

      if (state.comparedIds.length === 1) {
        state.comparedIds = [];
      }
      if (removeId === state.standardId && state.comparedIds.length) {
        state.standardId = state.comparedIds[0];
      }
    }
  });
};
