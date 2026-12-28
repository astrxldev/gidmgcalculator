"use client";

import type { ComponentProps, ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function SimpleTooltip({
  asChild,
  text,
  children,
  side,
  ...props
}: {
  asChild?: boolean;
  text?: ReactNode;
  side?: "top" | "right" | "bottom" | "left" | undefined;
  children: ReactNode;
} & Omit<ComponentProps<typeof Tooltip>, "children">) {
  return (
    <Tooltip disableHoverableContent {...props}>
      <TooltipTrigger
        asChild
        onFocus={(event) => {
          // A menu can restore focus to its button after a pointer click.
          if (event.target instanceof Element && !event.target.matches(":focus-visible")) {
            event.preventDefault();
          }
        }}
      >
        {asChild ? children : <span className="inline-flex">{children}</span>}
      </TooltipTrigger>
      <TooltipContent side={side} sideOffset={5}>{text}</TooltipContent>
    </Tooltip>
  );
}
