import { Button as UiButton } from "@/components/ui/button";
import { ReactNode } from "react";
import { clsx } from "@/components/domain";

export function Menu({ children }: { children: ReactNode }) {
  return (
    <ul className="bg-secondary text-foreground rounded-md overflow-hidden ">
      {children}
    </ul>
  );
}

export type MenuOptionProps = {
  icon: ReactNode;
  label: string;
  disabled?: boolean;
  onSelect: () => void;
};

export function MenuOption(props: MenuOptionProps) {
  return (
    <li>
      <UiButton
        variant="ghost"
        className={clsx(
          "w-full flex items-center cursor-default",
          props.disabled ? "" : "",
        )}
        disabled={props.disabled}
        onClick={() => props.onSelect()}
      >
        {props.icon}
        <span className="ml-2 whitespace-nowrap">{props.label}</span>
      </UiButton>
    </li>
  );
}
