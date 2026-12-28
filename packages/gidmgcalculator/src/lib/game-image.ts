import { getImageProps } from "next/image";
import sources from "./game-image-sources.json";

// The catalog supplies compressed WebP icons. Preserve their original detail at high zoom.
export function isCatalogArtwork(src: string) {
  return sources.some(
    (base) => src.startsWith(base + "avataricon/") || src.startsWith(base + "weaponicon/"),
  );
}

export function canOptimizeImage(src: string) {
  if (isCatalogArtwork(src)) return false;
  return !src.includes("?") && sources.some((base) => src.startsWith(base));
}

// Radix preloads AvatarImage.src separately. Use the same 2x URL for both requests.
export function avatarSource(src: string) {
  if (!canOptimizeImage(src)) return src || undefined;
  return getImageProps({ src, width: 40, height: 40, alt: "" }).props.src;
}
