import { planSetupInventory } from "@/logic/setupInventory";
import { Array_ } from "ron-utils";

import type { CalcSetup } from "@/logic/calculator";
import type { DbComplexSetup, DbSetup } from "@/types";
import type { UserdbState } from "@Store/userdbSlice";

import { MAX_USER_ARTIFACTS, MAX_USER_SETUPS, MAX_USER_WEAPONS } from "@/constants/config";
import { isDbSetup } from "@/logic/setup.logic";

type ValidationErrorCode =
  | "EXCESSIVE_SETUP"
  | "EXCESSIVE_WEAPON"
  | "EXCESSIVE_ARTIFACT"
  | "MUTATED_TEAMMATES";

export type ValidationError = {
  code: ValidationErrorCode;
  message: string;
};

export function validateTeammates(setup: CalcSetup, existedSetup: DbSetup | DbComplexSetup) {
  const errors: ValidationError[] = [];

  if (isDbSetup(existedSetup) && existedSetup.type === "combined") {
    const teamMutated = !Array_.isEqual(setup.teammates, existedSetup.teammates);

    if (teamMutated) {
      errors.push({
        code: "MUTATED_TEAMMATES",
        message: `Teammates must remain the same for this setup to be updated.`,
      });
    }
  }

  return errors;
}

export function validateFreeItemSlots(userdb: UserdbState, setup: CalcSetup) {
  const { userSetups, userWps, userArts } = userdb;
  const { weapons, artifacts } = planSetupInventory(userdb, setup);
  const errors: ValidationError[] = [];

  function checkSlots(
    code: ValidationErrorCode,
    item: string,
    used: number,
    added: number,
    limit: number,
  ) {
    const missing = used + added - limit;
    if (added && missing > 0) {
      errors.push({
        code,
        message: `Free up ${missing} ${item} slot${missing === 1 ? "" : "s"} to save this setup.`,
      });
    }
  }

  const setups = userSetups.filter((entry) => entry.type !== "complex");
  const isNew = !setups.some((entry) => entry.ID === setup.ID);
  checkSlots("EXCESSIVE_SETUP", "setup", setups.length, Number(isNew), MAX_USER_SETUPS);
  checkSlots("EXCESSIVE_WEAPON", "weapon", userWps.length, weapons.additions.length, MAX_USER_WEAPONS);
  checkSlots("EXCESSIVE_ARTIFACT", "artifact", userArts.length, artifacts.additions.length, MAX_USER_ARTIFACTS);
  return errors;
}
