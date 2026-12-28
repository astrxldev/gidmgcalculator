import { Target } from "@/models";
import type { MonsterInputConfig } from "@/types";
import { Checkbox, VersatileSelect } from "@/components/domain";
import { useTranslation } from "@/hooks";

type InputControlProps = {
  config: MonsterInputConfig;
  input: number;
  onChange: (value: number) => void;
};

export function InputControl({ config, input, onChange }: InputControlProps) {
  const { t } = useTranslation();
  const { type = Target.DEFAULT_INPUT_SPEC_TYPE } = config;

  if (type === "CHECK") {
    return (
      <Checkbox
        className="w-fit max-sm:min-h-11"
        checked={input === 1}
        onChange={(checked) => onChange(checked ? 1 : 0)}
      >
        {config.label}
      </Checkbox>
    );
  }

  if (!config.options) return null;
  return (
    <label className="flex items-center justify-between gap-3">
      {config.label}
      <VersatileSelect
        className="min-w-32 max-sm:min-h-11"
        options={[
          { label: "None", value: -1 },
          ...config.options.map((option, index) => ({
            label: typeof option === "string" ? t(`${option}_attElmt`) : option.label,
            value: index,
          })),
        ]}
        value={input}
        onChange={onChange}
      />
    </label>
  );
}
