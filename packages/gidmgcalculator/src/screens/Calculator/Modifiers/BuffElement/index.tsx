import { BetaModifiers, useBetaSection } from "../Beta74";
import { Fragment, ReactElement } from "react";
import { Object_ } from "ron-utils";

import { useShallowCalcStore } from "@Store/calculator";
import { selectSetup } from "@Store/calculator/selectors";

import { AnemoAbsorptionCtrl } from "./AnemoAbsorptionCtrl";
import { AttackReactionCtrl } from "./AttackReactionCtrl";
import { CustomInfusionCtrl } from "./CustomInfusionCtrl";
import { PolestarFieldCtrl } from "./PolestarFieldCtrl";
import { StellarVortexCtrl } from "./VortexSwirlCtrl";

export function BuffElement() {
  const { main, elmtEvent } = useShallowCalcStore((state) =>
    Object_.extract(selectSetup(state), ["main", "elmtEvent"]),
  );
  const { vision, weaponType } = main.data;

  const showBeta = useBetaSection("element");
  const nodes: ReactElement[] = [
    ...(showBeta ? [<BetaModifiers section="element" />] : []),
    <PolestarFieldCtrl
      polestarProc={elmtEvent.polestarProc}
      polestarCount={elmtEvent.polestarCount}
    />,
    <StellarVortexCtrl vortexLv={elmtEvent.vortexLv} />,
  ];

  if (["pyro", "cryo", "hydro", "electro", "dendro"].includes(vision)) {
    nodes.push(
      <div className="flex flex-col gap-3">
        <AttackReactionCtrl
          configType="reaction"
          attackElmt={vision}
          character={main}
          elmtEvent={elmtEvent}
        />
      </div>,
    );
  }

  if (vision === "anemo") {
    nodes.push(<AnemoAbsorptionCtrl elmtEvent={elmtEvent} character={main} />);
  }

  if (weaponType !== "catalyst") {
    nodes.push(<CustomInfusionCtrl elmtEvent={elmtEvent} character={main} />);
  }

  return (
    <div className="pt-2">
      {nodes.map((node, index) => (
        <Fragment key={index}>
          {index ? <div className="mx-auto my-3 w-1/2 h-px bg-secondary" /> : null}
          {node}
        </Fragment>
      ))}
    </div>
  );
}

export default BuffElement;
