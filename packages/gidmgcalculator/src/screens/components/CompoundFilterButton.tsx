import { Button as UiButton } from "@/components/ui/button";
import { FaFilter, FaTimes } from "react-icons/fa";
import { clsx } from "@/components/domain";

type ComplexFilterButtonProps = {
  active?: boolean;
  onClick?: () => void;
  onClear?: () => void;
};

export function CompoundFilterButton({ active, onClick, onClear }: ComplexFilterButtonProps) {
  return (
    <div className="flex cursor-pointer">
      <UiButton
        variant="ghost"
        className={clsx(
          "pl-3 flex items-center gap-1",
          active ? "pr-2" : "pr-3",
        )}
        onClick={onClick}
      >
        <FaFilter className="shrink-0" />
        <p className="font-bold">Filter</p>
      </UiButton>

      {active && (
        <div
          className="pl-2 pr-3 rounded-r-2xl text-foreground bg-secondary flex-center "
          onClick={onClear}
        >
          <FaTimes />
        </div>
      )}
    </div>
  );
}
