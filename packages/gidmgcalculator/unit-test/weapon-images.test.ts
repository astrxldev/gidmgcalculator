import weapons from "@/data/weapons.json";
import { getImgSrc } from "@/utils/getImgSrc";

test("weapon icons resolve through Lunaris while local overrides stay local", () => {
  for (const { icon } of weapons) {
    if (icon.startsWith("/")) expect(getImgSrc(icon)).toBe(icon);
    else if (!icon.endsWith("-icon"))
      expect(getImgSrc(icon)).toMatch(/^https:\/\/api\.lunaris\.moe\/data\/assets\/weaponicon\//);
  }
});
