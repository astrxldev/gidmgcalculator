import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/data");
const source = process.argv[2];
if (!source) throw new Error("Usage: npm run data:import -- <URL or JSON file>");
const payload = /^https?:/.test(source)
  ? await (await fetch(source)).json()
  : JSON.parse(await fs.readFile(source, "utf8"));
const data = payload.data ?? payload;
const collections = [
  "characters",
  "weapons",
  "artifacts",
  "teamBuffs",
  "monsters",
  "updates",
  "supporters",
];
if (!/^\d+\.\d+\.\d+$/.test(data.version)) throw new Error("Expected a semantic dataset version");
for (const key of collections) {
  if (!Array.isArray(data[key])) throw new Error(`Missing collection: ${key}`);
  if (["characters", "weapons", "artifacts", "monsters"].includes(key)) {
    if (!data[key].length) throw new Error(`Empty collection: ${key}`);
    const codes = data[key].map((item) => item.code);
    if (codes.some((code) => !Number.isInteger(code)) || new Set(codes).size !== codes.length)
      throw new Error(`Invalid or duplicate codes in ${key}`);
  }
}
const portraits = JSON.parse(await fs.readFile(path.join(root, "character-images.json"), "utf8"));
for (const character of data.characters) {
  const portrait = portraits.characters[character.code]?.portrait;
  if (portrait && character.icon?.startsWith("https://")) character.icon = portrait;
  if (!character.name || !character.statBases || !character.calcList || !character.activeTalents)
    throw new Error(`Invalid character ${character.code}`);
}
// Keep verified catalog asset keys when older imports still reference bundled files.
for (const key of ["weapons", "artifacts"]) {
  const existing = JSON.parse(await fs.readFile(path.join(root, key + ".json"), "utf8"));
  const byCode = new Map(existing.map((item) => [item.code, item]));
  for (const item of data[key]) {
    const previous = byCode.get(item.code);
    if (!previous) continue;
    if (key === "weapons") {
      if (previous.icon?.startsWith("UI_EquipIcon_") && item.icon?.startsWith("/game/")) {
        item.icon = previous.icon;
      }
    } else {
      for (const [slot, piece] of Object.entries(previous)) {
        if (piece?.icon?.startsWith("UI_RelicIcon_") && item[slot]?.icon?.startsWith("/game/")) {
          item[slot].icon = piece.icon;
        }
      }
    }
  }
}

// Validate the complete payload before writing any collection.
await fs.mkdir(root, { recursive: true });
for (const key of collections)
  await fs.writeFile(path.join(root, `${key}.json`), JSON.stringify(data[key], null, 2) + "\n");
await fs.writeFile(
  path.join(root, "manifest.json"),
  JSON.stringify({ version: data.version }, null, 2) + "\n",
);
console.log(
  `Imported ${data.version}: ${data.characters.length} characters, ${data.weapons.length} weapons`,
);
