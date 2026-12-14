import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export const Radio = RadioGroupItem;

type RadioListProps<T extends { ID: number }> = {
  label: string;
  options: T[];
  selected?: T;
  onSelect: (option: T) => void;
  children: React.ReactNode;
};

export function RadioList<T extends { ID: number }>({
  label,
  options,
  selected,
  onSelect,
  children,
}: RadioListProps<T>) {
  return (
    <RadioGroup
      aria-label={label}
      value={selected?.ID.toString() ?? ""}
      onValueChange={(value) => {
        const option = options.find(({ ID }) => String(ID) === value);
        if (option) onSelect(option);
      }}
    >
      {children}
    </RadioGroup>
  );
}
