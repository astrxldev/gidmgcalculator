import { cachedEnka, enkaError, getEnkaClient } from "@/server/enka";
export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ uid: string }> }) {
  const { uid } = await params;
  if (!/^\d{9,10}$/.test(uid))
    return Response.json({ code: 400, message: "Invalid UID" }, { status: 400 });
  try {
    const data = await cachedEnka(
      "uid:" + uid,
      async () => {
        const client = await getEnkaClient();
        const user = await client.fetchUser(uid);
        const builds = user.characters
          .filter((character) => !character.characterData.isMannequin)
          .map((character) => {
            const goodCharacter = character.toGOOD();
            if (character.characterData.isTraveler)
              goodCharacter.key = `${character.characterData.element?.name.get("en")} Traveler`;
            return {
              character: goodCharacter,
              weapon: character.weapon.toGOOD(),
              artifacts: character.artifacts.map((artifact) => artifact.toGOOD()),
            };
          });
        return {
          uid: user.uid,
          name: user.nickname,
          level: user.level,
          worldLevel: user.worldLevel,
          signature: user.signature,
          builds,
          ttl: user.ttl,
        };
      },
      (value) => value.ttl || 60,
    );
    return Response.json(data);
  } catch (error) {
    return enkaError(error);
  }
}
