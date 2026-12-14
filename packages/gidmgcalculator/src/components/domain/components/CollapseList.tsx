import { useState } from "react";
import type { ClassValue } from "clsx";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
export type CollapseListProps = {
  className?: string;
  bodyCls?: ClassValue;
  items: Array<{
    id?: string;
    title?: string;
    heading: React.ReactNode | ((expanded?: boolean) => React.ReactNode);
    body: React.ReactNode;
  }>;
};
export function CollapseList({ className, bodyCls, items }: CollapseListProps) {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Accordion type="multiple" value={value} onValueChange={setValue} className={className}>
      {items.map((item, i) => (
        <AccordionItem key={i} id={item.id} value={String(i)}>
          <AccordionTrigger title={item.title}>
            {typeof item.heading === "function"
              ? item.heading(value.includes(String(i)))
              : item.heading}
          </AccordionTrigger>
          <AccordionContent className={cn(bodyCls)}>{item.body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
