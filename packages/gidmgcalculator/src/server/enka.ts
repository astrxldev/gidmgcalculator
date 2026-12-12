import "server-only";
import path from "node:path";
import { EnkaClient } from "enka-network-api";

let clientPromise: Promise<EnkaClient> | undefined;
export function getEnkaClient() {
  return (clientPromise ??= (async () => {
    const client = new EnkaClient({
      userAgent: "GI-Calculator",
      requestTimeout: 10000,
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
      if (cache.size >= 500) cache.delete(cache.keys().next().value!);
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
    { status, headers: status === 429 ? { "Retry-After": "60" } : {} },
  );
}
