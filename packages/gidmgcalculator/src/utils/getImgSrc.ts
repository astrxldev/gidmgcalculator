import images from "@/data/character-images.json";

export function getImgSrc(src?: string) {
  // const IS_DEV_ENV = false;
  if (!src) return "";
  const mapped = (images.sources as Record<string, string>)[src];
  if (mapped) return mapped;

  const isFromWiki = src.split("/")[0].length === 1;
  return isFromWiki ? `https://static.wikia.nocookie.net/gensin-impact/images/${src}.png` : src;
}
