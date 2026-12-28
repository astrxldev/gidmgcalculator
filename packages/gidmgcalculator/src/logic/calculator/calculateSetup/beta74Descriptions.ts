import snapshot from "@/data/beta74-details.json";

const foresight = (stat: string) =>
  `Each White Stone can grant a random buff. Enter the stacks rolled for ${stat}. Each grants 5% (7.5% at C6), up to 4 stacks or 6 with Accord. Grand Accord shares 60% of the bonus with another on-field Enlightened ally.`;

const descriptions = {
  enabled:
    "Preview unofficial 7.4 V3 talents and equipment. Select each completed quest below to unlock that character’s Enlightenment effects.",
  off: "Treat the calculated character as off-field. This changes which attacks use Cleansing and whether active-character buffs apply.",
  accord:
    "Two different Enlightened party members must cover Profound Yin and Radiant Yang. Enable their Accord talent effects together.",
  grand:
    "After Yin and Yang use a Skill or Burst within 8s of each other, enable Grand Accord for 30s. It can trigger every 18s.",
  sojourn:
    "When the wearer’s Skill or Burst hits, nearby Enlightened allies gain 30% All Elemental DMG for 10s. Works off-field. Multiple copies do not stack.",
  melody: "Using a Skill or Burst grants 20–40% ATK for 20s, depending on refinement.",
  cadence:
    "A party member’s Normal, Charged or Plunging hit grants 20–48% All Elemental DMG for 4s. The wielder also restores 2 Energy once every 2s.",
  geo: "Creating a shield grants Unshakeable Lodestar for 20s to the wielder and the active character. DMG caps at 28–60%. Liyue wielders increase the rate and cap by 50% and restore 14–18 Energy (18s CD).",
  lodestarCD: "At the time the shield was created, count seconds since the previous Energy restore. Use 18 for the first trigger. DMG is independent of this cooldown.",
  geoHP: "Enter the shield creator’s Max HP including buffs. Unshakeable Lodestar counts up to 40,000 HP.",
  cons: "Set this teammate’s constellation level to unlock their 7.4 effects and adjust the available controls.",
  realm:
    "Choose Creation after the Skill or Epiphany after the Burst. A Normal Attack use or Charged/Plunging hit manifests Lake Lotus (3s base CD). Creation applies Hydro. Epiphany adds Hydro damage when Enigmas manifest.",
  pingBurst:
    "A fresh Burst refreshes the realm, adds 3 Cleansing stacks and activates Preserved Panorama once unlocked.",
  manifest:
    "Count different Enigma types in the last 6s. Each grants Cleansing. All three activate Preserved Panorama. At C1, each type gives Pingmo 10% ATK.",
  repeat:
    "Count additional manifestations that still contribute Cleansing. Do not count the distinct manifestations above twice.",
  panorama:
    "For 10s, grant All Elemental DMG equal to 1.6% per 100 of Pingmo’s ATK, up to 40%. C1 also gives Pingmo 20% ATK.",
  clean:
    "Enter unexpired stacks held before the recorded gains. Cleansing lasts 20s and caps at 5. It boosts on-field Normal, Charged and Plunging hits or off-field Skill and Burst hits.",
  spent:
    "Subtract one stack for each enemy hit since the recorded gains. A remaining stack boosts the next qualifying hit once per target.",
  pingCrit: "At C6, gaining Cleansing grants 100% CRIT DMG for 3s.",
  pingInfuse:
    "At C6, the first 7 Normal hits within 8s of Burst gain Hydro infusion and extra damage equal to 500% of Pingmo’s ATK.",
  pingHits:
    "Count Normal hits already dealt in the 8s window. The C6 infusion and damage bonus end after the seventh hit.",
  pingAtk:
    "Enter Pingmo’s buffed ATK. Cleansing uses up to 2,500 ATK, or 3,000 at C1. Preserved Panorama caps at 40% All Elemental DMG.",
  pingLv:
    "Use Pingmo’s Skill level including talent bonuses. It sets the Cleansing damage added to each qualifying hit.",
  board:
    "Hits on the Game Board drop White Stones. Every 4 stones trigger a Capture. The board lasts 15s, or 21s at C1.",
  elapsed:
    "Time on the board limits hit drops and Energy triggers. C1 adds a White Stone every 3s.",
  onDrops:
    "Count White Stones from active-character hits. These hits can drop one stone every 1.5s.",
  offDrops: "Count White Stones from off-field hits. These hits can drop one stone every second.",
  qingBurst:
    "Casting the Burst on the board adds 1–4 White Stones based on talent level and can empower the next Capture.",
  qingLv:
    "Enter the Burst level including talent bonuses. Levels 1, 4, 7 and 10 grant 1, 2, 3 and 4 White Stones respectively.",
  qingEnergy:
    "At C4, count eligible stone drops at least 6s apart. Each trigger restores 5 Energy to Qingping.",
  forecast: foresight("DMG"),
  chance: foresight("CRIT Rate"),
  recharge: foresight("Energy Recharge"),
  captureStacks: "At C2, each Capture grants Qingping 25% DMG, up to 3 stacks for 75%.",
  black:
    "Dispelling a Black Stone increases Capture’s multiplier based on Skill level. Each enemy receives one Black Stone per board.",
  wake: "The first Capture after Burst deals additional damage equal to 600% of Qingping’s ATK.",
  meteor: "At C4, Zhongli gains 50% Max HP for 15s after using Planet Befall.",
  unity:
    "Near a pillar, Zhongli’s Empyrean Resonance deals 25.9% of his Max HP every 1.8s. C2 grants Zhongli and the affected character 50% DMG. C6 adds 80% CRIT DMG. Grand Accord grants Enlightened members 25% Max HP regardless of proximity.",
  pillars: "With two pillars at C1, Empyrean Resonance deals 139% of its original damage.",
  spear:
    "At C6, consuming Splendorous Heavens adds a separate hit equal to 59% of Zhongli’s Max HP, once every 3.8s.",
  resonate:
    "For 6s after a resonance hit, reduce all enemy resistances by 0.5% per 1,000 of Zhongli’s Max HP, up to 17.5%.",
  zhongHp:
    "Enter Zhongli’s buffed Max HP. Empyrean Resonance reaches its full resistance reduction at 35,000 HP.",
  ySkill: "At C1, a Skill hit grants 80 Elemental Mastery for 15s.",
  lifeline: "At C4, each enemy marked by Lifeline grants 15% Max HP for 25s, up to 60%.",
  dice: "While Yelan’s Burst is active, DMG starts at 1% and rises by 3.5 percentage points each second. Accord lets off-field characters receive 60% of the bonus.",
  diceTime: "Enter whole seconds since the Burst began. The base bonus reaches 50% after 14s.",
  barbs:
    "At C2 with Accord, each landed Barb adds 4 percentage points to both the bonus and its cap, up to 40 points.",
  exquisite:
    "Spend Breakthrough on a coordinated hit to add an Exquisite Breakthrough Barb dealing 8% of Yelan’s Max HP.",
  ticks: "At C2, each time Xiao loses HP on-field he gains 40% CRIT DMG for 15s, up to 3 stacks.",
  xiaoHits:
    "Count Plunging and Skill hits during Burst, at most once every 0.1s. Each adds 5% DMG toward the shared 25% cap.",
  xiaoHP: "At C4, damage reduction rises from 50% to 70% below half HP, and Xiao gains 100% DEF.",
  combat: "Gaining Grand Accord in combat restores 50 Energy when ready.",
  resetTime: "Enter the uninterrupted time spent out of combat before this trigger. Use 5 for the first trigger.",
  flightAtk: "At C1, gaining Feathered Fight grants 50% ATK for 10s, even if the stack is spent.",
  flight:
    "Each Skill or Burst gives a stack for 12s. An Anemo plunge impact consumes one for a 450% ATK hit. C6 spends all stacks and adds a 250% ATK hit per stack.",
  pinions:
    "Storm Pinions last 20s. With 1–4 stacks, Plunging Attacks gain 4–10% CRIT Rate and 28–40% CRIT DMG.",
  morePins:
    "Count extra C1 Pinions gained at least 0.5s apart. The combined total cannot exceed 4.",
  quills:
    "Count Quills used within 0.4s. Each target receives one plunge shockwave bonus, excluding midair collisions. Using two consumes a third Quill for an extra Anemo hit with unconfirmed scaling.",
  refund:
    "Record up to two C4 Quill refunds during this Burst. Refunds affect the usage count only.",
  craneAtk:
    "The plunge shockwave gains 200% of Xianyun’s current ATK, capped at 9,000 damage. C2 doubles this bonus. Each character can trigger it twice every 0.4s.",
  cloud:
    "With Accord and Xianyun C2, an Enlightened teammate gains 50% ATK for 15s after Xianyun uses her Skill.",
  craneDef: "Enable the C6 effect while the target’s DEF is reduced by 30% for 16s.",
  craneRes:
    "With Grand Accord, a Starwicker hit reduces resistance to the active character’s element by 40% for 4.5s.",
  activeVision:
    "Choose the on-field character’s element to determine which enemy resistance Starwicker reduces.",
  scar: "A Skill hit or Burst strike on an unmarked target applies Thunderbrand for 10s. At C1, Keqing gains 30% Electro DMG for 10s after applying the mark.",
  slash:
    "Choose the attack that spends Thunderbrand to add Sublime Starslash for 280% ATK. C2 also allows the first Burst hit to consume the mark.",
  scarHit:
    "At C4, an off-field hit on a marked target grants Keqing 20% Normal and Charged Attack DMG for 10s. Accord also grants Enlightened allies 20% Skill and Burst DMG.",
  papilio:
    "While Hu Tao’s stance is active, Enlightened party members can receive her 12% CRIT Rate bonus.",
  after: "For 8s after Paramita Papilio ends, apply the 12% CRIT Rate bonus.",
  bloodKill: "At C4, defeating a marked enemy grants 12% CRIT Rate for 15s.",
  oneHP: "At exactly 1 HP, automatically trigger Butterfly’s Embrace.",
  taoHP: "At or below 75% HP, Hu Tao gains 33% Pyro DMG. At or below 50%, this increases to 44%.",
  linger: "Keep the 44% Pyro DMG bonus for 8s after healing above half HP.",
  single: "When Spirit Soother hits just one enemy, double its healing.",
  taoC6:
    "For 10s after triggering C6, gain 100% CRIT Rate. Each point over 100% converts to 1.5% CRIT DMG, up to 150%.",
  charges:
    "Enter Charged Attacks already used during Paramita Papilio. Only the first three can spend Umbra.",
  umbra:
    "The next Charged Attack consumes all Umbra stacks. At 1, 2 or 3 stacks, add 30%, 60% or 400% of ATK respectively.",
  blossom:
    "At C2, marked targets take an extra 3% of Hu Tao’s current Max HP on Normal hits and 3.33% on Charged hits.",
  shower:
    "Inside Celestial Shower, gain 20% Cryo DMG. Enlightened characters also gain 20% All Elemental DMG. At C1, Frostflake Blooms gain 60% DMG.",
  ganyuC4:
    "Targets inside Celestial Shower take 5% more damage initially, rising to 50%. The effect lasts 3s after they leave.",
  showerTicks: "Each full 3s interval adds 15 percentage points to C4, up to 3 intervals.",
  shardTicks: "With another Cryo teammate, each 3s interval adds 1% Burst DMG per Burst level, up to five intervals.",
  frost: "At C6, the first Frostflake Arrow and Bloom within 30s after Skill gain 100% CRIT DMG.",
  lotus:
    "When Ganyu is the only Cryo member, spend the Ice Lotus to quadruple the Frostflake Bloom’s original damage.",
  codex:
    "Gain one Codex per Skill. Spending one on hit adds a separate Bloom at three times its original damage.",
  discern: "With Accord at C2, Ganyu gains 50% ATK for 10s after using her Skill.",
  seal: "Shenhe grants 35% Normal, Charged, Plunging, Skill and Burst DMG for 10s on tap or 15s on hold. C2 with Accord raises the bonus to 80%.",
  bladeCrit: "At C6, using a Skill or Burst grants Chongyun 60% CRIT DMG for 12s.",
  condensed:
    "Inside the field, Normal and Charged hits can trigger a Spirit Blade at 40% of Skill damage every 3s. Grand Accord adds 100% Skill DMG even outside the field.",
  verdict: "After reaching maximum Scarlet Seals, Yanfei’s next Charged Attack gains 20% DMG.",
};

type OwnerField = "quest" | "cons" | "melody" | "cadence" | "geo" | "geoHP" | "lodestarCD";
export type BetaFieldKey = keyof typeof descriptions | `${OwnerField}${number}`;

export function describeBetaField(key: BetaFieldKey, title: string) {
  if (key.startsWith("quest")) {
    const character = snapshot[title as keyof typeof snapshot];
    return character.passiveTalents[3].description;
  }
  return descriptions[key.replace(/\d+$/, "") as keyof typeof descriptions];
}
