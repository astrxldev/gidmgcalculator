import { round } from "ron-utils";
import { StatsTable } from "@/components/domain";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PositiveText } from "@/components/Text";
import { getRxnBonusesFromEM } from "@/logic/calculator";

const { Row, Cell } = StatsTable;

export function EmSection({ value = 0 }: { value?: number }) {
  const rxnBonusesFromEM = getRxnBonusesFromEM(value);

  return (
    <Row aria-label="Elemental Mastery">
      <Cell colSpan={2} className="p-0">
        <Accordion type="single" collapsible>
          <AccordionItem value="mastery">
            <AccordionTrigger className="items-center gap-2 border-0 px-2 py-2">
              <span>Elemental Mastery</span>
              <span className="order-last font-normal tabular-nums">{round(value, 1)}</span>
            </AccordionTrigger>
            <AccordionContent className="px-2 text-left font-normal text-muted-foreground">
              <ul className="list-disc space-y-1 pl-4">
                <li>
                  Vaporize, Melt DMG +<PositiveText>{rxnBonusesFromEM.amplifying}%</PositiveText>.
                </li>
                <li>
                  Overloaded, Superconduct, Electro-Charged, Burning, Shattered, Swirl, Bloom,
                  Hyperbloom, Burgeon DMG +
                  <PositiveText>{rxnBonusesFromEM.transformative}%</PositiveText>.
                </li>
                <li>
                  Aggravate, Spread DMG +<PositiveText>{rxnBonusesFromEM.quicken}%</PositiveText>.
                </li>
                <li>
                  Lunar-Charged, Solar-Bloom, Lunar-Crystallize, Stellar-Conduct, Stellar-Swirl DMG
                  +<PositiveText>{rxnBonusesFromEM.lunar}%</PositiveText>.
                </li>
                <li>
                  Crystallize shield DMG absorption +
                  <PositiveText>{rxnBonusesFromEM.shield}%</PositiveText>
                </li>
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Cell>
    </Row>
  );
}
