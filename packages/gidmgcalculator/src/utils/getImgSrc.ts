import abilities from "@/data/ability-images.json";
import artifacts from "@/data/artifact-images.json";
import images from "@/data/character-images.json";
import weapons from "@/data/weapon-images.json";
import imageSources from "@/lib/game-image-sources.json";

const [lunaris] = imageSources;
const sources: Record<string, string> = { ...images.sources, ...weapons, ...artifacts, ...abilities };

export function gameImageSources() {
  return Object.values(sources);
}

export function getImgSrc(src?: string) {
  if (!src) return "";
  if (Object.hasOwn(sources, src)) return sources[src];

  if (src.startsWith("/") && !src.startsWith("//")) return src;
  return src.startsWith(lunaris) ? src : "";
}
