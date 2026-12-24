import { EquipmentSummary, type SummaryProps } from "./EquipmentSummary";
import type { RawWeapon } from "@/types";

const SLOT_NAME = "weapon-summary";

export function WeaponSubtitle({ item }: { item: RawWeapon }) {
  return (
    <div className="text-sm text-muted-foreground flex items-center gap-2">
      <span>Level: {item.level}</span>
      <span className="text-dark-line">|</span>
      <span>Refinement: {item.refi}</span>
    </div>
  );
}

export function WeaponSummary({ weapon, ...props }: SummaryProps & { weapon: RawWeapon }) {
  return (
    <EquipmentSummary {...props} slot={SLOT_NAME} value={String(weapon.ID)}>
      <WeaponSubtitle item={weapon} />
    </EquipmentSummary>
  );
}
