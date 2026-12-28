import { HiddenSpace } from "@/components/domain";

import { ActiveCharProvider } from "../ActiveCharProvider";
import { ContextProvider } from "../ContextProvider";
import { PanelAttributes } from "../PanelAttributes";
import { PanelConstellation } from "../PanelConstellation";
import { PanelGears } from "../PanelGears";
import { PanelTalents } from "../PanelTalents";
import { TopBar } from "./TopBar";

export function MyCharactersLarge() {
  const sectionCls = "p-4 rounded-lg bg-card";

  return (
    <ContextProvider>
      <div className="h-full flex flex-col bg-secondary">
        <TopBar />

        <ActiveCharProvider>
          <div className="grow min-h-0 overflow-auto">
            <div className="py-4 mx-auto flex flex-wrap justify-center gap-2 [&>*]:h-[max(480px,calc(100dvh-14rem))] [&>*]:max-w-full [&>*]:overflow-auto" style={{ width: "98%" }}>
              <div className={sectionCls}>
                <PanelAttributes className="w-76" />
              </div>

              <PanelGears>
                {({ detailActive, renderGearsOverview, renderGearsDetail, removeDetail }) => {
                  return (
                    <div className="h-full flex">
                      <div className={sectionCls}>
                        <div className="h-full hide-scrollbar">
                          {renderGearsOverview({ className: "w-76" })}
                        </div>
                      </div>
                      <HiddenSpace
                        active={detailActive}
                        className="py-2 flex"
                        afterClose={removeDetail}
                      >
                        <div className={`${sectionCls} w-76 h-full ml-px rounded-l-none`}>
                          {renderGearsDetail()}
                        </div>
                      </HiddenSpace>
                    </div>
                  );
                }}
              </PanelGears>

              <div className={sectionCls}>
                <PanelConstellation className="w-76" />
              </div>

              <div className={sectionCls}>
                <PanelTalents className="w-76" />
              </div>
            </div>
          </div>
        </ActiveCharProvider>
      </div>
    </ContextProvider>
  );
}
