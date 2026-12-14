import characters from "@/data/characters.json";
import { getImgSrc } from "@/utils/getImgSrc";

test("all imported ability images resolve to Lunaris", () => {
  for (const c of characters) {
    for (const item of [...Object.values(c.activeTalents), ...c.passiveTalents, ...c.constellation]) {
      if (item && "image" in item && item.image) {
        expect(getImgSrc(item.image)).toMatch(/^https:\/\/api\.lunaris\.moe\/data\/assets\//);
      }
    }
  }
});

test("unknown references use the placeholder without a remote request", () => {
  expect(getImgSrc("a/ab/Missing")).toBe("");
  expect(getImgSrc("https://example.com/image.png")).toBe("");
  expect(getImgSrc("//example.com/image.png")).toBe("");
});
