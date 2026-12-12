import { applyingCloudSave } from "@/cloud/client";
import { startWorkspaceAutosave } from "@Store/calculator/autosave";
import { useSettingsStore } from "@Store/settings";
import { selectAppReady, updateUI, useUIStore } from "@Store/ui";
import { useLayoutEffect } from "react";

import { Greeter } from "./Greeter";
import { Main } from "./Main";
import { Modals } from "./Modals";
import { WorkspaceNav, WorkspaceHeader } from "./WorkspaceNav";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { SetupImportCenter } from "./SetupImportCenter";
import { TourOperator } from "./TourOperator";
import { Tracker } from "./Tracker";

export function App() {
  const ready = useUIStore(selectAppReady);
  useLayoutEffect(() => {
    if (ready) {
      if (sessionStorage.getItem("review-cloud")) {
        sessionStorage.removeItem("review-cloud");
        updateUI({ appModalType: "ACCOUNT" });
      }
      return startWorkspaceAutosave();
    }
  }, [ready]);

  useLayoutEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const { askBeforeUnload } = useSettingsStore.getState();

      if (askBeforeUnload && !applyingCloudSave()) {
        e.preventDefault();
        return (e.returnValue = "Are you sure you want to exit?");
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload, { capture: true });

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload, { capture: true });
    };
  }, []);

  return (
    <SidebarProvider className="App h-dvh min-h-0">
      <WorkspaceNav />
      <SidebarInset className="min-w-0 overflow-hidden">
        <WorkspaceHeader />
        <main className="min-h-0 min-w-0 flex-1">
          <Main />
        </main>
      </SidebarInset>
      <Modals />
      <Greeter />
      <Tracker />
      <SetupImportCenter />
      <TourOperator />
    </SidebarProvider>
  );
}
