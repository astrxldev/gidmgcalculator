import { cachedEnka, enkaError, getEnkaClient } from "@/server/enka";
export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ profile: string }> }) {
  const { profile } = await params;
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(profile))
    return Response.json({ code: 400, message: "Invalid profile" }, { status: 400 });
  try {
    const data = await cachedEnka(
      "profile:" + profile,
      async () => {
        const accounts = await (await getEnkaClient()).fetchEnkaGenshinAccounts(profile);
        return {
          profile,
          gameAccounts: accounts
            .filter((account) => account.hoyoType === 0)
            .map((account) => ({
              hash: account.hash,
              player: account.user
                ? {
                    name: account.user.nickname || profile,
                    level: account.user.level,
                    worldLevel: account.user.worldLevel,
                    signature: account.user.signature ?? undefined,
                    uid: account.uid ?? undefined,
                  }
                : undefined,
            })),
        };
      },
      () => 60,
    );
    return Response.json(data);
  } catch (error) {
    return enkaError(error);
  }
}
