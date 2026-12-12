import { ComponentProps } from "react";
import { clsx } from "@/components/domain";

type TextProps = ComponentProps<"span"> & { bold?: boolean };

export function PositiveText({ className, bold, ...rest }: TextProps) {
  return <span className={clsx("text-bonus", bold && "font-bold", className)} {...rest} />;
}

export function HighlightText({ className, bold, ...rest }: TextProps) {
  return <span className={clsx("text-primary", bold && "font-bold", className)} {...rest} />;
}

export function HintText({ className, bold, ...rest }: TextProps) {
  return (
    <span className={clsx("text-muted-foreground", bold && "font-bold", className)} {...rest} />
  );
}
