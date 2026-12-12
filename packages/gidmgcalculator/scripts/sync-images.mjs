import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/data");
const characters = JSON.parse(await fs.readFile(path.join(dataDir, "characters.json"), "utf8"));
const version = (await (await fetch("https://api.lunaris.moe/data/version.json")).json()).version;
const release = version.split(".").slice(0, 2).join(".") + ".0";
const catalog = {
  ...(await (await fetch(`https://api.lunaris.moe/data/${release}/charlist.json`)).json()),
  ...(await (await fetch(`https://api.lunaris.moe/data/${version}/charlist.json`)).json()),
};
const normalize = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const mapping = { version, characters: {}, sources: {}, travelers: {}, missing: [] };
const assets = "https://api.lunaris.moe/data/assets";
async function verify(url) {
  try {
    const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(12000) });
    return response.ok && response.headers.get("content-type")?.startsWith("image/");
  } catch {
    return false;
  }
}
async function images(asset) {
  const portrait = `${assets}/avataricon/${asset}.webp`;
  if (!(await verify(portrait))) return null;
  const side = `${assets}/avatarside/${asset.replace("UI_AvatarIcon_", "UI_AvatarIcon_Side_")}.webp`;
  return { portrait, side: (await verify(side)) ? side : portrait };
}
for (const [key, asset, oldIcon, oldSide] of [
  ["AETHER", "UI_AvatarIcon_PlayerBoy", "a/a5/Aether_Icon", "0/05/Aether_Side_Icon"],
  ["LUMINE", "UI_AvatarIcon_PlayerGirl", "9/9c/Lumine_Icon", "9/9a/Lumine_Side_Icon"],
]) {
  const image = await images(asset);
  if (image) {
    mapping.travelers[key] = image;
    mapping.sources[oldIcon] = image.portrait;
    mapping.sources[oldSide] = image.side;
  }
}
const queue = [...characters];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const character = queue.shift();
      if (character.name.endsWith("Traveler")) {
        const image = mapping.travelers.LUMINE;
        if (image) {
          mapping.characters[character.code] = image;
          mapping.sources[character.icon] = image.portrait;
          mapping.sources[character.sideIcon] = image.side;
        }
        continue;
      }
      const name = normalize(character.name);
      const candidates = Object.entries(catalog).filter(([, item]) => {
        const candidate = normalize(item.enName ?? "");
        return (
          candidate === name ||
          candidate.endsWith(name) ||
          (name.endsWith(candidate) && candidate.length > 3)
        );
      });
      const match = candidates.find(([, item]) => normalize(item.enName) === name) ?? candidates[0];
      const image = match?.[1].CardImg
        ? await images(match[1].CardImg.replace("UI_Gacha_AvatarIcon", "UI_AvatarIcon"))
        : null;
      if (image) {
        mapping.characters[character.code] = { ...image, gameId: match[0] };
        mapping.sources[character.icon] = image.portrait;
        if (character.sideIcon) mapping.sources[character.sideIcon] = image.side;
      } else mapping.missing.push({ code: character.code, name: character.name });
    }
  }),
);
await fs.writeFile(
  path.join(dataDir, "character-images.json"),
  JSON.stringify(mapping, null, 2) + "\n",
);
console.log(
  `Verified ${Object.keys(mapping.characters).length}/${characters.length} character mappings. Missing: ${mapping.missing.map((item) => item.name).join(", ") || "none"}`,
);
