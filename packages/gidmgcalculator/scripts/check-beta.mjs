import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const catalog = "src/data/characters.json";
const root = fileURLToPath(new URL("../", import.meta.url));
const [name, baseline] = process.argv.slice(2);
const characters = JSON.parse(readFileSync(root + catalog, "utf8"));
const targets = characters.filter(
  (c) => c.beta && (!name || c.name === name || String(c.code) === name),
);
if (!targets.length) throw new Error("No matching beta character found");
const previous =
  baseline &&
  JSON.parse(
    execFileSync("git", ["show", "--end-of-options", baseline + ":./" + catalog], {
      cwd: root,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
    }),
  );

function checkLevels(value, path) {
  if (!value || typeof value !== "object") return;
  if (Object.hasOwn(value, "levels")) {
    const levels = value.levels;
    if (!Array.isArray(levels) || levels.length !== 15 || !levels.every(Number.isFinite)) {
      throw new Error(
        path + " requires 15 finite coefficients. Check the source for missing levels.",
      );
    }
    if (value.root !== levels[0]) throw new Error(path + " root differs from level 1");
  }
  for (const [key, item] of Object.entries(value)) checkLevels(item, path + "." + key);
}

function diff(before, after, path) {
  if (before === after) return;
  if (
    before &&
    after &&
    typeof before === "object" &&
    typeof after === "object" &&
    Array.isArray(before) === Array.isArray(after)
  ) {
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
      const field = path.endsWith(".levels") ? "[Lv " + (Number(key) + 1) + "]" : "." + key;
      diff(before[key], after[key], path + field);
    }
    return;
  }
  console.log(
    path,
    JSON.stringify(before) ?? "(absent)",
    "->",
    JSON.stringify(after) ?? "(absent)",
  );
}

for (const character of targets) {
  const { code, name, betaVersion, calcList } = character;
  if (
    !Number.isSafeInteger(code) ||
    characters.filter((c) => c.code === code).length !== 1 ||
    !name ||
    !betaVersion ||
    !calcList
  )
    throw new Error("Invalid beta identity or kit: " + code);
  checkLevels(calcList, name + ".calcList");
  console.log(name, code, betaVersion);
  if (!previous) continue;
  const old = previous.find((c) => c.code === code);
  if (!old) {
    if (previous.some((c) => c.name === name)) throw new Error(name + " changed code");
    console.log("New character since " + baseline);
  } else {
    diff(old, character, name);
  }
}
