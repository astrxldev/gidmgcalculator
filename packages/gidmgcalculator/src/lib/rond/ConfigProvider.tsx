import { CircleHelpIcon, SwordIcon, UserIcon, type LucideIcon } from "lucide-react";
import {
  ConfigProvider as RondConfigProvider,
  type DefaultImageFallbackProps,
} from "@/components/domain";

const ICONS_BY_TYPE: Record<string, LucideIcon> = {
  character: UserIcon,
  weapon: SwordIcon,
  artifact: CircleHelpIcon,
};

function ImageFallback({ type, className }: DefaultImageFallbackProps) {
  const Fallback = type in ICONS_BY_TYPE ? ICONS_BY_TYPE[type] : CircleHelpIcon;
  return (
    <div className={className}>
      <Fallback className="w-full h-full" />
    </div>
  );
}

export function ConfigProvider({ children }: { children: React.ReactNode }) {
  return <RondConfigProvider config={{ ImageFallback }}>{children}</RondConfigProvider>;
}
