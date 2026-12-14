import { Button as UiButton } from "@/components/ui/button";
import { useState } from "react";
import { CloseButton, clsx, Drawer, SideBarSvg, useScreenWatcher } from "@/components/domain";

import type { ScreenConfig } from "./config";

import { SCREEN_PATH } from "@/constants/config";
import { useRouter } from "@/lib/router";
import { useSettingsStore } from "@Store/settings";

import { NavOptions } from "./NavOptions";
import { TargetButton } from "./TargetButton";
import { TrackerButton } from "./TrackerButton";

type LeftSideProps = {
  appReady?: boolean;
};

export function LeftSide({ appReady }: LeftSideProps) {
  const router = useRouter();
  const isTabLayout = useSettingsStore((state) => state.isTabLayout);
  const screenWatcher = useScreenWatcher();

  const [drawerActive, setDrawerActive] = useState(false);

  const isMobile = !screenWatcher.isFromSize("md");

  const handleSelectScreen = (option: ScreenConfig) => {
    router.navigate({ to: option.path });
  };

  const closeDrawer = () => setDrawerActive(false);

  return (
    <div className={clsx("flex", isMobile && "divide-x divide-dark-line")}>
      {isMobile ? (
        <UiButton
          variant="ghost"
          size="icon"
          aria-label="Open navigation"
          disabled={!appReady}
          onClick={() => setDrawerActive(true)}
        >
          <SideBarSvg />
        </UiButton>
      ) : (
        <NavOptions
          className="flex flex-row-reverse"
          isOptionActive={(option) => router.isRouteActive(option.path)}
          disabled={!appReady}
          onSelect={handleSelectScreen}
        />
      )}

      {router.isRouteActive(SCREEN_PATH.CALCULATOR) && (
        <>
          {isMobile && isTabLayout && <TargetButton />}
          <TrackerButton />
        </>
      )}

      <Drawer
        title="Main navigation"
        active={drawerActive}
        destroyOnClose
        width={240}
        className="p-4 bg-popover "
        position="left"
        onClose={closeDrawer}
      >
        <div className="flex justify-between items-center">
          <p>Go to</p>
          <CloseButton boneOnly onClick={closeDrawer} />
        </div>

        <NavOptions
          className="mt-4 flex flex-col gap-2"
          itemClassName="rounded"
          isOptionActive={(option) => router.isRouteActive(option.path)}
          disabled={!appReady}
          onSelect={(option) => {
            handleSelectScreen(option);
            closeDrawer();
          }}
        />
      </Drawer>
    </div>
  );
}
