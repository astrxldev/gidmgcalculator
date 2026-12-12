import { MINIMUM_SYSTEM_VERSION } from "@/constants/config";
import { AppDataServiceError } from "./errors";
import type { AppData } from "./types";

function isSupported(version: string) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) return false;
  const parts = version.split(".").map(Number);
  const minimum = MINIMUM_SYSTEM_VERSION.split(".").map(Number);
  for (let i = 0; i < minimum.length; i++) {
    if (parts[i] !== minimum[i]) return parts[i] > minimum[i];
  }
  return true;
}

export async function getAppData(): Promise<AppData> {
  try {
    const response = await fetch("/api/app-data");
    if (!response.ok)
      throw new AppDataServiceError(response.status, "Unable to load game data.", { cooldown: 60 });
    const { data } = await response.json();
    if (!data || !isSupported(data.version)) {
      throw new AppDataServiceError(503, "The system is being upgraded.", { cooldown: 300 });
    }
    return data;
  } catch (error) {
    if (error instanceof AppDataServiceError) throw error;
    throw new AppDataServiceError(
      500,
      "Unable to load game data.",
      { cooldown: 60 },
      { cause: error },
    );
  }
}
