import { RefreshCwIcon, UserMinusIcon } from "lucide-react";
import { SimpleTooltip } from "@/components/tooltip";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/ui/select";
import { avatarSource } from "@/lib/game-image";
import { getImgSrc } from "@/utils/getImgSrc";
import { cn } from "@/lib/utils";
import { characterRarityBackground } from "@/lib/rarity";
import type { AppCharacter, RawCharacter, Level } from "@/types";
import { EnhanceTag } from "./EnhanceTag";
import { CharacterLevelControl } from "./LevelControl";
type Props = {
  className?: string;
  character: RawCharacter & { data: AppCharacter };
  switchable?: boolean;
  removable?: boolean;
  mutable?: boolean;
  ids?: { enhanceTag?: string };
  onSwitch?: () => void;
  onRemove?: () => void;
  onChangeLevel?: (level: Level) => void;
  onChangeCons?: (cons: number) => void;
  onEnhanceToggle?: (enhanced: boolean) => void;
};
export function CharacterIntro({
  className,
  character,
  mutable = true,
  switchable,
  removable,
  ids,
  onSwitch,
  onRemove,
  onChangeLevel,
  onChangeCons,
  onEnhanceToggle,
}: Props) {
  const { data } = character;
  const portrait = (
    <Avatar size="lg" className={characterRarityBackground(data.code, data.rarity)}>
      <AvatarImage src={avatarSource(getImgSrc(data.icon))} alt={data.name} />
      <AvatarFallback>{data.name.slice(0, 2)}</AvatarFallback>
    </Avatar>
  );
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center gap-3">
        {switchable && onSwitch ? (
          <Button
            variant="ghost"
            size="icon"
            className="size-10 cursor-pointer rounded-full border-0 hover:ring-2 hover:ring-foreground/50 max-sm:size-11"
            aria-label={`Change character from ${data.name}`}
            aria-haspopup="dialog"
            onClick={onSwitch}
          >
            {portrait}
          </Button>
        ) : (
          portrait
        )}
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-semibold">{data.name}</h2>
          {data.betaProfile && (
            <p className="text-xs text-muted-foreground">
              {data.betaProfile.title} · Outfit: {data.betaProfile.outfit}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-1">
            <Badge variant="secondary">{data.rarity}★</Badge>
            {data.beta && (
              <Badge variant="secondary">
                {data.betaVersion ? data.betaVersion + " Beta" : "Beta"}
              </Badge>
            )}
            <EnhanceTag
              id={ids?.enhanceTag}
              mutable={mutable}
              character={character}
              onToggle={() => onEnhanceToggle?.(!character.enhanced)}
            />
          </div>
        </div>
        {switchable && onSwitch && (
          <SimpleTooltip asChild text="Switch character">
            <Button
              variant="ghost"
              size="icon"
              className="max-sm:size-11"
              aria-label="Switch character"
              aria-haspopup="dialog"
              onClick={onSwitch}
            >
              <RefreshCwIcon />
            </Button>
          </SimpleTooltip>
        )}
        {removable && (
          <Button variant="ghost" size="icon" aria-label="Remove character" onClick={onRemove}>
            <UserMinusIcon />
          </Button>
        )}
      </div>
      <FieldGroup className="flex-row gap-3">
        <Field>
          <FieldLabel>Level</FieldLabel>
          <div aria-label="calculator_character-level">
            {mutable ? (
              <CharacterLevelControl value={character.level} onChange={onChangeLevel} />
            ) : (
              character.level
            )}
          </div>
        </Field>
        <Field>
          <FieldLabel>Constellation</FieldLabel>
          {mutable ? (
            <Select
              value={String(character.cons)}
              onValueChange={(value) => onChangeCons?.(Number(value))}
            >
              <SelectTrigger aria-label="Constellation">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {Array.from({ length: 7 }, (_, i) => (
                    <SelectItem key={i} value={String(i)}>
                      C{i}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          ) : (
            <span>C{character.cons}</span>
          )}
        </Field>
      </FieldGroup>
    </div>
  );
}
