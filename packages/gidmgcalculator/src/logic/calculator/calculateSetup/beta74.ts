import { EMPYREAN_SOJOURN_CODE } from "@/constants/config";
import type { BetaFieldKey } from "./beta74Descriptions";
import tables from "@/data/beta74.json";
import { ATTACK_ELEMENTS, ELEMENT_TYPES } from "@/constants/global";
import type {
  AttackBonusKey,
  AttackBonusType,
  AttackPattern,
  AttributeStat,
  ElementType,
  TalentCalcItem,
  ResistReductionKey,
} from "@/types";
import type { CalcSetup } from "../CalcSetup";

export const classifications: Record<string, string> = {
  Yelan: "Profound Yin",
  Shenhe: "Profound Yin",
  Xianyun: "Profound Yin",
  Qingping: "Profound Yin",
  "Hu Tao": "Radiant Yang",
  Xiao: "Radiant Yang",
  Ganyu: "Radiant Yang",
  Keqing: "Radiant Yang",
  Yanfei: "Radiant Yang",
  Chongyun: "Radiant Yang",
  Zhongli: "Profound Yin + Radiant Yang",
  Pingmo: "Profound Yin + Radiant Yang",
};
export type ModifierSection = "team" | "element" | "self" | "teammates" | "weapon" | "artifact";
type Field = {
  section: ModifierSection;
  key: BetaFieldKey;
  label: string;
  value: number;
  max?: number;
  min: number;
  group: string;
  choices?: string[];
};
type Amount = number | (() => number);
const resolve = (v: Amount) => (typeof v === "function" ? v() : v);
const normals: AttackPattern[] = ["NA", "CA", "PA"];
const skills: AttackPattern[] = ["ES", "EB"];
const all = [...normals, ...skills];
export function beta74(setup: CalcSetup) {
  const { main, teammates, target } = setup;
  // One evaluation builds both the visible fields and a staged calculation.
  // Read ATK/HP conversions only after static and equipment bonuses are applied.
  const party = [main, ...teammates];
  const state = setup.elmtEvent.beta74 ?? {};
  const fields: Field[] = [];

  const stats: (() => void)[] = [],
    late: (() => void)[] = [],
    penalties: (() => void)[] = [];
  const replaced = new Set<string>();
  const list = { ...main.data.calcList };
  let infusion: ElementType | undefined;
  let group = "Enlightenment";
  let section: ModifierSection = "team";
  const hints: { section: ModifierSection; group: string; text: string }[] = [];
  function note(text: string) {
    hints.push({ section, group, text });
  }
  function field(
    key: BetaFieldKey,
    label: string,
    max?: number,
    initial = 0,
    min = 0,
    choices?: string[],
  ) {
    const raw = state[key] ?? initial;
    const value = Math.min(
      max ?? 1,
      Math.max(min, Number.isFinite(raw) ? Math.floor(raw) : initial),
    );
    fields.push({ section, key, label, value, max, min, group, choices });
    return value;
  }
  const check = (key: BetaFieldKey, label: string, initial = false) =>
    !!field(key, label, undefined, +initial);
  function attr(toStat: AttributeStat, value: Amount, label = group) {
    (typeof value === "number" ? stats : late).push(() =>
      main.attrCtrl.addBonus({ toStat, value: resolve(value), label: "7.4 · " + label }),
    );
  }
  function elemental(value: Amount) {
    for (const e of ELEMENT_TYPES) attr(e, value);
  }
  function bonus(
    types: AttackBonusType | AttackBonusType[],
    value: Amount,
    toKey: AttackBonusKey = "pct_",
    label = group,
  ) {
    for (const toType of Array.isArray(types) ? types : [types])
      late.push(() =>
        main.attkBonusCtrl.add({ toType, toKey, value: resolve(value), label: "7.4 · " + label }),
      );
  }
  function reduce(key: ResistReductionKey, v: Amount, label = group) {
    penalties.push(() => target.takeResistReduction(key, resolve(v), "7.4 · " + label));
  }
  function change(pattern: AttackPattern, fn: (item: TalentCalcItem) => TalentCalcItem) {
    list[pattern] = list[pattern].map(fn);
  }
  function original(patterns: AttackPattern[], mult: number) {
    note(group + " · " + patterns.join("/") + " original damage ×" + mult + ".");
    for (const pattern of patterns) change(pattern, (item) => ({ ...item, originalMult: mult }));
  }
  function add(pattern: AttackPattern, item: TalentCalcItem) {
    list[pattern] = [...list[pattern], item];
  }
  const fixed = (root: number, basedOn: "hp" | "atk" = "atk") => ({ root, basedOn, scale: 0 });
  const total = (key: AttributeStat) => main.attrCtrl.total(key);
  const hasSet =
    main.atfGear.sets.some((s) => s.data.code === EMPYREAN_SOJOURN_CODE && s.pieceCount === 4) ||
    teammates.some((t) => t.artifact?.code === EMPYREAN_SOJOURN_CODE);
  const classified = party.filter((m) => classifications[m.data.name]);
  const signature = party.some((m) => [257, 258].includes(m.weapon.code));
  const available = !!classified.length || signature || hasSet;
  const required = signature || party.some((m) => [132, 133].includes(m.data.code));
  const enabled = required || (available && check("enabled", "Use unofficial 7.4 V3 rules"));
  if (enabled) {
    section = "element";
    const off = check("off", "Calculated character is off-field");
    section = "team";
    const eligible = classified.filter((m) =>
      check(
        `quest${m.data.code}`,
        m.data.name + " · " + classifications[m.data.name] + " · quest complete",
      ),
    );
    const enlightened = eligible.includes(main);
    const pair = eligible.some(
      (a) =>
        classifications[a.data.name].includes("Yin") &&
        eligible.some((b) => a !== b && classifications[b.data.name].includes("Yang")),
    );
    const accord = pair && check("accord", "Accord · Yin + Yang", true);
    const grand = accord && check("grand", "Grand Accord · manual, 30s (18s CD)");
    if (classified.length)
      note(
        "Eligible: " +
          (eligible.map((m) => m.data.name).join(", ") || "none") +
          ". " +
          (pair
            ? "Yin and Yang must use a Skill or Burst within 8s of each other."
            : "Select two distinct quest-unlocked members covering Yin and Yang. A dual member alone cannot activate Accord."),
      );
    section = "artifact";
    group = "Empyrean Sojourn";
    if (
      enlightened &&
      hasSet &&
      check("sojourn", "Empyrean Sojourn 4pc · Skill/Burst hit within 10s")
    ) {
      elemental(30);
    }
    const cryo = party.filter((m) => m.data.vision === "cryo").length;
    for (const m of party) {
      const who = m.data.name,
        self = m === main;
      section = "weapon";
      group = who;
      const liyue = m.data.nation === "liyue";
      const key = m.data.code;
      const { code, refi } = m.weapon;
      if (code === 257 && (self || liyue)) {
        if (check(`melody${key}`, "Adeptal Melody · Skill/Burst within 20s"))
          attr("atk_", 15 + 5 * refi);
        if (check(`cadence${key}`, "Adeptal Cadence · party NA/CA/Plunge hit within 4s")) {
          elemental(13 + 7 * refi);
          note(who + " restores 2 Energy per trigger (2s CD).");
        }
      }
      if (code === 258) {
        if (self) attr("hp_", 12 + 4 * refi);
        if ((self || !off) && check(`geo${key}`, "Unshakeable Lodestar · shield created within 20s")) {
          if (liyue) {
            const ready = field(`lodestarCD${key}`, "Seconds since last Energy restore · 18 if ready", 18, 18) === 18;
            note(who + " restores " + (ready ? 13 + refi : 0) + " Energy upon gaining Lodestar (18s CD).");
          }
          const hp = self
            ? () => total("hp")
            : field(`geoHP${key}`, "Wielder Max HP", Number.MAX_SAFE_INTEGER);
          const rate = [0.7, 0.9, 1.1, 1.3, 1.5][refi - 1] * (liyue ? 1.5 : 1);
          bonus("all", () => Math.min(40, resolve(hp) / 1000) * rate);
        }
      }
      if (!classifications[who]) continue;
      section = self ? "self" : "teammates";
      const a = accord && eligible.includes(m),
        g = grand && a;
      const cons = self
        ? main.cons
        : ["Xiao", "Chongyun", "Yanfei"].includes(who)
          ? 0
          : field(`cons${key}`, "Constellation", 6);
      const asc = self ? main.ascension : 6;
      const controls = "buffCtrls" in m ? m.buffCtrls : setup.selfBuffCtrls;
      const active = (id: number) => controls.find((c) => c.id === id && c.activated);
      const stacks = (id: number) => active(id)?.inputs?.[0] ?? 0;
      const replace = (...ids: number[]) => ids.forEach((id) => replaced.add(who + id));
      switch (who) {
        case "Pingmo": {
          const n = Math.min(2, party.filter((x) => x !== m && x.data.nation === "liyue").length);
          const dt = asc >= 1 ? n * 0.4 : 0;
          const realm = field("realm", "Sub-Space realm", 2, 0, 0, [
            "None",
            "Creation",
            "Epiphany",
          ]);
          if (realm)
            note(
              "Enigma creation " +
                (3.2 - dt).toFixed(1) +
                "s · Lotus " +
                (3 - dt).toFixed(1) +
                "s · Pavilion " +
                (4 - dt).toFixed(1) +
                "s" +
                (realm === 2
                  ? " · Zithersong " + (3.4 - dt).toFixed(1) + "s. Manifestations deal AoE Hydro."
                  : ". Manifestations apply Hydro."),
            );
          if (self && realm !== 2) list.EB = list.EB.slice(0, 1);
          const burst =
            realm === 2 && check("pingBurst", "Fresh Burst · refresh realm and grant 3 Cleansing");
          const manifestations = field("manifest", "Distinct Enigma types manifested within 6s", 3);
          const extra = field("repeat", "Other recent manifestations with unspent stacks", 5);
          const panorama =
            asc >= 4 &&
            (burst || manifestations === 3 || check("panorama", "Preserved Panorama active · 10s"));
          if (self && cons >= 1) attr("atk_", manifestations * 10 + (panorama ? 20 : 0));
          if (g && (enlightened || cons >= 2)) attr("atk_", 30);
          if (cons >= 4 && (manifestations || extra)) reduce("def", 30);
          const canClean = self || (a && (enlightened || cons >= 2));
          const remaining = canClean
            ? field("clean", "Cleansing held before new gains · 20s", 5)
            : 0;
          const gained = canClean
            ? Math.min(5, remaining + extra + manifestations + (burst ? 3 : 0))
            : 0;
          const clean = gained
            ? gained - field("spent", "Stacks spent since gains · one per enemy hit", gained)
            : 0;
          if (canClean)
            note(
              "Cleansing " +
                clean +
                "/5 · one stack per target on the next qualifying hit. Each result previews one hit.",
            );
          if (canClean && cons >= 6 && (burst || check("pingCrit", "Gained Cleansing within 3s")))
            attr("cDmg_", 100);
          if (
            self &&
            cons >= 6 &&
            (burst || check("pingInfuse", "Within 8s of Burst")) &&
            field("pingHits", "Normal hits dealt since Burst", 7) < 7
          ) {
            infusion = "hydro";
            bonus("NA", () => 5 * total("atk"), "flat");
          }
          if (panorama || clean) {
            const atk = self
              ? () => total("atk")
              : field("pingAtk", "Pingmo current ATK including buffs", Number.MAX_SAFE_INTEGER);
            if (!self && !atk) note("Enter Pingmo’s current ATK to include ATK-based bonuses.");
            if (panorama) elemental(() => Math.min(40, resolve(atk) * 0.016));
            if (clean) {
              const lv = self
                ? () => main.finalTalentLv("ES")
                : field("pingLv", "Final Skill level", 15, 10, 1);
              bonus(
                off ? skills : normals,
                () =>
                  ((Math.min(cons >= 1 ? 3000 : 2500, resolve(atk)) *
                    (off ? tables.off : tables.active)[resolve(lv) - 1]) /
                    100) *
                  (cons >= 2 ? 1.6 : 1),
                "flat",
                "Cleansing",
              );
            }
          }
          break;
        }
        case "Qingping": {
          const board = check("board", "Game Board · " + (cons >= 1 ? 21 : 15) + "s");
          if (!board) {
            if (self) list.ES = list.ES.slice(0, 1);
            break;
          }
          const duration = cons >= 1 ? 21 : 15;
          const seconds = field("elapsed", "Seconds since board creation", duration);
          const onDrops = field(
            "onDrops",
            "Active hit drops · 1.5s CD",
            1 + Math.floor(seconds / 1.5),
          );
          const offDrops = field("offDrops", "Off-field hit drops · 1s CD", 1 + seconds);
          const burst = check("qingBurst", "Phoenix-Wing Formation used on board");
          const lv = self
            ? main.finalTalentLv("EB")
            : burst
              ? field("qingLv", "Final Burst level", 15, 10, 1)
              : 1;
          const stones =
            onDrops +
            offDrops +
            (cons >= 1 ? Math.floor(seconds / 3) : 0) +
            (burst ? tables.stones[lv - 1] : 0);
          const captures = Math.floor(stones / 4);
          note(
            stones +
              " White Stones → " +
              captures +
              " Captures, " +
              (stones % 4) +
              " remaining. Black Stone applies once per enemy per board.",
          );
          if (cons >= 4) {
            const procs = field(
              "qingEnergy",
              "Energy triggers · 6s CD",
              Math.min(stones, 1 + Math.floor(seconds / 6)),
            );
            note("Qingping restores " + 5 * procs + " Energy.");
          }
          if (asc >= 1 && (self || (g && enlightened && !off))) {
            const unit = 5 * (cons >= 6 ? 1.5 : 1) * (self ? 1 : 0.6);
            const count = (key: BetaFieldKey, label: string) =>
              field(key, "Subtle Foresight · " + label, a ? 6 : 4);
            const dmg = count("forecast", "DMG"),
              crit = count("chance", "CRIT Rate"),
              er = count("recharge", "ER");
            if (dmg + crit + er > stones)
              note("Foresight disabled: choose only one rolled buff per recorded White Stone.");
            else {
              bonus("all", dmg * unit);
              attr("cRate_", crit * unit);
              attr("er_", er * unit);
            }
          }
          if (self) {
            if (cons >= 2)
              bonus(
                "all",
                25 * field("captureStacks", "C2 · Capture stacks", 3, Math.min(3, captures)),
              );
            if (!captures) {
              list.ES = list.ES.slice(0, 1);
              break;
            }
            const black = check("black", "Capture dispels Black Stone");
            const wake =
              asc >= 4 && burst && check("wake", "Wake-Up Call · first Capture after Burst", true);
            change("ES", (item) =>
              item.name.startsWith("Capture") ? { ...item, id: "id.74" } : item,
            );
            if (black) bonus("id.74", () => tables.black[main.finalTalentLv("ES") - 1], "mult_");
            if (wake) bonus("id.74", () => 6 * total("atk"), "flat");
          }
          break;
        }
        case "Zhongli": {
          if (self && cons >= 4) {
            bonus("EB", 200);
            if (check("meteor", "Within 15s after Burst")) attr("hp_", 50);
          }
          if (!a) break;
          if (g && enlightened) attr("hp_", 25);
          if (self) {
            const allies = teammates.filter((t) => t.data.nation === "liyue").length;
            if (allies) bonus("EB", () => [0, 0.49, 0.59, 0.69][allies] * total("hp"), "flat");
            note("Planet Befall creates " + (cons >= 2 ? "2 Stone Steles." : "1 Stone Stele."));
          }
          if ((self || !off) && check("unity", "Active character has Lithic Unity")) {
            if (cons >= 2) bonus("all", 50);
            if (cons >= 6) attr("cDmg_", 80);
            if (self) {
              const two = cons >= 1 && check("pillars", "Two pillars");
              add("ES", {
                name: "Empyrean Resonance (1.8s)",
                attPatt: "none",
                factor: fixed(25.9, "hp"),
                originalMult: two ? 1.39 : 1,
              });
              if (cons >= 6 && check("spear", "Consume Splendorous Heavens on hit"))
                add("ES", {
                  name: "Splendorous Heavens (3.8s)",
                  attPatt: "none",
                  factor: fixed(59, "hp"),
                });
            }
          }
          if (check("resonate", "Empyrean Resonance hit within 6s")) {
            const hp = self
              ? () => total("hp")
              : field("zhongHp", "Zhongli Max HP", Number.MAX_SAFE_INTEGER);
            for (const el of ATTACK_ELEMENTS) reduce(el, () => Math.min(17.5, resolve(hp) * 0.0005));
          }
          break;
        }
        case "Yelan": {
          replace(1, 2);
          if (cons >= 1 && check("ySkill", "Skill hit within 15s")) attr("em", 80);
          if (cons >= 4) attr("hp_", 15 * field("lifeline", "Lifeline marks · 25s", 4));
          if (asc >= 4 && (!off || a) && check("dice", "Adapt With Ease · Burst active")) {
            const elapsed = field("diceTime", "Seconds elapsed", 14);
            const extra = a && cons >= 2 ? 4 * field("barbs", "Barbs landed · C2", 10) : 0;
            bonus("all", (1 + 3.5 * elapsed + extra) * (off ? 0.6 : 1));
          }
          if (self) {
            note("Breakthrough recharges every 4s, including in combat.");
            if (cons < 2) list.EB = list.EB.filter((i) => !i.name.includes("(C2)"));
            if (cons < 6) list.CA = list.CA.filter((i) => !i.name.includes("(C6)"));
            if (a) {
              if (check("exquisite", "Coordinated hit consumes Breakthrough"))
                add("EB", { name: "Exquisite Breakthrough Barb", factor: fixed(8, "hp") });
              for (const pat of ["CA", "EB"] as const)
                change(pat, (i) => (/Barb|Water Arrow/.test(i.name) ? { ...i, id: "id.74" } : i));
              if (g) bonus("id.74", 60);
              if (cons >= 6) bonus("id.74", 100, "cDmg_");
            }
          }
          break;
        }
        case "Xiao": {
          if (!self) break;
          if (asc >= 4) original(["ES"], 1.8);
          if (cons >= 2 && !off) attr("cDmg_", 40 * field("ticks", "HP losses · 15s", 3));
          if (active(0)) {
            infusion = "anemo";
            if (asc >= 1)
              bonus(
                "all",
                5 *
                  field(
                    "xiaoHits",
                    "Burst Plunge/Skill hits · 0.1s CD, shared 25% cap",
                    Math.max(0, 5 - stacks(0)),
                  ),
              );
            if (cons >= 4) {
              const low = field("xiaoHP", "HP %", 100, 100) < 50;
              if (low) attr("def_", 100);
              note("Xiao damage reduction " + (low ? 70 : 50) + "%.");
            }
          }
          if (!a) break;
          note("Xiao · Plunge ground impact ×1.2.");
          change("PA", (i) => (i.name === "Plunge DMG" ? i : { ...i, originalMult: 1.2 }));
          const feathers = field("flight", "Feathered Fight · one per Skill/Burst, 12s", 3);
          if (cons >= 1 && check("flightAtk", "Gained Feathered Fight within 10s"))
            attr("atk_", 50);
          if (feathers && (infusion === "anemo" || setup.elmtEvent.infusion === "anemo")) {
            const used = cons >= 6 ? feathers : 1;
            note(
              "Anemo ground impact consumes " +
                used +
                " stack(s). " +
                (cons >= 1 ? "Restore 30 Energy (15s CD). " : "") +
                (cons >= 6 ? "Refresh Skill and remove CD." : ""),
            );
            add("PA", { name: "Feathered Flight", attElmt: "anemo", factor: fixed(450) });
            if (cons >= 6)
              add("PA", {
                name: "Flight C6 · " + used + " hits",
                attPatt: "none",
                attElmt: "anemo",
                factor: Array.from({ length: used }, () => fixed(250)),
              });
          }
          if (g && check("combat", "Gained Grand Accord in combat")) {
            const ready = field("resetTime", "Seconds out of combat since last trigger · 5 if ready", 5, 5) === 5;
            note(ready ? "Xiao restores 50 Energy." : "Leave combat for at least 5s to restore Energy again.");
          }
          break;
        }
        case "Xianyun": {
          replace(3);
          const pinions = asc >= 1 ? field("pinions", "Storm Pinion gains · 20s", 4) : 0;
          const pins = Math.min(
            4,
            pinions +
              (cons >= 1
                ? field("morePins", "Additional C1 triggers · 0.5s CD", pinions, pinions)
                : 0),
          );
          if (pins) {
            bonus("PA", 2 + 2 * pins, "cRate_");
            bonus("PA", 24 + 4 * pins, "cDmg_");
          }
          replace(0);
          if (asc >= 4 && !off) {
            const quills = field("quills", "Plunge Quills used · 0.4s", 2);
            const refund = cons >= 4 ? field("refund", "C4 refunds this Burst", 2) : 0;
            if (quills) {
              const atk = self
                ? () => total("atk")
                : field("craneAtk", "Xianyun current ATK", Number.MAX_SAFE_INTEGER);
              // One bonus per shockwave target, including a two-target plunge.
              const flat = () => Math.min(9000, 2 * resolve(atk)) * (cons >= 2 ? 2 : 1);
              bonus("PA", flat, "flat", "Plunge Quill");
              // The mid-air collision is not a plunge shockwave.
              change("PA", (i) => (i.name === "Plunge DMG" ? { ...i, id: "id.75" } : i));
              if (list.PA.some((i) => i.id === "id.75"))
                bonus("id.75", () => -flat(), "flat", "Collision exclusion");
            }
            note(
              "One bonus per target. Quills spent this plunge: " +
                (quills + (quills === 2 ? 1 : 0)) +
                ". Refunded this Burst: " +
                refund +
                ". " +
                (quills === 2 ? "Extra Anemo hit has no verified multiplier." : ""),
            );
          }
          if (a) {
            note("Stars Gather at Dusk lasts 4s longer.");
            if (
              !self &&
              cons >= 2 &&
              enlightened &&
              check("cloud", "Xianyun Skill used within 15s")
            )
              attr("atk_", 50);
            if (cons >= 6 && check("craneDef", "C6 DEF reduction active · 16s")) reduce("def", 30);
            if (g && check("craneRes", "Starwicker hit within 4.5s")) {
              const element = off
                ? ELEMENT_TYPES[
                    field("activeVision", "Active member element", ELEMENT_TYPES.length - 1, 0, 0, [
                      ...ELEMENT_TYPES,
                    ])
                  ]
                : main.data.vision;
              reduce(element, 40);
            }
          }
          break;
        }
        case "Keqing": {
          if (self) {
            if (asc >= 1 && active(0)) infusion = "electro";
            if (cons < 1) list.ES = list.ES.filter((i) => !i.name.includes("(C1)"));
            if (asc >= 4 && active(1)) attr("em", 80);
            if (cons >= 6) attr("cDmg_", 12 * Math.min(4, stacks(3)));
            if (cons >= 2)
              note(
                "C2 · Normal/Charged hit on Electro target generates a particle (5s CD). First Burst strike can also apply or consume Thunderbrand.",
              );
            if (g) {
              original(["NA", "CA"], 1.5);
              original(skills, 1.25);
            }
            if (a) {
              const scar = check(
                "scar",
                "Thunderbrand applied · Skill or unmarked Burst strike, 10s",
              );
              if (scar && cons >= 1) attr("electro", 30);
              if (
                scar &&
                field("slash", "Consume Thunderbrand", cons >= 2 ? 3 : 2, 0, 0, [
                  "No",
                  "Charged Attack",
                  "Burst finisher",
                  ...(cons >= 2 ? ["Burst first hit"] : []),
                ])
              ) {
                add("ES", {
                  name: "Sublime Starslash",
                  factor: fixed(280),
                  originalMult: g ? 1.25 : 1,
                });
                note("Charged consumption costs 20 stamina instead of 25.");
              }
            }
          }
          if (
            (self || (a && enlightened)) &&
            cons >= 4 &&
            check("scarHit", "Off-field hit on Thunderbrand target within 10s")
          ) {
            if (self) bonus(["NA", "CA"], 20);
            if (a && enlightened) bonus(skills, 20);
          }
          break;
        }
        case "Hu Tao": {
          replace(1, 2, 5);
          const papilio = self ? !!active(0) : check("papilio", "Paramita Papilio active");
          if (self && papilio) infusion = "pyro";
          if (asc >= 1 && (papilio ? enlightened : check("after", "Paramita ended within 8s")))
            attr("cRate_", 12);
          if (cons >= 4 && check("bloodKill", "Defeated Blood Blossom target within 15s"))
            attr("cRate_", 12);
          if (!self) break;
          const oneHP = cons >= 6 && check("oneHP", "Exactly 1 HP");
          const hp = oneHP ? 0 : field("taoHP", "Current HP %", 100, 100);
          if (asc >= 4)
            attr(
              "pyro",
              hp <= 50 || check("linger", "Healed above 50% within 8s") ? 44 : hp <= 75 ? 33 : 0,
            );
          const single = a && check("single", "Burst hits one enemy");
          if (single) change("EB", (i) => (i.type === "other" ? { ...i, id: "id.74" } : i));
          if (single) bonus("id.74", 100, "baseMult_");
          if (cons >= 4) bonus("EB", () => 4.5 * total("atk"), "flat");
          if (g) attr("cDmg_", 40);
          if (oneHP && !a) {
            replace(4);
            attr("cRate_", 100);
          }
          if (!a) break;
          if (cons >= 6) {
            replace(4);
            note("C6 threshold trigger has a 30s CD. A lethal hit restores 40% Max HP (60s CD).");
            if (oneHP || check("taoC6", "C6 active · 10s after HP trigger or lethal hit", hp < 50)) {
              attr("cRate_", 100);
              attr("cDmg_", () => Math.min(150, Math.max(0, total("cRate_") - 100) * 1.5));
            }
          }
          if (papilio) {
            original(["NA"], 1.5);
            original(["CA"], 1.05);
            if (cons >= 1) {
              bonus(["NA", "CA"], 20);
              const used = field("charges", "Charged attacks this stance", 3);
              const umbra =
                used < 3 ? field("umbra", "Umbra from Normal Attacks · consume all on CA", 3) : 0;
              if (umbra) bonus("CA", () => total("atk") * [0, 0.3, 0.6, 4][umbra], "flat");
            }
            if (cons >= 2 && check("blossom", "Blood Blossom applied · Normals also mark")) {
              bonus("NA", () => 0.03 * total("hp"), "flat");
              bonus("CA", () => 0.0333 * total("hp"), "flat");
            }
          }
          break;
        }
        case "Ganyu": {
          replace(1, 2);
          const inside = check("shower", "Inside Celestial Shower");
          if (inside && asc >= 4) {
            attr("cryo", 20);
            if (enlightened) elemental(20);
          }
          if (cons >= 4 && check("ganyuC4", "C4 target inside Burst or left within 3s"))
            bonus("all", 5 + 15 * field("showerTicks", "C4 intervals · 3s", 3));
          if (!self) break;
          if (g) attr("cDmg_", 40);
          if (cryo === 1)
            change("EB", (i) => ({
              ...i,
              name: "Solo Cryo shard",
              factor: { root: tables.solo[0], levels: tables.solo },
            }));
          else bonus("EB", main.finalTalentLv("EB") * field("shardTicks", "Multiple Cryo · elapsed 3s intervals", 5));
          const first = a && cons >= 6 && check("frost", "First Frostflake after Skill · 30s");
          const lotus = a && cryo === 1 && check("lotus", "Consume Ice Lotus on Frostflake Arrow");
          const codex =
            a && cryo > 1
              ? field(
                  "codex",
                  "Sagefrost Codex · one per Skill, spend one on hit",
                  cons >= 2 ? 3 : 2,
                )
              : 0;
          if (a) note("Trail of the Qilin gains one charge.");
          if (a && cons >= 2 && check("discern", "Skill used within 10s")) attr("atk_", 50);
          const bloom = list.CA.find((i) => i.name === "Frostflake Arrow Bloom")!;
          change("CA", (i) =>
            i === bloom ? { ...i, id: "id.74", originalMult: lotus ? 4 : 1 } : i,
          );
          if (codex)
            add("CA", {
              ...bloom,
              name: "Sagefrost Codex · extra Bloom",
              id: "id.74",
              originalMult: 3,
            });
          if (active(0) && asc >= 1) bonus("id.74", 20, "cRate_");
          if (inside && cons >= 1) bonus("id.74", 60);
          if (first) bonus(["id.0", "id.74"], 100, "cDmg_");
          break;
        }
        case "Shenhe": {
          replace(2);
          if (asc >= 4 && check("seal", "Spirit Communion · Tap 10s / Hold 15s"))
            bonus(all, a && cons >= 2 ? 80 : 35);
          if (a && cons >= 6 && active(0)) {
            bonus(["NA.cryo", "CA.cryo", "PA.cryo", "ES.cryo", "EB.cryo"], 80, "cDmg_");
            if (enlightened)
              bonus(["NA.hydro", "CA.hydro", "PA.hydro", "ES.hydro", "EB.hydro"], 80, "cDmg_");
          }
          if (a && enlightened && active(0)) {
            late.push(() => {
              const value =
                main.attkBonusCtrl.records
                  .get("ES.cryo")
                  ?.find((b) => b.label.includes(self ? "Self / Elemental Skill" : "Shenhe"))
                  ?.value ?? 0;
              for (const toType of ["NA.hydro", "CA.hydro", "PA.hydro", "ES.hydro", "EB.hydro"] as const)
                main.attkBonusCtrl.add({
                  toType,
                  toKey: "flat",
                  value,
                  label: "Shenhe · Hydro Quill",
                });
            });
          }
          if (cons >= 1) note("Shenhe C1 adds 2 Tap or 3 Hold quill triggers.");
          if (self && g) attr("atk_", 50);
          if (self && cons >= 4 && stacks(4) >= 10) bonus("ES", 100, "cRate_");
          break;
        }
        case "Chongyun": {
          if (self && cons < 1) list.NA = list.NA.filter((i) => !i.name.includes("(C1)"));
          if (!self || !a) break;
          if (cons >= 6 && check("bladeCrit", "Skill or Burst used within 12s")) attr("cDmg_", 60);
          if (g) bonus("ES", 100);
          if (check("condensed", "Chongyun inside his Skill field")) {
            if (asc >= 4)
              add("ES", {
                ...list.ES[0],
                name: "Spirit Blade · NA/CA hit (3s)",
                originalMult: 0.4,
              });
          }
          break;
        }
        case "Yanfei": {
          if (self && cons < 6) list.CA = list.CA.filter((i) => !i.name.startsWith("4-Seal"));
          if (!self || !a) break;
          if (g) attr("pyro", 30);
          const verdict = check("verdict", "Sealed Verdict · next CA after max seals");
          if (cons >= 6) note("At zero seals, Normal hit or Brilliance grants an extra seal.");
          change("CA", (i) => {
            if (i.name.includes("Extra Hit")) return i;
            const seals = parseInt(i.name) || 0;
            const id = `id.${74 + seals}` as const;
            if (cons >= 6) bonus(id, seals * 5, "cRate_");
            if (verdict) bonus(id, 20);
            return { ...i, id, originalMult: 2.4 };
          });
          break;
        }
      }
    }
  }
  return {
    available,
    enabled,
    fields,
    hints,
    notes: hints.map((h) => h.text),
    list,
    infusion,
    replaces: (who: string, id: number) => replaced.has(who + id),
    applyStats: () => stats.forEach((fn) => fn()),
    applyLate: () => late.forEach((fn) => fn()),
    applyDebuffs: () => penalties.forEach((fn) => fn()),
  };
}
