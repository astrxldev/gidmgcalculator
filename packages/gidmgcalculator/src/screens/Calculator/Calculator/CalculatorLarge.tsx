import { CalculatorTabs } from "./CalculatorTabs";
import { ResultTransferProvider } from "@/components/FinalResultView/ResultNumbers";
import { memo, useEffect, useRef, useState } from "react";
import { TOUR_STEP_ID } from "@/constants/ui";
import { Button } from "@/components/ui/button";
import {
  activate,
  CalculatorId,
  patchCalculator,
  useWorkspace,
  type Calculator,
} from "@Store/calculator/calculatorStore";
import { addCalculator } from "@Store/calculator/autosave";
import { SetupURLImporter } from "../SetupURLImporter";
import { TargetConfig } from "../TargetConfig";
import {
  ModifiersCard,
  OverviewCard,
  ResultsCard,
  SetupCard,
  SpreadsheetCard,
} from "./CardComponents";

function append(source?: Calculator) {
  const id = addCalculator(source);
  requestAnimationFrame(() =>
    document.getElementById("calculator-" + id)?.scrollIntoView({ block: "start" }),
  );
}

function removeCalculator(calc: Calculator) {
  if (!window.confirm("Remove " + calc.name + " and its setups?")) return;
  const calculators = useWorkspace.getState().calculators.filter((item) => item.id !== calc.id);
  if (calculators.length) useWorkspace.setState({ calculators, active: calculators[0].id });
}

export type PanelName = "OVERVIEW" | "MODIFIERS" | "SETUP" | "RESULTS" | "SPREADSHEET";

const CalculatorRow = memo(function CalculatorRow({
  calc,
  removable,
  panel,
}: {
  calc: Calculator;
  removable: boolean;
  panel?: PanelName | "SWIPE";
}) {
  const { id, name, collapsed, state } = calc;
  const touched = !!state.setupManagers.length;
  const row = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "500px",
    });
    observer.observe(row.current!);
    return () => observer.disconnect();
  }, []);
  const all = !panel || panel === "SWIPE";
  const focus = () => activate(id);
  return (
    <CalculatorId.Provider value={id}>
      <section
        ref={row}
        aria-label={name}
        id={"calculator-" + id}
        onPointerDownCapture={focus}
        onClickCapture={focus}
        onFocusCapture={focus}
        onKeyDownCapture={focus}
        className="flex min-w-0 flex-col gap-2"
      >
        <header className="flex flex-wrap items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            aria-expanded={!collapsed}
            onClick={() => patchCalculator(id, { collapsed: !collapsed })}
          >
            {collapsed ? "▸" : "▾"} {name}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              const value = window.prompt("Calculator name", name)?.trim();
              if (value) patchCalculator(id, { name: value });
            }}
          >
            Rename
          </Button>
          <Button size="sm" variant="ghost" onClick={() => append(calc)}>
            Duplicate
          </Button>
          {removable && (
            <Button size="sm" variant="ghost" onClick={() => removeCalculator(calc)}>
              Remove
            </Button>
          )}
        </header>
        {!collapsed && (
          <>
            <div
              className={
                panel
                  ? "flex h-[max(30rem,calc(100dvh-14rem))] overflow-x-auto snap-x snap-mandatory"
                  : "grid grid-cols-1 grid-rows-4 h-[124rem] gap-3 @min-[62rem]:grid-cols-2 @min-[62rem]:grid-rows-2 @min-[62rem]:h-[max(62rem,calc(100dvh-11rem))] @min-[98rem]:grid-cols-4 @min-[98rem]:grid-rows-1 @min-[98rem]:h-[max(30rem,calc(100dvh-11rem))]"
              }
            >
              {visible && (
                <>
                  {(all || !touched || panel === "OVERVIEW") && <OverviewCard touched={touched} />}
                  {(all || (touched && panel === "MODIFIERS")) && (
                    <ModifiersCard touched={touched} />
                  )}
                  {(all || (touched && panel === "SETUP")) && <SetupCard touched={touched} />}
                  {(all || (touched && panel === "RESULTS")) && <ResultsCard touched={touched} />}
                </>
              )}
            </div>
            <CalculatorTabs />
          </>
        )}
      </section>
    </CalculatorId.Provider>
  );
});

export function CalculatorWorkspace({ panel }: { panel?: PanelName | "SWIPE" }) {
  const calculators = useWorkspace((state) => state.calculators);
  const touched = calculators.some((calc) => calc.state.setupManagers.length);
  return (
    <ResultTransferProvider>
      <div
        data-testid="calculator-panels"
        className="@container flex h-full min-h-0 gap-3 p-2 overflow-x-auto snap-x snap-mandatory"
      >
        <div
          id={TOUR_STEP_ID.scrollCalculator}
          className={
            panel === "SWIPE"
              ? "w-full shrink-0 snap-center overflow-y-auto space-y-4"
              : panel === "SPREADSHEET"
                ? "hidden"
                : "flex-1 min-w-0 overflow-auto space-y-4 pb-3"
          }
        >
          {calculators.map((calc) => (
            <CalculatorRow
              key={calc.id}
              calc={calc}
              removable={calculators.length > 1}
              panel={panel}
            />
          ))}
          <Button variant="outline" className="w-full" onClick={() => append()}>
            + Add Calculator
          </Button>
        </div>
        <div
          className={
            panel
              ? panel === "SPREADSHEET" || panel === "SWIPE"
                ? "w-full shrink-0 snap-center"
                : "invisible absolute -left-[200vw] h-full w-full"
              : "w-[42%] @min-[70rem]:w-[44%] @min-[98rem]:w-[32%] min-w-0"
          }
        >
          <SpreadsheetCard touched={touched} className="h-full" />
        </div>
      </div>
      <TargetConfig />
      <SetupURLImporter />
    </ResultTransferProvider>
  );
}
export const CalculatorLarge = memo(CalculatorWorkspace);
