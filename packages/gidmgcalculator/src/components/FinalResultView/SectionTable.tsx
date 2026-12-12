import { clsx, Table } from "@/components/domain";

import type { LevelableTalentType } from "@/types";
import type { GetRowConfig, HeaderConfig } from "./types";
import type { TableKey } from "./utils";

import { EMPTY_VALUE } from "@/constants/ui";

export type SectionTableProps = {
  tableKey: TableKey;
  talentType?: LevelableTalentType;
  label?: string;
  headerConfigs: HeaderConfig[];
  getRowConfig: GetRowConfig;
  getRowTitle: (key: string) => string;
};

export function SectionTable({
  label,
  talentType,
  headerConfigs,
  tableKey,
  getRowConfig,
  getRowTitle,
}: SectionTableProps) {
  return (
    <Table
      className="w-full table-fixed text-xs [&_th]:px-1 [&_td]:px-1 [&_td]:whitespace-normal [&_th]:whitespace-normal"
      style={headerConfigs.length > 3 ? { minWidth: 136 + headerConfigs.length * 60 } : undefined}
      colAttrs={[
        {
          style: { width: headerConfigs.length > 3 ? "8.5rem" : "40%" },
        },
      ]}
      aria-label={label}
    >
      <Table.Tr>
        <Table.Th className="sticky left-0 z-10" style={{ background: "inherit" }} />

        {headerConfigs.map(({ content, ...attrs }, i) => {
          return (
            <Table.Th key={i} {...attrs}>
              {typeof content === "function" ? content(talentType) : content}
            </Table.Th>
          );
        })}
      </Table.Tr>

      {tableKey.subs.map((subKey) => {
        const config = getRowConfig(tableKey.main, subKey);
        const label = getRowTitle(subKey);

        return (
          <Table.Tr key={subKey} aria-label={label}>
            <Table.Td
              title={config.title}
              className={clsx("sticky left-0 z-10 bg-inherit", config.className)}
              onDoubleClick={config.onDoubleClick}
            >
              {label}
            </Table.Td>

            {config.cells.map(({ value, extra, ...rest }, cellIndex) => {
              return (
                <Table.Td key={cellIndex} {...rest}>
                  {value || EMPTY_VALUE}
                  {extra}
                </Table.Td>
              );
            })}
          </Table.Tr>
        );
      })}
    </Table>
  );
}
