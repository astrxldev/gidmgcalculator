import { SimpleTooltip } from "@/components/tooltip";
import { updateSettings } from "@Store/settings";
import { Button as UiButton } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ComponentProps, useId, useState } from "react";
import {
  CopyIcon,
  ImportIcon,
  PencilIcon,
  SaveIcon,
  ScaleIcon,
  Share2Icon,
  TargetIcon,
} from "lucide-react";
import { Array_, Object_ } from "ron-utils";
import { ClassValue, clsx, ConfirmModal, TrashCanSvg } from "@/components/domain";

import { SETUP_PORTER_MODAL_PROPS } from "@/components/SetupPorters";
import { MAX_CALC_SETUPS } from "@/constants/config";
import { useShallowCalcStore } from "@Store/calculator";
import {
  duplicateSetup,
  removeSetup,
  renameSetup,
  updateCalculator,
} from "@Store/calculator/actions";

// Component
import { ComplexSelect, ComplexSelectOption } from "@/components/ComplexSelect";
import { ModalAction } from "@/components/ModalAction";
import { CalcSetupExporter } from "../components/CalcSetupExporter";
import { SetupImportAction } from "../components/SetupImportAction";
import { SetupSaveAction } from "../components/SetupSaveAction";

type ModalState = {
  type: "ADD" | "IMPORT" | "RENAME" | "REMOVE_SETUP" | "SHARE" | "SAVE" | "";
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
            title="Rename setup"
            onClick={() => {
              openModal("RENAME", i);
              closeSelect();
            }}
          >
            <PencilIcon />
          </Action>
          <Action
            title="Delete setup"
            hint={setupManagers.length < 2 ? "Keep at least one setup" : "Delete this setup"}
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
            hint="Save this setup to My Setups"
            onClick={() => {
              openModal("SAVE", i);
              closeSelect();
            }}
          >
            <SaveIcon />
          </Action>

          <Action
            title="Duplicate setup"
            hint={isAtMax ? "Setup limit reached" : "Create a copy of this setup"}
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
            hint={
              setupManagers.length < 2
                ? "Add another setup to compare damage"
                : comparedIds.includes(setup.ID)
                  ? "Remove from comparison"
                  : "Add to damage comparison"
            }
            active={comparedIds.includes(setup.ID)}
            disabled={setupManagers.length < 2}
            onClick={handleToggleCompared(setup.ID)}
          >
            <ScaleIcon />
          </Action>

          <Action
            className="text-xl"
            title="Set comparison baseline"
            hint={
              comparedIds.length < 2
                ? "Select two setups to compare first"
                : !comparedIds.includes(setup.ID)
                  ? "Add this setup to the comparison first"
                  : "Use this setup as the comparison baseline"
            }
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
      <div className="flex items-center gap-2">
        <ComplexSelect
          className="min-w-0 flex-1 justify-between overflow-hidden"
          selectId={id}
          value={Array_.findById(setupManagers, activeId)?.ID}
          options={options}
          onChange={handleClickSetupName}
          footer={(close) => (
            <UiButton
              variant="ghost"
              className="w-full justify-start border-t"
              disabled={isAtMax}
              onClick={() => {
                close();
                openModal("IMPORT", 0);
              }}
            >
              <ImportIcon aria-hidden="true" />
              Import setup
            </UiButton>
          )}
        />
        <UiButton
          variant="outline"
          disabled={isAtMax}
          title="Add setup"
          onClick={() =>
            openModal("ADD", setupManagers.findIndex((item) => item.ID === activeId))
          }
        >
          + Add
        </UiButton>
      </div>

      {modal.type === "IMPORT" && (
        <SetupImportAction open onOpenChange={closeModal}>
          <span hidden />
        </SetupImportAction>
      )}
      {selected && (modal.type === "RENAME" || modal.type === "ADD") && (
        <Dialog open onOpenChange={(open) => !open && closeModal()}>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>{modal.type === "ADD" ? "Add setup" : "Rename setup"}</DialogTitle>
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                const name = String(new FormData(event.currentTarget).get("name")).trim();
                if (!name) return;
                if (modal.type === "ADD") {
                  if (isAtMax) return;
                  updateSettings({ separateCharInfo: true });
                  duplicateSetup(selected.ID, true, name);
                } else {
                  renameSetup(selected.ID, name);
                }
                closeModal();
              }}
            >
              <Input
                name="name"
                aria-label="Setup name"
                placeholder="Setup name"
                defaultValue={modal.type === "ADD" ? "" : selected.name}
                maxLength={20}
                required
                pattern=".*\S.*"
                onFocus={(event) => event.currentTarget.select()}
              />
              <DialogFooter>
                <DialogClose asChild>
                  <UiButton type="button" variant="outline">
                    Cancel
                  </UiButton>
                </DialogClose>
                <UiButton type="submit">{modal.type === "ADD" ? "Add" : "Rename"}</UiButton>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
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
  title: string;
  hint?: string;
  danger?: boolean;
  active?: boolean;
};

function Action({ title, hint, className, danger, active, ...rest }: ActionProps) {
  return (
    <SimpleTooltip text={hint ?? title} side="top">
      <UiButton
        aria-label={title}
        variant={danger ? "destructive" : active ? "secondary" : "ghost"}
        type="button"
        className={clsx("size-9 flex-center shrink-0", className)}
        {...rest}
      />
    </SimpleTooltip>
  );
}
