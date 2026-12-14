import { Button as UiButton } from "@/components/ui/button";
import { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  title: string;
  open: boolean;
  level?: number;
  extra?: ReactNode;
  onClickTitle: () => void;
};

export function SectionHeader({ title, open, level, extra, onClickTitle }: SectionHeaderProps) {
  return (
    <div className="flex gap-3">
      <UiButton
        variant="secondary"
        type="button"
        className="gap-2 overflow-hidden"
        aria-expanded={open}
        onClick={onClickTitle}
      >
        <ChevronRight data-icon="inline-start" className={cn("transition-transform", open && "rotate-90")} />
        <span className="truncate">{title}</span>
        {level !== undefined && <Badge variant="outline">{level}</Badge>}
      </UiButton>
      {extra && <div className="flex">{extra}</div>}
    </div>
  );
}
