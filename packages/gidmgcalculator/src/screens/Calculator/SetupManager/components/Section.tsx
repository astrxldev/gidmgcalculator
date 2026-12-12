import { ClassValue, cn } from "@/components/domain";
import { Card, CardContent } from "@/components/ui/card";

type SectionProps = React.ComponentProps<"div"> & {
  className?: ClassValue;
};

export function Section({ className, children, ...rest }: SectionProps) {
  return <Card size="sm"><CardContent className={cn("relative", className)} {...rest}>{children}</CardContent></Card>;
}
