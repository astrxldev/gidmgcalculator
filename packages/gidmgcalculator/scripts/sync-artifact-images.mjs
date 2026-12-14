import fs from "node:fs/promises";

const data = new URL("../src/data/", import.meta.url);
const sets = JSON.parse(await fs.readFile(new URL("artifacts.json", data), "utf8"));
const base = "https://api.lunaris.moe/data";
const { version } = await (await fetch(base + "/version.json")).json();
const catalog = await (await fetch(base + "/" + version + "/artifactlist.json")).json();
const ids = new Map(Object.values(catalog).map(item => [item.enName, item.setId]));
const slots = { flower: 4, plume: 2, sands: 5, goblet: 1, circlet: 3 };
const sources = {};
for (const set of sets) {
  const id = ids.get(set.name);
  if (!id) throw new Error("No Lunaris match for " + set.name);
  for (const [slot, suffix] of Object.entries(slots)) {
    const icon = set[slot]?.icon;
    if (!icon || icon.startsWith("/")) continue;
    sources[icon] = base + "/assets/artifacts/UI_RelicIcon_" + id + "_" + suffix + ".webp";
  }
}

const queue = Object.values(sources);
await Promise.all(Array.from({ length: 8 }, async () => {
  while (queue.length) {
    const url = queue.shift();
    const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(20000) });
    if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) {
      throw new Error("Unavailable artifact: " + url);
    }
  }
}));
await fs.writeFile(new URL("artifact-images.json", data), JSON.stringify(sources, null, 2) + "\n");
console.log("Verified artifact icons:", Object.keys(sources).length);
