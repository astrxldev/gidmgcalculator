"use client";
import { enableMapSet } from "immer";

import { Provider as StoreProvider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { ScreenSizeWatcher } from "@/components/domain";

import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DynamicStoreProvider } from "./lib/dynamic-store";
import { QueryClientProvider } from "./lib/react-query";
import { ConfigProvider } from "./lib/rond/ConfigProvider";
import { RouterProvider } from "./lib/router";

enableMapSet();

export default function Application({ children }: { children?: ReactNode }) {
  return (
    <TooltipProvider>
      <ScreenSizeWatcher>
        <ConfigProvider>
          <QueryClientProvider>
            <DynamicStoreProvider>
              {({ store, persistor }) => (
                <StoreProvider store={store}>
                  <PersistGate loading={null} persistor={persistor}>
                    <RouterProvider>{children}</RouterProvider>
                  </PersistGate>
                </StoreProvider>
              )}
            </DynamicStoreProvider>
          </QueryClientProvider>
        </ConfigProvider>
      </ScreenSizeWatcher>
      <Toaster
        richColors
        closeButton
        mobileOffset={{ bottom: "calc(4rem + env(safe-area-inset-bottom))" }}
      />
    </TooltipProvider>
  );
}
