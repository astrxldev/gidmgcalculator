import fs from "node:fs/promises";
const data = new URL("../src/data/", import.meta.url);
const weapons = JSON.parse(await fs.readFile(new URL("weapons.json", data), "utf8"));
const base = "https://api.lunaris.moe/data";
const { version } = await (await fetch(base + "/version.json")).json();
const release = version.split(".").slice(0, 2).join(".") + ".0";
const normalize = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const icons = new Map();
for (const id of new Set([release, version])) {
  const catalog = await (await fetch(base + "/" + id + "/weaponlist.json")).json();
  for (const { enName, weaponIcon } of Object.values(catalog)) {
    if (enName && weaponIcon) icons.set(normalize(enName), weaponIcon);
  }
}
const sources = {};
const queue = weapons.filter(({ icon }) => !icon.startsWith("/"));
await Promise.all(Array.from({ length: 8 }, async () => {
  while (queue.length) {
    const { name, icon } = queue.shift();
    const category = icon.match(/Weapon-class-(bow|catalyst|claymore|polearm|sword)-icon$/);
    if (category) {
      sources[icon] = base + "/assets/icons/" + category[1] + ".webp";
      continue;
    }
    // Beta display names can differ from the corresponding catalog entry.
    const asset = icon.startsWith("UI_EquipIcon_")
      ? icon
      : icons.get(normalize(name)) ?? icons.get(normalize(icon.split("/Weapon_")[1] ?? ""));
    if (!asset) {
      console.warn("No Lunaris match:", name);
      continue;
    }
    const url = base + "/assets/weaponicon/" + asset + ".webp";
    const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(15000) });
    if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) {
      console.warn("Unavailable:", name, response.status);
      continue;
    }
    sources[icon] = url;
  }
}));
const sorted = Object.fromEntries(Object.keys(sources).sort().map(key => [key, sources[key]]));
await fs.writeFile(new URL("weapon-images.json", data), JSON.stringify(sorted, null, 2) + "\n");
console.log("Verified weapon icons:", Object.keys(sorted).length);
