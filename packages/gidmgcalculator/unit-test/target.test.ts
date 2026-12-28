import { createTarget } from "@/logic/entity.logic";
import { Target } from "@/models/Target";
import { getTargetInfo } from "@/services/app-data";

test("the custom target has a visible name even with code zero", () => {
  expect(getTargetInfo(Target.default()).title).toBe("Custom Target");
});

test("editing custom resistances does not mutate the previous target", () => {
  const original = Target.default(90);
  const updated = original.updateResistances({ pyro: -20, phys: 0 });

  expect(updated.resistances).toMatchObject({ pyro: -20, phys: 0, hydro: 10 });
  expect(original.resistances).toMatchObject({ pyro: 10, phys: 10 });
});

test("custom resistances survive level changes and a workspace round trip", () => {
  const custom = Target.default(1).updateResistances({ pyro: -20, dendro: 0, phys: 120 });
  const restored = createTarget(custom.serialize());
  expect(restored.serialize()).toEqual(custom.serialize());

  const leveled = restored.update({ level: 100 });
  expect(leveled.level).toBe(100);
  expect(leveled.resistances).toEqual(custom.resistances);
  expect(leveled.resistances).not.toBe(restored.resistances);
});

test("preset resistance still follows the enemy's variant and status", () => {
  const enemy = Target.create({
    code: 1,
    title: "Test enemy",
    resistance: { base: 10 },
    variant: { types: ["cryo", "hydro"], change: 40 },
    inputConfigs: { label: "Stunned", changes: { base: -20 } },
  });
  expect(enemy.resistances).toMatchObject({ cryo: 50, hydro: 10 });
  const changed = enemy.update({ variantType: "hydro", inputs: [1] }).update({ level: 90 });
  expect(changed.resistances).toMatchObject({ cryo: -10, hydro: 30 });
});
