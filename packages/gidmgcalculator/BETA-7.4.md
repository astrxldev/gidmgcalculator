# Liyue 7.4 V3

Retrieved 2026-12-28 against V2 commit `7321f204`. [Supplied change list](https://file.gunshiz.top/7rp61e1I) cross-checked with Lunaris 7.3.52 under `/data/7.3.52/{chs,en}/char/{gameId}.json`. Chinese descriptions agree with the supplied values where English text still shows V2, including Shenhe C2 and Qingping's Foresight.

- Accord still uses two distinct quest-unlocked characters covering Yin and Yang. Grand Accord timing stays manual. Xianyun and Yelan have no other changes.
- [Pingmo](https://api.lunaris.moe/data/7.3.52/en/char/10000142.json) uses Normal Attack initiation for Lotus and hits for Cleansing. The off-field coefficient rises from 32.4% to 48.64% at Lv1. The existing Skill progression gives 87.552% at Lv10 and matches all 15 displayed values after rounding. The 2,500 ATK limit remains 3,000 at C1. C2 changes ×1.5 to ×1.6 and shares both Baneward effects. C6 changes 360% to 500%.
- Shenhe's seal changes 15/60% to 35/80% (C0/C2 with Accord). Grand Accord ATK rises from 30% to 50% and C6 Quill CRIT DMG from 70% to 80%.
- Hu Tao includes both HP boundaries and has a separate 1 HP trigger. Normal/Charged original scaling changes from 175/110% to 150/105%. C1 gives 20% instead of 33%, with 3 stacks worth 400% ATK instead of 4 worth 500%.
- Keqing's Grand Accord Normal/Charged multiplier rises from 115% to 150%, C1 from 15% to 30%, and C6 CRIT DMG from 6% to 12%. The C4 control records a previous off-field hit on Thunderbrand, so the mark can expire while the bonus persists.
- Ganyu's solo/extra Blooms change from 300/200% to 400/300%. C6 CRIT DMG rises from 60% to 100%. The existing field control gates the elemental bonus.
- Zhongli adds 49/59/69% Max HP to Burst for 1/2/3 other Liyue members. Resonance reduction doubles to 0.5% per 1,000 HP and caps at 17.5%. Grand Accord replaces 25% Shield Strength with 25% Max HP. C1 changes ×1.3 to ×1.39. Lithic Unity grants C2 DMG once and C6 adds 80% CRIT DMG.
- Xiao's Skill changes ×1.5 to ×1.8. C1 adds 50% ATK for 10s, C2 changes 25% to 40% per loss, C6 changes 180% to 250% per stack. Energy resets after 5s out of combat.
- Qingping rolls 5% instead of 4%, sharing 60% instead of 75% with the active Enlightened ally per the supplied scope. Four stones enable a Skill hit. Wake-Up Call rises from 444% to 600%. Yanfei retains the existing hit-specific 20% DMG bonus. Chongyun's field gates only the Spirit Blade.
- [Goldbound Pact](https://api.lunaris.moe/data/7.3.52/en/weapon/13519.json) uses 0.7/0.9/1.1/1.3/1.5% per 1,000 HP up to 40,000 HP. Both languages restrict ×1.5 and 14–18 Energy (18s CD) to Liyue wielders.

The calculator previews a hit. Enter the selected character's remaining stacks, rolled buffs, previous triggers and teammates' final stats manually. Energy, cooldowns, defensive effects and construct creation are shown as per-event information.

## Historical 7.4 V2

Retrieved 2026-12-21. Baseline 459d6964 (7.3.50). V2 uses [Lunaris 7.3.51](https://api.lunaris.moe/data/version.json), comparing /data/7.3.51/{chs,en}/char/{gameId}.json for the twelve characters below. The two English polearm records, base stats and existing skill parameters are unchanged. Older notes below refer only to V0.

- Grand Accord requires opposite characters to cast within 8s. The manual switch still represents the 30s window with an 18s cooldown.
- Ganyu gains 40% CRIT DMG under Grand Accord. C6 requires Accord. With multiple Cryo characters each 3s interval now adds 1–15 percentage points by final Burst level instead of a fixed 10.
- Hu Tao C2 uses current Max HP, changing Normal/Charged scaling from 3.33/3% to 3/3.33%. Saved markHp is ignored. C4 adds 450% ATK directly to Burst instead of a separate hit. Single-target healing requires Accord.
- Chinese text clarifies Xiao C2 counts on-field HP loss, Shenhe C6 grants 70% CRIT DMG on Quill triggers with Accord, and Pingmo C1 caps the ATK input at 3,000. Quill availability remains manual. Xianyun can trigger twice per 0.4s. The extra hit has no verified multiplier.
- Pingmo and Qingping have revised talent labels. Capture, White Stone counts and Cleansing values are unchanged.

## Historical 7.4 V0

Unofficial snapshot retrieved 2026-12-13 against gaming-tools 85b0c09826936f08c20c180004b54190d24dd2a3. Subject to change.

In Calculator → Buffs → Team Bonus, enable the overlay for released rosters. It is automatically present for the two new units and polearms. Existing character entries are unchanged. DB setups carry the optional beta74 map in elmtEvent. V5 URLs append one optional field to the elemental event. Absent fields preserve released calculations.

## Sources

Discord channel 943477052949032960, reports.txt (December 13 classification 1581601436767092828, detailed jsm reports at 11:24–11:25 UTC, weapon reports 1581590035214376993 and 1581589980550271007, Sojourn 1581554373664837663), Pingmo-1.jpg through Pingmo-4.jpg and Qingping-1.png through Qingping-4.png. The detailed kit and the provider data take precedence over earlier rumors.

Gachabase identified these English beta pages as **7.3.50**, the internal revision matching the supplied 7.4 V0 screens. The links follow the live beta. The identifiers below are the retrieved DTO hashes. Cross-check the pinned [Lunaris character list](https://api.lunaris.moe/data/7.3.50/charlist.json), [weapon list](https://api.lunaris.moe/data/7.3.50/weaponlist.json), [Pingmo](https://api.lunaris.moe/data/7.3.50/en/char/10000142.json), [Qingping](https://api.lunaris.moe/data/7.3.50/en/char/10000144.json) and [Xiao](https://api.lunaris.moe/data/7.3.50/en/char/10000026.json).

| Page | DTO hash | Revision details |
| --- | --- | --- |
| [Pingmo](https://gi.gachabase.net/characters/10000142/pingmo/beta?lang=en) · 132 | f70cb7ebbbc83d17d028f73c9245285b | Skill params 3/4 at Lv10 give 131.328/58.32% ATK. Apply once per qualifying hit. C1 interpreted as increasing the ATK input limit from 2500 to 3000. |
| [Qingping](https://gi.gachabase.net/characters/10000144/qingping/beta?lang=en) · 133 | 57e9fb0cd3200f8f72b7fc82915bd4aa | Capture uses Invigorate (216% at Lv10). Black Stone adds 403.2% MV. Wake-Up Call adds 444% ATK. Burst param 2 drops 1–4 stones depending on level. |
| [Pingmo polearm](https://gi.gachabase.net/weapons/13518/weapon-polearm/beta?lang=en) · 257 | b7311caf75220579772895c57b456698 | R1–5 ATK 20/25/30/35/40%, elemental 20/27/34/41/48%. |
| [Zhongli polearm](https://gi.gachabase.net/weapons/13519/weapon-polearm/beta?lang=en) · 258 | d8ef31a0bf8ad32b4ed733b3c23acb22 | Curve 1305, 2301. R1–5 HP 16/20/24/28/32%. Geo Contract cap 28/35/42/49/56% before Liyue amplification. Both weapon names currently read Weapon: Polearm. |
| [Zhongli](https://gi.gachabase.net/characters/10000030/zhongli/beta?lang=en) | ff8e13fe1dce69755da3955d7a2880e7 | Resonance and spear are separate Geo hits without a confirmed talent damage tag. The report places the extra charge in base while provider text mentions it at C1. |
| [Yelan](https://gi.gachabase.net/characters/10000060/yelan/beta?lang=en) | 9488bdf72e84a0f1b81fdec357ead161 | 5s → 4s, C4 10/40% → 15/60%. C2 adds up to 40 points to both bonus and cap. |
| [Xiao](https://gi.gachabase.net/characters/10000026/xiao/beta?lang=en) | 0ae5d11e1b91dc2d902ba96db6b95b45 | A1 shares 25% cap. Ground impact ×1.2. Feathered Flight is a separate plunge hit per provider. C6 additional hits have no verified talent tag. |
| [Xianyun](https://gi.gachabase.net/characters/10000093/xianyun/beta?lang=en) | a22de90b2e73a3a02f3304a335f90030 | One quill bonus per target. Extra Anemo hit coefficient unknown. Reports cite Starwicker for C6, provider cites Driftcloud Waves. Use manual DEF window. |
| [Keqing](https://gi.gachabase.net/characters/10000042/keqing/beta?lang=en) | 78b106d958445375e20238a8d848ee99 | Storm Scar also called Thunderbrand. C4 Accord Skill/Burst extension includes Enlightened allies. |
| [Hu Tao](https://gi.gachabase.net/characters/10000046/hu-tao/beta?lang=en) | 63c641100f2b623c3acbbcbbfd5c77e7 | A4 33% → 44/33%. C2 NA/CA use 3.33/3% snapshot HP in provider order. C4 separate AoE. C6 uses report ratio 1:1.5 and provider 150% cap. Manual proc handles conflicting threshold text. |
| [Ganyu](https://gi.gachabase.net/characters/10000037/ganyu/beta?lang=en) | 533f6288e56367459c95c9cada349922 | Burst param 5 gives 758.88% solo at Lv10. C4 +5 per interval → +15. C6 uses report base placement, provider marks it Accord. |
| [Shenhe](https://gi.gachabase.net/characters/10000063/shenhe/beta?lang=en) | d0e4b3ccb8263228800d6f4102cf424a | Hydro quills, unified seal, C1 quota, C2 seal enhancement and C4 CRIT. |
| [Chongyun](https://gi.gachabase.net/characters/10000036/chongyun/beta?lang=en) | dd6bf8005764e5e6dae08295088299cf | Field blade, C6 CRIT DMG and Grand Accord Skill bonus. |
| [Yanfei](https://gi.gachabase.net/characters/10000048/yanfei/beta?lang=en) | 8cab0be84e0257504bc55284a3463e95 | Liyue Passive Contract interpreted as Accord. Charged ×2.4, Sealed Verdict and C6 seals. |

## Scope

The calculator previews individual hits. Enter current teammate stats including buffs. Teammates assume unlocked ascension passives. Select each quest separately. Tooltip 11420001 requires Yin and Yang. One dual unit alone remains unverified. Tooltip 11420002 leaves the skill/burst interval as Xs, so Grand Accord is manual. No automatic rotations, enemy movement, aura application, random Foresight rolls, resource timeline, cooldown simulation or DPS. Energy, defensive and non-damage events are shown as per-trigger values or notes. Independent attacks use the selected reaction scenario. Unchanged released rows keep the original calculator scaling. Full new unit coefficients use parameters from levels 1–15 multiplied by 100 for percentage fields. Sojourn retains set 57 and the original two static bonuses.

## Character detail comparison on 2026-12-14

REA opened the 12 character pages on each of Gachabase, Lunaris and Nanoka. Gachabase still listed 7.3.50 and all 12 character DTO hashes matched the table above. Nanoka also served 7.3.50. No V1 was confirmed.

The calculator uses the English Lunaris 7.3.50 character records for the beta detail view. The source URL for each ID is `https://api.lunaris.moe/data/7.3.50/en/char/{id}.json`. The comparison used the embedded English character JSON from `https://gi.nanoka.cc/character/{id}/`. Differences below include wording and flavor text after removing color tags, links and whitespace. A difference does not necessarily indicate a mechanical change.

| Character | Attribute rows | Text differing from Nanoka |
| --- | ---: | --- |
| Xiao | 17 | None |
| Zhongli | 21 | Skill, C1, C2, C4, C6 |
| Chongyun | 17 | C6 |
| Ganyu | 20 | Burst, A4, C1, C2, C4, C6 |
| Keqing | 18 | Normal, A4, C1, C2, C4, C6 |
| Hu Tao | 23 | Burst, A1, A4, C1, C2, C4, C6 |
| Yanfei | 17 | C6 |
| Yelan | 17 | Normal, A4, C1, C2, C4, C6 |
| Shenhe | 22 | Skill, A4, C1, C2, C4 |
| Xianyun | 18 | A1, A4, C1, C2, C4, C6 |
| Pingmo | 23 | Skill and Burst flavor text |
| Qingping | 18 | Skill and Burst flavor text |

For example, Ganyu C4 gains 15 percentage points every 3s up to 50% in Lunaris and Gachabase. Nanoka's embedded record gives 5 points up to 25%. The beta view follows Lunaris and Gachabase here.

`src/data/beta74-details.json` stores the three active talents, four passives and six constellations per character. Attribute rows use the displayed values from levels 1–15, with identical values stored once. `src/data/beta74-terms.json` contains the eight linked definitions. Grand Accord still has an unspecified interval. These files supply the detail panels only. The damage engine retains its original precision and assumptions.

## 7.3 release check on 2026-12-14

Compared Lunaris English 7.2.54 with 7.3.0 for [Anastasya](https://api.lunaris.moe/data/7.3.0/en/char/10000149.json) and [Danica](https://api.lunaris.moe/data/7.3.0/en/char/10000147.json). Anastasya C2 Honor now grants 130% of original damage for 15s, up from 125%. The additive entry for original damage changed from 25 to 30 percentage points. Talent tables stayed the same. Both characters now have the full release descriptions, four passives and level 1–15 attribute tables.

[Silverdawn](https://api.lunaris.moe/data/7.3.0/en/weapon/15517.json), [Torrents of Spring](https://api.lunaris.moe/data/7.3.0/en/weapon/12517.json) and [Blazing Lionfang](https://api.lunaris.moe/data/7.3.0/en/weapon/12438.json) retain their original calculator IDs and refinement scaling. Their passive descriptions use the released R1–5 text. The two characters and three weapons no longer carry beta badges.
