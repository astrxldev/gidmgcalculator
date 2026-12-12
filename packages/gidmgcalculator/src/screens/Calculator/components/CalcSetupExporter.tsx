import { Button, ExclamationCircleSvg } from "@/components/domain";

import { SetupExporter } from "@/components/SetupPorters";
import { useCalcStore } from "@Store/calculator";
import { selectSetup } from "@Store/calculator/selectors";

export function CalcSetupExporter({
  setupId,
  onCancel,
}: {
  setupId: number;
  onCancel: () => void;
}) {
  const calcSetup = useCalcStore((state) => selectSetup(state, setupId));

  if (!calcSetup) {
    return (
      <div className="py-4 flex flex-col items-center justify-center gap-4">
        <ExclamationCircleSvg className="text-destructive size-20" />
        <p className="uppercase">Setup not found</p>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    );
  }

  return <SetupExporter setup={calcSetup} onCancel={onCancel} />;
}
