import { createContext, useLayoutEffect, type ReactNode } from "react";
import {
  usePathname,
  useRouter as useNextRouter,
  useSearchParams as useNextSearchParams,
} from "next/navigation";
import { App } from "@/application/App";
import { router, setSearchParams, bindNavigation, syncLocation } from "./logic/router";
import { RouterContext } from "./contexts/RouterContext";
import { SearchParamsContext } from "./contexts/SearchParamsContext";
export const PageContext = createContext<ReactNode>(null);
export function RouterProvider({ children }: { children?: ReactNode }) {
  const nextRouter = useNextRouter();
  const pathname = usePathname();
  const params = useNextSearchParams();
  useLayoutEffect(
    () =>
      bindNavigation((url, replace) =>
        replace
          ? nextRouter.replace(url, { scroll: false })
          : nextRouter.push(url, { scroll: false }),
      ),
    [nextRouter],
  );
  useLayoutEffect(() => {
    syncLocation(pathname, Object.fromEntries(params.entries()));
  }, [pathname, params]);
  return (
    <RouterContext.Provider
      value={{
        ...router,
        isRouteActive: (path) =>
          path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(path + "/"),
      }}
    >
      <SearchParamsContext.Provider value={[Object.fromEntries(params.entries()), setSearchParams]}>
        <PageContext.Provider value={children}>
          <App />
        </PageContext.Provider>
      </SearchParamsContext.Provider>
    </RouterContext.Provider>
  );
}
