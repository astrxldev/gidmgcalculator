import { cn, type ClassValue } from "@/components/domain";

export type ComparedEntity = {
  label: string;
  children: React.ReactNode;
};

type EntityComparerProps = {
  className?: ClassValue;
  items: ComparedEntity[];
};

export function EntityComparer({ className, items }: EntityComparerProps) {
  return (
    <div data-slot="entity-comparer" className={cn("flex flex-col gap-3", className)}>
      {items.map((item, index) => (
        <div key={index} className="flex flex-col gap-2">
          <p className="mb-1 text-foreground font-medium">{item.label}</p>
          {item.children}
        </div>
      ))}
    </div>
  );
}
