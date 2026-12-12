import { useState } from "react";
import { round } from "ron-utils";
import { Match, StatsTable, Tabs } from "@/components/domain";

import type { AttackBonusControl } from "@/models/Character";
import type { AllAttributes, LunarReaction, StellarReaction } from "@/types";

import { ATTACK_ELEMENTS, LUNAR_REACTIONS, STELLAR_REACTIONS } from "@/constants/global";
import { useTranslation } from "@/hooks";
import { getRxnBonusesFromEM } from "@/logic/calculator";

const { Row, Cell } = StatsTable;

const lunarStellarTypes: (LunarReaction | StellarReaction)[] = [
  ...LUNAR_REACTIONS,
  ...STELLAR_REACTIONS,
];

type DamageBonusType = "elemental" | "lunar-stellar";

type DamageBonusViewProps = {
  attributes: AllAttributes;
  attkBonusCtrl?: AttackBonusControl;
};

export function DamageBonusView({ attributes, attkBonusCtrl }: DamageBonusViewProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<DamageBonusType>("elemental");

  const elementalRows = ATTACK_ELEMENTS.map((type) => {
    const label = t(`${type}_attElmt`) + " DMG Bonus";
    return (
      <Row key={type} aria-label={label}>
        <Cell>{label}</Cell>
        <Cell className="mr-2">{round(attributes.get(type), 1)}%</Cell>
      </Row>
    );
  });

  if (!attkBonusCtrl) {
    return elementalRows;
  }

  const bonusFromEm = getRxnBonusesFromEM(attributes.get("em")).lunar;

  return (
    <>
      <Row><Cell colSpan={2}>
      <Tabs<DamageBonusType>
        variant="secondary"
        size="sm"
        prefix={<span className="text-muted-foreground">DMG Bonus:</span>}
        items={[
          {
            label: "Elemental",
            value: "elemental",
          },
          {
            label: "Lunar / Stellar",
            value: "lunar-stellar",
          },
        ]}
        value={activeTab}
        onChange={setActiveTab}
      />
      </Cell></Row>
      <Match
        value={activeTab}
        cases={[
          {
            value: "elemental",
            render: <>{elementalRows}</>,
          },
          {
            value: "lunar-stellar",
            render: (
              <>
                {lunarStellarTypes.map((type) => {
                  const label = t(type) + " DMG Bonus";
                  const value = attkBonusCtrl.get("pct_", [type]) - bonusFromEm;

                  return (
                    <Row key={type} aria-label={label}>
                      <Cell>{label}</Cell>
                      <Cell className="mr-2">{round(value, 1)}%</Cell>
                    </Row>
                  );
                })}
              </>
            ),
          },
        ]}
      />

    </>
  );
}
