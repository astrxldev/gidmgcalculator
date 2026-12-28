import images from "@/data/character-images.json";

// Shared item artwork palette, matching buzz-sheet's catalog rarity backgrounds.
const backgrounds: Record<number, string> = {
  1: "bg-rarity-art-1",
  2: "bg-rarity-art-2",
  3: "bg-rarity-art-3",
  4: "bg-rarity-art-4",
  5: "bg-rarity-art-5",
};

export function rarityBackground(rarity?: number | null): string | undefined {
  return rarity ? backgrounds[rarity] : undefined;
}

const specialCharacters = new Set([10000062, 10000117, 10000118]);
const characters: Record<number, { portrait: string; gameId?: string }> = images.characters;

export function characterRarityBackground(code: number, rarity?: number | null) {
  const gameId = Number(characters[code]?.gameId ?? code);
  return specialCharacters.has(gameId) ? "bg-rarity-art-special" : rarityBackground(rarity);
}
