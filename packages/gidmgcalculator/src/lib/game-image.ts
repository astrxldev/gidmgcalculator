import { getImageProps } from "next/image";
import sources from "./game-image-sources.json";

export function canOptimizeImage(src: string) {
  if (src.startsWith("/game/")) return true;
  return !src.includes("?") && sources.some((base) => src.startsWith(base));
}

// Radix preloads AvatarImage.src separately. Use the same 2x URL for both requests.
export function avatarSource(src: string) {
  if (!canOptimizeImage(src)) return src || undefined;
  return getImageProps({ src, width: 40, height: 40, alt: "" }).props.src;
}
