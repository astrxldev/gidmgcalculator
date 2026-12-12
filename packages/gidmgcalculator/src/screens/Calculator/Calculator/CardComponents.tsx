import type { CSSProperties, ReactNode } from "react";
import { ClassValue, cn } from "@/components/domain";
import { Card } from "../components/Card";
import { CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Empty, EmptyHeader, EmptyDescription } from "@/components/ui/empty";
import { CharacterOverview } from "../CharacterOverview";
import { FinalResult } from "../FinalResult";
import dynamic from "next/dynamic";
import { Modifiers } from "../Modifiers";
import { SetupDirector } from "../SetupDirector";
import { SetupManager } from "../SetupManager";
type CardProps = { touched: boolean; className?: ClassValue; style?: CSSProperties };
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
function StartHint() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyDescription>Select a character to start building your setup.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
export const OverviewCard = (props: CardProps) => (
  <Panel title="Character" description="Attributes, equipment, and talents" {...props}>
    <CharacterOverview touched={props.touched} />
  </Panel>
);
export const ModifiersCard = (props: CardProps) => (
  <Panel title="Modifiers" description="Reactions, buffs, and team effects" {...props}>
    {props.touched ? <Modifiers /> : <StartHint />}
  </Panel>
);
export const SetupCard = (props: CardProps) => (
  <Panel title="Setup" description="Your team, equipment, and target" {...props}>
    {props.touched ? <SetupManager /> : <StartHint />}
    <SetupDirector />
  </Panel>
);
export const ResultsCard = ({
  CardComponent,
  ...props
}: CardProps & { CardComponent?: typeof Card }) => (
  <Panel
    title="Results"
    description="Click a number to link it to Spreadsheet."
    CardComponent={CardComponent}
    {...props}
  >
    {props.touched ? <FinalResult /> : <StartHint />}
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
    {props.touched ? <ResultSpreadsheet /> : <StartHint />}
  </Panel>
);
