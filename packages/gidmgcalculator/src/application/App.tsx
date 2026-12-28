import { startWorkspaceAutosave } from "@Store/calculator/autosave";
import { selectAppReady, updateUI, useUIStore } from "@Store/ui";
import { preloadGameImages } from "./preloadGameImages";
import { useEffect, useLayoutEffect } from "react";

import { AppDataLoader } from "./AppDataLoader";
import { Main } from "./Main";
import { Modals } from "./Modals";
import { WorkspaceNav, WorkspaceHeader } from "./WorkspaceNav";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { SetupImportCenter } from "./SetupImportCenter";
import { TourOperator } from "./TourOperator";
import { Tracker } from "./Tracker";

export function App() {
  const ready = useUIStore(selectAppReady);
  useEffect(() => {
    if (ready) return preloadGameImages();
  }, [ready]);

  useLayoutEffect(() => {
    if (ready) {
      if (sessionStorage.getItem("review-cloud")) {
        sessionStorage.removeItem("review-cloud");
        updateUI({ appModalType: "ACCOUNT" });
      }
      return startWorkspaceAutosave();
    }
  }, [ready]);

  return (
    <SidebarProvider className="App h-dvh min-h-0">
      <WorkspaceNav />
      <SidebarInset className="min-w-0 overflow-hidden">
        <WorkspaceHeader />
        <AppDataLoader />
        <main className="min-h-0 min-w-0 flex-1">
          <Main />
        </main>
      </SidebarInset>
      <Modals />
      <Tracker />
      <SetupImportCenter />
      <TourOperator />
    </SidebarProvider>
  );
}
