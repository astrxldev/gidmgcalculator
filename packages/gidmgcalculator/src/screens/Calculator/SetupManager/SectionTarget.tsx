import { MinusIcon, PencilIcon } from "lucide-react";
import { InputNumber, VersatileSelect } from "@/components/domain";

import { MAX_TARGET_LEVEL } from "@/constants/config";
import { getTargetInfo } from "@/services/app-data";
import { useCalcStore } from "@Store/calculator";
import { setTarget } from "@Store/calculator/actions";

import { Section, SectionAction } from "./components/Section";

type SectionTargetProps = {
  onMinimize: () => void;
  onEdit: () => void;
};

export function SectionTarget({ onMinimize, onEdit }: SectionTargetProps) {
  const target = useCalcStore((state) => state.target);
  const { title, names, variant, statuses } = getTargetInfo(target);

  const handleChangeLevel = (level: number) => {
    setTarget(target.update({ level }));
  };

  return (
    <Section
      className="cursor-default relative"
      onDoubleClick={() => console.info(target)}
    >
      <div className="absolute top-2 bottom-0 right-2 flex flex-col text-xl text-muted-foreground">
        <SectionAction
          icon={<MinusIcon className="text-lg" />}
          boneOnly
          label="Minimize target"
          onClick={onMinimize}
        />
        <SectionAction
          icon={<PencilIcon className="text-lg" />}
          boneOnly
          label="Edit target"
          onClick={onEdit}
        />
      </div>
      <p className="text-sm text-destructive">Target</p>

      <div className="mt-2 pr-6 flex flex-col items-start">
        {names ? (
          <VersatileSelect
            key={target.code}
            title="Select Target"
            className="w-52"
            transparent
            arrowAt="start"
            options={names.map((name) => ({ label: name, value: name }))}
            defaultValue={names?.[0]}
          />
        ) : (
          <p className="text-lg">{title}</p>
        )}

        {variant && <p className="mt-1">{variant}</p>}

        {statuses.length ? (
          <ul className="pl-4 list-disc text-sm">
            {statuses.map((status, i) => {
              return <li key={i}>{status}</li>;
            })}
          </ul>
        ) : null}

        <label className="mt-3 flex items-center gap-4">
          <span>Level</span>
          <InputNumber
            className="w-14"
            value={target.level}
            max={MAX_TARGET_LEVEL}
            onFocus={(event) => event.currentTarget.select()}
            onChange={handleChangeLevel}
          />
        </label>
      </div>
    </Section>
  );
}
