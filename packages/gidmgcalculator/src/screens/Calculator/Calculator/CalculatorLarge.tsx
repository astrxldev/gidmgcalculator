import { CharacterOverview } from "../CharacterOverview";
import { Divider, PanelGrid, useLayout } from "./Layout";
import { CalculatorDialog } from "../../components/CalculatorDialog";
import { CalculatorIcon, ChevronDownIcon, CopyIcon, PencilIcon, Trash2Icon } from "lucide-react";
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
import { addCalculator, saveWorkspace, useSavedWorkspaces } from "@Store/calculator/autosave";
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
  const calculators = useWorkspace.getState().calculators.filter((item) => item.id !== calc.id);
  if (calculators.length) useWorkspace.setState({ calculators, active: calculators[0].id });
}

export type PanelName = "OVERVIEW" | "MODIFIERS" | "SETUP" | "RESULTS" | "SPREADSHEET";

const CalculatorRow = memo(function CalculatorRow({
  calc,
  layout,
  first,
  removable,
  panel,
}: {
  calc: Calculator;
  layout: ReturnType<typeof useLayout>;
  first: boolean;
  removable: boolean;
  panel?: PanelName | "SWIPE";
}) {
  const { id, name, collapsed, state } = calc;
  const touched = !!state.setupManagers.length;
  const row = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(first);
  const observe = !first && panel !== "SPREADSHEET";
  useEffect(() => {
    if (!observe) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "500px",
    });
    observer.observe(row.current!);
    return () => observer.disconnect();
  }, [observe]);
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
        <header className="flex items-center gap-1 overflow-x-auto [&>button]:shrink-0 max-sm:[&>button]:min-h-11">
          <Button
            size="sm"
            variant="ghost"
            aria-expanded={!collapsed}
            onClick={() => patchCalculator(id, { collapsed: !collapsed })}
          >
            <CalculatorIcon aria-hidden="true" data-icon="inline-start" />
            <span className="max-w-32 truncate">{name}</span>
            <ChevronDownIcon aria-hidden="true" className={collapsed ? "-rotate-90" : ""} />
          </Button>
          <CalculatorDialog
            title="Rename calculator"
            description="Choose a name for this calculator."
            action="Rename"
            initialName={name}
            onConfirm={(value) => patchCalculator(id, { name: value })}
          >
            <Button size="sm" variant="ghost" aria-label="Rename calculator">
              <PencilIcon aria-hidden="true" data-icon="inline-start" />
              <span className="hidden sm:inline">Rename</span>
            </Button>
          </CalculatorDialog>
          <Button
            size="sm"
            variant="ghost"
            aria-label="Duplicate calculator"
            onClick={() => append(calc)}
          >
            <CopyIcon aria-hidden="true" data-icon="inline-start" />
            <span className="hidden sm:inline">Duplicate</span>
          </Button>
          {removable && (
            <CalculatorDialog
              title="Delete calculator?"
              description={`This removes “${name}” and all its setups from the current workspace.`}
              action="Delete"
              destructive
              onConfirm={() => removeCalculator(calc)}
            >
              <Button size="sm" variant="ghost" aria-label="Delete calculator">
                <Trash2Icon aria-hidden="true" data-icon="inline-start" />
                <span className="hidden sm:inline">Delete</span>
              </Button>
            </CalculatorDialog>
          )}
        </header>
        {!collapsed && !touched && (
          <div className="flex min-h-80 rounded-xl border bg-card">
            <CharacterOverview touched={false} />
          </div>
        )}
        {!collapsed && touched && (
          <PanelGrid layout={layout} mobile={!!panel}>
            {(first || visible) && (
              <>
                {(all || panel === "OVERVIEW") && <OverviewCard />}
                {(all || panel === "MODIFIERS") && <ModifiersCard />}
                {(all || panel === "SETUP") && <SetupCard />}
                <ResultsCard
                  className={
                    !all && panel !== "RESULTS"
                      ? "hidden"
                      : !panel && layout.cols === 2
                        ? "col-start-2 row-start-1"
                        : !panel && layout.cols === 1
                          ? "row-start-2"
                          : undefined
                  }
                />
              </>
            )}
          </PanelGrid>
        )}
      </section>
    </CalculatorId.Provider>
  );
});

export function CalculatorWorkspace({ panel }: { panel?: PanelName | "SWIPE" }) {
  const layout = useLayout(!!panel);
  const calculators = useWorkspace((state) => state.calculators);
  const touched = calculators.some((calc) => calc.state.setupManagers.length);
  return (
    <ResultTransferProvider>
      <div
        ref={layout.root}
        data-testid="calculator-panels"
        className="@container flex h-full min-h-0 gap-0 p-2 overflow-x-auto snap-x snap-mandatory"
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
          {calculators.map((calc, index) => (
            <CalculatorRow
              key={calc.id}
              first={index === 0}
              layout={layout}
              calc={calc}
              removable={calculators.length > 1}
              panel={panel}
            />
          ))}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="flex-1" onClick={() => append()}>
              + Add Calculator
            </Button>
            {!panel && (
              <Button variant="outline" onClick={layout.reset}>
                Reset layout
              </Button>
            )}{" "}
            {touched && (
              <CalculatorDialog
                title="Save all calculators"
                action="Save"
                description="Save all calculators, setups, settings and the spreadsheet together in My Setups."
                initialName={calculators[0].name}
                exists={(name) =>
                  useSavedWorkspaces.getState().items.some((item) => item.name === name)
                }
                onConfirm={saveWorkspace}
              >
                <Button>Save all calculators</Button>
              </CalculatorDialog>
            )}
          </div>
        </div>
        {!panel && touched && (
          <Divider
            label="Resize spreadsheet"
            move={(delta) => {
              const width = layout.root.current!.clientWidth - 28;
              layout.change({
                ...layout.sizes,
                sheet: Math.max(
                  30000 / width,
                  Math.min(100 - 28000 / width, layout.sizes.sheet - (delta * 100) / width),
                ),
              });
            }}
          />
        )}
        {touched && (
          <div
            style={
              panel
                ? undefined
                : { width: layout.sizes.sheet + "%", minWidth: 300, maxWidth: "calc(100% - 292px)" }
            }
            className={
              panel
                ? panel === "SPREADSHEET" || panel === "SWIPE"
                  ? "w-full shrink-0 snap-center"
                  : "invisible absolute -left-[200vw] h-full w-full"
                : "shrink-0"
            }
          >
            <SpreadsheetCard className="h-full" />
          </div>
        )}
      </div>
      <TargetConfig />
      <SetupURLImporter />
    </ResultTransferProvider>
  );
}
export const CalculatorLarge = memo(CalculatorWorkspace);
