import { Array_ } from "ron-utils";
import { EmptyFallback } from "@/components/domain";

import type { ArtifactGearSet } from "@/types";
import { parseArtifactDesc } from "@/utils/descriptionParsers";

type SetBonusesViewProps = {
  sets: ArtifactGearSet[];
  hideTitle?: boolean;
};

export function SetBonusesView({ sets, hideTitle }: SetBonusesViewProps) {
  return (
    <div>
      <p className="text-lg leading-relaxed text-foreground font-semibold" hidden={hideTitle}>
        Set bonus
      </p>

      <EmptyFallback className="flex flex-col gap-2" message="No set bonus">
        {sets.map((set, index) => {
          const content: React.ReactNode[] = [];
          const { name, descriptions, setBonuses } = set.data;

          for (let i = 0; i <= set.bonusLv; i++) {
            const { description = i } = setBonuses?.[i] || {};
            const parsedDescription = Array_.toArray(description).reduce((acc, index) => {
              if (descriptions[index]) {
                const parsedText = parseArtifactDesc(descriptions[index]);
                return `${acc} ${parsedText}`;
              }
              return acc;
            }, "");

            content.push(
              <li key={i}>
                <span className="font-semibold">{i * 2 + 2}-Piece Set:</span>{" "}
                <span dangerouslySetInnerHTML={{ __html: parsedDescription }} />
              </li>,
            );
          }

          return (
            <div key={index} className="mt-1">
              <p className="text-lg leading-relaxed font-medium text-foreground">{name}</p>
              <ul className="pl-6 list-disc flex flex-col gap-1">{content}</ul>
            </div>
          );
        })}
      </EmptyFallback>
    </div>
  );
}
