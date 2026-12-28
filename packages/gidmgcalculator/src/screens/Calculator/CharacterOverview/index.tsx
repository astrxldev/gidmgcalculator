import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ImportIcon, SwordsIcon, UserPlusIcon } from "lucide-react";
import { Match, type MatchCase } from "@/components/domain";

import { ENHANCE_TOUR_SITE_ID } from "@/constants/ui";
import { useCalcStore } from "@Store/calculator";
import { initSessionWithCharacter, updateMain } from "@Store/calculator/actions";
import { selectActiveMain } from "@Store/calculator/selectors";
import { selectAppReady, useUIStore } from "@Store/ui";

// Component
import { CharacterIntro } from "@/components/CharacterIntro";
import { ComplexSelect } from "@/components/ComplexSelect";
import { Tavern } from "@/components/Tavern";
import { useStore } from "@/lib/dynamic-store";
import { SetupImportAction } from "../components/SetupImportAction";
import {
  ArtifactsTab,
  AttributesTab,
  ConstellationTab,
  TalentsTab,
  WeaponTab,
} from "./TabComponents";

type TabType = "Attributes" | "Weapon" | "Artifacts" | "Constellation" | "Talents";

const TABS = [
  { value: "Attributes", render: <AttributesTab /> },
  { value: "Weapon", render: <WeaponTab /> },
  { value: "Artifacts", render: <ArtifactsTab /> },
  { value: "Constellation", render: <ConstellationTab /> },
  { value: "Talents", render: <TalentsTab /> },
] satisfies MatchCase<TabType>[];

function CharacterOverviewCore(props: { onSwitchCharacter: () => void }) {
  const id = useId();
  const main = useCalcStore(selectActiveMain);

  const [activeTab, setActiveTab] = useState<TabType>("Attributes");

  return (
    <div className="h-full flex flex-col gap-4">
      <CharacterIntro
        character={main}
        mutable
        switchable
        onSwitch={props.onSwitchCharacter}
        onChangeLevel={(level) => updateMain({ level })}
        onChangeCons={(cons) => updateMain({ cons })}
        onEnhanceToggle={(enhanced) => updateMain({ enhanced })}
        ids={{
          enhanceTag: ENHANCE_TOUR_SITE_ID.mainEnhance,
        }}
      />

      <ComplexSelect
        selectId={id}
        value={activeTab}
        options={TABS.map((tab) => ({ value: tab.value, label: tab.value }))}
        onChange={(newTab) => setActiveTab(newTab)}
      />

      <div className="grow hide-scrollbar">
        <Match value={activeTab} cases={TABS} />
      </div>
    </div>
  );
}

type CharacterOverviewProps = {
  touched: boolean;
};

export function CharacterOverview({ touched }: CharacterOverviewProps) {
  const appReady = useUIStore(selectAppReady);
  const characterCode = useCalcStore((state) => state.setupsById[state.activeId]?.main.code);
  const store = useStore();

  const [tarvernActive, setTarvernActive] = useState(false);

  const handleSwitchCharacter = () => {
    setTarvernActive(true);
  };

  return (
    <>
      {touched ? (
        <CharacterOverviewCore onSwitchCharacter={handleSwitchCharacter} />
      ) : (
        <Empty className="my-auto">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SwordsIcon />
            </EmptyMedia>
            <EmptyTitle>Start a build</EmptyTitle>
            <EmptyDescription>
              Compare weapons, artifacts and team buffs for one character.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              className="w-full"
              size="lg"
              disabled={!appReady}
              onClick={handleSwitchCharacter}
            >
              <UserPlusIcon data-icon="inline-start" /> Select a character
            </Button>
            <SetupImportAction>
              <Button className="w-full" size="lg" variant="outline" disabled={!appReady}>
                <ImportIcon data-icon="inline-start" /> Import a setup
              </Button>
            </SetupImportAction>
          </EmptyContent>
        </Empty>
      )}

      <Tavern
        active={tarvernActive}
        initialActiveCode={characterCode}
        sourceType="mixed"
        onSelectCharacter={(character) => {
          if (character.data.code === characterCode) return;
          initSessionWithCharacter({
            character: character.userData,
            data: character.data,
            userDb: store.select((state) => state.userdb),
          });
        }}
        onClose={() => setTarvernActive(false)}
      />
    </>
  );
}
