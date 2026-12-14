import { cn } from "@/components/domain";
import { SetBonusConfiger } from "./SetBonusConfiger";
import { MainStatsConfiger } from "./MainStatsConfiger";

type ArtifactGeneratorProps = {
  className?: string;
};

export function ArtifactGenerator({ className }: ArtifactGeneratorProps) {
  return (
    <div className={cn(className, "flex flex-col gap-6")}>
      <SetBonusConfiger />
      <MainStatsConfiger />
    </div>
  );
}
