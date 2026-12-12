import { account } from "@/cloud/client";
import { CloudStatus } from "@/cloud/CloudSettings";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  CircleUserRoundIcon,
  CalculatorIcon,
  LayersIcon,
  GemIcon,
  SwordsIcon,
  UsersIcon,
  DownloadIcon,
  SunIcon,
  MoonIcon,
  SettingsIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { updateUI, useUIStore, selectAppReady } from "@Store/ui";
import { RightSide } from "./Navbar/RightSide";
const links = [
  { href: "/", label: "Calculator", icon: CalculatorIcon },
  { href: "/setups", label: "My Setups", icon: LayersIcon },
  { href: "/characters", label: "My Characters", icon: UsersIcon },
  { href: "/weapons", label: "My Weapons", icon: SwordsIcon },
  { href: "/artifacts", label: "My Artifacts", icon: GemIcon },
  { href: "/enka", label: "Enka Import", icon: DownloadIcon },
];
export function WorkspaceNav() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/">
                <CalculatorIcon />
                <span>GI Calculator</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <Separator />
      <SidebarContent>
        <nav aria-label="Main navigation">
          <SidebarMenu>
            {links.map(({ href, label, icon: Icon }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton asChild isActive={pathname === href}>
                  <Link
                    href={href}
                    onClick={() => setOpenMobile(false)}
                    aria-current={pathname === href ? "page" : undefined}
                  >
                    <Icon />
                    <span>{label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </nav>
      </SidebarContent>
      <SidebarFooter>
        <Separator />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              aria-haspopup="dialog"
              title={account.name || "Account"}
              onClick={() => {
                setOpenMobile(false);
                updateUI({ appModalType: "ACCOUNT" });
              }}
            >
              <CircleUserRoundIcon />
              <span className="grid min-w-0">
                <span className="truncate font-medium">
                  {account.id ? account.name || "Account" : "Sign in / Register"}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  <CloudStatus />
                </span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={() => updateUI({ appModalType: "SETTINGS" })}>
              <SettingsIcon />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
export function WorkspaceHeader() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const appReady = useUIStore(selectAppReady);
  return (
    <header className="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-3">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger aria-label="Open navigation" />
        <h1 className="truncate text-sm font-medium">
          {links.find((link) => link.href === pathname)?.label ?? "Workspace"}
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </Button>
        <RightSide appReady={appReady} />
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Account"
          aria-haspopup="dialog"
          onClick={() => updateUI({ appModalType: "ACCOUNT" })}
        >
          <CircleUserRoundIcon />
        </Button>
      </div>
    </header>
  );
}
