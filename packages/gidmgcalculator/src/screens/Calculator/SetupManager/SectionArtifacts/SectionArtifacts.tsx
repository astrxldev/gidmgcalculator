import { Button as UiButton } from "@/components/ui/button";
import { rarityBackground } from "@/lib/rarity";
import { useEffect, useRef, useState } from "react";
import { AnvilIcon, ToolboxIcon } from "lucide-react";
import { clsx, CollapseSpace, notification, PouchSvg } from "@/components/domain";

import type { CalcSetupActions } from "@/logic/calculator";
import type { ArtifactType } from "@/types";

import { ARTIFACT_TYPES } from "@/constants/global";
import { createArtifact } from "@/logic/entity.logic";
import { Artifact, ArtifactGear } from "@/models";
import { IdStore } from "@/utils/IdStore";
import { useCalcStore } from "@Store/calculator";
import { updateSetup } from "@Store/calculator/actions";
import { selectActiveMain } from "@Store/calculator/selectors";
import { useSettingsStore } from "@Store/settings";

// Component
import { ArtifactForge, ArtifactForgeProps } from "@/components/ArtifactForge";
import { ArtifactInventory, ArtifactInventoryProps } from "@/components/ArtifactInventory";
import { GenshinImage } from "@/components/GenshinImage";
import { LoadoutStash, type LoadoutStashProps } from "@/components/LoadoutStash";
import { Section, SectionAction } from "../components/Section";
import { ArtifactInfo, ArtifactSourceType } from "./ArtifactInfo";
import { CopySelect } from "./CopySelect";

type ModalType = "ARTIFACT_LOADOUT" | "ARTIFACT_GENERATOR" | "";

type InventoryState = {
  active: boolean;
  initialType?: ArtifactType;
};

type ForgeState = Pick<ArtifactForgeProps, "hasConfigStep"> & {
  active: boolean;
  initialType?: ArtifactType;
};

export function SectionArtifacts() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [modalType, setModalType] = useState<ModalType>("");
  const [activeArtifactType, setActiveArtifactType] = useState<ArtifactType>();

  const atfGear = useCalcStore((state) => selectActiveMain(state).atfGear);
  const keepArtStatsOnSwitch = useSettingsStore((state) => state.keepArtStatsOnSwitch);

  const [inventory, setInventory] = useState<InventoryState>({
    active: false,
  });
  const [forge, setForge] = useState<ForgeState>({
    active: false,
  });

  const { pieces } = atfGear;
  const activePiece = activeArtifactType ? pieces[activeArtifactType] : undefined;

  const closeModal = () => setModalType("");

  useEffect(() => {
    if (!activeArtifactType) return;

    const timer = setTimeout(() => {
      sectionRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }, 200);
    return () => clearTimeout(timer);
  }, [activeArtifactType]);

  useEffect(() => {
    if (!activePiece && activeArtifactType !== null) {
      setActiveArtifactType(undefined);
    }
  }, [!activePiece]);

  const setArtifactPiece: CalcSetupActions["setArtifactPiece"] = (artifact, shouldKeepStats) => {
    updateSetup((setup) => {
      setup.setArtifactPiece(artifact, shouldKeepStats);
    });
  };

  const handleClickTab = (type: ArtifactType) => {
    // there's already an artifact at tabIndex (or activePiece !== null after this excution)
    if (pieces[type] !== undefined) {
      // if click on the activeTab close it, otherwise change tab
      setActiveArtifactType(activeArtifactType === type ? undefined : type);
    } else {
      setForge({
        active: true,
        initialType: type,
      });
    }
  };

  // ===== CHANGE ARTIFACTS WITH LOADOUTS =====

  const handleRequestSelectArtifactLoadout = () => {
    setModalType("ARTIFACT_LOADOUT");
  };

  const handleSelectLoadout: LoadoutStashProps["onSelect"] = (pieces) => {
    updateSetup((setup) => {
      setup.setArtifactGear(ArtifactGear.create(pieces.map((piece) => piece.clone())));
    });

    closeModal();
  };

  // ===== CHANGE ARTIFACT(S) WITH INVENTORY =====

  const handleRequestArtifactInventory = () => {
    setInventory({
      active: true,
      initialType: "flower",
    });
  };

  const handleSelectInventoryArtifact: ArtifactInventoryProps["onClickButton"] = (artifact) => {
    notification.destroy("ALL");
    notification.success({
      content: `Selected ${artifact.data.name} (${artifact.type})`,
    });

    setArtifactPiece(artifact);
    setActiveArtifactType(artifact.type);
  };

  // ===== CHANGE ARTIFACT(S) WITH FORGE =====

  const handleRequestArtifactForge = () => {
    setForge({
      active: true,
      initialType: "flower",
      hasConfigStep: true,
    });
  };

  const handleForgeArtifact: ArtifactForgeProps["onForgeArtifact"] = (artifact) => {
    notification.destroy("ALL");
    notification.success({
      content: `Forged ${artifact.data.name} (${artifact.type})`,
    });

    setArtifactPiece(artifact, keepArtStatsOnSwitch);
    setActiveArtifactType(artifact.type);
  };

  const handleForgeArtifactBatch: ArtifactForgeProps["onForgeArtifactBatch"] = (
    types,
    rarity,
    data,
  ) => {
    const idStore = new IdStore();
    let leftMostIndex = Infinity;

    for (const type of types) {
      const artifact = createArtifact(
        {
          ID: idStore.gen(),
          code: data.code,
          type,
          rarity,
        },
        data,
      );

      setArtifactPiece(artifact, keepArtStatsOnSwitch);

      const index = ARTIFACT_TYPES.indexOf(type);

      if (index < leftMostIndex) {
        leftMostIndex = index;
      }
    }

    if (!activeArtifactType && leftMostIndex !== Infinity) {
      setActiveArtifactType(ARTIFACT_TYPES[leftMostIndex]);
    }

    notification.success({
      content: (
        <>
          Forged {data.name}: <span className="capitalize">{types.join(", ")}</span>
        </>
      ),
    });
  };

  // ===== ACTIONS TOWARDS ACTIVE ARTIFACT =====

  const onRequestChangeActiveArtifact = (source: ArtifactSourceType) => {
    const newState = {
      active: true,
      initialType: activeArtifactType,
    };
    switch (source) {
      case "LOADOUT":
        handleRequestSelectArtifactLoadout();
        break;
      case "INVENTORY":
        setInventory(newState);
        break;
      case "FORGE":
        setForge(newState);
        break;
    }
  };

  const handleRemoveArtifact = () => {
    setActiveArtifactType(undefined);
  };

  return (
    <Section ref={sectionRef}>
      {atfGear.list().length === 0 && <CopySelect />}

      <div className="flex">
        {ARTIFACT_TYPES.map((type) => {
          const piece = pieces[type];
          const icon = piece?.icon || Artifact.iconOf(type);

          return (
            <UiButton
              key={type}
              type="button"
              size="icon"
              variant="ghost"
              aria-label={`${piece ? "View" : "Add"} ${type}`}
              aria-description={piece ? `${piece.data.name} +${piece.level}` : undefined}
              aria-expanded={piece ? type === activeArtifactType : undefined}
              className={clsx(
                "aspect-square h-auto w-1/5 border-2",
                type === activeArtifactType ? "border-border" : "border-transparent",
              )}
              onClick={() => handleClickTab(type)}
            >
              <GenshinImage
                className={clsx(
                  "h-full cursor-pointer", rarityBackground(piece ? piece.rarity || 5 : 1),
                  !piece && "p-2 opacity-80",
                )}
                src={icon}
                fallbackCls={piece ? "p-3" : "p-1"}
                imgType="artifact"
              />
            </UiButton>
          );
        })}
      </div>

      <CollapseSpace active={activeArtifactType !== null}>
        {activePiece && (
          <ArtifactInfo
            artifact={activePiece}
            onRequestChange={onRequestChangeActiveArtifact}
            onRemove={handleRemoveArtifact}
          />
        )}
      </CollapseSpace>

      {!activeArtifactType && (
        <div className="mt-4 px-4 flex justify-end gap-4">
          <SectionAction
            label="Open artifact loadouts"
            icon={<ToolboxIcon className="text-lg" />}
            onClick={handleRequestSelectArtifactLoadout}
          />
          <SectionAction
            label="Open artifact inventory"
            icon={<PouchSvg className="text-xl" />}
            onClick={handleRequestArtifactInventory}
          />
          <SectionAction
            label="Forge artifacts"
            icon={<AnvilIcon className="text-xl" />}
            onClick={handleRequestArtifactForge}
          />
        </div>
      )}

      <ArtifactForge
        active={forge.active}
        initialTypes={forge.initialType}
        forcedType={forge.hasConfigStep ? undefined : forge.initialType}
        hasConfigStep={forge.hasConfigStep}
        // hasMultipleMode is the same as hasConfigStep
        hasMultipleMode={forge.hasConfigStep}
        allowBatchForging
        defaultBatchForging
        onForgeArtifact={handleForgeArtifact}
        onForgeArtifactBatch={handleForgeArtifactBatch}
        onClose={() => setForge((prevForge) => ({ ...prevForge, active: false }))}
      />

      <ArtifactInventory
        {...inventory}
        hasMultipleMode
        currentAtfGear={atfGear}
        buttonText="Select"
        onClickButton={handleSelectInventoryArtifact}
        onClose={() => setInventory((prevInventory) => ({ ...prevInventory, active: false }))}
      />

      <LoadoutStash
        active={modalType === "ARTIFACT_LOADOUT"}
        onSelect={handleSelectLoadout}
        onClose={closeModal}
      />

      {/* <Modal
        active={modalType === "ARTIFACT_GENERATOR"}
        preset="small"
        title="Artifact Generator"
        className="bg-card"
        onClose={closeModal}
      >
        <ArtifactGenerator className="h-[70vh] custom-scrollbar" />
      </Modal> */}
    </Section>
  );
}
