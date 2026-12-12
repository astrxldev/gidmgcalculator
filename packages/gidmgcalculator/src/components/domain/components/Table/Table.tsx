import type { ClassValue } from "clsx";
import {
  Table as Primitive,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
export type TableProps = Omit<React.ComponentProps<"table">, "className"> & {
  className?: ClassValue;
  colAttrs?: (React.ColHTMLAttributes<HTMLTableColElement> | null)[];
};
function Table({ className, colAttrs, children, ...rest }: TableProps) {
  return (
    <Primitive className={cn(className)} {...rest}>
      {colAttrs?.length ? (
        <colgroup>
          {colAttrs.map((attrs, i) => (
            <col key={i} {...attrs} />
          ))}
        </colgroup>
      ) : null}
      <TableBody>{children}</TableBody>
    </Primitive>
  );
}
export type TableTrProps = Omit<React.ComponentProps<"tr">, "className"> & {
  className?: ClassValue;
};
export type TableThProps = Omit<React.ComponentProps<"th">, "className"> & {
  className?: ClassValue;
};
export type TableTdProps = Omit<React.ComponentProps<"td">, "className"> & {
  className?: ClassValue;
};
Table.Tr = ({ className, ...rest }: TableTrProps) => (
  <TableRow className={cn(className)} {...rest} />
);
Table.Th = ({ className, ...rest }: TableThProps) => (
  <TableHead className={cn(className)} {...rest} />
);
Table.Td = ({ className, ...rest }: TableTdProps) => (
  <TableCell className={cn(className)} {...rest} />
);
export { Table };
