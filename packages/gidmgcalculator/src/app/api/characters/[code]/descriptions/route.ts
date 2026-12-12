import { gameData } from "@/server/game-data";
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const character = gameData.characters.find((item) => item.code === Number(code));
  if (!character) return Response.json({ message: "Character not found" }, { status: 404 });
  const talents = character.activeTalents as Record<string, { name: string; description?: string }>;
  return Response.json({
    skillTalents: Object.entries(talents).map(([key, talent]) => ({
      ...talent,
      type: (
        { NAs: "NORMAL_ATTACK", ES: "ELEMENTAL_SKILL", EB: "ELEMENTAL_BURST" } as Record<
          string,
          string
        >
      )[key],
    })),
    passiveTalents: character.passiveTalents,
    constellations: character.constellation,
  });
}
