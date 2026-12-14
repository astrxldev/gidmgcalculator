import { useLayoutEffect, useMemo } from "react";
import { useScreenWatcher } from "@/components/domain";

import { Outlet, useRouter } from "@/lib/router";
import { genAccountTravelerKey } from "@/logic/genAccountTravelerKey";
import { Artifact, Character, Target, Teammate, Weapon } from "@/models";

import { CalculatorLarge, CalculatorSmall } from "@/screens/Calculator";
import { changeTraveler } from "@/services/app-data";
import { AppSettingsState, useSettingsStore } from "@Store/settings";

export function Main() {
  const screenWatcher = useScreenWatcher();
  const router = useRouter();
  const traveler = useSettingsStore((state) => state.traveler);
  const travelerKey = useMemo(() => genAccountTravelerKey(traveler), [traveler]);

  const isMobile = !screenWatcher.isFromSize("sm");
  const isAtRoot = router.isRouteActive("/");

  const updateEntityConfigs = (settings: AppSettingsState) => {
    Artifact.configure({
      defaultLevel: settings.artLevel,
    });
    Weapon.configure({
      defaultLevel: settings.wpLevel,
      defaultRefi: settings.wpRefi,
    });
    Character.configure({
      defaultLevel: settings.charLevel,
      defaultNAs: settings.charNAs,
      defaultES: settings.charES,
      defaultEB: settings.charEB,
      defaultCons: settings.charCons,
      defaultEnhanced: settings.charEnhanced,
    });
    Teammate.configure({
      defaultEnhanced: settings.charEnhanced,
    });
    Target.configure({
      defaultLevel: settings.targetLevel,
    });
  };

  useLayoutEffect(() => {
    changeTraveler(traveler);

    updateEntityConfigs(useSettingsStore.getState());

    return useSettingsStore.subscribe(updateEntityConfigs);
  }, []);

  return (
    <div key={travelerKey} className="h-full min-w-0 relative">
      <div className={isAtRoot ? "h-full" : "hidden"} aria-hidden={!isAtRoot}>
        {isMobile ? <CalculatorSmall /> : <CalculatorLarge />}
      </div>
      {!isAtRoot && (
        <div className="h-full">
          <Outlet />
        </div>
      )}
    </div>
  );
}
