import { useState } from "react";
import { CollapseSpace } from "@/components/domain";

import type { CalcResult } from "@/logic/calculator";
import type { Character } from "@/models";
import type { LevelableTalentType } from "@/types";

import { useTranslation } from "@/hooks";
import { SectionHeader } from "./SectionHeader";
import { SectionTable } from "./SectionTable";
import { TalentSection } from "./TalentSection";
import { GetRowConfig, HeaderConfig } from "./types";
import { getTableKeys, type TableKey } from "./utils";

export type FinalResultLayoutProps = {
  character: Character;
  results: readonly CalcResult[];
  /** Default true */
  showTalentLv?: boolean;
  showWeaponCalc?: boolean;
  headerConfigs: HeaderConfig[];
  talentMutable?: boolean;
  extraKeys?: string[];
  getRowConfig: GetRowConfig;
  onTalentLevelChange?: (talentType: LevelableTalentType, newLevel: number) => void;
};

export function FinalResultLayout({
  character,
  results,
  showTalentLv = true,
  showWeaponCalc,
  talentMutable,
  extraKeys,
  onTalentLevelChange,
  ...sectionProps
}: FinalResultLayoutProps) {
  const { t } = useTranslation();

  const [pins, setPins] = useState<Record<string, Set<string>>>({});
  const [closedSections, setClosedSections] = useState<boolean[]>([]);
  const [lvlingSectionI, setLvlingSectionI] = useState(-1);

  const tableKeys = getTableKeys(
    character.data.calcList,
    showWeaponCalc ? character.weapon.data.calcItems : undefined,
    extraKeys,
    results,
  );

  const toggleSection = (index: number, forcedClosed?: boolean) => {
    const newClosed = forcedClosed ?? !closedSections[index];

    setClosedSections(Object.assign([...closedSections], { [index]: newClosed }));

    if (newClosed && index === lvlingSectionI) {
      setLvlingSectionI(-1);
    }
  };

  const onRequestChangeLevel = (index: number, isLvling: boolean) => {
    setLvlingSectionI(isLvling ? -1 : index);

    if (!isLvling && closedSections[index]) {
      toggleSection(index);
    }
  };

  const pinGroup = (key: TableKey) => character.code + ":" + key.main;
  const pinnedTables = tableKeys.filter((key) =>
    key.subs.some((row) => pins[pinGroup(key)]?.has(row)),
  );

  const tableProps = (key: TableKey) => {
    const group = pinGroup(key);
    return {
      ...sectionProps,
      pinnedRows: pins[group],
      onTogglePin: (row: string) => {
        setPins((current) => {
          const rows = new Set(current[group]);
          if (!rows.delete(row)) rows.add(row);
          return { ...current, [group]: rows };
        });
      },
    };
  };

  return (
    <div className="flex flex-col gap-4">
      {pinnedTables.length > 0 && (
        <div className="sticky top-0 z-20 max-h-[min(35dvh,12rem)] overflow-auto border-b-2 border-primary bg-card shadow-sm">
          {pinnedTables.map((key) => (
            <SectionTable
              key={key.main}
              {...tableProps(key)}
              tableKey={key}
              pinnedOnly
              label={t("result.pinned") + " " + t(key.main)}
              talentType={
                key.main === "NAs" || key.main === "ES" || key.main === "EB" ? key.main : undefined
              }
            />
          ))}
        </div>
      )}
      {tableKeys.map((tableKey, sectionIndex) => {
        switch (tableKey.main) {
          case "WP":
          case "RXN":
          case "EXTRA": {
            const sectionLabel = t(tableKey.main);

            if (tableKey.subs.length === 0) {
              return null;
            }

            return (
              <div key={tableKey.main}>
                <SectionHeader
                  title={sectionLabel}
                  open={!closedSections[sectionIndex]}
                  onClickTitle={() => toggleSection(sectionIndex)}
                />

                <CollapseSpace active={!closedSections[sectionIndex]}>
                  <div className="pt-2 custom-scrollbar">
                    <SectionTable
                      tableKey={tableKey}
                      label={sectionLabel}
                      {...tableProps(tableKey)}
                    />
                  </div>
                </CollapseSpace>
              </div>
            );
          }
          default: {
            const isLvling = sectionIndex === lvlingSectionI;
            const talentLevel = showTalentLv ? character.finalTalentLv(tableKey.main) : undefined;

            return (
              <TalentSection
                key={tableKey.main}
                tableKey={tableKey}
                open={!closedSections[sectionIndex]}
                level={talentLevel}
                talentMutable={talentMutable}
                isLvling={isLvling}
                onRequestChangeLevel={() => onRequestChangeLevel(sectionIndex, isLvling)}
                onToggle={() => toggleSection(sectionIndex)}
                onLevelChange={(talent, level) => {
                  onTalentLevelChange?.(talent, level);
                  setLvlingSectionI(-1);
                }}
                {...tableProps(tableKey)}
              />
            );
          }
        }
      })}
    </div>
  );
}
