import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { InputNumber, VersatileSelect } from "@/components/domain";
import type { SettingControlProps } from "./types";
export function SettingControl(props: SettingControlProps) {
  const id = useId();
  const description = props.description?.length ? (
    <FieldDescription id={id + "-description"}>{props.description.join(" ")}</FieldDescription>
  ) : null;
  let control: React.ReactNode;
  switch (props.type) {
    case "CHECK": {
      const { onChange, className, size, indeterminate, ...rest } = props.controlProps;
      control = (
        <Checkbox
          id={id}
          onCheckedChange={(value) => onChange?.(value === true)}
          aria-describedby={description ? id + "-description" : undefined}
          {...rest}
        />
      );
      break;
    }
    case "INPUT":
      control = (
        <InputNumber
          id={id}
          className="w-20"
          aria-describedby={description ? id + "-description" : undefined}
          {...props.controlProps}
        />
      );
      break;
    case "SELECT":
      control = <VersatileSelect id={id} {...props.controlProps} />;
      break;
    case "CUSTOM":
      control = props.control;
      break;
  }
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor={props.type === "CUSTOM" ? undefined : id}>{props.label}</FieldLabel>
        {description}
      </FieldContent>
      {control}
    </Field>
  );
}
