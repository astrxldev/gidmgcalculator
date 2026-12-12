import type { ReactNode } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { SettingControl } from "./SettingControl";
import type { SettingControlProps } from "./types";
export function SettingsGroupCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
export function SettingsGroupTitle({ children }: { children: ReactNode }) {
  return <CardTitle>{children}</CardTitle>;
}
export type SettingsGroupItem = SettingControlProps & { key: string; hidden?: boolean };
export function SettingsGroupItems({
  className,
  items,
}: {
  className?: string;
  items: SettingsGroupItem[];
}) {
  return (
    <FieldGroup className={className}>
      {items.map((item) => (item.hidden ? null : <SettingControl {...item} key={item.key} />))}
    </FieldGroup>
  );
}
export type SettingsGroupProps = {
  className?: string;
  title: ReactNode;
  items: SettingsGroupItem[];
};
export function SettingsGroup({ className, title, items }: SettingsGroupProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <SettingsGroupItems items={items} />
      </CardContent>
    </Card>
  );
}
