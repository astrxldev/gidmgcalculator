import type { AppCharacter } from "@/types";
import type { ClassValue } from "clsx";
import { Badge } from "@/components/ui/badge";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";

type EnhanceTagProps = {
  id?: string;
  className?: ClassValue;
  character: { enhanced: boolean; data: AppCharacter };
  mutable?: boolean;
  onToggle?: () => void;
};
export function EnhanceTag({
  id,
  className,
  character: { enhanced, data },
  mutable,
  onToggle,
}: EnhanceTagProps) {
  if (!data.enhanceType) return null;
  const label = data.enhanceType.toLowerCase();
  return mutable ? (
    <Toggle
      id={id}
      size="sm"
      pressed={enhanced}
      onPressedChange={onToggle}
      className={cn(className)}
      aria-label={`Enable ${label}`}
    >
      {label}
    </Toggle>
  ) : (
    <Badge id={id} variant={enhanced ? "default" : "secondary"} className={cn(className)}>
      {label}
    </Badge>
  );
}
