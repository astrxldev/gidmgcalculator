import { HTMLAttributes } from "react";
import { ClassValue, cn } from "@/components/domain";
import { Card as Primitive, CardContent } from "@/components/ui/card";

type CardProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: ClassValue;
};

export function Card({ className, ...props }: CardProps) {
  return (
    <Primitive
      className={cn("w-full min-w-0 snap-center shrink-0 relative", className)}
      data-slot="calculator-card"
      {...props}
    />
  );
}
