import type { ElementType, Level, WeaponType } from "@/types";

export type AppEntityOptionModel = {
  code: number;
  beta?: boolean;
  name: string;
  icon: string;
  rarity?: number;
  vision?: ElementType;
  type?: WeaponType;
  cons?: number;
  level?: Level;
};
