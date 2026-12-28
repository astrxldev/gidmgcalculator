import Image from "next/image";
import type { ElementType } from "@/types";

type ElementIconProps = {
  type: ElementType;
  size?: string | number;
};

export function ElementIcon({ type, size = "1em" }: ElementIconProps) {
  return (
    <Image
      src={`/game/elements/${type}.png`}
      width={64}
      height={64}
      style={{ width: size, height: size }}
      alt=""
      draggable={false}
      unoptimized
    />
  );
}
