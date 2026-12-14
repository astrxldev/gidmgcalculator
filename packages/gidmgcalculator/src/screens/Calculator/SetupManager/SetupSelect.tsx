import { Button as UiButton } from "@/components/ui/button";
import { ComponentProps, useId, useState } from "react";
import { CopyIcon, SaveIcon, ScaleIcon, Share2Icon, TargetIcon } from "lucide-react";
import { Array_, Object_ } from "ron-utils";
import { ClassValue, clsx, ConfirmModal, TrashCanSvg } from "@/components/domain";

import { SETUP_PORTER_MODAL_PROPS } from "@/components/SetupPorters";
import { MAX_CALC_SETUPS } from "@/constants/config";
import { useShallowCalcStore } from "@Store/calculator";
import { duplicateSetup, removeSetup, updateCalculator } from "@Store/calculator/actions";

// Component
import { ComplexSelect, ComplexSelectOption } from "@/components/ComplexSelect";
import { ModalAction } from "@/components/ModalAction";
import { CalcSetupExporter } from "../components/CalcSetupExporter";
import { SetupSaveAction } from "../components/SetupSaveAction";

type ModalState = {
  type: "REMOVE_SETUP" | "SHARE" | "SAVE" | "";
  setupIndex: number;
};

export function SetupSelect() {
  const id = useId();

  const { activeId, setupManagers, standardId, comparedIds } = useShallowCalcStore((state) =>
    Object_.extract(state, ["activeId", "setupManagers", "standardId", "comparedIds"]),
  );

  const [modal, setModal] = useState<ModalState>({
    type: "",
    setupIndex: 0,
  });

  const isAtMax = setupManagers.length === MAX_CALC_SETUPS;

  const openModal = (type: ModalState["type"], setupIndex: number) =>
    setModal({ type, setupIndex });

  const closeModal = () => setModal({ type: "", setupIndex: 0 });

  const handleClickSetupName = (newID: string | number) => {
    if (+newID !== activeId) {
      updateCalculator({ activeId: +newID });
    }
  };

  const handleSelectStandard = (ID: number) => () => {
    if (ID !== standardId) {
      updateCalculator({ standardId: ID });
    }
  };

  const handleToggleCompared = (ID: number) => () => {
    let newStandardId = standardId;
    const newComparedIds = comparedIds.includes(ID)
      ? comparedIds.filter((id) => id !== ID)
      : comparedIds.concat(ID);

    if (newComparedIds.length === 0) {
      newStandardId = 0;
    } else if (newComparedIds.length === 1 || !newComparedIds.includes(newStandardId)) {
      newStandardId = newComparedIds[0];
    }

    updateCalculator({
      standardId: newStandardId,
      comparedIds: newComparedIds,
    });
  };

  const options: ComplexSelectOption<number>[] = setupManagers.map((setup, i) => {
    return {
      label: setup.name,
      value: setup.ID,
      renderActions: ({ closeSelect }) => (
        <div className="ml-auto flex justify-end">
          <Action
            title="Delete setup"
            danger
            disabled={setupManagers.length < 2}
            onClick={() => {
              openModal("REMOVE_SETUP", i);
              closeSelect();
            }}
          >
            <TrashCanSvg />
          </Action>

          <Action
            title="Share setup"
            onClick={() => {
              openModal("SHARE", i);
              closeSelect();
            }}
          >
            <Share2Icon />
          </Action>
          <Action
            title="Save setup"
            onClick={() => {
              openModal("SAVE", i);
              closeSelect();
            }}
          >
            <SaveIcon />
          </Action>

          <Action
            title="Duplicate setup"
            disabled={isAtMax}
            onClick={() => {
              duplicateSetup(setup.ID, true);
              closeSelect();
            }}
          >
            <CopyIcon />
          </Action>

          <Action
            className="text-xl"
            title="Compare setup"
            active={comparedIds.includes(setup.ID)}
            disabled={setupManagers.length < 2}
            onClick={handleToggleCompared(setup.ID)}
          >
            <ScaleIcon />
          </Action>

          <Action
            className="text-xl"
            title="Set comparison baseline"
            active={setup.ID === standardId}
            disabled={comparedIds.length < 2 || !comparedIds.includes(setup.ID)}
            onClick={handleSelectStandard(setup.ID)}
          >
            <TargetIcon />
          </Action>
        </div>
      ),
    };
  });

  const selected = setupManagers[modal.setupIndex];
  return (
    <>
      <ComplexSelect
        selectId={id}
        value={Array_.findById(setupManagers, activeId)?.ID}
        options={options}
        onChange={handleClickSetupName}
      />

      {selected && modal.type === "SHARE" && (
        <ModalAction
          {...SETUP_PORTER_MODAL_PROPS}
          title={`Share "${selected.name}"`}
          open
          onOpenChange={closeModal}
          content={<CalcSetupExporter setupId={selected.ID} onCancel={closeModal} />}
        >
          <span hidden />
        </ModalAction>
      )}
      {selected && modal.type === "SAVE" && (
        <SetupSaveAction setupId={selected.ID} open onOpenChange={closeModal}>
          <span hidden />
        </SetupSaveAction>
      )}
      <ConfirmModal
        active={modal.type === "REMOVE_SETUP"}
        danger
        message={
          <>
            Remove <b>{setupManagers[modal.setupIndex]?.name}</b>?
          </>
        }
        focusConfirm
        onConfirm={() => removeSetup(setupManagers[modal.setupIndex]?.ID)}
        onClose={closeModal}
      />
    </>
  );
}

type ActionProps = Omit<ComponentProps<"button">, "className"> & {
  className?: ClassValue;
  danger?: boolean;
  active?: boolean;
};

function Action({ className, danger, active, ...rest }: ActionProps) {
  return (
    <UiButton
      variant={danger ? "destructive" : active ? "secondary" : "ghost"}
      type="button"
      className={clsx("size-9 flex-center shrink-0", className)}
      {...rest}
    />
  );
}
