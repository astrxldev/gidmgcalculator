import { Button, type ButtonProps, type ClassValue, cn } from "@/components/domain";
import { SimpleTooltip } from "@/components/tooltip";
import { Card, CardContent } from "@/components/ui/card";

type SectionProps = React.ComponentProps<"div"> & {
  className?: ClassValue;
};

export function Section({ className, children, ...rest }: SectionProps) {
  return (
    <Card size="sm" className="shrink-0">
      <CardContent className={cn("relative", className)} {...rest}>
        {children}
      </CardContent>
    </Card>
  );
}

type SectionActionProps = Pick<ButtonProps, "icon" | "onClick" | "boneOnly"> & {
  label: string;
};

export function SectionAction({ label, ...props }: SectionActionProps) {
  return (
    <SimpleTooltip asChild text={label}>
      <Button aria-label={label} {...props} />
    </SimpleTooltip>
  );
}
