import type { CSSProperties, ReactNode } from "react";
import { ClassValue, cn } from "@/components/domain";
import { Card } from "../components/Card";
import { CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { CharacterOverview } from "../CharacterOverview";
import { FinalResult } from "../FinalResult";
import dynamic from "next/dynamic";
import { Modifiers } from "../Modifiers";
import { SetupManager } from "../SetupManager";
type CardProps = { className?: ClassValue; style?: CSSProperties };
function Panel({
  title,
  description,
  children,
  className,
  style,
  CardComponent = Card,
}: {
  title: string;
  description: string;
  children: ReactNode;
  className?: ClassValue;
  style?: CSSProperties;
  CardComponent?: typeof Card;
}) {
  return (
    <CardComponent className={cn("min-h-80", className)} style={style}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="relative flex-1 min-h-0">{children}</CardContent>
    </CardComponent>
  );
}
export const OverviewCard = (props: CardProps) => (
  <Panel title="Character" description="Attributes, equipment, and talents" {...props}>
    <CharacterOverview touched />
  </Panel>
);
export const ModifiersCard = (props: CardProps) => (
  <Panel title="Modifiers" description="Reactions, buffs, and team effects" {...props}>
    <Modifiers />
  </Panel>
);
export const SetupCard = (props: CardProps) => (
  <Panel title="Setup" description="Your team, equipment, and target" {...props}>
    <SetupManager />
  </Panel>
);
export const ResultsCard = ({
  CardComponent,
  ...props
}: CardProps & { CardComponent?: typeof Card }) => (
  <Panel
    title="Results"
    description="Pin a row or click a value to link it to the sheet."
    CardComponent={CardComponent}
    {...props}
  >
    <FinalResult />
  </Panel>
);

const ResultSpreadsheet = dynamic(() => import("../FinalResult/ResultSpreadsheet"), {
  ssr: false,
  loading: () => <p role="status">Loading spreadsheet…</p>,
});

export const SpreadsheetCard = (props: CardProps) => (
  <Panel
    title="Spreadsheet"
    description="Select a cell or type =, then click a number in Results."
    {...props}
  >
    <ResultSpreadsheet />
  </Panel>
);
