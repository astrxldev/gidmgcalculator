import { Button } from "@/components/ui/button";
import { MAX_CALC_SETUPS } from "@/constants/config";
import { useCalcStore } from "@Store/calculator";
import { duplicateSetup, updateCalculator } from "@Store/calculator/actions";
import { updateSettings } from "@Store/settings";

export function CalculatorTabs() {
  const setups = useCalcStore((state) => state.setupManagers);
  const activeId = useCalcStore((state) => state.activeId);
  if (!setups.length) return null;

  return (
    <nav aria-label="Calculators" className="flex shrink-0 items-center gap-1 border-t px-3 py-1">
      <div className="flex gap-1 overflow-x-auto">
        {setups.map(({ ID, name }) => (
          <Button
            key={ID}
            size="sm"
            variant={activeId === ID ? "secondary" : "ghost"}
            aria-pressed={activeId === ID}
            onClick={() => updateCalculator({ activeId: ID, comparedIds: [] })}
          >
            {name}
          </Button>
        ))}
      </div>
      <Button
        size="sm"
        variant="outline"
        disabled={setups.length >= MAX_CALC_SETUPS}
        title="Add a calculator from the current setup"
        onClick={() => {
          updateSettings({ separateCharInfo: true });
          duplicateSetup(activeId, true);
        }}
      >
        + Add
      </Button>
    </nav>
  );
}
