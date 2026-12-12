import "server-only";
import manifest from "@/data/manifest.json";
import characters from "@/data/characters.json";
import weapons from "@/data/weapons.json";
import artifacts from "@/data/artifacts.json";
import teamBuffs from "@/data/teamBuffs.json";
import monsters from "@/data/monsters.json";
import updates from "@/data/updates.json";
import supporters from "@/data/supporters.json";
export const gameData = {
  ...manifest,
  characters,
  weapons,
  artifacts,
  teamBuffs,
  monsters,
  updates,
  supporters,
};
