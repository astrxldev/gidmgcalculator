import { getTableKeys } from "@/components/FinalResultView/utils";
import { restoreCalcSetup, toDbSetup } from "@/logic/setup.logic";
import { gameData } from "@/server/game-data";
import { queryClient } from "@/lib/react-query";
import { CalcSetup } from "@/logic/calculator";
import { calculateSetup } from "@/logic/calculator/calculateSetup";
import { createCharacter, createTeammate, createWeapon } from "@/logic/entity.logic";
import { encodeSetup } from "@/logic/setupCodec/encodeSetup";
import { decodeSetup } from "@/logic/setupCodec/decodeSetup";
import { beta74 } from "@/logic/calculator/calculateSetup/beta74";

beforeAll(() => queryClient.setQueryData(["app-data"], gameData));
const code = (name: string) => gameData.characters.find((x) => x.name === name)!.code;
function build(
  name: string,
  team: string[] = [],
  cons = 0,
  state: Record<string, number> = {},
  buffs: number[] = [],
) {
  const main = createCharacter({ code: code(name), level: "90/90", cons, ES: 10, EB: 10, NAs: 10 });
  const s = CalcSetup.create(1, main, {
    teammates: team.map((n) => createTeammate({ code: code(n) })),
  });
  s.updateElementalEvent({
    beta74: {
      enabled: 1,
      ...Object.fromEntries([name, ...team].map((n) => ["quest" + code(n), 1])),
      ...state,
    },
  });
  for (const ctrl of s.selfBuffCtrls) if (buffs.includes(ctrl.id)) ctrl.activated = true;
  return calculateSetup(s);
}
function hit(s: CalcSetup, group: "NAs" | "ES" | "EB", name: string) {
  const h = s.result[group].get(name);
  if (h?.type !== "attack") throw Error(name);
  return h;
}

test("V2 level tables and ascensions", () => {
  for (const [name, hp, atk, def] of [
    ["Pingmo", 12368, 359, 811],
    ["Qingping", 9081, 268, 570],
  ] as const) {
    const { main } = build(name);
    expect(Math.round(main.getAttr("hp"))).toBe(hp);
    expect(Math.round(main.getAttr("base_atk") - main.weapon.mainStatValue)).toBe(atk);
    expect(Math.round(main.getAttr("def"))).toBe(def);
  }
  expect(hit(build("Pingmo"), "ES", "Skill DMG").factors[0].multiplier).toBeCloseTo(177.12);
  expect(hit(build("Qingping", [], 3), "ES", "Skill DMG").factors[0].multiplier).toBeCloseTo(163.2);
});
test.each([
  [0, 3283.2],
  [1, 3939.84],
  [2, 5909.76],
])("Cleansing C%i caps and gates", (cons, flat) => {
  const state = { cons132: cons, clean: 8, pingAtk: 4000, panorama: 1 };
  const s = build("Keqing", ["Pingmo"], 0, state);
  expect(hit(s, "NAs", "1-Hit").flat).toBeCloseTo(flat);
  expect(hit(s, "ES", "Lightning Stiletto").flat).toBe(0);
  expect(s.main.getAttr("electro")).toBeCloseTo(40);
  expect(hit(build("Keqing", ["Pingmo"], 0, { ...state, accord: 0 }), "NAs", "1-Hit").flat).toBe(0);
  const other = build("Bennett", ["Pingmo", "Xiao"], 0, { ...state, off: 1 });
  expect(other.main.attkBonusCtrl.get("flat", "ES")).toBeCloseTo(cons === 2 ? 2624.4 : 0);
});
test("one dual member does not form a pair, C4 reduces DEF and C6 infuses", () => {
  const s = build("Pingmo", [], 6, { manifest: 2, realm: 2, pingBurst: 1, grand: 1 });
  expect(beta74(s).fields.some((f) => f.key === "accord")).toBe(false);
  expect(s.target.defReduceMult).toBeCloseTo(0.7);
  expect(hit(s, "NAs", "1-Hit").attElmt).toBe("hydro");
  expect(hit(s, "NAs", "3-Hit").results).toHaveLength(3);
});
test("Foresight caps, independent stats and 75% sharing", () => {
  const state = { board: 1, forecast: 9, chance: 2, recharge: 1, grand: 1, cons133: 6 };
  const q = build("Qingping", [], 0, state);
  expect(q.main.getAttr("cRate_")).toBe(13);
  expect(q.main.getAttr("er_")).toBe(104);
  expect(q.main.attkBonusCtrl.get("pct_", "all")).toBe(16);
  const k = build("Keqing", ["Qingping"], 0, state);
  expect(k.main.getAttr("er_")).toBe(104.5);
  expect(k.main.getAttr("cRate_")).toBe(14);
  expect(k.main.attkBonusCtrl.get("pct_", "all")).toBe(27);
  expect(build("Bennett", ["Qingping", "Xiao"], 0, state).main.getAttr("er_")).toBeCloseTo(126.8);
});
test("Black Stone and Wake-Up Call both affect Capture", () => {
  const q = build("Qingping", [], 0, { board: 1, qingBurst: 1, black: 1 });
  const h = hit(q, "ES", "Capture");
  expect(h.flat).toBeCloseTo(q.main.getAttr("atk") * 4.44);
  expect(h.factors[0].multiplier).toBeCloseTo(619.2);
  expect(beta74(q).notes.join()).toContain("4 White Stones");
});
test.each([
  [49, 44],
  [50, 33],
  [74, 33],
  [75, 0],
])("Hu Tao at %i percent", (taoHP, bonus) => {
  const s = build("Hu Tao", ["Yelan"], 1, { taoHP }, [0]);
  const h = hit(s, "NAs", "1-Hit");
  expect(h.baseMult).toBe(1.75);
  expect(h.bonusMult).toBeCloseTo(1 + (33 + bonus) / 100);
  expect(hit(s, "NAs", "Charged Attack").baseMult).toBe(1.1);
});
test("Ganyu gains 40% CRIT DMG only during Grand Accord", () => {
  const crit = (grand: number, accord = 1) =>
    build("Ganyu", ["Yelan"], 0, { grand, accord }).main.getAttr("cDmg_");
  expect(crit(1) - crit(0)).toBeCloseTo(40);
  expect(crit(1, 0)).toBeCloseTo(crit(0));
});
test("V2 Shenhe C6 adds CRIT DMG to eligible Quill hits only with Accord", () => {
  for (const accord of [0, 1]) {
    const s = build("Shenhe", ["Yanfei"], 6, { accord }, [0]);
    for (const type of ["PA.hydro", "ES.cryo"] as const)
      expect(s.main.attkBonusCtrl.get("cDmg_", type)).toBe(70 * accord);
  }
});
test("V2 Xiao C2 counts on-field HP losses only", () => {
  const crit = (off: number, ticks: number) => build("Xiao", [], 2, { off, ticks }).main.getAttr("cDmg_");
  expect(crit(0, 3) - crit(0, 0)).toBeCloseTo(75);
  expect(crit(1, 3)).toBeCloseTo(crit(1, 0));
});
test("V2 Ganyu C5 uses level 13 for each interval", () => {
  const s = build("Ganyu", ["Shenhe"], 5, { shardTicks: 3 });
  expect(hit(s, "EB", "Ice shard DMG").bonusMult).toBeCloseTo(1.39);
});
test("V2 Hu Tao C4 increases both Burst hits without a separate attack", () => {
  for (const cons of [3, 4]) {
    const s = build("Hu Tao", [], cons);
    for (const name of ["Skill DMG", "Low HP Skill DMG"])
      expect(hit(s, "EB", name).flat).toBeCloseTo(cons === 4 ? 4.5 * s.main.getAttr("atk") : 0);
  }
});
test("Ganyu solo shard, multiple Cryo Codex", () => {
  const s = build("Ganyu", ["Yelan"], 0, { lotus: 1 });
  expect(hit(s, "EB", "Solo Cryo shard").factors[0].multiplier).toBeCloseTo(758.88);
  expect(hit(s, "NAs", "Frostflake Arrow Bloom").baseMult).toBe(3);
  const multi = build("Ganyu", ["Shenhe"], 2, { codex: 4, shardTicks: 3 });
  expect(hit(multi, "EB", "Ice shard DMG").bonusMult).toBeCloseTo(1.3);
  expect(hit(multi, "NAs", "Sagefrost Codex · extra Bloom").baseMult).toBe(2);
});
test("Zhongli HP scaling and C1", () => {
  const s = build("Zhongli", ["Xiao"], 1, { unity: 1, pillars: 1, resonate: 1, grand: 1 });
  expect(s.target.resistReduction("geo").value).toBeCloseTo(s.main.getAttr("hp") * 0.00025);
  expect(hit(s, "ES", "Empyrean Resonance (1.8s)").baseMult).toBe(1.3);
  expect(s.main.getAttr("shieldS_")).toBe(25);
  expect(
    build("Xiao", ["Zhongli"], 0, { resonate: 1, zhongHp: 50000 }).target.resistReduction("phys")
      .value,
  ).toBe(10);
});
test("Xiao flight, Xianyun buffs and DEF", () => {
  const s = build(
    "Xiao",
    ["Xianyun"],
    6,
    { flight: 4, pinions: 4, craneDef: 1, ["cons" + code("Xianyun")]: 6 },
    [0],
  );
  expect(hit(s, "NAs", "High Plunge").baseMult).toBe(1.2);
  expect(hit(s, "ES", "Skill DMG").baseMult).toBe(1.5);
  expect(hit(s, "NAs", "Flight C6 · 3 hits").results).toHaveLength(3);
  const plain = build("Xiao", ["Xianyun"], 0, { flight: 0 }, [0]);
  const rows = (...results: CalcSetup["result"][]) =>
    getTableKeys(s.main.data.calcList, undefined, undefined, results)[0].subs;
  expect(rows(plain.result)).not.toContain("Feathered Flight");
  for (const names of [rows(s.result), rows(plain.result, s.result, s.result)]) {
    expect(names.filter((name) => name === "Feathered Flight")).toHaveLength(1);
    expect(names).toContain("Flight C6 · 3 hits");
  }
  expect(s.target.defReduceMult).toBeCloseTo(0.7);
  expect(s.main.attkBonusCtrl.get("cDmg_", "PA")).toBe(40);
});
test("Keqing Grand Accord and Yelan off-field", () => {
  const s = build("Keqing", ["Yelan"], 1, {
    scar: 1,
    slash: 1,
    grand: 1,
    off: 1,
    dice: 1,
    diceTime: 14,
  });
  expect(hit(s, "ES", "Sublime Starslash").baseMult).toBe(1.25);
  expect(hit(s, "NAs", "1-Hit").baseMult).toBe(1.15);
  expect(s.main.attkBonusCtrl.get("pct_", "all")).toBe(30);
});
test("V2 additional contracts", () => {
  expect(hit(build("Yanfei", ["Shenhe"]), "NAs", "Charged Attack").baseMult).toBe(2.4);
  expect(
    hit(build("Chongyun", ["Shenhe"], 0, { condensed: 1 }), "ES", "Spirit Blade · NA/CA hit (3s)")
      .baseMult,
  ).toBe(0.4);
  expect(build("Shenhe", ["Yanfei"], 2, { seal: 1 }).main.attkBonusCtrl.get("pct_", "PA")).toBe(60);
});
test("weapons, new and legacy V5 round trips", () => {
  const s = build("Pingmo", ["Qingping"], 0, { clean: 1 });
  for (const [code, atk, sub] of [
    [257, 674, 22.1],
    [258, 476, 110.3],
  ]) {
    s.switchMainWeapon(createWeapon({ code, type: "polearm", level: "90/90" }));
    expect(s.main.weapon.mainStatValue).toBe(atk);
    expect(s.main.weapon.subStatValue).toBe(sub);
    const d = decodeSetup(encodeSetup(s));
    expect(d.isOk && d.setup.elmtEvent.beta74).toEqual(s.elmtEvent.beta74);
  }
  const legacy = build("Ganyu");
  delete legacy.elmtEvent.beta74;
  const decoded = decodeSetup(encodeSetup(legacy));
  expect(decoded.isOk && calculateSetup(decoded.setup).result.EB.has("Ice shard DMG")).toBe(true);
});

test("R5 Adeptal sharing follows region independently of quests", () => {
  const s = build("Bennett", ["Pingmo"], 0, { melody132: 1, cadence132: 1, quest132: 0 });
  s.changeTeammateWeapon(132, createWeapon({ code: 257, type: "polearm", refi: 5 }));
  const m = calculateSetup(s).main;
  expect(m.getAttr("pyro")).toBeCloseTo(48);
  expect(m.getAttr("atk")).toBeCloseTo(m.getAttr("base_atk") * 1.4);
});
test("R1 Geo Contract caps before the Liyue multiplier", () => {
  const s = build("Zhongli", [], 0, { ["geo" + code("Zhongli")]: 1 });
  s.switchMainWeapon(createWeapon({ code: 258, type: "polearm", refi: 1 }));
  const m = calculateSetup(s).main;
  expect(m.attkBonusCtrl.get("pct_", "all")).toBeCloseTo((0.7 * 1.5 * m.getAttr("hp")) / 1000);
  expect(m.getAttr("hp")).toBeCloseTo(m.getAttr("base_hp") * 1.16);
});
test("Empyrean Sojourn is once per party and requires the quest", () => {
  const s = build("Xiao", ["Pingmo", "Qingping"], 0, { sojourn: 1 });
  const artifact = gameData.artifacts.find((a) => a.code === 57)!;
  for (const t of s.teammates)
    t.artifact = { code: 57, data: artifact as never, buffCtrls: [], debuffCtrls: [] };
  expect(calculateSetup(s).main.getAttr("anemo")).toBe(30);
  s.updateElementalEvent({ beta74: { sojourn: 1 } });
  expect(calculateSetup(s).main.getAttr("anemo")).toBe(0);
});
test("quills use one capped bonus per target", () => {
  const s = build("Xiao", ["Xianyun"], 0, {
    ["cons" + code("Xianyun")]: 2,
    quills: 2,
    craneAtk: 5000,
  });
  expect(hit(s, "NAs", "High Plunge").flat).toBe(18000);
});
test("single target healing doubles and Umbra stops after the third charge", () => {
  const a = build("Hu Tao", ["Yelan"], 1, { single: 1, umbra: 4 }, [0]);
  const b = build("Hu Tao", ["Yelan"], 1, { charges: 3, umbra: 4 }, [0]);
  expect(hit(a, "NAs", "Charged Attack").flat).toBeCloseTo(a.main.getAttr("atk") * 5);
  expect(hit(b, "NAs", "Charged Attack").flat).toBe(0);
  expect(a.result.EB.get("HP Regen.")).toMatchObject({ baseMult: 2 });
});

test("database save restores quest, active effects, spent stacks and legacy defaults", () => {
  const s = build("Pingmo", ["Ganyu"], 4, { grand: 1, manifest: 3, spent: 2, clean: 1 });
  const data = JSON.parse(JSON.stringify(toDbSetup(s)));
  const restored = calculateSetup(restoreCalcSetup(data, s.main.weapon, s.main.atfGear));
  expect(restored.elmtEvent.beta74).toEqual(s.elmtEvent.beta74);
  expect(beta74(restored).notes.join()).toContain("Cleansing 2/5");
  expect(hit(restored, "NAs", "1-Hit")).toEqual(hit(s, "NAs", "1-Hit"));
  const old = build("Hu Tao", ["Yelan"], 1, {}, [0]);
  const db = toDbSetup(old);
  delete db.elmtEvent.beta74;
  const saved = calculateSetup(restoreCalcSetup(db, old.main.weapon, old.main.atfGear));
  expect(hit(saved, "NAs", "1-Hit").baseMult).toBe(1);
});
test("Hu Tao C6 overflow and C2 Blood Blossom uses current HP despite old saved values", () => {
  const s = build("Hu Tao", ["Yelan"], 6, { taoHP: 49, blossom: 1, markHp: 30000 }, [0]);
  expect(hit(s, "NAs", "1-Hit").flat).toBeCloseTo(s.main.getAttr("hp") * 0.03);
  expect(hit(s, "NAs", "Charged Attack").flat).toBeCloseTo(s.main.getAttr("hp") * 0.0333);
  expect(s.main.getAttr("cDmg_")).toBeCloseTo(50 + 38.4 + 17 * 1.5);
});
test("Yelan's C2 Barb counts for C6 and Grand Accord", () => {
  const s = build("Yelan", ["Xiao"], 6, { grand: 1, exquisite: 1, dice: 1, barbs: 12 });
  const h = hit(s, "EB", "Additional Water Arrow DMG (C2)");
  expect(h.bonusMult).toBeCloseTo(2.01);
  expect(h.cDmg).toBeCloseTo(1.5);
  expect(hit(s, "EB", "Exquisite Breakthrough Barb").factors[0].multiplier).toBe(8);
});

test("V2 conditions use existing modifier categories and switch independently", () => {
  const s = build("Keqing", ["Yelan"], 1, { accord: 0, dice: 1 });
  const section = (key: string) => beta74(s).fields.find((f) => f.key === key)?.section;
  expect(section("enabled")).toBe("team");
  expect(section("off")).toBe("element");
  expect(section("dice")).toBe("teammates");
  expect(section("scar")).toBeUndefined();
  expect(section("grand")).toBeUndefined();
  s.updateElementalEvent({ beta74: { ...s.elmtEvent.beta74, accord: 1 } });
  expect(section("scar")).toBe("self");
  expect(section("grand")).toBe("team");
  expect(hit(calculateSetup(s), "NAs", "1-Hit").baseMult).toBe(1);
  s.updateElementalEvent({ beta74: { ...s.elmtEvent.beta74, grand: 1, dice: 0 } });
  expect(hit(calculateSetup(s), "NAs", "1-Hit").baseMult).toBe(1.15);
  expect(section("diceTime")).toBeUndefined();
  expect(section("slash")).toBeUndefined();
});

test("signature and set triggers stay in Weapons and Artifacts", () => {
  const s = build("Pingmo", ["Xiao"]);
  s.switchMainWeapon(createWeapon({ code: 257, type: "polearm" }));
  const artifact = gameData.artifacts.find((a) => a.code === 57)!;
  s.teammates[0].artifact = { code: 57, data: artifact as never, buffCtrls: [], debuffCtrls: [] };
  expect(beta74(s).fields).toEqual(expect.arrayContaining([
    expect.objectContaining({ key: "melody132", section: "weapon", value: 0 }),
    expect.objectContaining({ key: "cadence132", section: "weapon", value: 0 }),
    expect.objectContaining({ key: "sojourn", section: "artifact", value: 0 }),
  ]));
});
