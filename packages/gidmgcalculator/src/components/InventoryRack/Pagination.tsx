import { Button as UiButton } from "@/components/ui/button";
import { useLayoutEffect } from "react";
import { ChevronLastIcon, ChevronRightIcon, type LucideIcon } from "lucide-react";
import { ClassValue, cn, InputNumber } from "@/components/domain";

type JumpButtonProps = {
  disabled?: boolean;
  backward?: boolean;
  Icon?: LucideIcon;
  onClick?: () => void;
};

function JumpButton({ disabled, backward, Icon = ChevronRightIcon, onClick }: JumpButtonProps) {
  return (
    <UiButton
      variant="ghost"
      size="icon-sm"
      type="button"
      aria-label={
        Icon === ChevronLastIcon
          ? backward
            ? "First page"
            : "Last page"
          : backward
            ? "Previous page"
            : "Next page"
      }
      disabled={disabled}
      onClick={onClick}
    >
      <Icon className={cn(backward && "rotate-180")} />
    </UiButton>
  );
}

type PaginationProps = {
  className?: ClassValue;
  total: number;
  pageIndex: number;
  pageSize: number;
  onChange?: (pageIndex: number) => void;
};

export function Pagination({ className, total, pageIndex, pageSize, onChange }: PaginationProps) {
  const lastPageIndex = Math.max(0, Math.ceil(total / pageSize) - 1);
  const showFirstLast = lastPageIndex > 2;

  useLayoutEffect(() => {
    if (pageIndex > lastPageIndex) {
      onChange?.(lastPageIndex);
    }
  }, [pageIndex, lastPageIndex, onChange]);

  return (
    <div
      className={cn(
        "min-h-9 flex flex-wrap gap-1 items-center justify-between shrink-0 tabular-nums",
        className,
      )}
    >
      <div className="text-sm leading-none text-muted-foreground">{total} items</div>

      {lastPageIndex !== 0 && (
        <div className="flex-center gap-1">
          {showFirstLast && (
            <JumpButton
              Icon={ChevronLastIcon}
              disabled={pageIndex <= 0}
              backward
              onClick={() => onChange?.(0)}
            />
          )}

          <JumpButton
            disabled={pageIndex <= 0}
            backward
            onClick={() => onChange?.(pageIndex - 1)}
          />

          <div className="font-semibold flex items-center">
            <div className="h-6 flex items-center border-b border-border">
              <InputNumber
                className="w-10"
                value={pageIndex + 1}
                max={lastPageIndex + 1}
                onChange={(value) => onChange?.(value - 1)}
                onFocus={(e) => e.target.select()}
              />
            </div>
            <span>/ {lastPageIndex + 1}</span>
          </div>

          <JumpButton
            disabled={pageIndex >= lastPageIndex}
            onClick={() => onChange?.(pageIndex + 1)}
          />

          {showFirstLast && (
            <JumpButton
              Icon={ChevronLastIcon}
              disabled={pageIndex >= lastPageIndex}
              onClick={() => onChange?.(lastPageIndex)}
            />
          )}
        </div>
      )}
    </div>
  );
}
