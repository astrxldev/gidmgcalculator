import { CopyIcon } from "lucide-react";
import { clsx, VersatileSelect } from "@/components/domain";

export type Option = {
  value: string | number;
  label: string;
};

type CopySectionProps<TOption> = {
  className?: string;
  options: TOption[];
  defaultIndex?: number;
  onClickCopy: (option: TOption) => void;
};

export function CopySection<TOption extends Option>({
  className,
  options,
  defaultIndex = 0,
  onClickCopy,
}: CopySectionProps<TOption>) {
  return (
    <div className={clsx("flex justify-end", className)}>
      <VersatileSelect
        title="Select Setup"
        className="w-30 h-8"
        defaultValue={options[defaultIndex]?.value}
        options={options}
        action={{
          variant: "primary",
          icon: <CopyIcon className="text-base" />,
          onClick: (value) => {
            const selectedOption = options.find((option) => option.value === value);

            if (selectedOption) onClickCopy(selectedOption);
          },
        }}
      />
    </div>
  );
}
