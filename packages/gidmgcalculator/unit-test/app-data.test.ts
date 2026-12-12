import { GET } from "@/app/api/app-data/route";
import { gameData } from "@/server/game-data";
import { getAppData } from "@/services/app-data/getAppData";
import { AppDataServiceError } from "@/services/app-data/errors";

const request = (tag?: string) =>
  new Request("http://localhost/api/app-data", {
    headers: tag ? { "If-None-Match": tag } : {},
  });

test("public catalog validates a cached response and refreshes stale versions", async () => {
  const response = GET(request());
  const tag = response.headers.get("etag")!;
  expect(tag).toMatch(/^W\/"/);
  expect(await response.json()).toEqual({ code: 200, data: gameData });
  for (const candidate of [tag, "*", '"old", ' + tag.slice(2)]) {
    const cached = GET(request(candidate));
    expect(cached.status).toBe(304);
    expect(cached.body).toBeNull();
    expect(cached.headers.get("etag")).toBe(tag);
  }
  expect(GET(request('"old"')).status).toBe(200);
});

afterEach(() => {
  jest.restoreAllMocks();
});
test("loading works without other tabs and a failed request can be retried", async () => {
  jest
    .spyOn(globalThis, "fetch")
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(Response.json({ data: { version: "invalid" } }))
    .mockResolvedValueOnce(GET(request()));
  await expect(getAppData()).rejects.toBeInstanceOf(AppDataServiceError);
  await expect(getAppData()).rejects.toMatchObject({ code: 503, data: { cooldown: 300 } });
  await expect(getAppData()).resolves.toEqual(gameData);
});
