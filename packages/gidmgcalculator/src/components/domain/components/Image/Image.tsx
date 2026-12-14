import NextImage from "next/image";
import { canOptimizeImage } from "@/lib/game-image";
import type { ClassValue } from "clsx";
import { useState } from "react";

import { cn } from "@/components/domain/utils";
import {
  useRondConfig,
  type DefaultImageFallbackProps,
} from "@/components/domain/providers/ConfigProvider";

export type ImageProps = {
  src?: string;
  loading?: "lazy" | "eager";
  alt?: string;
  className?: ClassValue;
  style?: React.CSSProperties;
  width?: string | number;
  height?: string | number;
  /** Default false */
  draggable?: boolean;
  /** Default true */
  showFallbackOnError?: boolean;
  imgCls?: ClassValue;
  imgStyle?: React.CSSProperties;
  fallback?: React.ReactNode;
  defaultFallbackProps?: DefaultImageFallbackProps;
  title?: string;
  onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
};

export const Image = ({
  src,
  loading,
  alt,
  className,
  style,
  draggable = false,
  width,
  height,
  showFallbackOnError = true,
  defaultFallbackProps,
  imgCls,
  imgStyle,
  fallback,
  title,
  onError,
}: ImageProps) => {
  const [failedSrc, setFailedSrc] = useState<string>();
  const isError = !src || failedSrc === src;
  // Game icons are square. CSS sizes on the wrapper can also be rem or percentages.
  const pixels = typeof width === "number" && width > 0 ? Math.ceil(width) : 96;
  const { ImageFallback } = useRondConfig();
  const showFallback = isError && showFallbackOnError;

  return (
    <div
      title={title}
      className={cn("ron-image", isError && "ron-image-error", className)}
      style={{
        ...style,
        width,
        height,
      }}
    >
      {showFallback
        ? (fallback ?? <ImageFallback type="unknown" {...defaultFallbackProps} />)
        : null}
      {src && !showFallback && (
        <NextImage
          key={src}
          src={src}
          loading={loading}
          alt={alt ?? ""}
          width={pixels}
          height={typeof height === "number" && height > 0 ? Math.ceil(height) : pixels}
          unoptimized={!canOptimizeImage(src)}
          className={cn("h-auto w-full align-middle", imgCls)}
          style={imgStyle}
          draggable={draggable}
          onError={(event) => {
            setFailedSrc(src);
            onError?.(event);
          }}
          onLoad={() => setFailedSrc(undefined)}
        />
      )}
    </div>
  );
};
