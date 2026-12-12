import type { UserdbState } from "@/store/userdbSlice/userdbSlice";
import { PERSISTED_DATA_VERSION } from "@/constants/config";

export type Save = {
  database: UserdbState;
  workspace?: string;
  spreadsheet?: string;
  settings?: string;
  version: number;
};
export function check(save: Save) {
  const db = save.database;
  if (
    save.version !== PERSISTED_DATA_VERSION ||
    !db ||
    ![db.userChars, db.userWps, db.userArts, db.userSetups].every(Array.isArray)
  )
    throw Error("Incompatible save. Open the original database in the latest calculator first.");
  for (const part of [save.workspace, save.spreadsheet, save.settings]) {
    if (part !== undefined && (typeof part !== "string" || !JSON.parse(part)))
      throw Error("Invalid save data.");
  }
  return save;
}
function fingerprint(value: unknown) {
  return JSON.stringify(value, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .filter((k) => k !== "setupIDs")
            .map((k) => [k, v[k]]),
        )
      : v,
  );
}
export function merge(cloud: Save, local: Save): Save {
  const result = structuredClone(check(cloud));
  const db = result.database,
    source = check(local).database;
  const owners = new Set(db.userChars.map((c) => c.code));
  function append<T extends { ID: number; owner?: number }>(dest: T[], items: T[]) {
    const ids = new Map<number, number>();
    const existing = new Map(dest.map((x) => [x.ID, x]));
    let next = Math.max(Date.now(), ...existing.keys(), ...items.map((x) => x.ID)) + 1;
    for (const item of items) {
      const prev = existing.get(item.ID);
      const copy = { ...item };
      if (copy.owner && owners.has(copy.owner)) delete copy.owner;
      if (
        prev &&
        (fingerprint(prev) === fingerprint(item) || fingerprint(prev) === fingerprint(copy))
      )
        continue;
      if (prev) {
        const same = dest.find(
          (x) =>
            fingerprint(x) === fingerprint({ ...item, ID: x.ID }) ||
            fingerprint(x) === fingerprint({ ...copy, ID: x.ID }),
        );
        copy.ID = same?.ID ?? next++;
        ids.set(item.ID, copy.ID);
        if (same) continue;
      }
      dest.push(copy);
    }
    return (id: number) => ids.get(id) ?? id;
  }
  const weapon = append(db.userWps, source.userWps),
    artifact = append(db.userArts, source.userArts);
  function remap(c: UserdbState["userChars"][number]) {
    return { ...c, weaponID: weapon(c.weaponID), artifactIDs: c.artifactIDs.map(artifact) };
  }
  db.userChars.push(...source.userChars.filter((c) => !owners.has(c.code)).map(remap));
  const setup = append(
    db.userSetups,
    source.userSetups.flatMap((s) => (s.type === "complex" ? [] : [{ ...s, main: remap(s.main) }])),
  );
  append(
    db.userSetups,
    source.userSetups.flatMap((s) =>
      s.type !== "complex"
        ? []
        : [
            {
              ...s,
              shownID: setup(s.shownID),
              allIDs: Object.fromEntries(Object.entries(s.allIDs).map(([k, v]) => [k, setup(v)])),
            },
          ],
    ),
  );
  if (!cloud.database.userChars.length) db.chosenChar = source.chosenChar;
  if (!cloud.database.userSetups.length) db.chosenSetupID = setup(source.chosenSetupID);
  for (const gear of [...db.userWps, ...db.userArts]) gear.setupIDs = [];
  const weapons = new Map(db.userWps.map((g) => [g.ID, g])),
    artifacts = new Map(db.userArts.map((g) => [g.ID, g]));
  for (const s of db.userSetups)
    if (s.type !== "complex") {
      weapons.get(s.main.weaponID)?.setupIDs?.push(s.ID);
      for (const id of s.main.artifactIDs) artifacts.get(id)?.setupIDs?.push(s.ID);
    }
  result.workspace ??= local.workspace;
  result.settings ??= local.settings;
  result.spreadsheet ??= local.spreadsheet;
  return result;
}
