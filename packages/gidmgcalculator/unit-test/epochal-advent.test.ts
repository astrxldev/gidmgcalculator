import { calcReaction } from "@/logic/calculation/calcReaction";
import { calcAttack } from "@/logic/calculation/calcAttack";
import type { Character, Target } from "@/models";
import { AttackBonusControl } from "@/models/Character/AttackBonusControl";
import type { AttackBonusType } from "@/types";
import artifacts from "@/data/artifacts.json";

const target = {
  level: 90, defReduceMult: 1, resistMults: { cryo: 1, electro: 1, anemo: 1 },
} as unknown as Target;

function wearer(active = true) {
  const attkBonusCtrl = AttackBonusControl.create();
  const set = artifacts.find(item => item.name === "Epochal Advent")!;
  if (active) {
    const effects = set.buffs![0].effects as unknown as {
      value: number;
      target: { module: AttackBonusType | AttackBonusType[]; path: "cRate_" };
    }[];
    for (const { value, target } of effects) {
      for (const toType of [target.module].flat()) {
        attkBonusCtrl.add({ value, toType, toKey: target.path, label: set.name });
      }
    }
  }
  return { attkBonusCtrl, bareLv: 90, getAttr: (key: string) => key === "cRate_" ? 30 : 0 } as unknown as Character;
}

test.each(["stellarConduct", "stellarSwirl"] as const)("Epochal Advent applies both bonuses to Cryo %s", reaction => {
  const hit = calcReaction(wearer(), target, [1000], 1, reaction, "cryo", { extraCRate: 30, extraCDmg: 100 });
  expect(hit.cRate).toBeCloseTo(0.7);
  expect(hit.results[0].average).toBeCloseTo(1700);
  expect(calcReaction(wearer(false), target, [1000], 1, reaction, "cryo", { extraCRate: 30 }).cRate).toBe(0.3);
  expect(calcReaction(wearer(), target, [1000], 1, reaction, "cryo", { extraCRate: 85 }).cRate).toBe(1);
});

test("Epochal Advent grants only 20 points to ordinary Cryo and none to non-Cryo reactions", () => {
  const character = wearer();
  expect(calcAttack(character, target, [1000], { attElmt: "cryo" }).cRate).toBe(0.5);
  expect(calcReaction(character, target, [1000], 1, "stellarConduct", "electro").cRate).toBe(0);
  expect(calcReaction(character, target, [1000], 1, "stellarSwirl", "anemo").cRate).toBe(0);
});
