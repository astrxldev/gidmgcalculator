import { merge, type Save } from "@/cloud/save";
import { PERSISTED_DATA_VERSION } from "@/constants/config";
function fixture(code: number): Save {
  const main = { code, weaponID: 1, artifactIDs: [2] };
  return {
    version: PERSISTED_DATA_VERSION,
    workspace: JSON.stringify({ code }),
    database: {
      userChars: [main],
      userWps: [{ ID: 1, code, owner: code }],
      userArts: [{ ID: 2, code, owner: code }],
      userSetups: [
        { ID: 10, type: "combined", main },
        { ID: 11, type: "complex", shownID: 10, allIDs: { [code]: 10 } },
      ],
      chosenChar: code,
      chosenSetupID: 10,
    },
  } as unknown as Save;
}
test("remap collisions including complex setup links and equipment", () => {
  const cloud = fixture(1),
    guest = fixture(2);
  const result = merge(cloud, guest);
  const { userChars, userWps, userArts, userSetups } = result.database;
  expect(userChars[1].weaponID).toBe(userWps[1].ID);
  expect(userChars[1].artifactIDs).toEqual([userArts[1].ID]);
  expect(userWps[1].setupIDs).toEqual([userSetups[2].ID]);
  expect(userSetups[3]).toMatchObject({
    shownID: userSetups[2].ID,
    allIDs: { 2: userSetups[2].ID },
  });
  expect(result.workspace).toBe(cloud.workspace);
  expect(merge(result, guest)).toEqual(result);
  expect(cloud.database.userChars).toHaveLength(1);
});
test("same character keeps cloud equipment and distinct local weapon goes to inventory", () => {
  const guest = fixture(1);
  guest.database.userWps[0].ID = 42;
  guest.database.userChars[0].weaponID = 42;
  const result = merge(fixture(1), guest);
  expect(result.database.userChars).toHaveLength(1);
  expect(result.database.userWps[1].owner).toBeUndefined();
  expect(result.database.userChars[0].weaponID).toBe(1);
});
