import { getImageProps } from "next/image";
import { canOptimizeImage, isCatalogArtwork } from "@/lib/game-image";
import { getAppArtifacts, getAppCharacters, getAppWeapons } from "@/services/app-data";
import { gameImageSources, getImgSrc } from "@/utils/getImgSrc";

export function preloadGameImages() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;

  const sources = new Set([
    ...getAppCharacters().map((item) => getImgSrc(item.icon)),
    ...getAppWeapons().map((item) => getImgSrc(item.icon)),
    ...getAppArtifacts().map((item) => getImgSrc(item.flower.icon)),
    ...gameImageSources(),
  ]);
  sources.delete("");
  const queue = sources.values();
  let pending = 0;
  let stopped = false;

  function fill() {
    while (!stopped && !document.hidden && pending < 4) {
      const next = queue.next();
      if (next.done) return;
      const src = next.value;
      // Let the picker lazy-load visible full-resolution portraits and weapons.
      if (isCatalogArtwork(src)) continue;
      // Match the default GenshinImage candidates so the browser reuses its chosen density.
      const { props } = getImageProps({
        src,
        alt: "",
        width: 96,
        height: 96,
        unoptimized: !canOptimizeImage(src),
      });
      const image = new Image();
      image.fetchPriority = "low";
      image.decoding = "async";
      pending++;
      image.onload = image.onerror = () => {
        pending--;
        fill();
      };
      if (props.srcSet) image.srcset = props.srcSet;
      image.src = props.src;
    }
  }

  const start = requestAnimationFrame(fill);
  document.addEventListener("visibilitychange", fill);
  return () => {
    stopped = true;
    cancelAnimationFrame(start);
    document.removeEventListener("visibilitychange", fill);
  };
}
