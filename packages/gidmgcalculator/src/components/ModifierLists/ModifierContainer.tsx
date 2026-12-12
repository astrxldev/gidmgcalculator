import type { ReactNode } from "react";
import { EmptyFallback } from "@/components/domain";

export type ModifierContainerProps = {
  type: "buffs" | "debuffs";
  mutable?: boolean;
  children: ReactNode;
};

export function ModifierContainer({ type, mutable, children }: ModifierContainerProps) {
  return (
    <EmptyFallback
      className={`pt-2 ${mutable ? "flex flex-col gap-3" : "flex flex-col gap-2"}`}
      message={`No ${type} found`}
    >
      {children}
    </EmptyFallback>
  );
}
