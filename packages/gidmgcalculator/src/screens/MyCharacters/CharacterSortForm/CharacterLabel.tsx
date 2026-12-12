import type { CharacterToBeSorted } from "./types";

type CharacterLabelProps = React.HTMLAttributes<HTMLDivElement> & {
  character: CharacterToBeSorted;
  marker?: React.ReactNode;
  withEmptySlot?: boolean;
};

export const CharacterLabel = ({
  character,
  marker,
  withEmptySlot,
  ...rest
}: CharacterLabelProps) => {
  const { rarity } = character.data;

  return (
    <div className="flex flex-col cursor-default select-none" {...rest}>
      <div className="px-2 py-1 h-10 bg-secondary rounded-sm" hidden={!withEmptySlot}></div>

      <div className="px-2 py-1 rounded-sm flex items-center hover:bg-popover">
        <div className="w-8 h-8 mr-2 flex-center text-foreground pointer-events-none">{marker}</div>

        <p className="pointer-events-none text-foreground">
          <span className={`text-rarity-${rarity}`}>{character.data.name}</span> (Lv.{" "}
          {character.level})
        </p>
      </div>
    </div>
  );
};
