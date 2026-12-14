import type { CalcSetup } from "@/logic/calculator";
import type { ArtifactType } from "@/types";
import type { AppThunk } from "@/store";
import { toDbSetup } from "@/logic/setup.logic";
import { planSetupInventory } from "@/logic/setupInventory";
import { updateSetupAfterSave } from "./calculator/actions";
import { updateUI } from "./ui";
import {
  addDbArtifact,
  addDbWeapon,
  saveSetup,
  updateDbArtifact,
  updateDbWeapon,
} from "./userdbSlice";

export function saveSetupThunk(setup: CalcSetup, name: string): AppThunk {
  return (dispatch, getState) => {
    const { weapons, artifacts, pieces } = planSetupInventory(getState().userdb, setup);
    const [weaponID] = weapons.ids;
    const newPieceIds: Partial<Record<ArtifactType, number>> = {};
    pieces.forEach((piece, index) => {
      if (piece.ID !== artifacts.ids[index]) newPieceIds[piece.type] = artifacts.ids[index];
    });

    for (const weapon of weapons.additions) dispatch(addDbWeapon(weapon));
    for (const link of weapons.links) dispatch(updateDbWeapon(link));
    for (const piece of artifacts.additions) dispatch(addDbArtifact(piece));
    for (const link of artifacts.links) dispatch(updateDbArtifact(link));

    const newDbSetup = toDbSetup(setup, { name });

    newDbSetup.main.weaponID = weaponID;
    newDbSetup.main.artifactIDs = artifacts.ids;

    dispatch(saveSetup(newDbSetup));

    updateSetupAfterSave(setup.ID, weaponID, newPieceIds);

    updateUI({ setupDirectorActive: false });
  };
}
