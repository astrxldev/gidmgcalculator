import fs from "node:fs/promises";
const data = new URL("../src/data/", import.meta.url);
const read = async file => JSON.parse(await fs.readFile(new URL(file, data), "utf8"));
const { version, characters } = await read("character-images.json");
const queue = await read("characters.json");
const base = "https://api.lunaris.moe/data";
const sources = {};
const normalize = name => name.toLowerCase().replace(/[^a-z0-9]/g, "");
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) {
    const c = queue.shift();
    const id = characters[c.code]?.gameId ?? "10000007_" + c.vision.toUpperCase();
    const response = await fetch(base + "/" + version + "/en/char/" + id + ".json");
    if (!response.ok) throw new Error("Missing character " + c.name);
    const { skills, passives, constellations } = await response.json();

    const add = (item, icon) => {
      const key = item?.image;
      if (!key || key.startsWith("https") || key.startsWith("/")) return;
      if (!icon) throw new Error("Missing ability icon for " + c.name + " " + item.name);
      sources[key] = base + "/assets/skills/" + icon + ".webp";
    };
    add(c.activeTalents.ES, skills.elementalskill?.icon);
    add(c.activeTalents.EB, skills.elementalburst?.icon);
    add(c.activeTalents.altSprint, "Skill_S_" + c.name + "_02");
    c.constellation.forEach((item, i) => add(item, constellations["const" + (i + 1)]?.icon));
    c.passiveTalents.forEach((item, i) => {
      const name = normalize(item.name);
      const assetName = normalize(decodeURIComponent(item.image?.split("Talent_")[1] ?? ""));
      const match = Object.values(passives).find(x => x?.name &&
        (normalize(x.name).endsWith(name) || normalize(x.name) === assetName));
      add(item, (match ?? passives["p" + (i + 1)])?.icon);
    });
  }
}));
const sorted = Object.fromEntries(Object.keys(sources).sort().map(key => [key, sources[key]]));
await fs.writeFile(new URL("ability-images.json", data), JSON.stringify(sorted, null, 2) + "\n");
console.log("Mapped ability icons:", Object.keys(sorted).length);
