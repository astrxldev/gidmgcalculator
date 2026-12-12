import { MenuIcon, HeartIcon, DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { updateUI } from "@Store/ui";
import { MODAL_OPTIONS } from "./config";
const availableBeforeLoad = new Set(["INTRO", "GUIDES", "VERSIONS", "UPLOAD", "DOWNLOAD"]);

export function RightSide({ appReady }: { appReady?: boolean }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" onClick={() => updateUI({ appModalType: "DONATE" })}>
        <HeartIcon data-icon="inline-start" />
        Donate
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Open actions">
            <MenuIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            {MODAL_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option.modalType}
                disabled={!appReady && !availableBeforeLoad.has(option.modalType)}
                onSelect={() => updateUI({ appModalType: option.modalType })}
              >
                {option.icon}
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem disabled={!appReady} onSelect={() => router.push("/enka")}>
              <DownloadIcon />
              Enka Import
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
