import { useEffect, useRef, useState, type ReactNode } from "react";
type Sizes = { sheet: number; x: number[]; y: number[] };
const key = "calculator-panel-sizes-v1";
function defaults(cols: number): Sizes {
  return {
    sheet: cols === 4 ? 32 : cols === 2 ? 36 : 42,
    x: Array(cols).fill(100 / cols),
    y: Array(4 / cols).fill(25 * cols),
  };
}
export function useLayout(mobile: boolean) {
  const root = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(1);
  const [saved, setSaved] = useState<Record<number, Sizes>>({});
  useEffect(() => {
    if (mobile || !root.current) return;
    try {
      setSaved(JSON.parse(localStorage.getItem(key) || "{}") ?? {});
    } catch {
      // Use defaults when browser storage is unavailable.
    }
    const observer = new ResizeObserver(([entry]) => {
      const width =
        entry.contentRect.width / parseFloat(getComputedStyle(document.documentElement).fontSize);
      setCols(width >= 98 ? 4 : width >= 62 ? 2 : 1);
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [mobile]);
  const sizes = saved[cols] ?? defaults(cols);
  function change(next: Sizes) {
    const updated = { ...saved, [cols]: next };
    setSaved(updated);
    try {
      localStorage.setItem(key, JSON.stringify(updated));
    } catch {
      // Keep resized panels in memory when storage is full.
    }
  }
  return { root, cols, sizes, change, reset: () => change(defaults(cols)) };
}
type Layout = ReturnType<typeof useLayout>;
export function Divider({
  vertical = false,
  move,
  label,
}: {
  vertical?: boolean;
  move: (delta: number) => void;
  label: string;
}) {
  const drag = useRef<((pos: number) => void) | null>(null);
  const axis = vertical ? "clientY" : "clientX";
  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={vertical ? "horizontal" : "vertical"}
      className={
        "group flex touch-none items-center justify-center rounded hover:bg-primary/20 focus-visible:bg-primary/30 " +
        (vertical ? "w-full h-3 cursor-row-resize" : "h-full w-3 shrink-0 cursor-col-resize")
      }
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const start = e[axis];
        drag.current = (pos) => move(pos - start);
      }}
      onPointerMove={(e) => drag.current?.(e[axis])}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
      onKeyDown={(e) => {
        const keys = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
        if (keys.includes(e.key)) {
          e.preventDefault();
          move(keys.indexOf(e.key) ? 16 : -16);
        }
      }}
    >
      <span
        className={
          "rounded bg-muted-foreground/60 group-hover:bg-primary " +
          (vertical ? "w-8 h-1" : "w-1 h-8")
        }
      />
    </div>
  );
}
export function PanelGrid({
  layout,
  children,
  mobile,
}: {
  layout: Layout;
  children: ReactNode;
  mobile: boolean;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const { cols, sizes, change } = layout;
  if (mobile)
    return (
      <div className="flex h-[max(30rem,calc(100dvh-14rem))] overflow-x-auto snap-x snap-mandatory">
        {children}
      </div>
    );
  function handles(axis: "x" | "y") {
    const values = sizes[axis],
      vertical = axis === "y";
    return values.slice(0, -1).map((v, i) => {
      const pos = values.slice(0, i + 1).reduce((a, b) => a + b, 0) + "%";
      return (
        <div
          key={axis + i}
          className="absolute z-10"
          style={
            vertical
              ? { top: pos, left: 0, right: 0, marginTop: -6 }
              : { left: pos, top: 0, bottom: 0, marginLeft: -6 }
          }
        >
          <Divider
            vertical={vertical}
            label={"Resize " + (vertical ? "row " : "column ") + (i + 1)}
            move={(delta) => {
              const total = grid.current![vertical ? "clientHeight" : "clientWidth"];
              const min = ((vertical ? 340 : 260) * 100) / total;
              const shift = Math.max(min - v, Math.min(values[i + 1] - min, (delta * 100) / total));
              const next = values.slice();
              next[i] += shift;
              next[i + 1] -= shift;
              change({ ...sizes, [axis]: next });
            }}
          />
        </div>
      );
    });
  }
  return (
    <div
      ref={grid}
      className="relative grid [&>[data-slot=calculator-card]]:m-1.5 [&>[data-slot=calculator-card]]:w-auto [&>*]:min-w-0"
      style={{
        minWidth: 26000 / Math.min(...sizes.x),
        minHeight: 34000 / Math.min(...sizes.y),
        height: "max(" + (4 / cols) * 31 + "rem,calc(100dvh - 11rem))",
        gridTemplateColumns: sizes.x.map((v) => v + "%").join(" "),
        gridTemplateRows: sizes.y.map((v) => v + "%").join(" "),
      }}
    >
      {children}
      {handles("x")}
      {handles("y")}
    </div>
  );
}
