import "server-only";
import path from "node:path";
import { EnkaClient } from "enka-network-api";

const DEFAULT_TTL_SECONDS = 60;
const RETRY_AFTER_SECONDS = 60;
const MAX_CACHE_ENTRIES = 500;
const REQUEST_TIMEOUT_MS = 10_000;
const GENSHIN_HOYO_TYPE = 0;

let clientPromise: Promise<EnkaClient> | undefined;
export function getEnkaClient() {
  return (clientPromise ??= (async () => {
    const client = new EnkaClient({
      userAgent: "GI-Calculator",
      requestTimeout: REQUEST_TIMEOUT_MS,
      cacheDirectory:
        process.env.ENKA_CACHE_DIRECTORY || path.resolve(process.cwd(), ".cache/enka"),
    });
    await client.cachedAssetsManager.cacheDirectorySetup();
    return client;
  })().catch((error) => {
    clientPromise = undefined;
    throw error;
  }));
}

const cache = new Map<string, { expires: number; value: unknown }>();
const pending = new Map<string, Promise<unknown>>();
export async function cachedEnka<T>(
  key: string,
  load: () => Promise<T>,
  ttl: (value: T) => number,
): Promise<T> {
  const entry = cache.get(key);
  if (entry && entry.expires > Date.now()) return entry.value as T;
  const existing = pending.get(key);
  if (existing) return existing as Promise<T>;
  const request = load()
    .then((value) => {
      if (cache.size >= MAX_CACHE_ENTRIES) cache.delete(cache.keys().next().value!);
      cache.set(key, { expires: Date.now() + Math.max(1, ttl(value)) * 1000, value });
      return value;
    })
    .finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}

export function enkaError(error: unknown) {
  const candidate = error as {
    status?: number;
    statusCode?: number;
    response?: { status?: number };
  };
  const upstream = candidate?.status ?? candidate?.statusCode ?? candidate?.response?.status;
  const status = upstream === 404 ? 404 : upstream === 429 ? 429 : 502;
  const message =
    status === 404
      ? "Player or profile not found."
      : status === 429
        ? "Enka is busy. Please try again shortly."
        : "Unable to reach Enka. Please try again.";
  return Response.json(
    { code: status, message },
    { status, headers: status === 429 ? { "Retry-After": String(RETRY_AFTER_SECONDS) } : {} },
  );
}

async function enkaResponse<T>(
  key: string,
  load: (client: EnkaClient) => Promise<T>,
  ttl: (value: T) => number = () => DEFAULT_TTL_SECONDS,
) {
  try {
    const data = await cachedEnka(key, async () => load(await getEnkaClient()), ttl);
    return Response.json(data);
  } catch (error) {
    return enkaError(error);
  }
}

export function getEnkaUid(uid: string) {
  return enkaResponse("uid:" + uid, async (client) => {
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
  }, (value) => value.ttl || DEFAULT_TTL_SECONDS);
}

export function getEnkaProfile(profile: string) {
  return enkaResponse("profile:" + profile, async (client) => {
    const accounts = await client.fetchEnkaGenshinAccounts(profile);
    return {
      profile,
      gameAccounts: accounts
        .filter((account) => account.hoyoType === GENSHIN_HOYO_TYPE)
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
  });
}
