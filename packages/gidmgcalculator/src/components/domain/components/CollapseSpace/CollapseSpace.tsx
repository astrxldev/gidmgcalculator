import { useEffect, useRef } from "react";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
export type CollapseSpaceProps = {
  active: boolean;
  activeHeight?: string | number;
  moveDuration?: number;
  destroyOnClose?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  afterClose?: () => void;
};
export function CollapseSpace({
  active,
  className,
  style,
  children,
  afterClose,
  destroyOnClose,
}: CollapseSpaceProps) {
  const previous = useRef(active);
  useEffect(() => {
    if (previous.current && !active) afterClose?.();
    previous.current = active;
  }, [active, afterClose]);
  return (
    <Collapsible open={active} className={className} style={style}>
      <CollapsibleContent forceMount={!destroyOnClose || undefined} hidden={!active}>
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}
