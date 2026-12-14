import { storage } from "@/cloud/client";
import { toast } from "sonner";
import { createTarget, createWeapon } from "@/logic/entity.logic";
import { restoreCalcSetup, toDbSetup } from "@/logic/setup.logic";
import { parseDbArtifacts } from "@/logic/userdb.logic";
import { useWorkspace, initialState, type Calculator } from "./calculatorStore";
import type { CalculatorState } from "./types";

const key = "calculator-workspace-v1";

function snapshot({ setupsById, target, ...state }: CalculatorState) {
  return {
    ...state,
    target: target.serialize(),
    builds: state.setupManagers.map(({ ID }) => {
      const setup = setupsById[ID];
      return {
        data: toDbSetup(setup),
        weapon: setup.main.weapon.serialize(),
        artifacts: setup.main.atfGear.list().map((piece) => piece.serialize()),
      };
    }),
  };
}

function restore({ builds, target, ...state }: ReturnType<typeof snapshot>): CalculatorState {
  const setupsById: CalculatorState["setupsById"] = {};
  for (const { data, weapon, artifacts } of builds) {
    const gear = parseDbArtifacts(data.main.artifactIDs, artifacts);
    const setup = restoreCalcSetup(data, createWeapon(weapon), gear);
    setup.customBuffCtrls = data.customBuffCtrls;
    setup.customDebuffCtrls = data.customDebuffCtrls;
    setupsById[data.ID] = setup.calculate();
  }

  if (
    builds.length &&
    (!setupsById[state.activeId] || state.setupManagers.some(({ ID }) => !setupsById[ID]))
  ) {
    throw new Error("Incomplete calculator");
  }
  return { ...state, target: createTarget(target), setupsById };
}

export function addCalculator(source?: Calculator) {
  const { calculators, nextId } = useWorkspace.getState();
  const state = { ...initialState };
  if (source) {
    const original = source.state;
    const firstId = Date.now();
    const ids = new Map(original.setupManagers.map(({ ID }, index) => [ID, firstId + index]));
    state.target = original.target.clone();
    state.activeId = ids.get(original.activeId) ?? 0;
    state.standardId = ids.get(original.standardId) ?? 0;
    state.comparedIds = original.comparedIds.map((id) => ids.get(id)!);
    state.setupsById = {};
    state.setupManagers = original.setupManagers.map((manager) => {
      const ID = ids.get(manager.ID)!;
      state.setupsById[ID] = original.setupsById[manager.ID].deepClone(ID);
      return { ...manager, ID };
    });
  }
  const name = source ? source.name + " copy" : "Calculator " + nextId;
  useWorkspace.setState({
    calculators: [...calculators, { id: nextId, name, collapsed: false, state }],
    active: nextId,
    nextId: nextId + 1,
  });
  return nextId;
}

type SavedCalculator = Omit<Calculator, "state"> & { state: ReturnType<typeof snapshot> };

export function startWorkspaceAutosave() {
  try {
    const saved = storage.getItem(key);
    const current = useWorkspace.getState();
    if (saved && current.nextId === 2 && !current.calculators[0].state.setupManagers.length) {
      const data = JSON.parse(saved);
      if (data.calculators) {
        const calculators = data.calculators.map((item: SavedCalculator) => ({
          ...item,
          state: restore(item.state),
        }));
        useWorkspace.setState({ calculators, nextId: data.nextId, active: calculators[0].id });
      } else {
        useWorkspace.setState({
          calculators: [{ ...current.calculators[0], state: restore(data) }],
        });
      }
    }
  } catch (error) {
    console.error(error);
    toast.error("Could not restore your calculator builds.");
  }

  const cache = new WeakMap<CalculatorState, ReturnType<typeof snapshot>>();
  return useWorkspace.subscribe(({ calculators, nextId }, previous) => {
    if (calculators === previous.calculators) return;
    try {
      const items = calculators.map(({ state, ...metadata }) => {
        const saved = cache.get(state) ?? snapshot(state);
        cache.set(state, saved);
        return { ...metadata, state: saved };
      });
      storage.setItem(key, JSON.stringify({ calculators: items, nextId }));
    } catch {
      toast.error("Could not save your builds in this browser.", { id: key });
    }
  });
}
