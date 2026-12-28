import { Copy, Pin, PinOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks";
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
  pinnedRows?: ReadonlySet<string>;
  pinnedOnly?: boolean;
  onTogglePin: (key: string) => void;
};

export function SectionTable({
  label,
  talentType,
  headerConfigs,
  tableKey,
  getRowConfig,
  pinnedRows,
  pinnedOnly,
  onTogglePin,
}: SectionTableProps) {
  const { t } = useTranslation();
  async function copyResults(table: HTMLTableElement | null) {
    if (!table) return;
    const text = Array.from(table.rows, (row) =>
      Array.from(row.cells, (cell) => {
        const value = ((cell.querySelector("[data-result-value]") ?? cell).textContent ?? "")
          .trim()
          .replace(/\s+/g, " ");
        return /^[=+@-]/.test(value) && value !== "-" && !Number.isFinite(Number(value))
          ? "'" + value
          : value;
      }).join("\t"),
    ).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t("result.copied"));
    } catch {
      toast.error(t("result.copyError"));
    }
  }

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
        <Table.Th className="sticky left-0 z-10" style={{ background: "inherit" }}>
          <Button
            type="button"
            size="icon-xs"
            variant="ghost"
            aria-label={t("result.copy") + " " + label}
            title={t("result.copy")}
            onClick={(event) => void copyResults(event.currentTarget.closest("table"))}
          >
            <Copy />
          </Button>
          {pinnedOnly && <span className="text-xs">{t(tableKey.main)}</span>}
        </Table.Th>

        {headerConfigs.map(({ content, ...attrs }, i) => {
          return (
            <Table.Th key={i} {...attrs}>
              {typeof content === "function" ? content(talentType) : content}
            </Table.Th>
          );
        })}
      </Table.Tr>

      {tableKey.subs.map((subKey) => {
        const pinned = pinnedRows?.has(subKey) ?? false;
        if (pinnedOnly && !pinned) return null;
        const config = getRowConfig(tableKey.main, subKey);
        const label = tableKey.main === "RXN" ? t(subKey) : subKey;
        const action = t(pinned ? "result.unpin" : "result.pin");

        return (
          <Table.Tr key={subKey} aria-label={label}>
            <Table.Td
              title={config.title}
              className={clsx("sticky left-0 z-10 bg-inherit", config.className)}
              onDoubleClick={config.onDoubleClick}
            >
              <Button
                variant="ghost"
                type="button"
                size="xs"
                title={action}
                aria-label={action + " " + label}
                aria-pressed={pinned}
                onClick={() => onTogglePin(subKey)}
                className={clsx(
                  "h-auto min-h-7 max-sm:min-h-11 w-full justify-start gap-1 whitespace-normal px-0 text-left text-inherit",
                  pinned && "text-primary",
                )}
              >
                {pinned ? (
                  <PinOff className="size-3" />
                ) : (
                  <Pin className="size-3 text-muted-foreground" />
                )}
                {label}
              </Button>
            </Table.Td>

            {config.cells.map(({ value, extra, ...rest }, cellIndex) => {
              return (
                <Table.Td key={cellIndex} {...rest}>
                  <span data-result-value>{value ?? EMPTY_VALUE}</span>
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
