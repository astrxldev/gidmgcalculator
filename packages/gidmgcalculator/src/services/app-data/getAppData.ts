import type { StandardResponse } from "../types";
import type { AppData } from "./types";

import { AppDataServiceError } from "./errors";

const baseUrl = "/api";

export async function getAppData(): Promise<StandardResponse<AppData>> {
  const response = await fetch(`${baseUrl}/app-data`);

  if (response.ok) {
    return (await response.json()) as StandardResponse<AppData>;
  }

  // const data = await response.json();

  throw new AppDataServiceError(500, "Internal server error.", { cooldown: 60 });
}
