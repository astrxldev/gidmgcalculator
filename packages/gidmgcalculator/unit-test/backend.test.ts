import { GET as uid } from "@/app/api/enka/uid/[uid]/route";
import { GET as profile } from "@/app/api/enka/profile/[profile]/route";
import { MAX_SAVE_BYTES, readSave } from "@/server/save-input";
import { PERSISTED_DATA_VERSION } from "@/constants/config";

const mockUser = jest.fn();
const mockAccounts = jest.fn();
jest.mock("enka-network-api", () => ({
  EnkaClient: class {
    cachedAssetsManager = { cacheDirectorySetup: async () => {} };
    fetchUser = mockUser;
    fetchEnkaGenshinAccounts = mockAccounts;
  },
}));

const request = new Request("http://localhost");
const lookup = (id: string) => uid(request, { params: Promise.resolve({ uid: id }) });

test("invalid UID is rejected before upstream lookup", async () => {
  expect((await lookup("bad")).status).toBe(400);
  expect(mockUser).not.toHaveBeenCalled();
});

test("concurrent UID reads share a lookup and respect upstream TTL", async () => {
  jest.useFakeTimers();
  try {
    mockUser.mockResolvedValue({ uid: 123456789, characters: [], ttl: 2 });
    const get = () => lookup("123456789");
    const [first] = await Promise.all([get(), get()]);
    expect(await first.json()).toEqual({ uid: 123456789, builds: [], ttl: 2 });
    await get();
    expect(mockUser).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(2000);
    await get();
    expect(mockUser).toHaveBeenCalledTimes(2);
  } finally {
    jest.useRealTimers();
  }
});

test("rate limits allow retry and profiles only include Genshin accounts", async () => {
  mockAccounts.mockRejectedValueOnce({ response: { status: 429 } })
    .mockResolvedValueOnce([{ hoyoType: 0, hash: "a" }, { hoyoType: 1, hash: "b" }]);
  const get = () => profile(request, { params: Promise.resolve({ profile: "test" }) });
  const response = await get();
  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe("60");
  expect(await (await get()).json()).toEqual({ profile: "test", gameAccounts: [{ hash: "a" }] });
});

const parse = (body: string) => readSave(new Request("http://localhost", { method: "PUT", body }), "me");

test("save validation distinguishes malformed, conflicting and oversized uploads", async () => {
  expect(await parse("{")).toBe(400);
  expect(await parse('{"id":"other","revision":1}')).toBe(409);
  expect(await parse('{"id":"me","revision":1}')).toBe(400);
  expect(await parse(" ".repeat(MAX_SAVE_BYTES + 1))).toBe(413);
});

test("a save at the byte limit requires literal true for manual backup", async () => {
  const data = {
    version: PERSISTED_DATA_VERSION,
    database: { userChars: [], userWps: [], userArts: [], userSetups: [] },
  };
  const body = JSON.stringify({ id: "me", revision: 1, data, manual: "true" });
  expect(await parse(body.padEnd(MAX_SAVE_BYTES))).toEqual({ data, revision: 1, manual: false });
});
