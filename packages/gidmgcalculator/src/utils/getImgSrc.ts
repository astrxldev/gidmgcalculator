import images from "@/data/character-images.json";

export function getImgSrc(src?: string) {
  if (!src) return "";
  const mapped = Object.hasOwn(images.sources, src) ? (images.sources as Record<string, string>)[src] : undefined;
  if (mapped) return mapped;

  const isFromWiki = src.split("/")[0].length === 1;
  return isFromWiki ? `https://static.wikia.nocookie.net/gensin-impact/images/${src}.png` : src;
}
