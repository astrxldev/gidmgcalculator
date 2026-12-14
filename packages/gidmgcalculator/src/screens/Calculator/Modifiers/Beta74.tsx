import { describeBetaField } from "@/logic/calculator/calculateSetup/beta74Descriptions";
import { GenshinModifierView } from "@/components/GenshinModifierView";
import type { ModifierSection } from "@/logic/calculator/calculateSetup/beta74";
import { useShallowCalcStore } from "@Store/calculator";
import { selectSetup } from "@Store/calculator/selectors";
import { updateElementalEvent } from "@Store/calculator/actions";
import { beta74 } from "@/logic/calculator/calculateSetup/beta74";

import type { CalcSetup } from "@/logic/calculator";

function activeEffects({ main, target }: CalcSetup) {
  const rows = new Set<string>();
  function add(label: string, title: string, value: number, suffix = "%") {
    if (label.startsWith("7.4 · ") && value > 0)
      rows.add(label.slice(6) + " · " + title + " " + Number(value.toFixed(2)) + suffix);
  }
  const stats = {
    atk_: "ATK",
    def_: "DEF",
    hp_: "HP",
    cRate_: "CRIT Rate",
    cDmg_: "CRIT DMG",
    er_: "ER",
    em: "EM",
    shieldS_: "Shield strength",
    anemo: "All Elemental DMG",
    pyro: "Pyro DMG",
    cryo: "Cryo DMG",
    electro: "Electro DMG",
  } as const;
  for (const k of Object.keys(stats) as (keyof typeof stats)[]) {
    for (const { label, value } of main.attrCtrl.logsOf(k)) {
      if (
        ["pyro", "cryo", "electro"].includes(k) &&
        main.attrCtrl.logsOf("anemo").some((x) => x.value === value && x.label === label)
      )
        continue;
      add(label, stats[k], value, k === "em" ? "" : "%");
    }
  }
  for (const [path, records] of main.attkBonusCtrl.records) {
    for (const { label, toKey, value } of records) {
      const labels: Record<string, string> = {
        flat: "flat damage",
        pct_: "DMG",
        mult_: "talent MV",
        cRate_: "CRIT Rate",
        cDmg_: "CRIT DMG",
        baseMult_: "base multiplier",
      };
      const key = labels[toKey];
      if (key)
        add(
          label,
          (path.startsWith("id.") ? "Specific hit" : path === "all" ? "All" : path) + " " + key,
          value,
          toKey === "flat" ? "" : "%",
        );
    }
  }
  for (const k of [
    "def",
    "phys",
    "geo",
    "cryo",
    "anemo",
    "electro",
    "dendro",
    "pyro",
    "hydro",
  ] as const) {
    for (const { label, value } of target.resistReduction(k).logs)
      add(
        label,
        k === "def"
          ? "DEF reduction"
          : label.includes("Zhongli")
            ? "All RES reduction"
            : k + " RES reduction",
        value,
      );
  }
  return [...rows];
}

function useOverlay() {
  const setup = useShallowCalcStore((state) => selectSetup(state));
  return { setup, overlay: beta74(setup) };
}

export function useBetaSection(section: ModifierSection) {
  const { overlay } = useOverlay();
  return (
    overlay.fields.some((f) => f.section === section) ||
    overlay.hints.some((h) => h.section === section)
  );
}

export function BetaModifiers({ section }: { section: ModifierSection }) {
  const { setup, overlay } = useOverlay();
  const fields = overlay.fields.filter((f) => f.section === section);
  const hints = overlay.hints.filter((h) => h.section === section);
  const effects = section === "team" && overlay.enabled ? activeEffects(setup) : [];
  if (!fields.length && !hints.length && !effects.length) return null;
  function update(key: string, value: number) {
    // Older saves with a qualified party implicitly enabled Accord. Preserve their current state.
    const accord = overlay.fields.find((f) => f.key === "accord")?.value ?? 0;
    updateElementalEvent({ beta74: { accord, ...setup.elmtEvent.beta74, [key]: value } });
  }
  return (
    <div className="flex flex-col gap-3">
      {fields.map(({ key, label, value, max, min, choices, group }, i) => {
        const [title, ...details] = label.split(" · ");
        const showOwner = section === "teammates" || section === "weapon";
        const description = (
          <span className="whitespace-pre-line">
            {key.startsWith("quest") && (
              <strong>
                {details[0]}
                {"\n"}
              </strong>
            )}
            {describeBetaField(key, title)}
          </span>
        );
        const set = (n: number) => update(key, Math.min(max ?? 1, Math.max(min, n)));
        return (
          <div key={key}>
            {showOwner && fields[i - 1]?.group !== group && (
              <p className="mb-2 text-center font-bold uppercase">{group}</p>
            )}
            {max === undefined ? (
              <GenshinModifierView
                mutable
                checked={!!value}
                heading={
                  key === "enabled"
                    ? "7.4 Beta rules"
                    : key.startsWith("quest")
                      ? title + " · Quest complete"
                      : title
                }
                description={description}
                onToggle={() => set(value ? 0 : 1)}
              />
            ) : (
              <GenshinModifierView
                mutable
                headingVariant="custom"
                heading={label}
                description={description}
                inputs={[value]}
                inputConfigs={[
                  choices
                    ? { type: "SELECT", label: "State", options: choices }
                    : { type: "TEXT", label: min ? "Level" : "Value", max },
                ]}
                onChangeText={set}
                onSelectOption={set}
              />
            )}
          </div>
        );
      })}
      {hints.map(({ text, group }) => (
        <p key={group + text} className="text-sm text-muted-foreground">
          {text}
        </p>
      ))}
      {effects.length > 0 && (
        <div className="text-sm">
          <strong>Applied bonuses and reductions</strong>
          {effects.map((row) => (
            <p key={row}>{row}</p>
          ))}
        </div>
      )}
    </div>
  );
}
