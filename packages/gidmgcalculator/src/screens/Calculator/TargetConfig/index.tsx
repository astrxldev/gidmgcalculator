import { useRef } from "react";
import { ExternalLinkIcon } from "lucide-react";
import { Array_ } from "ron-utils";
import { InputNumber, Modal, VersatileSelect } from "@/components/domain";
import { MAX_TARGET_LEVEL } from "@/constants/config";
import { ATTACK_ELEMENTS } from "@/constants/global";
import { useTranslation } from "@/hooks";
import { Target } from "@/models";
import type { AppMonster } from "@/types";
import { useCalcStore } from "@Store/calculator";
import { setTarget } from "@Store/calculator/actions";
import { updateUI, useUIStore } from "@Store/ui";

import { ComboBox } from "./ComboBox";
import { InputControl } from "./InputControl";

function TargetConfigCore() {
  const { t } = useTranslation();
  const target = useCalcStore((state) => state.target);
  const custom = useRef<Target | null>(null);
  const monster = target.data;
  const variantTypes = monster.variant?.types;
  const inputConfigs = monster.inputConfigs ? Array_.toArray(monster.inputConfigs) : [];

  const handleChangeTarget = (next: AppMonster) => {
    if (target.code === 0) custom.current = target;
    const level = target.level;
    setTarget(
      next.code === 0 && custom.current
        ? custom.current.update({ level })
        : Target.create(next, { level }),
    );
  };

  return (
    <div className="flex flex-col gap-4 tabular-nums">
      <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-3">
        <div className="grid min-w-0 gap-1.5">
          <span className="font-medium">Enemy</span>
          <ComboBox target={monster} onSelectMonster={handleChangeTarget} />
        </div>
        <label className="grid gap-1.5 font-medium">
          Level
          <InputNumber
            className="max-sm:h-11"
            value={target.level}
            max={MAX_TARGET_LEVEL}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(level) => setTarget(target.update({ level }))}
          />
        </label>
      </div>

      {variantTypes?.length && target.variantType ? (
        <label className="flex items-center justify-between gap-3">
          Variant
          <VersatileSelect
            className="max-w-2/3 capitalize max-sm:min-h-11"
            options={variantTypes.map((type) =>
              typeof type === "string" ? { label: t(`${type}_attElmt`), value: type } : type,
            )}
            value={target.variantType}
            onChange={(variantType) => setTarget(target.update({ variantType }))}
          />
        </label>
      ) : null}

      {inputConfigs.map((config, index) => (
        <InputControl
          key={config.label}
          config={config}
          input={target.inputs?.[index] ?? 0}
          onChange={(value) => {
            if (!target.inputs) return;
            const inputs = [...target.inputs];
            inputs[index] = value;
            setTarget(target.update({ inputs }));
          }}
        />
      ))}

      <div className="border-t pt-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-medium">Resistances</h3>
          <a
            href="https://genshin-impact.fandom.com/wiki/Resistance#Base_Enemy_Resistances"
            rel="noreferrer"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:underline"
          >
            Enemy RES table <ExternalLinkIcon className="size-3" />
          </a>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:gap-x-8 max-[350px]:grid-cols-1">
          {ATTACK_ELEMENTS.map((element) => (
            <label key={element} className="flex items-center justify-between gap-1">
              <span className={element === "phys" ? "text-foreground" : `text-${element}`}>
                {t(`${element}_attElmt`)}
              </span>
              {target.code === 0 ? (
                <span className="relative w-18 sm:w-20">
                  <InputNumber
                    aria-label={t(element, { ns: "resistance" })}
                    className="pl-1 pr-6 max-sm:h-11"
                    value={target.resistances[element]}
                    min={-200}
                    max={200}
                    onFocus={(event) => event.currentTarget.select()}
                    onChange={(value) => setTarget(target.updateResistances({ [element]: value }))}
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-muted-foreground">
                    %
                  </span>
                </span>
              ) : (
                <span className="py-1.5">{target.resistances[element]}%</span>
              )}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TargetConfig() {
  const targetConfig = useUIStore((state) => state.targetConfig);

  const closeTargetConfig = () => {
    updateUI({ targetConfig: { ...targetConfig, active: false } });
  };

  return (
    <Modal
      active={targetConfig.active}
      className="bg-card sm:max-w-md"
      title="Target configuration (live)"
      withActions
      showCancel={false}
      confirmText="Close"
      confirmButtonProps={{ variant: "default", className: "max-sm:min-h-11" }}
      moreActions={
        targetConfig.overviewed
          ? []
          : [
              {
                children: "Overview mode",
                onClick: () => updateUI({ targetConfig: { active: false, overviewed: true } }),
              },
            ]
      }
      onConfirm={closeTargetConfig}
      onClose={closeTargetConfig}
    >
      <TargetConfigCore />
    </Modal>
  );
}
