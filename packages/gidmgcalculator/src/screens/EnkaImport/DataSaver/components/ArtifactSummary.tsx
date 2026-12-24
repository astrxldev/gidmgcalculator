import { EquipmentSummary, type SummaryProps } from "./EquipmentSummary";
import type { Artifact } from "@/models";

import { useTranslation } from "@/hooks/useTranslation";
import { suffixOf } from "@/utils/ui.utils";

const SLOT_NAME = "artifact-summary";
const STAT_CLS = "text-foreground font-medium";

export function ArtifactSummary({ artifact, ...props }: SummaryProps & { artifact: Artifact }) {
  const { t } = useTranslation();
  const divider = <span className="text-dark-line">|</span>;

  return (
    <EquipmentSummary {...props} slot={SLOT_NAME} value={String(artifact.ID)}>
      {" "}
      <div>
        <p className="text-sm text-muted-foreground">
          Lv. <span className={STAT_CLS}>{artifact.level}</span> {divider}{" "}
          {t(artifact.mainStatType)} +
          <span className={STAT_CLS}>
            {artifact.mainStatValue}
            {suffixOf(artifact.mainStatType)}
          </span>{" "}
          {divider} {artifact.rarity}-star
        </p>

        <div
          className="mt-1 text-xs text-muted-foreground grid gap-1"
          style={{ gridTemplateColumns: "min-content min-content" }}
        >
          {artifact.subStats.map((subStat, index) => (
            <div key={index} className="flex">
              <SubStat type={t(subStat.type)} value={subStat.value} />
            </div>
          ))}
        </div>
      </div>
    </EquipmentSummary>
  );
}
function SubStat({ type, value }: { type: string; value: number }) {
  return (
    <span className="px-2 pt-2 pb-1 leading-none bg-popover rounded whitespace-nowrap">
      {type} +
      <span className={STAT_CLS}>
        {value}
        {suffixOf(type)}
      </span>
    </span>
  );
}
