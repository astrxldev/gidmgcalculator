import { calcAttack } from "@/logic/calculation/calcAttack";
import type { Character, Target } from "@/models";
import { cachedEnka, enkaError } from "@/server/enka";
import { gameData } from "@/server/game-data";
import images from "@/data/character-images.json";

test("calculation preserves defense, resistance, crit, and average damage", () => {
  const performer = {
    bareLv: 90,
    attkBonusCtrl: { get: () => 0 },
    getAttr: (key: string) => key === "cRate_" ? 50 : key === "cDmg_" ? 100 : 0,
  } as unknown as Character;
  const target = { level: 90, defReduceMult: 1, resistMults: { phys: 0.9 } } as unknown as Target;
  const { results } = calcAttack(performer, target, [1000]);
  expect(results[0]).toEqual({ base: 450, crit: 900, average: 675 });
});

test("metadata contains complete collections and character image mappings", () => {
  expect(gameData.characters.length).toBeGreaterThan(100);
  for (const character of gameData.characters) {
    expect(images.characters).toHaveProperty(String(character.code));
    expect(character.calcList).toHaveProperty("ES");
  }
  expect(images.missing).toEqual([]);
  expect(images.travelers.AETHER.portrait).not.toBe(images.travelers.LUMINE.portrait);
});

test("Enka requests share an in-flight result and respect the cached TTL", async () => {
  const load = jest.fn(() => Promise.resolve({ ttl: 60, builds: [] }));
  const values = await Promise.all([cachedEnka("test-uid", load, value => value.ttl), cachedEnka("test-uid", load, value => value.ttl)]);
  expect(values[0]).toEqual(values[1]);
  await cachedEnka("test-uid", load, value => value.ttl);
  expect(load).toHaveBeenCalledTimes(1);
});

test("Enka failures preserve missing-profile and rate-limit statuses", () => {
  expect(enkaError({ status: 404 }).status).toBe(404);
  expect(enkaError({ status: 429 }).headers.get("Retry-After")).toBe("60");
  expect(enkaError(new Error("connection failed")).status).toBe(502);
});
