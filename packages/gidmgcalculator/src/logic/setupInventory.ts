import isEqual from "react-fast-compare";
import type { CalcSetup } from "./calculator";
import type { UserdbState } from "@Store/userdbSlice";
import type { RawArtifact, RawItem, RawWeapon } from "@/types";

// Inventory ownership and setup links are not part of an item's stats.
function weaponStats({ ID, code, type, level, refi }: RawWeapon) {
  return { ID, code, type, level, refi };
}

function artifactStats({ ID, code, type, rarity, level, mainStatType, subStats }: RawArtifact) {
  return { ID, code, type, rarity, level, mainStatType, subStats };
}

function planEquipment<T extends RawItem>(
  inventory: T[],
  selected: T[],
  stats: (item: T) => T,
  setupId: number,
  nextId: () => number,
) {
  const additions: T[] = [];
  const links: { ID: number; setupIDs: number[] }[] = [];
  const ids = selected.map((item) => {
    const saved = inventory.find((entry) => entry.ID === item.ID);
    const core = stats(item);
    if (saved && isEqual(core, stats(saved))) return saved.ID;
    const ID = saved ? nextId() : item.ID;
    additions.push({ ...core, ID, setupIDs: [setupId] });
    return ID;
  });

  for (const { ID, setupIDs = [] } of inventory) {
    const used = ids.includes(ID);
    if (used === setupIDs.includes(setupId)) continue;
    links.push({
      ID,
      setupIDs: used ? [...setupIDs, setupId] : setupIDs.filter((id) => id !== setupId),
    });
  }
  return { ids, additions, links };
}

export function planSetupInventory({ userWps, userArts }: Pick<UserdbState, "userWps" | "userArts">, setup: CalcSetup) {
  const { weapon, atfGear } = setup.main;
  const pieces = atfGear.list();
  const reserved = new Set([...userWps, ...userArts, weapon, ...pieces].map(({ ID }) => ID));
  let seed = Date.now();
  const nextId = () => {
    while (reserved.has(seed)) seed++;
    return seed++;
  };
  const weapons = planEquipment<RawWeapon>(userWps, [weapon], weaponStats, setup.ID, nextId);
  const artifacts = planEquipment<RawArtifact>(userArts, pieces, artifactStats, setup.ID, nextId);
  return { weapons, artifacts, pieces };
}
