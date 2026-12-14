import { Button as UiButton } from "@/components/ui/button";
import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import { BottomSheet } from "@/components/domain";

import { MobileBottomNav, MobileBottomNavProps } from "@/components/MobileBottomNav";
import { SetupDraftKit } from "../../SetupDraftKit";
import { SetupManagerSmall } from "./SetupManagerSmall";

export type BottomNavSmallProps<T extends string> = Pick<
  MobileBottomNavProps<T>,
  "value" | "options" | "onSelect"
>;

export function BottomNavSmall<T extends string>(props: BottomNavSmallProps<T>) {
  const [managerActive, setManagerActive] = useState(false);

  const closeManager = () => setManagerActive(false);

  return (
    <>
      <MobileBottomNav
        {...props}
        extraEnd={
          <>
            <div className="my-auto w-px h-2/3 bg-border" />
            <UiButton
              variant="ghost"
              type="button"
              className="shrink-0 w-10 flex-center rotate-180"
              onClick={() => setManagerActive(true)}
            >
              <ChevronDownIcon />
            </UiButton>
          </>
        }
      />

      <BottomSheet active={managerActive} title="Setups Manager" onClose={closeManager}>
        <SetupDraftKit>
          <SetupManagerSmall onClose={closeManager} />
        </SetupDraftKit>
      </BottomSheet>
    </>
  );
}
