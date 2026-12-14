import { Button } from "@/components/ui/button";
import { MAX_BASE_TALENT_LEVEL } from "@/constants/global";
import { CollapseSpace } from "@/components/domain";
import { SectionHeader } from "./SectionHeader";
import { SectionTable, SectionTableProps } from "./SectionTable";
import { TableCalcItemKey } from "./utils";
import { useTranslation } from "@/hooks";
import { Pencil } from "lucide-react";
import { LevelableTalentType } from "@/types";

type TalentSectionProps = Pick<SectionTableProps, "headerConfigs" | "getRowConfig"> & {
  tableKey: TableCalcItemKey;
  open: boolean;
  level?: number;
  talentMutable?: boolean;
  isLvling: boolean;
  onRequestChangeLevel: () => void;
  onToggle: () => void;
  onLevelChange: (talent: LevelableTalentType, level: number) => void;
};

export function TalentSection({
  tableKey,
  open,
  level,
  talentMutable,
  isLvling,
  onRequestChangeLevel,
  onToggle,
  onLevelChange,
  ...sectionProps
}: TalentSectionProps) {
  const { t } = useTranslation();
  const title = t(tableKey.main);
  const talentType = tableKey.main;

  return (
    <div>
      <SectionHeader
        title={title}
        open={open}
        level={level}
        extra={
          talentMutable ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("result.editLevel") + ": " + title}
              aria-expanded={isLvling}
              onClick={onRequestChangeLevel}
            >
              <Pencil />
            </Button>
          ) : null
        }
        onClickTitle={onToggle}
      />

      {isLvling && (
        <div className="mt-2 flex flex-col gap-2">
          <span className="text-sm">{t("result.selectLevel")}</span>
          <div className="grid max-w-60 grid-cols-5 gap-2">
            {Array.from({ length: MAX_BASE_TALENT_LEVEL }, (_, index) => (
              <Button
                key={index}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onLevelChange(talentType, index + 1)}
              >
                {index + 1}
              </Button>
            ))}
          </div>
        </div>
      )}

      <CollapseSpace active={open}>
        {tableKey.subs.length === 0 ? (
          <div className="pt-2">
            <p className="pt-2 pb-1 bg-popover text-center text-muted-foreground">
              {t("result.noDamage")}
            </p>
          </div>
        ) : (
          <div className="pt-2 custom-scrollbar">
            <SectionTable
              tableKey={tableKey}
              talentType={talentType}
              getRowTitle={(subKey) => subKey}
              {...sectionProps}
              label={title}
            />
          </div>
        )}
      </CollapseSpace>
    </div>
  );
}
