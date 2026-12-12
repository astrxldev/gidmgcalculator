import type { AppData } from "./types";

import { queryOptions } from "@tanstack/react-query";
import { AppDataServiceError } from "./errors";
import { getAppData } from "./getAppData";

export const appDataQueryOptions = queryOptions<AppData, AppDataServiceError>({
  queryKey: ["app-data"],
  queryFn: getAppData,
  staleTime: Infinity,
});
