import released from "@/data/release73-attributes.json";
import snapshot from "@/data/beta74-details.json";
import type { AppCharacter } from "@/types";

type Details = Pick<AppCharacter, "activeTalents" | "passiveTalents" | "constellation"> & {
  attributes: { name: string; values: string[] }[][];
};

const entries: Record<string, Details> = snapshot;

export function betaDetails(character: AppCharacter, enabled = false) {
  if (!enabled && character.betaVersion !== "7.4 V0") return character;
  const details = entries[character.name];
  if (!details) return character;
  const { activeTalents, passiveTalents, constellation } = character;
  return {
    ...character,
    betaVersion: "7.4 V0",
    activeTalents: {
      NAs: { ...activeTalents.NAs, ...details.activeTalents.NAs },
      ES: { ...activeTalents.ES, ...details.activeTalents.ES },
      EB: { ...activeTalents.EB, ...details.activeTalents.EB },
    },
    passiveTalents: details.passiveTalents.map((item, i) => ({ ...passiveTalents[i], ...item })),
    constellation: details.constellation.map((item, i) => ({ ...constellation[i], ...item })),
  };
}

const releasedAttributes: Record<string, Details["attributes"]> = released;

export function talentAttributes(character: AppCharacter) {
  if (Object.hasOwn(releasedAttributes, character.name)) return releasedAttributes[character.name];
  return character.betaVersion === "7.4 V0" ? entries[character.name]?.attributes : undefined;
}
