import { MAX_USER_ARTIFACTS, MAX_USER_SETUPS, MAX_USER_WEAPONS } from "@/constants/config";
import type { CalcSetup } from "@/logic/calculator";
import { planSetupInventory } from "@/logic/setupInventory";
import { validateFreeItemSlots } from "@/screens/Calculator/components/SetupSaveAction/logic";
import type { RawArtifact, RawWeapon } from "@/types";
import type { UserdbState } from "@Store/userdbSlice";

const weapon: RawWeapon = { ID: 2, code: 101, type: "sword", level: "90/90", refi: 1 };
const flower: RawArtifact = {
  ID: 3, code: 1, type: "flower", rarity: 5, level: 20, mainStatType: "hp", subStats: [],
};
function setup(pieces: RawArtifact[] = []) {
  return { ID: 7, main: { weapon, atfGear: { list: () => pieces } } } as unknown as CalcSetup;
}

test("switching to an existing weapon and unequipping artifacts removes only this setup's links", () => {
  const plan = planSetupInventory({
    userWps: [{ ...weapon, ID: 1, setupIDs: [7, 8] }, { ...weapon, owner: 9, setupIDs: [8] }],
    userArts: [{ ...flower, setupIDs: [7] }],
  }, setup());
  expect(plan.weapons.additions).toEqual([]);
  expect(plan.weapons.links).toEqual([{ ID: 1, setupIDs: [8] }, { ID: 2, setupIDs: [8, 7] }]);
  expect(plan.artifacts.links).toEqual([{ ID: 3, setupIDs: [] }]);
});

test("full inventory permits reuse and only charges for new or modified items", () => {
  const db = {
    userSetups: Array.from({ length: MAX_USER_SETUPS }, (_, ID) => ({ ID, type: "original" })),
    userWps: Array.from({ length: MAX_USER_WEAPONS }, (_, ID) => ({ ...weapon, ID })),
    userArts: Array.from({ length: MAX_USER_ARTIFACTS }, (_, ID) => ({ ...flower, ID })),
  } as UserdbState;
  expect(validateFreeItemSlots(db, setup([flower]))).toEqual([]);
  const modified = setup([{ ...flower, level: 19 }]);
  expect(validateFreeItemSlots(db, modified).map((error) => error.code)).toEqual(["EXCESSIVE_ARTIFACT"]);
  const plan = planSetupInventory(db, modified);
  expect(plan.artifacts.additions[0]).toMatchObject({ level: 19, setupIDs: [7] });
  expect(plan.artifacts.ids[0]).not.toBe(flower.ID);
  db.userArts.pop();
  expect(validateFreeItemSlots(db, modified)).toEqual([]);
});
