import { useRef } from "react";
import { clsx, Radio } from "@/components/domain";
export type SummaryProps = {
  className?: string;
  /** Default "default" */
  variant?: "primary" | "default";
  label: React.ReactNode;
  selectable?: boolean;
  optionLabel?: string;
};

export function EquipmentSummary(
  props: SummaryProps & { slot: string; value: string; children: React.ReactNode },
) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      data-slot={props.slot}
      className={clsx("px-3 py-2 rounded-md bg-card relative", props.className)}
    >
      <p
        className={
          props.variant === "primary" ? "text-primary font-semibold" : "text-foreground font-medium"
        }
      >
        {props.label}
      </p>

      {props.children}
      {props.selectable && (
        <div className="absolute top-4 right-4">
          <Radio
            value={props.value}
            aria-label={props.optionLabel}
            onClick={() => ref.current?.scrollIntoView({ block: "nearest" })}
          />
        </div>
      )}
    </div>
  );
}
