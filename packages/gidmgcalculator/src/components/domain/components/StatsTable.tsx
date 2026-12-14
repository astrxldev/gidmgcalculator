import { Children, isValidElement, type ComponentProps } from "react";
import { Table, TableBody, TableRow, TableCell } from "@/components/ui/table";
import type { ClassValue } from "clsx";

import { cn } from "@/components/domain/utils";

export type StatsTableProps = Omit<ComponentProps<"table">, "className"> & {
  className?: ClassValue;
};

function StatsTable({ className, children, ...rest }: StatsTableProps) {
  return (
    <Table className={cn("table-fixed", className)} {...rest}>
      <colgroup><col style={{ width: "75%" }} /><col style={{ width: "25%" }} /></colgroup>
      <TableBody>{children}</TableBody>
    </Table>
  );
}

export type StatsTableRowProps = Omit<ComponentProps<"tr">, "className"> & {
  className?: ClassValue;
};

StatsTable.Row = ({ className, children, ...rest }: StatsTableRowProps) => {
  return (
    <TableRow className={cn("[&>*:first-child]:font-medium", className)} {...rest}>
      {Children.map(children, (child) =>
        isValidElement(child) && child.type === StatsTable.Cell ? (
          child
        ) : (
          <TableCell>{child}</TableCell>
        ),
      )}
    </TableRow>
  );
};

export type StatsTableCellProps = ComponentProps<"td">;

StatsTable.Cell = ({className, ...props}: StatsTableCellProps) => {
  return <TableCell className={cn("whitespace-normal last:text-right",className)} {...props} />;
};

export { StatsTable };
