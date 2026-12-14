import { MinusIcon } from "lucide-react";
import { Array_ } from "ron-utils";
import { Button, CloseButton, Modal } from "@/components/domain";

import { useCalcStore } from "@Store/calculator";
import { updateUI, useUIStore, type TrackerState } from "@Store/ui";

import { TrackerCore } from "./TrackerCore";

export function Tracker() {
  const trackerState = useUIStore((state) => state.trackerState);
  const activeSetupName = useCalcStore((state) => {
    const { activeId, setupManagers } = state;
    return Array_.findById(setupManagers, activeId)?.name || "";
  });

  const setTrackerState = (newState: TrackerState) => {
    updateUI({ trackerState: newState });
  };

  return (
    <Modal.Core accessibleTitle="Tracking results"
      state={trackerState}
      preset="large"
      className="flex flex-col"
      onClose={() => setTrackerState("close")}
    >
      <div className="absolute top-1 right-1 flex">
        <Button boneOnly icon={<MinusIcon />} onClick={() => setTrackerState("hidden")} />
        <CloseButton boneOnly onClick={() => setTrackerState("close")} />
      </div>

      <Modal.Header className="flex items-center">
        Tracking Results
        <span className="ml-2 font-normal text-base text-muted-foreground">
          ({activeSetupName})
        </span>
      </Modal.Header>

      <div className="grow px-4 pb-4 overflow-auto">
        <TrackerCore trackerState={trackerState} />
      </div>
    </Modal.Core>
  );
}
