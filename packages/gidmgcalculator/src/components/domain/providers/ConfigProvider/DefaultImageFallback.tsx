import { ImageOffIcon } from "lucide-react";
import type { ClassValue } from "clsx";

import { cn } from "@/components/domain/utils";

type DefaultImageFallbackProps = {
  className?: ClassValue;
  style?: React.CSSProperties;
  /** Default '70%' */
  iconWidth?: string | number;
  iconHeight?: string | number;
};

export function DefaultImageFallback(props: DefaultImageFallbackProps) {
  return (
    <div className={cn("h-full flex-center", props.className)} style={props?.style}>
      <ImageOffIcon
        width={props.iconWidth ?? "70%"}
        height={props.iconHeight ?? "70%"}
      />
    </div>
  );
}
