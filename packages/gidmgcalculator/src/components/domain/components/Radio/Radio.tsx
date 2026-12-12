import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
export type RadioProps = {
  id?: string;
  name?: string;
  size?: "small" | "medium" | "large";
  checked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  onClick?: React.MouseEventHandler<HTMLElement>;
};
export function Radio({ id, name, checked, disabled, onChange, onClick }: RadioProps) {
  return (
    <RadioGroup
      name={name}
      value={checked ? "selected" : ""}
      onValueChange={() => onChange?.(true)}
      disabled={disabled}
    >
      <RadioGroupItem
        id={id}
        value="selected"
        aria-label={name || "Select item"}
        onClick={onClick}
      />
    </RadioGroup>
  );
}
