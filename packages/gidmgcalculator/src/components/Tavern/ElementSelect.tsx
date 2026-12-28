import { IconSelect, IconSelectProps } from "@/components/domain";

import type { ElementType } from "@/types";
import { ELEMENT_TYPES } from "@/constants/global";
import { ElementIcon } from "../ElementIcon";

const OPTIONS = ELEMENT_TYPES.map((value) => {
  return {
    value,
    title: value[0].toUpperCase() + value.slice(1),
    icon: <ElementIcon type={value} size={24} />,
  };
});

type ElementSelectProps = Omit<
  IconSelectProps<ElementType>,
  "className" | "classNames" | "options"
>;

export function ElementSelect(props: ElementSelectProps) {
  return (
    <IconSelect
      {...props}
      className="grid auto-cols-fr grid-flow-col"
      classNames={{ item: "w-full" }}
      options={OPTIONS}
    />
  );
}
